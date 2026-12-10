const SECTION_KEYS = new Set([
  'publications',
  'news',
  'programs',
  'rakshak',
  'gallery',
  'newsletters',
]);

const COOKIE_NAME = 'vhs_admin_session';
const SESSION_MAX_AGE = 7 * 86400;
const MAX_PAYLOAD_CHARS = 1800000;

let schemaReady = false;

async function ensureSchema(db) {
  if (schemaReady) return;
  await db
    .prepare(
      'CREATE TABLE IF NOT EXISTS cms_sections (section_key TEXT PRIMARY KEY, payload_json TEXT NOT NULL, updated_at TEXT NOT NULL)'
    )
    .run();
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

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const { pathname } = url;

    if (!pathname.startsWith('/api/')) {
      return env.ASSETS ? env.ASSETS.fetch(request) : new Response('Not found', { status: 404 });
    }

    const isHttps = url.protocol === 'https:';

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
            // Skip malformed row without failing remaining sections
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

    const contentMatch = pathname.match(/^\/api\/admin\/content\/([a-z]+)$/);
    if (contentMatch) {
      const sectionKey = contentMatch[1];
      if (!SECTION_KEYS.has(sectionKey)) {
        return jsonResponse({ ok: false, error: 'Unknown content section' }, 404);
      }
      if (!hasCsrfHeader(request)) {
        return jsonResponse({ ok: false, error: 'Missing CSRF header' }, 403);
      }
      if (!(await isAuthenticated(request, env))) {
        return jsonResponse({ ok: false, error: 'Unauthorized' }, 401);
      }
      if (!env.DB) {
        return jsonResponse({ ok: false, error: 'D1 database binding missing' }, 503);
      }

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
