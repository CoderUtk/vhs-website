const SECTION_KEYS = new Set([
  'site',
  'publications',
  'news',
  'programs',
  'rakshak',
  'gallery',
  'newsletters',
  'about',
]);

const COOKIE_NAME = 'vhs_admin_session';
const SESSION_MAX_AGE = 7 * 86400;
const MAX_PAYLOAD_CHARS = 1800000;
const MAX_STORAGE_BYTES = 1024 * 1024 * 1024; // 1 GB hard cap
const MAX_PDF_BYTES = 25 * 1024 * 1024;
const MAX_IMAGE_BYTES = 5 * 1024 * 1024;

const ALLOWED_MIME = {
  'image/jpeg': 'jpg',
  'image/png': 'png',
  'image/webp': 'webp',
  'image/gif': 'gif',
  'application/pdf': 'pdf',
};

let schemaReady = false;

async function ensureSchema(db) {
  if (schemaReady) return;
  await db.batch([
    db.prepare(
      'CREATE TABLE IF NOT EXISTS cms_sections (section_key TEXT PRIMARY KEY, payload_json TEXT NOT NULL, updated_at TEXT NOT NULL)'
    ),
    db.prepare(
      'CREATE TABLE IF NOT EXISTS media_assets (media_key TEXT PRIMARY KEY, filename TEXT NOT NULL, mime_type TEXT NOT NULL, size_bytes INTEGER NOT NULL, kind TEXT NOT NULL, created_at TEXT NOT NULL)'
    ),
  ]);
  schemaReady = true;
}

function jsonResponse(body, status = 200, headers = {}) {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'no-store',
      ...headers,
    },
  });
}

function toBase64Url(bytes) {
  let bin = '';
  for (let i = 0; i < bytes.length; i += 1) bin += String.fromCharCode(bytes[i]);
  return btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

function fromBase64Url(str) {
  const padded = str.replace(/-/g, '+').replace(/_/g, '/') + '==='.slice((str.length + 3) % 4);
  const bin = atob(padded);
  const bytes = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i += 1) bytes[i] = bin.charCodeAt(i);
  return bytes;
}

async function importHmacKey(secret) {
  return crypto.subtle.importKey(
    'raw',
    new TextEncoder().encode(secret),
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign', 'verify']
  );
}

async function verifyPassword(input, expected) {
  if (typeof input !== 'string' || typeof expected !== 'string' || !expected) return false;
  const enc = new TextEncoder();
  const [aBuf, bBuf] = await Promise.all([
    crypto.subtle.digest('SHA-256', enc.encode(input)),
    crypto.subtle.digest('SHA-256', enc.encode(expected)),
  ]);
  const a = new Uint8Array(aBuf);
  const b = new Uint8Array(bBuf);
  let diff = 0;
  for (let i = 0; i < a.length; i += 1) diff |= a[i] ^ b[i];
  return diff === 0;
}

async function createSessionToken(secret) {
  const exp = Date.now() + SESSION_MAX_AGE * 1000;
  const payload = toBase64Url(new TextEncoder().encode(JSON.stringify({ exp })));
  const key = await importHmacKey(secret);
  const sigBuf = await crypto.subtle.sign('HMAC', key, new TextEncoder().encode(payload));
  return `${payload}.${toBase64Url(new Uint8Array(sigBuf))}`;
}

async function verifySessionToken(token, secret) {
  if (!token || !secret || typeof token !== 'string') return false;
  const parts = token.split('.');
  if (parts.length !== 2) return false;
  const [payload, sigB64] = parts;
  try {
    const key = await importHmacKey(secret);
    const valid = await crypto.subtle.verify(
      'HMAC',
      key,
      fromBase64Url(sigB64),
      new TextEncoder().encode(payload)
    );
    if (!valid) return false;
    const decoded = JSON.parse(new TextDecoder().decode(fromBase64Url(payload)));
    return typeof decoded?.exp === 'number' && decoded.exp > Date.now();
  } catch {
    return false;
  }
}

function getCookie(request, name) {
  const raw = request.headers.get('Cookie');
  if (!raw) return null;
  const prefix = `${name}=`;
  for (const part of raw.split(';')) {
    const trimmed = part.trim();
    if (trimmed.startsWith(prefix)) return trimmed.slice(prefix.length);
  }
  return null;
}

function buildSessionCookie(value, maxAge, isHttps) {
  const parts = [
    `${COOKIE_NAME}=${value}`,
    'HttpOnly',
    'Path=/api',
    'SameSite=Strict',
    `Max-Age=${maxAge}`,
  ];
  if (isHttps) parts.push('Secure');
  return parts.join('; ');
}

function getSigningSecret(env) {
  return env.ADMIN_TOKEN_SECRET || env.ADMIN_PASSWORD || '';
}

