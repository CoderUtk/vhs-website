import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import defaultPublications from '../data/publications.json';
import defaultNews from '../data/news.json';
import defaultPrograms from '../data/programs.json';
import defaultRakshak from '../data/rakshak.json';
import defaultGallery from '../data/gallery.json';
import defaultNewsletters from '../data/newsletters.json';
import defaultAbout from '../data/about.json';

const DEFAULTS = {
  publications: defaultPublications,
  news: defaultNews,
  programs: defaultPrograms,
  rakshak: defaultRakshak,
  gallery: defaultGallery,
  newsletters: defaultNewsletters,
  about: defaultAbout,
};

const ContentContext = createContext(null);

export function ContentProvider({ children }) {
  const [sections, setSections] = useState(DEFAULTS);
  const [customizedKeys, setCustomizedKeys] = useState({});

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
          next[key] = data.sections[key];
          nextCustom[key] = data.updatedAt?.[key] || true;
        }
      }
      setSections(next);
      setCustomizedKeys(nextCustom);
    } catch {
      // Static bundled defaults remain active if /api/content is unreachable
    }
  }, []);

  useEffect(() => {
    refreshContent();
  }, [refreshContent]);

  const value = useMemo(
    () => ({
      ...sections,
      defaults: DEFAULTS,
      customizedKeys,
      refreshContent,
    }),
    [sections, customizedKeys, refreshContent]
  );

  return <ContentContext.Provider value={value}>{children}</ContentContext.Provider>;
}

export function useContent() {
  const ctx = useContext(ContentContext);
  if (!ctx) throw new Error('useContent must be used inside ContentProvider');
  return ctx;
}
