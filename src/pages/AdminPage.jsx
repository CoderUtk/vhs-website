import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import Layout from '../components/Layout';
import MediaField from '../components/MediaField';
import { useContent } from '../context/ContentContext';
import { formatBytes } from '../utils/mediaTools';

const ADMIN_TABS = [
  { id: 'publications', label: 'आलेख एवं प्रकाशन', labelEn: 'Articles & Publications' },
  { id: 'newsletters', label: 'गूगल समूह न्यूज़लेटर', labelEn: 'Google Groups Newsletters' },
  { id: 'news', label: 'समाचार', labelEn: 'News' },
  { id: 'programs', label: 'कार्यक्रम', labelEn: 'Programs' },
  { id: 'rakshak', label: 'भाषा रक्षक', labelEn: 'Bhasha Rakshak' },
  { id: 'about', label: 'पदाधिकारी एवं परिचय', labelEn: 'Committee & About' },
  { id: 'gallery', label: 'अभिलेखागार एवं वीडियो', labelEn: 'Gallery & Videos' },
];

const SUB_TABS = {
  publications: [
    {
      path: 'library.books',
      label: 'पुस्तकें',
      prefix: 'book',
      titleKey: 'bookName',
      subtitleKey: 'author',
      fields: [
        { key: 'bookName', label: 'पुस्तक का नाम (Book Title)' },
        { key: 'author', label: 'लेखक (Author)' },
        { key: 'monthYear', label: 'माह / वर्ष (Month / Year)' },
        { key: 'coverImage', label: 'पुस्तक आवरण चित्र (Cover Image)', type: 'mediaImage' },
        { key: 'pdfUrl', label: 'पुस्तक PDF फ़ाइल (View-Only PDF)', type: 'mediaPdf', coverTarget: 'coverImage' },
      ],
    },
    {
      path: 'library.magazines',
      label: 'पत्रिकाएं',
      prefix: 'mag',
      titleKey: 'magazineName',
      subtitleKey: 'publisher',
      fields: [
        { key: 'magazineName', label: 'पत्रिका का नाम (Magazine Title)' },
        { key: 'publisher', label: 'प्रकाशन / संपादक (Publisher)' },
        { key: 'monthYear', label: 'माह / वर्ष (Month / Year)' },
        { key: 'coverImage', label: 'पत्रिका आवरण चित्र (Cover Image)', type: 'mediaImage' },
        { key: 'pdfUrl', label: 'पत्रिका PDF फ़ाइल (View-Only PDF)', type: 'mediaPdf', coverTarget: 'coverImage' },
      ],
    },
    {
      path: 'library.publishedWritings',
      label: 'प्रकाशित लेख',
      prefix: 'pub-art',
      titleKey: 'articleTitle',
      subtitleKey: 'publicationName',
      fields: [
        { key: 'articleTitle', label: 'प्रकाशित लेख (Article Title)' },
        { key: 'author', label: 'लेखक (Author)' },
        { key: 'publicationName', label: 'पुस्तक / पत्रिका का नाम (Publication)' },
        { key: 'monthYear', label: 'माह / वर्ष (Month / Year)' },
        { key: 'coverImage', label: 'आवरण चित्र (Cover Image, वैकल्पिक)', type: 'mediaImage' },
        { key: 'pdfUrl', label: 'लेख PDF फ़ाइल (View-Only PDF)', type: 'mediaPdf', coverTarget: 'coverImage' },
      ],
    },
    {
      path: 'latestArticles',
      label: 'नवीनतम आलेख',
      prefix: 'art',
      titleKey: 'subject',
      subtitleKey: 'author',
      fields: [
        { key: 'subject', label: 'विषय (Subject)' },
        { key: 'category', label: 'श्रेणी (Category)' },
        { key: 'author', label: 'लेखक का नाम (Author)' },
        { key: 'date', label: 'दिनांक (Date, वैकल्पिक)' },
        { key: 'title', label: 'आलेख शीर्षक (Article Title)' },
        { key: 'link', label: 'लिंक (URL या /path)' },
        { key: 'coverImage', label: 'आवरण / लेखक चित्र (Cover Image, वैकल्पिक)', type: 'mediaImage' },
        { key: 'pdfUrl', label: 'आलेख PDF फ़ाइल (View-Only PDF, वैकल्पिक)', type: 'mediaPdf', coverTarget: 'coverImage' },
        { key: 'content', label: 'पूर्ण आलेख पाठ (Full Article Body, वेबसाइट पर सीधे पढ़ने हेतु)', type: 'textarea', rows: 10 },
      ],
    },
    {
      path: 'publishedRepository',
      label: 'प्रकाशित आलेख भंडार',
      prefix: 'repo',
      titleKey: 'article',
      subtitleKey: 'author',
      fields: [
        { key: 'category', label: 'श्रेणी (Category)' },
        { key: 'author', label: 'लेखक (Author)' },
        { key: 'date', label: 'दिनांक (Date, वैकल्पिक)' },
        { key: 'article', label: 'लेख शीर्षक (Article Title)' },
        { key: 'link', label: 'लिंक (URL या /path)' },
        { key: 'coverImage', label: 'आवरण चित्र (Cover Image, वैकल्पिक)', type: 'mediaImage' },
        { key: 'pdfUrl', label: 'PDF फ़ाइल (View-Only PDF, वैकल्पिक)', type: 'mediaPdf', coverTarget: 'coverImage' },
        { key: 'content', label: 'पूर्ण आलेख पाठ (Full Article Body, वेबसाइट पर सीधे पढ़ने हेतु)', type: 'textarea', rows: 10 },
      ],
    },
  ],
  newsletters: [
    {
      path: 'issues',
      label: 'न्यूज़लेटर अंक',
      prefix: 'nl',
      titleKey: 'topic',
      subtitleKey: 'date',
      fields: [
        { key: 'issueNumber', label: 'अंक (Issue No.)' },
        { key: 'date', label: 'दिनांक (Date)' },
        { key: 'author', label: 'लेखक / प्रेषक (Author / Sender)' },
        { key: 'topic', label: 'विषय (Topic)' },
        { key: 'summary', label: 'सारांश (Summary)', type: 'textarea' },
        { key: 'coverImage', label: 'आवरण चित्र (Cover Image, वैकल्पिक)', type: 'mediaImage' },
        { key: 'pdfUrl', label: 'न्यूज़लेटर PDF फ़ाइल (View-Only PDF, वैकल्पिक)', type: 'mediaPdf', coverTarget: 'coverImage' },
        { key: 'content', label: 'पूर्ण आलेख पाठ (Full Article Body, ईमेल से कॉपी कर यहां पेस्ट करें)', type: 'textarea', rows: 10 },
        { key: 'url', label: 'गूगल समूह / अंक लिंक (URL)' },
      ],
    },
  ],
  news: [
    {
      path: 'newsItems',
      label: 'नवीनतम भाषा समाचार',
      prefix: 'news',
      titleKey: 'title',
      subtitleKey: 'tag',
      fields: [
        { key: 'tag', label: 'दिनांक / टैग (Date / Tag)' },
        { key: 'meta', label: 'श्रेणी (Category)' },
        { key: 'title', label: 'समाचार शीर्षक (Headline)' },
        { key: 'description', label: 'विवरण (Description)', type: 'textarea' },
        { key: 'link', label: 'लिंक (URL या /path)' },
      ],
    },
  ],
  programs: [
    {
      path: 'vhsPrograms',
      label: 'सम्मेलन कार्यक्रम',
      prefix: 'vhs',
      titleKey: 'title',
      subtitleKey: 'category',
      fields: [
        { key: 'category', label: 'तिथि व स्थान (Date & Place)' },
        { key: 'title', label: 'कार्यक्रम नाम (Program Title)' },
        { key: 'description', label: 'विषय एवं उद्देश्य (Summary)', type: 'textarea' },
        { key: 'participants', label: 'सहभागिता व सम्मान (Participants)', type: 'textarea' },
      ],
    },
    {
      path: 'indianLanguagePrograms',
      label: 'भारतीय भाषा कार्यक्रम',
      prefix: 'ind',
      titleKey: 'title',
      subtitleKey: 'category',
      fields: [
        { key: 'category', label: 'श्रेणी (Category)' },
        { key: 'title', label: 'कार्यक्रम नाम (Program Title)' },
        { key: 'description', label: 'विवरण (Description)', type: 'textarea' },
        { key: 'participants', label: 'सहभागी (Participants)' },
      ],
    },
  ],
  rakshak: [
    {
      path: 'profiles',
      label: 'भारत भाषा रक्षक परिचय',
      prefix: 'prof',
      titleKey: 'name',
      subtitleKey: 'category',
      fields: [
        { key: 'name', label: 'नाम (Name)' },
        { key: 'category', label: 'श्रेणी (Division)', type: 'divisionSelect' },
        { key: 'image', label: 'व्यक्तिगत छायाचित्र (Portrait Photo)', type: 'mediaImage' },
        { key: 'articleTitle', label: 'परिचय आलेख शीर्षक (Article Title)' },
        { key: 'articleLink', label: 'आलेख लिंक (URL या /path)' },
      ],
    },
  ],
  about: [
    {
      path: 'executiveCommittee',
      label: 'कार्य-समिति एवं पदाधिकारी',
      prefix: 'ec',
      titleKey: 'name',
      subtitleKey: 'role',
      fields: [
        { key: 'role', label: 'पद (Role)' },
        { key: 'name', label: 'नाम एवं विवरण (Name)' },
        { key: 'photo', label: 'पदाधिकारी छायाचित्र (Portrait Photo)', type: 'mediaImage' },
      ],
    },
  ],
  gallery: [
    {
      path: 'videos',
      label: 'यूट्यूब वीडियो',
      prefix: 'vid',
      titleKey: 'title',
      subtitleKey: 'date',
      fields: [
        { key: 'url', label: 'यूट्यूब लिंक या 11-अक्षर ID (YouTube URL / ID)', autoYouTube: true },
        { key: 'occasion', label: 'अवसर (Occasion)' },
        { key: 'date', label: 'दिनांक (Date)' },
        { key: 'location', label: 'स्थान (Location)' },
        { key: 'title', label: 'वीडियो शीर्षक (Title)' },
        { key: 'featured', label: 'मुख्य पृष्ठ व प्रमुख 6 में दिखाएं (Featured)', type: 'checkbox' },
      ],
    },
    {
      path: 'pressCuttings',
      label: 'प्रेस कतरन',
      prefix: 'cut',
      titleKey: 'headline',
      subtitleKey: 'category',
      fields: [
        { key: 'category', label: 'श्रेणी (Category)' },
        { key: 'headline', label: 'समाचार / आलेख शीर्षक (Headline)', type: 'textarea' },
        { key: 'pdfUrl', label: 'प्रेस कतरन PDF (View-Only PDF, वैकल्पिक)', type: 'mediaPdf' },
        { key: 'link', label: 'लिंक (URL या /path)' },
      ],
    },
    {
      path: 'photos',
      label: 'चित्र दीर्घा',
      prefix: 'gal',
      titleKey: 'title',
      subtitleKey: 'date',
      fields: [
        { key: 'category', label: 'श्रेणी (Category)' },
        { key: 'occasion', label: 'अवसर (Occasion)' },
        { key: 'date', label: 'दिनांक (Date)' },
        { key: 'location', label: 'स्थान (Location)' },
        { key: 'title', label: 'शीर्षक (Title)' },
        { key: 'caption', label: 'विवरण (Caption)' },
        { key: 'image', label: 'चित्र अपलोड / URL (Photo)', type: 'mediaImage' },
      ],
    },
  ],
};