async function isAuthenticated(request, env) {
  const secret = getSigningSecret(env);
  if (!secret) return false;
  const token = getCookie(request, COOKIE_NAME);
  return verifySessionToken(token, secret);
}

function hasCsrfHeader(request) {
  return request.headers.get('X-Requested-With') === 'vhs-admin';
}

async function requireAdmin(request, env, { requireCsrf = true, requireMedia = false } = {}) {
  if (requireCsrf && !hasCsrfHeader(request)) {
    return jsonResponse({ ok: false, error: 'Missing CSRF header' }, 403);
  }
  if (!(await isAuthenticated(request, env))) {
    return jsonResponse({ ok: false, error: 'Unauthorized' }, 401);
  }
  if (!env.DB) {
    return jsonResponse({ ok: false, error: 'D1 database binding missing' }, 503);
  }
  if (requireMedia && !env.MEDIA) {
    return jsonResponse({ ok: false, error: 'R2 media bucket binding missing' }, 503);
  }
  return null;
}

async function getUsedBytes(db) {
  const row = await db.prepare('SELECT COALESCE(SUM(size_bytes), 0) AS total FROM media_assets').first();
  return Number(row?.total || 0);
}

async function getMediaLedger(db) {
  const [assetsRes, sectionsRes] = await Promise.all([
    db
      .prepare(
        'SELECT media_key, filename, mime_type, size_bytes, kind, created_at FROM media_assets ORDER BY created_at DESC'
      )
      .all(),
    db.prepare('SELECT payload_json FROM cms_sections').all(),
  ]);

  const payloads = (sectionsRes.results || []).map((r) => r.payload_json || '');
  let usedBytes = 0;
  const items = (assetsRes.results || []).map((row) => {
    const size = Number(row.size_bytes || 0);
    usedBytes += size;
    const url = `/api/media/${row.media_key}`;
    const inUse = payloads.some((text) => text.includes(url));
    return {
      key: row.media_key,
      url,
      filename: row.filename,
      mimeType: row.mime_type,
      sizeBytes: size,
      kind: row.kind,
      createdAt: row.created_at,
      inUse,
    };
  });

  return { usedBytes, maxBytes: MAX_STORAGE_BYTES, items };
}

