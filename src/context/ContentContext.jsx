import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import defaultSite from '../data/site.json';
import defaultPublications from '../data/publications.json';
import defaultNews from '../data/news.json';
import defaultPrograms from '../data/programs.json';
import defaultRakshak from '../data/rakshak.json';
import defaultGallery from '../data/gallery.json';
import defaultNewsletters from '../data/newsletters.json';
import defaultAbout from '../data/about.json';

const DEFAULTS = {
  site: defaultSite,
  publications: defaultPublications,
  news: defaultNews,
  programs: defaultPrograms,
  rakshak: defaultRakshak,
  gallery: defaultGallery,
  newsletters: defaultNewsletters,
  about: defaultAbout,
};

function mergeSection(key, override) {
  if (!override || typeof override !== 'object') return DEFAULTS[key];
  const merged = { ...DEFAULTS[key], ...override };

  if (key === 'site') {
    merged.nav = override.nav?.length ? override.nav : DEFAULTS.site.nav;
    merged.contact = { ...DEFAULTS.site.contact, ...(override.contact || {}) };
    merged.heroImage = { ...DEFAULTS.site.heroImage, ...(override.heroImage || {}) };
  } else if (key === 'about') {
    merged.kaminiTribute = {
      ...DEFAULTS.about.kaminiTribute,
      ...(override.kaminiTribute || {}),
    };
    merged.pillars =
      Array.isArray(override.pillars) && override.pillars.length
        ? override.pillars
        : DEFAULTS.about.pillars;
    merged.missionStatement =
      override.missionStatement || DEFAULTS.about.missionStatement;
  } else if (key === 'news') {
    const baseSpot = DEFAULTS.news.seviSpotlight;
    const overSpot = override.seviSpotlight || {};
    merged.seviSpotlight = {
      ...baseSpot,
      ...overSpot,
      image: { ...baseSpot.image, ...(overSpot.image || {}) },
    };
  }

  return merged;
}

const ContentContext = createContext(null);

export function ContentProvider({ children }) {
  const [sections, setSections] = useState(DEFAULTS);
  const [customizedKeys, setCustomizedKeys] = useState({});
  const [adminSession, setAdminSession] = useState({
    loading: true,
    authenticated: false,
    configured: true,
  });

  const refreshContent = useCallback(async () => {
    try {
      const res = await fetch('/api/content', { cache: 'no-store' });
      if (!res.ok) return;
      const data = await res.json();
      if (!data?.ok || !data.sections) return;
      const next = { ...DEFAULTS };
      const nextCustom = {};
      for (const key of Object.keys(DEFAULTS)) {
        if (data.sections[key] && typeof data.sections[key] === 'object') {
          next[key] = mergeSection(key, data.sections[key]);
          nextCustom[key] = data.updatedAt?.[key] || true;
        }
      }
      setSections(next);
      setCustomizedKeys(nextCustom);
    } catch {
      // Static bundled defaults remain active if /api/content is unreachable
    }
  }, []);

  const refreshAdminSession = useCallback(async () => {
    try {
      const res = await fetch('/api/admin/session', { cache: 'no-store' });
      if (res.ok) {
        const data = await res.json();
        setAdminSession({
          loading: false,
          authenticated: Boolean(data.authenticated),
          configured: Boolean(data.configured),
        });
        return Boolean(data.authenticated);
      }
    } catch {
      // Ignore transient network errors
    }
    setAdminSession((prev) => ({ ...prev, loading: false }));
    return false;
  }, []);

  const setAdminAuthenticated = useCallback((isAuthed) => {
    setAdminSession((prev) => ({
      ...prev,
      loading: false,
      authenticated: Boolean(isAuthed),
    }));
  }, []);

  const applySectionLocally = useCallback((key, payload, updatedAt) => {
    if (!key || !payload || typeof payload !== 'object') return;
    setSections((prev) => ({
      ...prev,
      [key]: mergeSection(key, payload),
    }));
    setCustomizedKeys((prev) => ({
      ...prev,
      [key]: updatedAt || new Date().toISOString(),
    }));
  }, []);

  const logoutAdmin = useCallback(async () => {
    try {
      await fetch('/api/admin/logout', {
        method: 'POST',
        headers: { 'X-Requested-With': 'vhs-admin' },
      });
    } finally {
      setAdminSession((prev) => ({
        ...prev,
        loading: false,
        authenticated: false,
      }));
    }
  }, []);

  useEffect(() => {
    refreshContent();
    refreshAdminSession();
  }, [refreshContent, refreshAdminSession]);

  const value = useMemo(
    () => ({
      ...sections,
      defaults: DEFAULTS,
      customizedKeys,
      refreshContent,
      applySectionLocally,
      adminSession,
      refreshAdminSession,
      setAdminAuthenticated,
      logoutAdmin,
    }),
    [
      sections,
      customizedKeys,
      refreshContent,
      applySectionLocally,
      adminSession,
      refreshAdminSession,
      setAdminAuthenticated,
      logoutAdmin,
    ]
  );

  return <ContentContext.Provider value={value}>{children}</ContentContext.Provider>;
}

export function useContent() {
  const ctx = useContext(ContentContext);
  if (!ctx) throw new Error('useContent must be used inside ContentProvider');
  return ctx;
}