function cloneData(val) {
  return JSON.parse(JSON.stringify(val));
}

function getAtPath(obj, path) {
  return path.split('.').reduce((acc, part) => (acc ? acc[part] : undefined), obj);
}

function setAtPath(obj, path, nextVal) {
  const parts = path.split('.');
  const copy = cloneData(obj);
  let cur = copy;
  for (let i = 0; i < parts.length - 1; i += 1) {
    if (!cur[parts[i]] || typeof cur[parts[i]] !== 'object') cur[parts[i]] = {};
    cur = cur[parts[i]];
  }
  cur[parts[parts.length - 1]] = nextVal;
  return copy;
}

function extractYouTubeId(input) {
  const raw = (input || '').trim();
  if (/^[a-zA-Z0-9_-]{11}$/.test(raw)) return raw;
  const match = raw.match(/(?:youtu\.be\/|[?&]v=|\/embed\/|\/shorts\/|\/live\/)([a-zA-Z0-9_-]{11})/);
  return match ? match[1] : '';
}

function buildEmptyItem(activeTab, subConfig, draft) {
  const base = { id: `${subConfig.prefix}-${Date.now()}` };
  for (const field of subConfig.fields) {
    base[field.key] = field.type === 'checkbox' ? true : '';
  }
  if (activeTab === 'rakshak') {
    const firstDiv = draft.divisions?.[0];
    if (firstDiv) {
      base.category = firstDiv.title;
      base.categoryId = firstDiv.id;
    }
    base.image = '/logo/Latest%20LOGO%20-%20small.jpg';
  }
  if (activeTab === 'gallery' && subConfig.path === 'photos') {
    base.width = 1280;
    base.height = 853;
    base.creditName = 'वैश्विक हिंदी सम्मेलन';
    base.creditUrl = '';
    base.license = '';
  }
  if (activeTab === 'gallery' && subConfig.path === 'videos') {
    base.videoId = '';
  }
  if (activeTab === 'newsletters' && draft.googleGroupUrl) {
    base.url = draft.googleGroupUrl;
  }
  return base;
}