function randomHex(byteCount = 6) {
  const bytes = new Uint8Array(byteCount);
  crypto.getRandomValues(bytes);
  return Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('');
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const { pathname } = url;

    if (!pathname.startsWith('/api/')) {
      return env.ASSETS ? env.ASSETS.fetch(request) : new Response('Not found', { status: 404 });
    }

    const isHttps = url.protocol === 'https:';

    // Public R2 media delivery (supports Range requests for PDF.js streaming)
    const mediaMatch = pathname.match(/^\/api\/media\/((?:images|pdfs)\/[a-zA-Z0-9._-]+)$/);
    if (mediaMatch && (request.method === 'GET' || request.method === 'HEAD')) {
      if (!env.MEDIA) {
        return jsonResponse({ ok: false, error: 'Media storage unavailable' }, 503);
      }
      const key = mediaMatch[1];
      const rangeHeader = request.headers.get('Range');
      try {
        const obj = await env.MEDIA.get(key, rangeHeader ? { range: request.headers } : undefined);
        if (!obj) {
          return new Response('Not found', { status: 404 });
        }
        const headers = new Headers();
        headers.set('Content-Type', obj.httpMetadata?.contentType || 'application/octet-stream');
        headers.set('Content-Disposition', 'inline');
        headers.set('X-Content-Type-Options', 'nosniff');
        headers.set('Accept-Ranges', 'bytes');
        headers.set('Cache-Control', 'public, max-age=31536000, immutable');

        let status = 200;
        if (rangeHeader && obj.range && typeof obj.range.offset === 'number' && typeof obj.range.length === 'number') {
          const end = obj.range.offset + obj.range.length - 1;
          headers.set('Content-Range', `bytes ${obj.range.offset}-${end}/${obj.size}`);
          headers.set('Content-Length', String(obj.range.length));
          status = 206;
        } else {
          headers.set('Content-Length', String(obj.size));
        }

        return new Response(request.method === 'HEAD' ? null : obj.body, { status, headers });
      } catch (err) {
        return jsonResponse({ ok: false, error: err?.message || 'Media read failed' }, 500);
      }
    }

    if (pathname === '/api/content' && request.method === 'GET') {
      if (!env.DB) {
        return jsonResponse({ ok: true, sections: {}, updatedAt: {} });
      }
      try {
        await ensureSchema(env.DB);
        const { results } = await env.DB.prepare(
          'SELECT section_key, payload_json, updated_at FROM cms_sections'
        ).all();
        const sections = {};
        const updatedAt = {};
        for (const row of results || []) {
          if (!SECTION_KEYS.has(row.section_key)) continue;
          try {
            sections[row.section_key] = JSON.parse(row.payload_json);
            updatedAt[row.section_key] = row.updated_at;
          } catch {
            // Skip malformed row cleanly
          }
        }
        return jsonResponse({ ok: true, sections, updatedAt });
      } catch (err) {
        return jsonResponse({ ok: false, error: err?.message || 'Database read failed' }, 500);
      }
    }

    if (pathname === '/api/admin/session' && request.method === 'GET') {
      const configured = Boolean(env.ADMIN_PASSWORD);
      const authenticated = configured && (await isAuthenticated(request, env));
      return jsonResponse({ ok: true, authenticated, configured });
    }

    if (pathname === '/api/admin/login' && request.method === 'POST') {
      if (!hasCsrfHeader(request)) {
        return jsonResponse({ ok: false, error: 'Missing CSRF header' }, 403);
      }
      if (!env.ADMIN_PASSWORD) {
        return jsonResponse({ ok: false, error: 'Admin secret is not configured' }, 503);
      }
      let body;
      try {
        body = await request.json();
      } catch {
        return jsonResponse({ ok: false, error: 'Invalid request body' }, 400);
      }
      const valid = await verifyPassword(body?.password, env.ADMIN_PASSWORD);
      if (!valid) {
        return jsonResponse({ ok: false, error: 'अमान्य पासवर्ड (Invalid password)' }, 401);
      }
      const token = await createSessionToken(getSigningSecret(env));
      return jsonResponse(
        { ok: true },
        200,
        { 'Set-Cookie': buildSessionCookie(token, SESSION_MAX_AGE, isHttps) }
      );
    }

    if (pathname === '/api/admin/logout' && request.method === 'POST') {
      if (!hasCsrfHeader(request)) {
        return jsonResponse({ ok: false, error: 'Missing CSRF header' }, 403);
      }
      return jsonResponse(
        { ok: true },
        200,
        { 'Set-Cookie': buildSessionCookie('', 0, isHttps) }
      );
    }

    if (pathname === '/api/admin/media' && request.method === 'GET') {
      const denied = await requireAdmin(request, env, { requireCsrf: false, requireMedia: false });
      if (denied) return denied;
      try {
        await ensureSchema(env.DB);
        const ledger = await getMediaLedger(env.DB);
        return jsonResponse({ ok: true, ...ledger });
      } catch (err) {
        return jsonResponse({ ok: false, error: err?.message || 'Media ledger query failed' }, 500);
      }
    }

    if (pathname === '/api/admin/media/upload' && request.method === 'POST') {
      const denied = await requireAdmin(request, env, { requireCsrf: true, requireMedia: true });
      if (denied) return denied;

      let form;
      try {
        form = await request.formData();
      } catch {
        return jsonResponse({ ok: false, error: 'अमान्य multipart अपलोड (Invalid form data)' }, 400);
      }

      const file = form.get('file');
      if (!file || typeof file === 'string' || typeof file.arrayBuffer !== 'function') {
        return jsonResponse({ ok: false, error: 'कोई फ़ाइल प्राप्त नहीं हुई (Missing file)' }, 400);
      }

      const ext = ALLOWED_MIME[file.type];
      if (!ext) {
        return jsonResponse(
          { ok: false, error: 'केवल JPG, PNG, WebP, GIF चित्र या PDF फ़ाइल मान्य है।' },
          400
        );
      }

      const isPdf = file.type === 'application/pdf';
      const maxSingleBytes = isPdf ? MAX_PDF_BYTES : MAX_IMAGE_BYTES;
      if (!file.size || file.size <= 0) {
        return jsonResponse({ ok: false, error: 'खाली फ़ाइल अपलोड नहीं की जा सकती।' }, 400);
      }
      if (file.size > maxSingleBytes) {
        return jsonResponse(
          {
            ok: false,
            error: isPdf
              ? 'एकल PDF का आकार 25 MB से अधिक नहीं होना चाहिए।'
              : 'एकल चित्र का आकार 5 MB से अधिक नहीं होना चाहिए।',
          },
          413
        );
      }

      try {
        await ensureSchema(env.DB);
        const used = await getUsedBytes(env.DB);
        if (used + file.size > MAX_STORAGE_BYTES) {
          return jsonResponse(
            {
              ok: false,
              error: '1 GB भंडारण सीमा पूर्ण हो गई है। कृपया अनुपयोगी फ़ाइलें हटाएं। (1 GB storage limit reached)',
            },
            413
          );
        }

        const key = `${isPdf ? 'pdfs' : 'images'}/${Date.now()}-${randomHex(6)}.${ext}`;
        const kind = isPdf ? 'pdf' : 'image';
        const safeName = (file.name || `${kind}.${ext}`).slice(0, 120);
        const createdAt = new Date().toISOString();

        const bytes = await file.arrayBuffer();
        await env.MEDIA.put(key, bytes, {
          httpMetadata: { contentType: file.type },
        });
        await env.DB.prepare(
          'INSERT INTO media_assets (media_key, filename, mime_type, size_bytes, kind, created_at) VALUES (?1, ?2, ?3, ?4, ?5, ?6)'
        )
          .bind(key, safeName, file.type, file.size, kind, createdAt)
          .run();

        return jsonResponse({
          ok: true,
          key,
          url: `/api/media/${key}`,
          filename: safeName,
          mimeType: file.type,
          sizeBytes: file.size,
          kind,
          createdAt,
          usedBytes: used + file.size,
          maxBytes: MAX_STORAGE_BYTES,
        });
      } catch (err) {
        return jsonResponse({ ok: false, error: err?.message || 'Media upload failed' }, 500);
      }
    }

    if (pathname === '/api/admin/media/cleanup' && request.method === 'POST') {
      const denied = await requireAdmin(request, env, { requireCsrf: true, requireMedia: true });
      if (denied) return denied;
      try {
        await ensureSchema(env.DB);
        const ledger = await getMediaLedger(env.DB);
        const unused = ledger.items.filter((item) => !item.inUse);
        let freedBytes = 0;
        for (const item of unused) {
          await env.MEDIA.delete(item.key);
          await env.DB.prepare('DELETE FROM media_assets WHERE media_key = ?1').bind(item.key).run();
          freedBytes += item.sizeBytes;
        }
        const usedBytes = await getUsedBytes(env.DB);
        return jsonResponse({
          ok: true,
          deletedCount: unused.length,
          freedBytes,
          usedBytes,
          maxBytes: MAX_STORAGE_BYTES,
        });
      } catch (err) {
        return jsonResponse({ ok: false, error: err?.message || 'Media cleanup failed' }, 500);
      }
    }

    const adminMediaMatch = pathname.match(/^\/api\/admin\/media\/((?:images|pdfs)\/[a-zA-Z0-9._-]+)$/);
    if (adminMediaMatch && request.method === 'DELETE') {
      const denied = await requireAdmin(request, env, { requireCsrf: true, requireMedia: true });
      if (denied) return denied;
      const key = adminMediaMatch[1];
      try {
        await ensureSchema(env.DB);
        await env.MEDIA.delete(key);
        await env.DB.prepare('DELETE FROM media_assets WHERE media_key = ?1').bind(key).run();
        const usedBytes = await getUsedBytes(env.DB);
        return jsonResponse({ ok: true, usedBytes, maxBytes: MAX_STORAGE_BYTES });
      } catch (err) {
        return jsonResponse({ ok: false, error: err?.message || 'Media delete failed' }, 500);
      }
    }

    const contentMatch = pathname.match(/^\/api\/admin\/content\/([a-z]+)$/);
    if (contentMatch) {
      const sectionKey = contentMatch[1];
      if (!SECTION_KEYS.has(sectionKey)) {
        return jsonResponse({ ok: false, error: 'Unknown content section' }, 404);
      }
      const denied = await requireAdmin(request, env, { requireCsrf: true, requireMedia: false });
      if (denied) return denied;

      if (request.method === 'PUT') {
        let body;
        try {
          body = await request.json();
        } catch {
          return jsonResponse({ ok: false, error: 'Invalid JSON body' }, 400);
        }
        if (!body || typeof body !== 'object' || Array.isArray(body)) {
          return jsonResponse({ ok: false, error: 'Payload must be a JSON object' }, 400);
        }
        const serialized = JSON.stringify(body);
        if (serialized.length > MAX_PAYLOAD_CHARS) {
          return jsonResponse({ ok: false, error: 'Payload exceeds size limit' }, 413);
        }
        try {
          await ensureSchema(env.DB);
          const updatedAt = new Date().toISOString();
          await env.DB.prepare(
            'INSERT INTO cms_sections (section_key, payload_json, updated_at) VALUES (?1, ?2, ?3) ON CONFLICT(section_key) DO UPDATE SET payload_json = excluded.payload_json, updated_at = excluded.updated_at'
          )
            .bind(sectionKey, serialized, updatedAt)
            .run();
          return jsonResponse({ ok: true, updatedAt });
        } catch (err) {
          return jsonResponse({ ok: false, error: err?.message || 'Database write failed' }, 500);
        }
      }

      if (request.method === 'DELETE') {
        try {
          await ensureSchema(env.DB);
          await env.DB.prepare('DELETE FROM cms_sections WHERE section_key = ?1')
            .bind(sectionKey)
            .run();
          return jsonResponse({ ok: true });
        } catch (err) {
          return jsonResponse({ ok: false, error: err?.message || 'Database delete failed' }, 500);
        }
      }
    }

    return jsonResponse({ ok: false, error: 'Not found' }, 404);
  },
};