export default function AdminPage() {
  const content = useContent();
  const [authLoading, setAuthLoading] = useState(true);
  const [authenticated, setAuthenticated] = useState(false);
  const [configured, setConfigured] = useState(true);
  const [password, setPassword] = useState('');
  const [loginError, setLoginError] = useState('');
  const [submittingLogin, setSubmittingLogin] = useState(false);

  const [activeTab, setActiveTab] = useState('publications');
  const [subTabIndex, setSubTabIndex] = useState(0);
  const [draft, setDraft] = useState(() => cloneData(content.publications));
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [dirty, setDirty] = useState(false);
  const [saving, setSaving] = useState(false);
  const [statusMessage, setStatusMessage] = useState(null);

  const [mediaState, setMediaState] = useState({
    usedBytes: 0,
    maxBytes: 1024 * 1024 * 1024,
    items: [],
  });
  const [mediaOpen, setMediaOpen] = useState(false);
  const [mediaBusy, setMediaBusy] = useState(false);

  const refreshMedia = useCallback(async () => {
    try {
      const res = await fetch('/api/admin/media', { cache: 'no-store' });
      if (!res.ok) return;
      const data = await res.json();
      if (data?.ok) {
        setMediaState({
          usedBytes: Number(data.usedBytes || 0),
          maxBytes: Number(data.maxBytes || 1024 * 1024 * 1024),
          items: Array.isArray(data.items) ? data.items : [],
        });
      }
    } catch {
      // Ignore transient network errors
    }
  }, []);

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const res = await fetch('/api/admin/session', { cache: 'no-store' });
        if (res.ok) {
          const data = await res.json();
          if (active) {
            const isAuthed = Boolean(data.authenticated);
            setAuthenticated(isAuthed);
            setConfigured(Boolean(data.configured));
            if (isAuthed) refreshMedia();
          }
        }
      } catch {
        // Ignore network errors cleanly
      } finally {
        if (active) setAuthLoading(false);
      }
    })();
    return () => {
      active = false;
    };
  }, [refreshMedia]);

  useEffect(() => {
    if (!dirty) {
      setDraft(cloneData(content[activeTab]));
    }
  }, [content, activeTab, dirty]);

  const handleSelectTab = (tabId) => {
    if (dirty && !window.confirm('वर्तमान बदलाव सहेजे नहीं गए हैं। बिना सहेजे अन्य विभाग खोलें?')) {
      return;
    }
    setActiveTab(tabId);
    setSubTabIndex(0);
    setSelectedIndex(0);
    setDirty(false);
    setStatusMessage(null);
    setDraft(cloneData(content[tabId]));
  };

  const handleSelectSubTab = (idx) => {
    setSubTabIndex(idx);
    setSelectedIndex(0);
  };

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoginError('');
    setSubmittingLogin(true);
    try {
      const res = await fetch('/api/admin/login', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-Requested-With': 'vhs-admin',
        },
        body: JSON.stringify({ password }),
      });
      const data = await res.json();
      if (!res.ok) {
        setLoginError(data?.error || 'लॉगिन विफल रहा।');
        return;
      }
      setAuthenticated(true);
      setPassword('');
      await Promise.all([content.refreshContent(), refreshMedia()]);
    } catch {
      setLoginError('सर्वर से संपर्क नहीं हो सका। कृपया पुनः प्रयास करें।');
    } finally {
      setSubmittingLogin(false);
    }
  };

  const handleLogout = async () => {
    try {
      await fetch('/api/admin/logout', {
        method: 'POST',
        headers: { 'X-Requested-With': 'vhs-admin' },
      });
    } finally {
      setAuthenticated(false);
      setDirty(false);
      setStatusMessage(null);
    }
  };

  const updateDraft = (updater) => {
    setDraft((prev) => (typeof updater === 'function' ? updater(prev) : updater));
    setDirty(true);
    setStatusMessage(null);
  };

  const subTabs = SUB_TABS[activeTab];
  const activeSubTab = subTabs[subTabIndex] || subTabs[0];
  const currentList = getAtPath(draft, activeSubTab.path) || [];
  const activeItem = currentList[selectedIndex] || null;

  const handleAddItem = () => {
    const newItem = buildEmptyItem(activeTab, activeSubTab, draft);
    updateDraft((prev) => {
      const prevList = getAtPath(prev, activeSubTab.path) || [];
      return setAtPath(prev, activeSubTab.path, [newItem, ...prevList]);
    });
    setSelectedIndex(0);
  };

  const handleDeleteItem = (idx) => {
    updateDraft((prev) => {
      const prevList = getAtPath(prev, activeSubTab.path) || [];
      const nextList = prevList.filter((_, i) => i !== idx);
      return setAtPath(prev, activeSubTab.path, nextList);
    });
    setSelectedIndex((prevIdx) => Math.max(0, prevIdx >= idx ? prevIdx - 1 : prevIdx));
  };

  const handleMoveItem = (idx, dir) => {
    const target = idx + dir;
    if (target < 0 || target >= currentList.length) return;
    updateDraft((prev) => {
      const prevList = [...(getAtPath(prev, activeSubTab.path) || [])];
      const [moved] = prevList.splice(idx, 1);
      prevList.splice(target, 0, moved);
      return setAtPath(prev, activeSubTab.path, prevList);
    });
    setSelectedIndex(target);
  };

  const handleItemFieldChange = (fieldKey, rawVal, fieldMeta = null) => {
    updateDraft((prev) => {
      const prevList = [...(getAtPath(prev, activeSubTab.path) || [])];
      const existing = { ...prevList[selectedIndex] };
      existing[fieldKey] = rawVal;
      if (fieldMeta?.type === 'divisionSelect' && Array.isArray(prev.divisions)) {
        const match = prev.divisions.find((d) => d.title === rawVal);
        if (match) existing.categoryId = match.id;
      }
      if (fieldMeta?.autoYouTube) {
        const ytId = extractYouTubeId(rawVal);
        if (ytId) {
          existing.videoId = ytId;
          existing.url = `https://www.youtube.com/watch?v=${ytId}`;
        }
      }
      prevList[selectedIndex] = existing;
      return setAtPath(prev, activeSubTab.path, prevList);
    });
  };

  const handleSaveSection = async () => {
    setSaving(true);
    setStatusMessage(null);
    try {
      const res = await fetch(`/api/admin/content/${activeTab}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'X-Requested-With': 'vhs-admin',
        },
        body: JSON.stringify(draft),
      });
      const data = await res.json();
      if (res.status === 401) {
        setAuthenticated(false);
        setLoginError('सत्र समाप्त हो गया। कृपया पुनः लॉगिन करें।');
        return;
      }
      if (!res.ok) {
        setStatusMessage({ type: 'error', text: data?.error || 'सहेजने में त्रुटि हुई।' });
        return;
      }
      setDirty(false);
      await Promise.all([content.refreshContent(), refreshMedia()]);
      setStatusMessage({
        type: 'success',
        text: 'परिवर्तन सफलतापूर्वक सहेजे गए और वेबसाइट पर लाइव प्रकाशित हो गए। (Saved & Published Live)',
      });
    } catch {
      setStatusMessage({ type: 'error', text: 'नेटवर्क त्रुटि: सर्वर से संपर्क नहीं हो सका।' });
    } finally {
      setSaving(false);
    }
  };

  const handleResetSection = async () => {
    if (!window.confirm('क्या आप इस अनुभाग को मूल डिफ़ॉल्ट डेटा पर पुनर्स्थापित करना चाहते हैं?')) {
      return;
    }
    setSaving(true);
    setStatusMessage(null);
    try {
      const res = await fetch(`/api/admin/content/${activeTab}`, {
        method: 'DELETE',
        headers: { 'X-Requested-With': 'vhs-admin' },
      });
      if (!res.ok) {
        setStatusMessage({ type: 'error', text: 'पुनर्स्थापना विफल रही।' });
        return;
      }
      setDirty(false);
      setSelectedIndex(0);
      await Promise.all([content.refreshContent(), refreshMedia()]);
      setDraft(cloneData(content.defaults[activeTab]));
      setStatusMessage({
        type: 'success',
        text: 'मूल डिफ़ॉल्ट डेटा पुनर्स्थापित किया गया। (Restored Default Data)',
      });
    } catch {
      setStatusMessage({ type: 'error', text: 'नेटवर्क त्रुटि: सर्वर से संपर्क नहीं हो सका।' });
    } finally {
      setSaving(false);
    }
  };

  const handleCleanupUnusedMedia = async () => {
    setMediaBusy(true);
    setStatusMessage(null);
    try {
      const res = await fetch('/api/admin/media/cleanup', {
        method: 'POST',
        headers: { 'X-Requested-With': 'vhs-admin' },
      });
      const data = await res.json();
      if (!res.ok || !data?.ok) {
        setStatusMessage({ type: 'error', text: data?.error || 'सफाई विफल रही।' });
        return;
      }
      await refreshMedia();
      setStatusMessage({
        type: 'success',
        text: `${data.deletedCount} अनुपयोगी फ़ाइलें हटाई गईं (${formatBytes(data.freedBytes)} मुक्त)।`,
      });
    } catch {
      setStatusMessage({ type: 'error', text: 'नेटवर्क त्रुटि: मीडिया सफाई नहीं हो सकी।' });
    } finally {
      setMediaBusy(false);
    }
  };

  const handleDeleteMediaItem = async (key) => {
    if (!window.confirm('यह फ़ाइल R2 भंडारण से स्थायी रूप से हटाई जाएगी। आगे बढ़ें?')) return;
    setMediaBusy(true);
    try {
      const res = await fetch(`/api/admin/media/${key}`, {
        method: 'DELETE',
        headers: { 'X-Requested-With': 'vhs-admin' },
      });
      if (res.ok) await refreshMedia();
    } finally {
      setMediaBusy(false);
    }
  };

  const usedPercent = Math.min(100, (mediaState.usedBytes / (mediaState.maxBytes || 1)) * 100);
  const unusedCount = mediaState.items.filter((i) => !i.inUse).length;

  return (
    <Layout>
      <section className="hero hero--banner" aria-labelledby="admin-title">
        <div className="container">
          <div className="hero-copy">
            <h1 id="admin-title">
              व्यवस्थापक सामग्री प्रबंधन{' '}
              <span className="head-en" lang="en" translate="no">
                Admin Login &amp; Live Content Manager
              </span>
            </h1>
            <p className="lead">
              लेख, पुस्तक आवरण, व्यक्ति छायाचित्र, PDF प्रलेख, गूगल समूह न्यूज़लेटर, समाचार, कार्यक्रम एवं वीडियो दीर्घा को सीधे ऑनलाइन जोड़ें व संपादित करें।
            </p>
          </div>
        </div>
      </section>

      <section className="section--roomy" aria-label="व्यवस्थापक कार्यपटल">
        <div className="container">
          {authLoading ? (
            <div className="admin-card">
              <p>सत्र की जांच हो रही है…</p>
            </div>
          ) : !authenticated ? (
            <div className="admin-card" style={{ maxWidth: '520px' }}>
              <h2 style={{ fontSize: 'var(--text-xl)' }}>
                व्यवस्थापक लॉगिन{' '}
                <span className="head-en" lang="en" translate="no">
                  Administrator Sign In
                </span>
              </h2>
              {!configured && (
                <div className="admin-status admin-status--error" style={{ marginTop: 'var(--space-md)' }}>
                  ADMIN_PASSWORD सर्वर पर सेट नहीं है। कृपया Cloudflare Worker secret या .dev.vars कॉन्फ़िगर करें।
                </div>
              )}
              <form className="admin-form" onSubmit={handleLogin} style={{ marginTop: 'var(--space-lg)' }}>
                <div className="admin-field">
                  <label htmlFor="admin-password-input">
                    व्यवस्थापक पासवर्ड (Admin Password)
                  </label>
                  <input
                    id="admin-password-input"
                    name="password"
                    type="password"
                    autoComplete="current-password"
                    required
                    className="admin-input"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="पासवर्ड दर्ज करें"
                  />
                </div>
                {loginError && (
                  <div className="admin-status admin-status--error" role="alert">
                    {loginError}
                  </div>
                )}
                <div className="hero-actions">
                  <button className="btn btn--primary" type="submit" disabled={submittingLogin}>
                    {submittingLogin ? 'लॉगिन हो रहा है…' : 'लॉगिन करें (Sign In)'}
                  </button>
                  <Link className="btn" to="/">मुख्य पृष्ठ पर लौटें</Link>
                </div>
              </form>
            </div>
          ) : (
            <div>
              <div className="admin-toolbar">
                <div>
                  <strong>सक्रिय व्यवस्थापक सत्र (Active Admin Session)</strong>
                  {dirty && <span className="admin-dirty"> (सहेजना शेष / Unsaved changes)</span>}
                </div>
                <div className="hero-actions">
                  {content.customizedKeys[activeTab] && (
                    <button
                      type="button"
                      className="btn"
                      onClick={handleResetSection}
                      disabled={saving}
                    >
                      मूल डेटा पुनर्स्थापित करें
                    </button>
                  )}
                  <button
                    type="button"
                    className="btn btn--primary"
                    onClick={handleSaveSection}
                    disabled={saving}
                  >
                    {saving ? 'सहेजा जा रहा है…' : 'सहेजें और प्रकाशित करें (Save & Publish)'}
                  </button>
                  <button type="button" className="btn" onClick={handleLogout}>
                    लॉगआउट (Sign Out)
                  </button>
                </div>
              </div>

              <div className="admin-card" style={{ marginBottom: 'var(--space-lg)' }}>
                <div className="media-quota-head">
                  <div>
                    <strong>R2 मीडिया भंडारण सीमा (Hard 1 GB Cap): </strong>
                    <span className="num">
                      {formatBytes(mediaState.usedBytes)} / 1024 MB ({usedPercent.toFixed(1)}%)
                    </span>
                  </div>
                  <div className="hero-actions" style={{ paddingTop: 0 }}>
                    {unusedCount > 0 && (
                      <button
                        type="button"
                        className="btn"
                        disabled={mediaBusy}
                        onClick={handleCleanupUnusedMedia}
                      >
                        अनुपयोगी फ़ाइलें हटाएं ({unusedCount})
                      </button>
                    )}
                    <button
                      type="button"
                      className="btn"
                      onClick={() => setMediaOpen((prev) => !prev)}
                    >
                      {mediaOpen ? 'मीडिया सूची बंद करें' : `सभी अपलोड फ़ाइलें (${mediaState.items.length})`}
                    </button>
                  </div>
                </div>
                <div className="media-quota-track" aria-label="भंडारण उपयोग प्रतिशत">
                  <div className="media-quota-fill" style={{ width: `${Math.max(1, usedPercent)}%` }} />
                </div>

                {mediaOpen && (
                  <div className="table-wrap" style={{ marginTop: 'var(--space-md)' }}>
                    <table className="ledger-table">
                      <thead>
                        <tr>
                          <th>फ़ाइल नाम</th>
                          <th>प्रकार</th>
                          <th>आकार</th>
                          <th>स्थिति</th>
                          <th>क्रिया</th>
                        </tr>
                      </thead>
                      <tbody>
                        {mediaState.items.map((item) => (
                          <tr key={item.key}>
                            <td>{item.filename}</td>
                            <td>{item.kind === 'pdf' ? 'PDF' : 'चित्र'}</td>
                            <td className="num">{formatBytes(item.sizeBytes)}</td>
                            <td>{item.inUse ? 'उपयोग में' : 'अनुपयोगी'}</td>
                            <td>
                              <button
                                type="button"
                                className="table-action admin-delete-btn"
                                disabled={mediaBusy}
                                onClick={() => handleDeleteMediaItem(item.key)}
                              >
                                हटाएं
                              </button>
                            </td>
                          </tr>
                        ))}
                        {!mediaState.items.length && (
                          <tr>
                            <td colSpan={5}>अभी कोई मीडिया फ़ाइल अपलोड नहीं है।</td>
                          </tr>
                        )}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>

              {statusMessage && (
                <div
                  className={`admin-status ${statusMessage.type === 'error' ? 'admin-status--error' : 'admin-status--success'}`}
                  role="status"
                  style={{ marginBottom: 'var(--space-lg)' }}
                >
                  {statusMessage.text}
                </div>
              )}

              <div className="seg" role="tablist" aria-label="सामग्री अनुभाग">
                {ADMIN_TABS.map((tab) => (
                  <button
                    key={tab.id}
                    type="button"
                    role="tab"
                    className="tab"
                    aria-selected={activeTab === tab.id}
                    onClick={() => handleSelectTab(tab.id)}
                  >
                    {tab.label} ({tab.labelEn})
                  </button>
                ))}
              </div>

              {activeTab === 'publications' && (
                <div className="admin-card" style={{ marginBottom: 'var(--space-lg)' }}>
                  <div className="admin-field">
                    <label htmlFor="pub-cat-slot">पुस्तकालय संदर्भ / ISBN सूचना (Library Note)</label>
                    <input
                      id="pub-cat-slot"
                      className="admin-input"
                      type="text"
                      value={draft.bookCatalogueSlot || ''}
                      onChange={(e) =>
                        updateDraft((prev) => ({ ...prev, bookCatalogueSlot: e.target.value }))
                      }
                    />
                  </div>
                </div>
              )}

              {activeTab === 'newsletters' && (
                <div className="admin-card" style={{ marginBottom: 'var(--space-lg)' }}>
                  <div className="grid-2">
                    <div className="admin-field">
                      <label htmlFor="nl-group-url">गूगल समूह लिंक (Google Group URL)</label>
                      <input
                        id="nl-group-url"
                        className="admin-input"
                        type="url"
                        value={draft.googleGroupUrl || ''}
                        onChange={(e) =>
                          updateDraft((prev) => ({ ...prev, googleGroupUrl: e.target.value }))
                        }
                      />
                    </div>
                    <div className="admin-field">
                      <label htmlFor="nl-sub-email">सदस्यता ईमेल (Subscribe Email, वैकल्पिक)</label>
                      <input
                        id="nl-sub-email"
                        className="admin-input"
                        type="text"
                        value={draft.subscribeEmail || ''}
                        onChange={(e) =>
                          updateDraft((prev) => ({ ...prev, subscribeEmail: e.target.value }))
                        }
                      />
                    </div>
                  </div>
                  <div className="grid-2" style={{ marginTop: 'var(--space-md)' }}>
                    <div className="admin-field">
                      <label htmlFor="nl-members">सदस्य संख्या लेबल (Member Count Label)</label>
                      <input
                        id="nl-members"
                        className="admin-input"
                        type="text"
                        value={draft.memberCountLabel || ''}
                        onChange={(e) =>
                          updateDraft((prev) => ({ ...prev, memberCountLabel: e.target.value }))
                        }
                      />
                    </div>
                    <div className="admin-field">
                      <label htmlFor="nl-desc">समूह विवरण (Group Description)</label>
                      <textarea
                        id="nl-desc"
                        className="admin-textarea"
                        rows={2}
                        value={draft.groupDescription || ''}
                        onChange={(e) =>
                          updateDraft((prev) => ({ ...prev, groupDescription: e.target.value }))
                        }
                      />
                    </div>
                  </div>
                </div>
              )}

              {activeTab === 'programs' && (
                <div className="admin-card" style={{ marginBottom: 'var(--space-lg)' }}>
                  <div className="admin-field">
                    <label htmlFor="prog-sched-slot">आगामी कार्यक्रम सूचना (Upcoming Schedule Note)</label>
                    <input
                      id="prog-sched-slot"
                      className="admin-input"
                      type="text"
                      value={draft.scheduleSlot || ''}
                      onChange={(e) =>
                        updateDraft((prev) => ({ ...prev, scheduleSlot: e.target.value }))
                      }
                    />
                  </div>
                </div>
              )}

              {activeTab === 'about' && (
                <div className="admin-card" style={{ marginBottom: 'var(--space-lg)' }}>
                  <div className="grid-2">
                    <div className="admin-field">
                      <label htmlFor="about-founded">स्थापना विवरण (Founded)</label>
                      <input
                        id="about-founded"
                        className="admin-input"
                        type="text"
                        value={draft.founded || ''}
                        onChange={(e) =>
                          updateDraft((prev) => ({ ...prev, founded: e.target.value }))
                        }
                      />
                    </div>
                    <div className="admin-field">
                      <label htmlFor="about-community">सदस्य समुदाय (Community)</label>
                      <input
                        id="about-community"
                        className="admin-input"
                        type="text"
                        value={draft.community || ''}
                        onChange={(e) =>
                          updateDraft((prev) => ({ ...prev, community: e.target.value }))
                        }
                      />
                    </div>
                  </div>
                </div>
              )}

              {subTabs.length > 1 && (
                <div className="seg" role="tablist" aria-label="उप-अनुभाग">
                  {subTabs.map((sub, idx) => (
                    <button
                      key={sub.path}
                      type="button"
                      role="tab"
                      className="tab"
                      aria-selected={subTabIndex === idx}
                      onClick={() => handleSelectSubTab(idx)}
                    >
                      {sub.label}
                    </button>
                  ))}
                </div>
              )}

              <div className="admin-workspace">
                <div className="admin-card">
                  <div className="admin-list-head">
                    <h3>{activeSubTab.label} ({currentList.length})</h3>
                    <button type="button" className="btn btn--primary" onClick={handleAddItem}>
                      + नई प्रविष्टि जोड़ें (Add New)
                    </button>
                  </div>

                  <div className="admin-item-list">
                    {currentList.map((item, idx) => (
                      <div
                        key={item.id || idx}
                        className={`admin-item-row${idx === selectedIndex ? ' is-selected' : ''}`}
                      >
                        <button
                          type="button"
                          className="admin-item-select"
                          onClick={() => setSelectedIndex(idx)}
                        >
                          <strong>{item[activeSubTab.titleKey] || '(शीर्षक रिक्त)'}</strong>
                          <span className="muted">{item[activeSubTab.subtitleKey] || ''}</span>
                        </button>
                        <div className="admin-row-actions">
                          <button
                            type="button"
                            className="table-action"
                            onClick={() => handleMoveItem(idx, -1)}
                            disabled={idx === 0}
                            aria-label="ऊपर ले जाएं"
                          >
                            ऊपर
                          </button>
                          <button
                            type="button"
                            className="table-action"
                            onClick={() => handleMoveItem(idx, 1)}
                            disabled={idx === currentList.length - 1}
                            aria-label="नीचे ले जाएं"
                          >
                            नीचे
                          </button>
                          <button
                            type="button"
                            className="table-action admin-delete-btn"
                            onClick={() => handleDeleteItem(idx)}
                            aria-label="हटाएं"
                          >
                            हटाएं
                          </button>
                        </div>
                      </div>
                    ))}
                    {!currentList.length && (
                      <p className="muted">इस सूची में कोई प्रविष्टि नहीं है। नई प्रविष्टि जोड़ें।</p>
                    )}
                  </div>
                </div>

                <div className="admin-card">
                  <h3>संपादन प्रपत्र (Edit Selected Item)</h3>
                  {activeItem ? (
                    <div className="admin-form" style={{ marginTop: 'var(--space-md)' }}>
                      {activeSubTab.fields.map((field) => {
                        const inputId = `field-${activeSubTab.path}-${field.key}`;
                        const value = activeItem[field.key] ?? '';
                        if (field.type === 'mediaImage' || field.type === 'mediaPdf') {
                          return (
                            <MediaField
                              key={field.key}
                              id={inputId}
                              label={field.label}
                              type={field.type === 'mediaPdf' ? 'pdf' : 'image'}
                              value={value}
                              mediaItems={mediaState.items}
                              onUploaded={refreshMedia}
                              onChange={(nextUrl) => handleItemFieldChange(field.key, nextUrl, field)}
                              onExtractCover={
                                field.coverTarget
                                  ? (coverUrl) => handleItemFieldChange(field.coverTarget, coverUrl)
                                  : undefined
                              }
                            />
                          );
                        }
                        if (field.type === 'checkbox') {
                          return (
                            <label key={field.key} className="admin-checkbox" htmlFor={inputId}>
                              <input
                                id={inputId}
                                type="checkbox"
                                checked={Boolean(value)}
                                onChange={(e) => handleItemFieldChange(field.key, e.target.checked, field)}
                              />
                              <span>{field.label}</span>
                            </label>
                          );
                        }
                        if (field.type === 'divisionSelect') {
                          return (
                            <div className="admin-field" key={field.key}>
                              <label htmlFor={inputId}>{field.label}</label>
                              <select
                                id={inputId}
                                className="admin-select"
                                value={value}
                                onChange={(e) => handleItemFieldChange(field.key, e.target.value, field)}
                              >
                                {(draft.divisions || []).map((d) => (
                                  <option key={d.id} value={d.title}>
                                    {d.title}
                                  </option>
                                ))}
                              </select>
                            </div>
                          );
                        }
                        if (field.type === 'textarea') {
                          return (
                            <div className="admin-field" key={field.key}>
                              <label htmlFor={inputId}>{field.label}</label>
                              <textarea
                                id={inputId}
                                className="admin-textarea"
                                rows={field.rows || 3}
                                value={value}
                                onChange={(e) => handleItemFieldChange(field.key, e.target.value, field)}
                              />
                            </div>
                          );
                        }
                        return (
                          <div className="admin-field" key={field.key}>
                            <label htmlFor={inputId}>{field.label}</label>
                            <input
                              id={inputId}
                              className="admin-input"
                              type="text"
                              value={value}
                              onChange={(e) => handleItemFieldChange(field.key, e.target.value, field)}
                            />
                            {field.autoYouTube && activeItem.videoId && (
                              <span className="muted" style={{ fontSize: 'var(--text-xs)' }}>
                                वीडियो ID: {activeItem.videoId}
                              </span>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  ) : (
                    <p className="muted" style={{ marginTop: 'var(--space-md)' }}>
                      बाएं पैनल से किसी प्रविष्टि का चयन करें या नई प्रविष्टि जोड़ें।
                    </p>
                  )}
                </div>
              </div>

              {activeTab === 'about' && (
                <div className="admin-card" style={{ marginTop: 'var(--space-xl)' }}>
                  <h3>मंडल एवं समन्वयक विवरण (Mandals &amp; Coordinators)</h3>
                  <div className="admin-form" style={{ marginTop: 'var(--space-md)' }}>
                    <div className="admin-field">
                      <label htmlFor="about-mentors">मार्गदर्शक मंडल (Mentors)</label>
                      <textarea
                        id="about-mentors"
                        className="admin-textarea"
                        rows={2}
                        value={draft.mentors || ''}
                        onChange={(e) => updateDraft((prev) => ({ ...prev, mentors: e.target.value }))}
                      />
                    </div>
                    <div className="admin-field">
                      <label htmlFor="about-advisors">सलाहकार मंडल (Advisors)</label>
                      <textarea
                        id="about-advisors"
                        className="admin-textarea"
                        rows={2}
                        value={draft.advisors || ''}
                        onChange={(e) => updateDraft((prev) => ({ ...prev, advisors: e.target.value }))}
                      />
                    </div>
                    <div className="admin-field">
                      <label htmlFor="about-global">वैश्विक समन्वयक (Global Coordinators)</label>
                      <textarea
                        id="about-global"
                        className="admin-textarea"
                        rows={2}
                        value={draft.globalCoordinators || ''}
                        onChange={(e) =>
                          updateDraft((prev) => ({ ...prev, globalCoordinators: e.target.value }))
                        }
                      />
                    </div>
                    <div className="admin-field">
                      <label htmlFor="about-national">राष्ट्रीय समन्वयक (National Coordinators)</label>
                      <textarea
                        id="about-national"
                        className="admin-textarea"
                        rows={2}
                        value={draft.nationalCoordinators || ''}
                        onChange={(e) =>
                          updateDraft((prev) => ({ ...prev, nationalCoordinators: e.target.value }))
                        }
                      />
                    </div>
                  </div>
                </div>
              )}

              {activeTab === 'news' && draft.seviSpotlight && (
                <div className="admin-card" style={{ marginTop: 'var(--space-xl)' }}>
                  <h3>मुख्य पृष्ठ: भाषा सेवी विशेष अनुभाग (Spotlight Section)</h3>
                  <div className="admin-form" style={{ marginTop: 'var(--space-md)' }}>
                    <div className="admin-field">
                      <label htmlFor="sevi-sp-title">शीर्षक (Title)</label>
                      <input
                        id="sevi-sp-title"
                        className="admin-input"
                        type="text"
                        value={draft.seviSpotlight.title || ''}
                        onChange={(e) =>
                          updateDraft((prev) => ({
                            ...prev,
                            seviSpotlight: { ...prev.seviSpotlight, title: e.target.value },
                          }))
                        }
                      />
                    </div>
                    <div className="admin-field">
                      <label htmlFor="sevi-sp-lead">उप-शीर्षक (Lead)</label>
                      <textarea
                        id="sevi-sp-lead"
                        className="admin-textarea"
                        rows={2}
                        value={draft.seviSpotlight.lead || ''}
                        onChange={(e) =>
                          updateDraft((prev) => ({
                            ...prev,
                            seviSpotlight: { ...prev.seviSpotlight, lead: e.target.value },
                          }))
                        }
                      />
                    </div>
                    <div className="admin-field">
                      <label htmlFor="sevi-sp-body">विस्तृत पाठ (Body)</label>
                      <textarea
                        id="sevi-sp-body"
                        className="admin-textarea"
                        rows={3}
                        value={draft.seviSpotlight.body || ''}
                        onChange={(e) =>
                          updateDraft((prev) => ({
                            ...prev,
                            seviSpotlight: { ...prev.seviSpotlight, body: e.target.value },
                          }))
                        }
                      />
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </section>
    </Layout>
  );
}
