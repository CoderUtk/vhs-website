import { useCallback, useEffect, useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  Add01Icon,
  Archive01Icon,
  ArrowDown01Icon,
  ArrowLeft01Icon,
  ArrowUp01Icon,
  BookOpen01Icon,
  Calendar03Icon,
  CleanIcon,
  Delete02Icon,
  Edit02Icon,
  FloppyDiskIcon,
  FolderLibraryIcon,
  HardDriveIcon,
  Home01Icon,
  LockPasswordIcon,
  Login01Icon,
  Mail01Icon,
  NewspaperIcon,
  RefreshIcon,
  Shield01Icon,
  UserGroupIcon,
} from '@hugeicons/core-free-icons';
import Layout from '../components/Layout';
import MediaField from '../components/MediaField';
import CategoryField from '../components/CategoryField';
import { SectionIcon, ThemeIcon } from '../components/ThemeIcon';
import { useContent } from '../context/ContentContext';
import { formatBytes } from '../utils/mediaTools';

const ADMIN_TABS = [
  {
    id: 'site',
    label: 'मुख्य पृष्ठ, संपर्क व लिंक',
    labelEn: 'Home, Contact & Links',
    desc: 'मुख्य शीर्षक, फोटो, संगठन संपर्क, यूट्यूब एवं विकिपीडिया लिंक संपादित करें।',
    icon: Home01Icon,
    getCount: () => 'मुख्य पृष्ठ व संपर्क',
  },
  {
    id: 'publications',
    label: 'आलेख एवं प्रकाशन',
    labelEn: 'Articles, Books & Library',
    desc: 'पुस्तकें, पत्रिकाएं, प्रकाशित लेख, नवीनतम आलेख, PDF एवं आवरण जोड़ें।',
    icon: BookOpen01Icon,
    getCount: (c) =>
      `${(c.publications?.library?.books?.length || 0) + (c.publications?.latestArticles?.length || 0)}+ प्रविष्टियां`,
  },
  {
    id: 'newsletters',
    label: 'गूगल समूह न्यूज़लेटर',
    labelEn: 'Google Groups Newsletters',
    desc: 'ई-संगोष्ठी व मासिक न्यूज़लेटर अंक, पूर्ण पाठ, PDF तथा समूह लिंक।',
    icon: Mail01Icon,
    getCount: (c) => `${c.newsletters?.issues?.length || 0} अंक`,
  },
  {
    id: 'news',
    label: 'समाचार व विशेष अनुभाग',
    labelEn: 'News & Spotlight',
    desc: 'मुख्य पृष्ठ के भाषा समाचार एवं "भारतीय भाषा सेवी समाचारों में" अनुभाग।',
    icon: NewspaperIcon,
    getCount: (c) => `${c.news?.newsItems?.length || 0} समाचार`,
  },
  {
    id: 'programs',
    label: 'भाषा कार्यक्रम',
    labelEn: 'Conferences & Programs',
    desc: 'वैश्विक हिंदी सम्मेलन तथा भारतीय भाषाओं के कार्यक्रम जोड़ें व बदलें।',
    icon: Calendar03Icon,
    getCount: (c) =>
      `${(c.programs?.vhsPrograms?.length || 0) + (c.programs?.indianLanguagePrograms?.length || 0)} कार्यक्रम`,
  },
  {
    id: 'rakshak',
    label: 'भारतीय भाषा रक्षक',
    labelEn: 'Language Guardians',
    desc: 'छहों सम्मान प्रभाग एवं भारत भाषा रक्षक परिचय व छायाचित्र।',
    icon: Shield01Icon,
    getCount: (c) => `${c.rakshak?.profiles?.length || 0} परिचय`,
  },
  {
    id: 'about',
    label: 'हमारे बारे में व पदाधिकारी',
    labelEn: 'About, Pillars & Committee',
    desc: 'संकल्प, चार आधार, कार्य-समिति पदाधिकारी फोटो, मंडल एवं स्मृति सम्मान।',
    icon: UserGroupIcon,
    getCount: (c) => `${c.about?.executiveCommittee?.length || 0} पदाधिकारी`,
  },
  {
    id: 'gallery',
    label: 'अभिलेखागार, चित्र व वीडियो',
    labelEn: 'Archives, Press & Videos',
    desc: 'यूट्यूब वीडियो, समाचार पत्र कतरन (PDF सहित) एवं चित्र दीर्घा।',
    icon: Archive01Icon,
    getCount: (c) =>
      `${(c.gallery?.photos?.length || 0) + (c.gallery?.videos?.length || 0)} चित्र व वीडियो`,
  },
];

const SUB_TABS = {
  publications: [
    {
      path: 'library.books',
      label: 'पुस्तकें',
      labelEn: 'Books',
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
      labelEn: 'Magazines',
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
      labelEn: 'Published Writings',
      prefix: 'pub-art',
      titleKey: 'articleTitle',
      subtitleKey: 'publicationName',
      fields: [
        { key: 'articleTitle', label: 'प्रकाशित लेख (Article Title)' },
        { key: 'author', label: 'लेखक (Author)' },
        { key: 'publicationName', label: 'पुस्तक / पत्रिका का नाम (Publication)' },
        { key: 'monthYear', label: 'माह / वर्ष (Month / Year)' },
        { key: 'coverImage', label: 'आवरण चित्र (Cover Image, Optional)', type: 'mediaImage' },
        { key: 'pdfUrl', label: 'लेख PDF फ़ाइल (View-Only PDF)', type: 'mediaPdf', coverTarget: 'coverImage' },
      ],
    },
    {
      path: 'latestArticles',
      label: 'नवीनतम आलेख',
      labelEn: 'Latest Articles',
      prefix: 'art',
      titleKey: 'subject',
      subtitleKey: 'author',
      fields: [
        { key: 'subject', label: 'विषय (Subject)' },
        { key: 'category', label: 'श्रेणी (Category)', type: 'categorySelect', catKey: 'latestArticles' },
        { key: 'author', label: 'लेखक का नाम (Author)' },
        { key: 'date', label: 'दिनांक (Date, Optional)' },
        { key: 'title', label: 'आलेख शीर्षक (Article Title)' },
        { key: 'link', label: 'लिंक (URL or /path)' },
        { key: 'coverImage', label: 'आवरण / लेखक चित्र (Cover Image, Optional)', type: 'mediaImage' },
        { key: 'pdfUrl', label: 'आलेख PDF फ़ाइल (View-Only PDF, Optional)', type: 'mediaPdf', coverTarget: 'coverImage' },
        { key: 'content', label: 'पूर्ण आलेख पाठ (Full Article Body for on-site reader)', type: 'textarea', rows: 10 },
      ],
    },
    {
      path: 'publishedRepository',
      label: 'प्रकाशित आलेख भंडार',
      labelEn: 'Published Repository',
      prefix: 'repo',
      titleKey: 'article',
      subtitleKey: 'author',
      fields: [
        { key: 'category', label: 'श्रेणी (Category)', type: 'categorySelect', catKey: 'publishedRepository' },
        { key: 'author', label: 'लेखक (Author)' },
        { key: 'date', label: 'दिनांक (Date, Optional)' },
        { key: 'article', label: 'लेख शीर्षक (Article Title)' },
        { key: 'link', label: 'लिंक (URL or /path)' },
        { key: 'coverImage', label: 'आवरण चित्र (Cover Image, Optional)', type: 'mediaImage' },
        { key: 'pdfUrl', label: 'PDF फ़ाइल (View-Only PDF, Optional)', type: 'mediaPdf', coverTarget: 'coverImage' },
        { key: 'content', label: 'पूर्ण आलेख पाठ (Full Article Body for on-site reader)', type: 'textarea', rows: 10 },
      ],
    },
  ],
  newsletters: [
    {
      path: 'issues',
      label: 'न्यूज़लेटर अंक',
      labelEn: 'Newsletter Issues',
      prefix: 'nl',
      titleKey: 'topic',
      subtitleKey: 'date',
      fields: [
        { key: 'issueNumber', label: 'अंक (Issue No.)' },
        { key: 'date', label: 'दिनांक (Date)' },
        { key: 'author', label: 'लेखक / प्रेषक (Author / Sender)' },
        { key: 'topic', label: 'विषय (Topic)' },
        { key: 'summary', label: 'सारांश (Summary)', type: 'textarea' },
        { key: 'coverImage', label: 'आवरण चित्र (Cover Image, Optional)', type: 'mediaImage' },
        { key: 'pdfUrl', label: 'न्यूज़लेटर PDF फ़ाइल (View-Only PDF, Optional)', type: 'mediaPdf', coverTarget: 'coverImage' },
        { key: 'content', label: 'पूर्ण आलेख पाठ (Full Article Body, paste from email)', type: 'textarea', rows: 10 },
        { key: 'url', label: 'गूगल समूह / अंक लिंक (Google Group / Issue URL)' },
      ],
    },
  ],
  news: [
    {
      path: 'newsItems',
      label: 'नवीनतम भाषा समाचार',
      labelEn: 'Latest Language News',
      prefix: 'news',
      titleKey: 'title',
      subtitleKey: 'tag',
      fields: [
        { key: 'tag', label: 'दिनांक / टैग (Date / Tag)' },
        { key: 'meta', label: 'श्रेणी (Category)', type: 'categorySelect', catKey: 'news' },
        { key: 'title', label: 'समाचार शीर्षक (Headline)' },
        { key: 'description', label: 'विवरण (Description)', type: 'textarea' },
        { key: 'link', label: 'लिंक (URL or /path)' },
      ],
    },
  ],
  programs: [
    {
      path: 'vhsPrograms',
      label: 'सम्मेलन कार्यक्रम',
      labelEn: 'VHS Conferences',
      prefix: 'vhs',
      titleKey: 'title',
      subtitleKey: 'category',
      fields: [
        { key: 'category', label: 'तिथि, स्थान या श्रेणी (Date, Place or Category)', type: 'categorySelect', catKey: 'vhsPrograms' },
        { key: 'title', label: 'कार्यक्रम नाम (Program Title)' },
        { key: 'description', label: 'विषय एवं उद्देश्य (Summary)', type: 'textarea' },
        { key: 'participants', label: 'सहभागिता व सम्मान (Participants)', type: 'textarea' },
      ],
    },
    {
      path: 'indianLanguagePrograms',
      label: 'भारतीय भाषा कार्यक्रम',
      labelEn: 'Indian Languages',
      prefix: 'ind',
      titleKey: 'title',
      subtitleKey: 'category',
      fields: [
        { key: 'category', label: 'श्रेणी (Category)', type: 'categorySelect', catKey: 'indianLanguages' },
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
      labelEn: 'Rakshak Profiles',
      prefix: 'prof',
      titleKey: 'name',
      subtitleKey: 'category',
      fields: [
        { key: 'name', label: 'नाम (Name)' },
        { key: 'category', label: 'श्रेणी (Division)', type: 'divisionSelect' },
        { key: 'image', label: 'व्यक्तिगत छायाचित्र (Portrait Photo)', type: 'mediaImage' },
        { key: 'articleTitle', label: 'परिचय आलेख शीर्षक (Article Title)' },
        { key: 'articleLink', label: 'आलेख लिंक (URL or /path)' },
      ],
    },
    {
      path: 'divisions',
      label: 'छह रक्षक प्रभाग',
      labelEn: 'Six Honor Divisions',
      prefix: 'div',
      titleKey: 'title',
      subtitleKey: 'titleEn',
      fields: [
        { key: 'number', label: 'क्रमांक (Number, e.g. 01)' },
        { key: 'title', label: 'हिंदी शीर्षक (Hindi Title)' },
        { key: 'titleEn', label: 'अंग्रेजी नाम (English Subtitle)' },
        { key: 'summary', label: 'सारांश (Summary)', type: 'textarea' },
        { key: 'role', label: 'मुख्य भूमिका (Primary Role)' },
        { key: 'slotNote', label: 'अभिलेख एवं प्रमुख नाम (Notable Names / Note)', type: 'textarea', rows: 3 },
      ],
    },
  ],
  about: [
    {
      path: 'executiveCommittee',
      label: 'कार्य-समिति एवं पदाधिकारी',
      labelEn: 'Executive Committee',
      prefix: 'ec',
      titleKey: 'name',
      subtitleKey: 'role',
      fields: [
        { key: 'role', label: 'पद (Role)' },
        { key: 'name', label: 'नाम एवं विवरण (Name)' },
        { key: 'photo', label: 'पदाधिकारी छायाचित्र (Portrait Photo)', type: 'mediaImage' },
      ],
    },
    {
      path: 'pillars',
      label: 'संगठन के चार आधार',
      labelEn: 'Foundational Pillars',
      prefix: 'pillar',
      titleKey: 'title',
      subtitleKey: 'index',
      fields: [
        { key: 'index', label: 'क्रमांक लेबल (Index, e.g. आधार 01)' },
        { key: 'title', label: 'आधार शीर्षक (Pillar Title)' },
        { key: 'description', label: 'विवरण (Description)', type: 'textarea' },
        { key: 'linkLabel', label: 'बटन / लिंक नाम (Link Label)' },
        { key: 'link', label: 'लिंक (URL or /path)' },
      ],
    },
  ],
  gallery: [
    {
      path: 'videos',
      label: 'यूट्यूब वीडियो',
      labelEn: 'YouTube Videos',
      prefix: 'vid',
      titleKey: 'title',
      subtitleKey: 'date',
      fields: [
        { key: 'url', label: 'यूट्यूब लिंक या 11-अक्षर ID (YouTube URL / ID)', autoYouTube: true },
        { key: 'occasion', label: 'अवसर (Occasion)' },
        { key: 'date', label: 'दिनांक (Date)' },
        { key: 'location', label: 'स्थान (Location)' },
        { key: 'title', label: 'वीडियो शीर्षक (Title)' },
        { key: 'featured', label: 'मुख्य पृष्ठ व प्रमुख 6 में दिखाएं (Featured on Home)', type: 'checkbox' },
      ],
    },
    {
      path: 'pressCuttings',
      label: 'प्रेस कतरन',
      labelEn: 'Press Cuttings',
      prefix: 'cut',
      titleKey: 'headline',
      subtitleKey: 'category',
      fields: [
        { key: 'category', label: 'श्रेणी (Category)', type: 'categorySelect', catKey: 'pressCuttings' },
        { key: 'headline', label: 'समाचार / आलेख शीर्षक (Headline)', type: 'textarea' },
        { key: 'pdfUrl', label: 'प्रेस कतरन PDF (View-Only PDF, Optional)', type: 'mediaPdf' },
        { key: 'link', label: 'लिंक (URL or /path)' },
      ],
    },
    {
      path: 'photos',
      label: 'चित्र दीर्घा',
      labelEn: 'Photo Gallery',
      prefix: 'gal',
      titleKey: 'title',
      subtitleKey: 'date',
      fields: [
        { key: 'category', label: 'श्रेणी (Category)', type: 'categorySelect', catKey: 'photos' },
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
  return JSON.parse(JSON.stringify(val || {}));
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

function buildEmptyItem(activeTab, subConfig, draft, presetCategory = '') {
  const suffix = Math.random().toString(36).slice(2, 6);
  const base = { id: `${subConfig.prefix}-${Date.now()}-${suffix}` };
  for (const field of subConfig.fields) {
    base[field.key] = field.type === 'checkbox' ? true : '';
  }
  const catField = subConfig.fields.find(
    (f) => f.type === 'categorySelect' || f.type === 'divisionSelect'
  );
  if (activeTab === 'rakshak' && subConfig.path === 'profiles') {
    const divisions = draft.divisions || [];
    const chosen =
      (presetCategory && divisions.find((d) => d.title === presetCategory)) || divisions[0];
    if (chosen) {
      base.category = chosen.title;
      base.categoryId = chosen.id;
    }
    base.image = '/logo/Latest%20LOGO%20-%20small.jpg';
  } else if (presetCategory && catField) {
    base[catField.key] = presetCategory;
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
  const [searchParams, setSearchParams] = useSearchParams();
  const editorRef = useRef(null);
  const loadedTabRef = useRef(null);
  const editVersionRef = useRef(0);
  const savingRef = useRef(false);

  const rawTab = searchParams.get('tab');
  const activeTab = ADMIN_TABS.some((t) => t.id === rawTab) ? rawTab : null;
  const activeTabMeta = ADMIN_TABS.find((t) => t.id === activeTab) || null;

  const { authenticated, loading: authLoading, configured } = content.adminSession;
  const [password, setPassword] = useState('');
  const [loginError, setLoginError] = useState('');
  const [submittingLogin, setSubmittingLogin] = useState(false);

  const [subTabIndex, setSubTabIndex] = useState(0);
  const [draft, setDraft] = useState(() => (activeTab ? cloneData(content[activeTab]) : null));
  const [selectedId, setSelectedId] = useState(null);
  const [createdIds, setCreatedIds] = useState(() => new Set());
  const [justSavedMeta, setJustSavedMeta] = useState(null);
  const [dirty, setDirty] = useState(false);
  const [saving, setSaving] = useState(false);
  const [autosaveState, setAutosaveState] = useState('idle'); // 'idle' | 'pending' | 'saving' | 'saved' | 'error'
  const [lastSavedTime, setLastSavedTime] = useState('');
  const [statusMessage, setStatusMessage] = useState(null);

  const draftRef = useRef(draft);
  const activeTabRef = useRef(activeTab);
  draftRef.current = draft;
  activeTabRef.current = activeTab;

  const [mediaState, setMediaState] = useState({
    usedBytes: 0,
    maxBytes: 1024 * 1024 * 1024,
    items: [],
  });
  const [mediaOpen, setMediaOpen] = useState(false);
  const [storageExpanded, setStorageExpanded] = useState(false);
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
    if (authenticated) {
      refreshMedia();
    }
  }, [authenticated, refreshMedia]);

  useEffect(() => {
    if (!activeTab) {
      loadedTabRef.current = null;
      setDraft(null);
      return;
    }
    if (loadedTabRef.current !== activeTab) {
      loadedTabRef.current = activeTab;
      setDraft(cloneData(content[activeTab]));
      setSelectedId(null);
      setCreatedIds(new Set());
      setJustSavedMeta(null);
      setDirty(false);
      setAutosaveState('idle');
      setStatusMessage(null);
    }
  }, [content, activeTab]);

  const navigateSection = (nextTabId) => {
    if (nextTabId === activeTab) return;
    if (
      dirty &&
      !window.confirm(
        'वर्तमान बदलाव अभी सहेजे जा रहे हैं / सहेजे नहीं गए हैं। बिना सहेजे बाहर निकलें? (Leave without saving changes?)'
      )
    ) {
      return;
    }
    loadedTabRef.current = nextTabId || null;
    editVersionRef.current += 1;
    setSubTabIndex(0);
    setSelectedId(null);
    setCreatedIds(new Set());
    setJustSavedMeta(null);
    setDirty(false);
    setAutosaveState('idle');
    setStatusMessage(null);
    if (nextTabId) {
      setDraft(cloneData(content[nextTabId]));
      setSearchParams({ tab: nextTabId });
    } else {
      setDraft(null);
      setSearchParams({});
    }
    window.scrollTo({ top: 0, behavior: 'instant' });
  };

  const handleSelectSubTab = (idx) => {
    setSubTabIndex(idx);
    setSelectedId(null);
    setJustSavedMeta(null);
  };

  const handleSelectItem = (item) => {
    setJustSavedMeta(null);
    setSelectedId(item?.id || null);
    if (window.innerWidth <= 960 && editorRef.current) {
      editorRef.current.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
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
        setLoginError(data?.error || 'लॉगिन विफल रहा (Invalid password).');
        return;
      }
      content.setAdminAuthenticated(true);
      setPassword('');
      await Promise.all([content.refreshContent(), refreshMedia()]);
    } catch {
      setLoginError('सर्वर से संपर्क नहीं हो सका। कृपया पुनः प्रयास करें। (Network error)');
    } finally {
      setSubmittingLogin(false);
    }
  };

  const updateDraft = (updater) => {
    editVersionRef.current += 1;
    setDraft((prev) => {
      const next = typeof updater === 'function' ? updater(prev) : updater;
      draftRef.current = next;
      return next;
    });
    setDirty(true);
    setAutosaveState('pending');
    setStatusMessage(null);
  };

  const subTabs = activeTab ? SUB_TABS[activeTab] || [] : [];
  const activeSubTab = subTabs[subTabIndex] || subTabs[0] || null;
  const currentList = activeSubTab && draft ? getAtPath(draft, activeSubTab.path) || [] : [];
  const matchedIdx =
    selectedId !== null ? currentList.findIndex((item) => item.id === selectedId) : -1;
  const selectedIndex = matchedIdx;
  const activeItem = selectedIndex >= 0 ? currentList[selectedIndex] : null;
  const categoryField = activeSubTab
    ? activeSubTab.fields.find((f) => f.type === 'categorySelect' || f.type === 'divisionSelect')
    : null;
  const activeCategoryValue = categoryField && activeItem ? (activeItem[categoryField.key] || '') : '';
  const isNewItem = Boolean(activeItem && createdIds.has(activeItem.id));

  const selectedIdRef = useRef(selectedId);
  const activeSubTabRef = useRef(activeSubTab);
  const categoryFieldRef = useRef(categoryField);
  selectedIdRef.current = selectedId;
  activeSubTabRef.current = activeSubTab;
  categoryFieldRef.current = categoryField;

  const handleAddItem = (presetCategory = '') => {
    if (!activeSubTab || !draft) return;
    setJustSavedMeta(null);
    const newItem = buildEmptyItem(activeTab, activeSubTab, draft, presetCategory);
    setCreatedIds((prev) => {
      const next = new Set(prev);
      next.add(newItem.id);
      return next;
    });
    updateDraft((prev) => {
      const prevList = getAtPath(prev, activeSubTab.path) || [];
      return setAtPath(prev, activeSubTab.path, [newItem, ...prevList]);
    });
    setSelectedId(newItem.id);
    if (editorRef.current) {
      editorRef.current.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }
  };

  const handleDeleteItem = (idx) => {
    if (!activeSubTab) return;
    const targetId = currentList[idx]?.id;
    updateDraft((prev) => {
      const prevList = getAtPath(prev, activeSubTab.path) || [];
      const nextList = prevList.filter((_, i) => i !== idx);
      return setAtPath(prev, activeSubTab.path, nextList);
    });
    if (selectedId === targetId) {
      setSelectedId(null);
    }
    if (justSavedMeta?.id === targetId) {
      setJustSavedMeta(null);
    }
  };

  const handleMoveItem = (idx, dir) => {
    if (!activeSubTab) return;
    const target = idx + dir;
    if (target < 0 || target >= currentList.length) return;
    const movingId = currentList[idx]?.id;
    updateDraft((prev) => {
      const prevList = [...(getAtPath(prev, activeSubTab.path) || [])];
      const [moved] = prevList.splice(idx, 1);
      prevList.splice(target, 0, moved);
      return setAtPath(prev, activeSubTab.path, prevList);
    });
    if (movingId) setSelectedId(movingId);
  };

  const handleItemFieldChange = (fieldKey, rawVal, fieldMeta = null) => {
    if (!activeSubTab || selectedIndex < 0) return;
    const editIdx = selectedIndex;
    updateDraft((prev) => {
      const prevList = [...(getAtPath(prev, activeSubTab.path) || [])];
      const existing = { ...prevList[editIdx] };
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
      prevList[editIdx] = existing;
      return setAtPath(prev, activeSubTab.path, prevList);
    });
  };

  const handleAddCategory = (catKey, categoryName) => {
    if (!catKey || !categoryName) return;
    updateDraft((prev) => {
      const existingCats = prev.categories?.[catKey] || [];
      const merged = Array.from(new Set([...existingCats, categoryName]));
      return {
        ...prev,
        categories: {
          ...(prev.categories || {}),
          [catKey]: merged,
        },
      };
    });
  };

  const getCategoryOptions = (field) => {
    const saved = draft?.categories?.[field.catKey] || [];
    const fromItems = currentList.map((item) => item?.[field.key]).filter(Boolean);
    return Array.from(new Set([...fromItems, ...saved]));
  };

  const handleSaveSection = useCallback(
    async ({ silent = false } = {}) => {
      const tabAtStart = activeTabRef.current;
      const payloadAtStart = draftRef.current;
      if (savingRef.current || !tabAtStart || !payloadAtStart) return;

      const versionAtStart = editVersionRef.current;
      savingRef.current = true;
      setSaving(true);
      setAutosaveState('saving');
      if (!silent) setStatusMessage(null);

      try {
        const res = await fetch(`/api/admin/content/${tabAtStart}`, {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json',
            'X-Requested-With': 'vhs-admin',
          },
          body: JSON.stringify(payloadAtStart),
        });
        const data = await res.json();
        if (res.status === 401) {
          content.setAdminAuthenticated(false);
          setAutosaveState('error');
          setLoginError('सत्र समाप्त हो गया। कृपया पुनः लॉगिन करें। (Session expired)');
          return;
        }
        if (!res.ok) {
          setAutosaveState('error');
          setStatusMessage({
            type: 'error',
            text: data?.error || 'सहेजने में त्रुटि हुई (Save failed).',
          });
          return;
        }

        content.applySectionLocally(tabAtStart, payloadAtStart, data.updatedAt);
        refreshMedia();
        const nowStr = new Date().toLocaleTimeString('en-IN', { hour12: false });
        setLastSavedTime(nowStr);

        if (editVersionRef.current === versionAtStart) {
          setDirty(false);
          setAutosaveState('saved');
        } else {
          setAutosaveState('pending');
        }

        const curSub = activeSubTabRef.current;
        const curCatField = categoryFieldRef.current;
        const curSelectedId = selectedIdRef.current;
        if (curSub) {
          const savedList = getAtPath(payloadAtStart, curSub.path) || [];
          const titledIds = new Set(
            savedList
              .filter((it) => Boolean((it?.[curSub.titleKey] || '').trim()))
              .map((it) => it.id)
          );
          setCreatedIds((prev) => {
            const next = new Set();
            for (const id of prev) {
              if (!titledIds.has(id)) next.add(id);
            }
            return next;
          });

          if (!silent && curSelectedId) {
            const savedItem = savedList.find((it) => it.id === curSelectedId);
            setJustSavedMeta({
              id: curSelectedId,
              title: (savedItem?.[curSub.titleKey] || '').trim() || 'प्रविष्टि',
              category: curCatField ? (savedItem?.[curCatField.key] || '').trim() : '',
            });
            setSelectedId(null);
          }
        }

        if (!silent) {
          setStatusMessage({
            type: 'success',
            text: 'परिवर्तन सफलतापूर्वक सहेजे गए और वेबसाइट पर लाइव प्रकाशित हो गए। (Saved & Published Live)',
          });
        }
      } catch {
        setAutosaveState('error');
        setStatusMessage({
          type: 'error',
          text: 'नेटवर्क त्रुटि: सर्वर से संपर्क नहीं हो सका (Network error).',
        });
      } finally {
        savingRef.current = false;
        setSaving(false);
      }
    },
    [content, refreshMedia]
  );

  useEffect(() => {
    if (!authenticated || !activeTab || !dirty || saving) return undefined;
    const timer = window.setTimeout(() => {
      handleSaveSection({ silent: true });
    }, 5000);
    return () => window.clearTimeout(timer);
  }, [authenticated, activeTab, dirty, saving, handleSaveSection]);

  const handleResetSection = async () => {
    if (!activeTab) return;
    if (
      !window.confirm(
        'क्या आप इस अनुभाग को मूल डिफ़ॉल्ट डेटा पर पुनर्स्थापित करना चाहते हैं? (Restore default data for this section?)'
      )
    ) {
      return;
    }
    savingRef.current = true;
    setSaving(true);
    setStatusMessage(null);
    try {
      const res = await fetch(`/api/admin/content/${activeTab}`, {
        method: 'DELETE',
        headers: { 'X-Requested-With': 'vhs-admin' },
      });
      if (!res.ok) {
        setStatusMessage({ type: 'error', text: 'पुनर्स्थापना विफल रही (Restore failed).' });
        return;
      }
      editVersionRef.current += 1;
      setDirty(false);
      setAutosaveState('idle');
      setSelectedId(null);
      setCreatedIds(new Set());
      setJustSavedMeta(null);
      await Promise.all([content.refreshContent(), refreshMedia()]);
      setDraft(cloneData(content.defaults[activeTab]));
      setStatusMessage({
        type: 'success',
        text: 'मूल डिफ़ॉल्ट डेटा पुनर्स्थापित किया गया। (Restored Default Data)',
      });
    } catch {
      setStatusMessage({ type: 'error', text: 'नेटवर्क त्रुटि: सर्वर से संपर्क नहीं हो सका (Network error).' });
    } finally {
      savingRef.current = false;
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
        setStatusMessage({ type: 'error', text: data?.error || 'सफाई विफल रही (Cleanup failed).' });
        return;
      }
      await refreshMedia();
      setStatusMessage({
        type: 'success',
        text: `${data.deletedCount} अनुपयोगी फ़ाइलें हटाई गईं (${formatBytes(data.freedBytes)} मुक्त)। (Removed unused files)`,
      });
    } catch {
      setStatusMessage({ type: 'error', text: 'नेटवर्क त्रुटि: मीडिया सफाई नहीं हो सकी (Cleanup failed).' });
    } finally {
      setMediaBusy(false);
    }
  };

  const handleDeleteMediaItem = async (key) => {
    if (
      !window.confirm(
        'यह फ़ाइल R2 भंडारण से स्थायी रूप से हटाई जाएगी। आगे बढ़ें? (Permanently delete this file?)'
      )
    ) {
      return;
    }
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

  const renderAutosavePill = () => {
    if (autosaveState === 'saving') {
      return (
        <span className="admin-autosave-pill is-saving" role="status">
          स्वतः सहेजा जा रहा है… (Auto-saving…)
        </span>
      );
    }
    if (dirty || autosaveState === 'pending') {
      return (
        <span className="admin-autosave-pill is-pending" role="status">
          5 सेकंड में स्वतः सहेजा जाएगा (Auto-saving in 5s…)
        </span>
      );
    }
    if (autosaveState === 'saved' && lastSavedTime) {
      return (
        <span className="admin-autosave-pill is-saved num" role="status">
          स्वतः सहेजा गया {lastSavedTime} (Auto-saved)
        </span>
      );
    }
    return null;
  };

  const renderSaveFooter = (showQuickAdd = false) => (
    <div className="admin-form-footer">
      <div className="admin-footer-left">{renderAutosavePill()}</div>
      <div className="hero-actions" style={{ paddingTop: 0 }}>
        {showQuickAdd && categoryField && activeCategoryValue && (
          <button
            type="button"
            className="btn"
            onClick={() => handleAddItem(activeCategoryValue)}
            disabled={saving}
          >
            <ThemeIcon icon={Add01Icon} size={17} />
            <span>+ इसी श्रेणी में नया जोड़ें (+ Add in Same Category)</span>
          </button>
        )}
        {showQuickAdd && !(categoryField && activeCategoryValue) && (
          <button
            type="button"
            className="btn"
            onClick={() => handleAddItem('')}
            disabled={saving}
          >
            <ThemeIcon icon={Add01Icon} size={17} />
            <span>+ नई प्रविष्टि जोड़ें (+ Add Another)</span>
          </button>
        )}
        <button
          type="button"
          className="btn btn--primary"
          onClick={() => handleSaveSection({ silent: false })}
          disabled={saving}
        >
          <ThemeIcon icon={FloppyDiskIcon} size={18} />
          <span>
            {saving ? 'सहेजा जा रहा है… (Saving…)' : 'सहेजें और प्रकाशित करें (Save & Publish)'}
          </span>
        </button>
      </div>
    </div>
  );

  return (
    <Layout>
      <section className="hero hero--banner" aria-labelledby="admin-title">
        <div className="container">
          <div className="hero-copy">
            <h1 id="admin-title">
              <span className="head-main">
                <SectionIcon icon={LockPasswordIcon} />
                <span>व्यवस्थापक सामग्री प्रबंधन</span>
              </span>
              <span className="head-en" lang="en" translate="no">
                {activeTabMeta
                  ? `${activeTabMeta.label} (${activeTabMeta.labelEn})`
                  : 'Admin Dashboard & Live Content Manager'}
              </span>
            </h1>
            <p className="lead">
              {activeTabMeta
                ? activeTabMeta.desc
                : 'किसी भी अनुभाग पर क्लिक करें और सीधे संपादन पृष्ठ पर जाएं। सभी परिवर्तन तुरंत वेबसाइट पर प्रकाशित होते हैं।'}
            </p>
            <p className="admin-lead-en" lang="en" translate="no">
              {activeTabMeta
                ? 'Edit fields below and click Save & Publish to update the live website.'
                : 'Click any section below to open its focused editor directly without scrolling.'}
            </p>
          </div>
        </div>
      </section>

      <section className="section--roomy" aria-label="व्यवस्थापक कार्यपटल">
        <div className="container">
          {authLoading ? (
            <div className="admin-card">
              <p>सत्र की जांच हो रही है… (Checking session…)</p>
            </div>
          ) : !authenticated ? (
            <div className="admin-card" style={{ maxWidth: '540px' }}>
              <h2 style={{ fontSize: 'var(--text-xl)' }}>
                <span className="head-main">
                  <SectionIcon icon={LockPasswordIcon} size={18} />
                  <span>व्यवस्थापक लॉगिन</span>
                </span>
                <span className="head-en" lang="en" translate="no">
                  Administrator Sign In
                </span>
              </h2>
              {!configured && (
                <div className="admin-status admin-status--error" style={{ marginTop: 'var(--space-md)' }}>
                  ADMIN_PASSWORD सर्वर पर सेट नहीं है। कृपया Cloudflare Worker secret या .dev.vars कॉन्फ़िगर करें। (Server ADMIN_PASSWORD is not configured.)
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
                    placeholder="पासवर्ड दर्ज करें / Enter admin password"
                  />
                </div>
                {loginError && (
                  <div className="admin-status admin-status--error" role="alert">
                    {loginError}
                  </div>
                )}
                <div className="hero-actions">
                  <button className="btn btn--primary" type="submit" disabled={submittingLogin}>
                    <ThemeIcon icon={Login01Icon} size={18} />
                    <span>{submittingLogin ? 'लॉगिन हो रहा है… (Signing In…)' : 'लॉगिन करें (Sign In)'}</span>
                  </button>
                  <Link className="btn" to="/">
                    <ThemeIcon icon={Home01Icon} size={18} />
                    <span>मुख्य पृष्ठ (Home)</span>
                  </Link>
                </div>
              </form>
            </div>
          ) : !activeTab || !draft ? (
            <div>
              {statusMessage && (
                <div
                  className={`admin-status ${statusMessage.type === 'error' ? 'admin-status--error' : 'admin-status--success'}`}
                  role="status"
                  style={{ marginBottom: 'var(--space-lg)' }}
                >
                  {statusMessage.text}
                </div>
              )}

              <span className="admin-step-label">
                चरण 1: संपादित करने के लिए अनुभाग चुनें (Step 1: Choose a section to edit)
              </span>

              <div className="admin-dashboard-grid">
                {ADMIN_TABS.map((tab) => (
                  <button
                    key={tab.id}
                    type="button"
                    className="admin-dash-card"
                    onClick={() => navigateSection(tab.id)}
                  >
                    <SectionIcon icon={tab.icon} size={22} />
                    <span className="admin-dash-body">
                      <span className="admin-dash-title">{tab.label}</span>
                      <span className="admin-dash-en" lang="en" translate="no">
                        {tab.labelEn}
                      </span>
                      <span className="admin-dash-desc">{tab.desc}</span>
                      <span className="admin-dash-meta">{tab.getCount(content)}</span>
                    </span>
                  </button>
                ))}
              </div>

              <div className="admin-card" style={{ marginTop: 'var(--space-2xl)' }}>
                <div className="media-quota-head">
                  <div className="inline-icon-link">
                    <ThemeIcon icon={HardDriveIcon} size={18} />
                    <strong>फ़ाइल एवं चित्र भंडारण (File Storage Cap): </strong>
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
                        <ThemeIcon icon={CleanIcon} size={17} />
                        <span>अनुपयोगी फ़ाइलें हटाएं (Clean Unused: {unusedCount})</span>
                      </button>
                    )}
                    <button
                      type="button"
                      className="btn"
                      onClick={() => setStorageExpanded((prev) => !prev)}
                    >
                      <ThemeIcon icon={FolderLibraryIcon} size={17} />
                      <span>
                        {storageExpanded
                          ? 'भंडारण विवरण छुपाएं (Hide Storage)'
                          : `भंडारण प्रबंधित करें (Manage Files: ${mediaState.items.length})`}
                      </span>
                    </button>
                  </div>
                </div>

                {storageExpanded && (
                  <div style={{ marginTop: 'var(--space-md)' }}>
                    <div className="media-quota-track" aria-label="भंडारण उपयोग प्रतिशत (Storage usage)">
                      <div className="media-quota-fill" style={{ width: `${Math.max(1, usedPercent)}%` }} />
                    </div>
                    <div className="table-wrap" style={{ marginTop: 'var(--space-md)' }}>
                      <table className="ledger-table">
                        <thead>
                          <tr>
                            <th>फ़ाइल नाम (File Name)</th>
                            <th>प्रकार (Type)</th>
                            <th>आकार (Size)</th>
                            <th>स्थिति (Status)</th>
                            <th>क्रिया (Action)</th>
                          </tr>
                        </thead>
                        <tbody>
                          {mediaState.items.map((item) => (
                            <tr key={item.key}>
                              <td>{item.filename}</td>
                              <td>{item.kind === 'pdf' ? 'PDF' : 'चित्र (Image)'}</td>
                              <td className="num">{formatBytes(item.sizeBytes)}</td>
                              <td>{item.inUse ? 'उपयोग में (In Use)' : 'अनुपयोगी (Unused)'}</td>
                              <td>
                                <button
                                  type="button"
                                  className="table-action admin-delete-btn inline-icon-link"
                                  disabled={mediaBusy}
                                  onClick={() => handleDeleteMediaItem(item.key)}
                                >
                                  <ThemeIcon icon={Delete02Icon} size={15} />
                                  <span>हटाएं (Delete)</span>
                                </button>
                              </td>
                            </tr>
                          ))}
                          {!mediaState.items.length && (
                            <tr>
                              <td colSpan={5}>
                                अभी कोई मीडिया फ़ाइल अपलोड नहीं है। (No media files uploaded yet.)
                              </td>
                            </tr>
                          )}
                        </tbody>
                      </table>
                    </div>
                  </div>
                )}
              </div>
            </div>
          ) : (
            <div>
              <div className="admin-section-bar">
                <div className="admin-section-left">
                  <button
                    type="button"
                    className="btn"
                    onClick={() => navigateSection(null)}
                  >
                    <ThemeIcon icon={ArrowLeft01Icon} size={18} />
                    <span>सभी अनुभाग (All Sections)</span>
                  </button>
                  <div>
                    <strong style={{ fontSize: 'var(--text-lg)' }}>
                      {activeTabMeta?.label} ({activeTabMeta?.labelEn})
                    </strong>
                    {renderAutosavePill()}
                  </div>
                </div>

                <div className="admin-section-right">
                  <select
                    aria-label="सीधे अन्य अनुभाग पर जाएं (Switch Section)"
                    className="admin-select admin-switcher-select"
                    value={activeTab}
                    onChange={(e) => navigateSection(e.target.value)}
                  >
                    {ADMIN_TABS.map((t) => (
                      <option key={t.id} value={t.id}>
                        {t.label} ({t.labelEn})
                      </option>
                    ))}
                  </select>

                  {content.customizedKeys[activeTab] && (
                    <button
                      type="button"
                      className="btn"
                      onClick={handleResetSection}
                      disabled={saving}
                    >
                      <ThemeIcon icon={RefreshIcon} size={17} />
                      <span>मूल डेटा (Reset Default)</span>
                    </button>
                  )}

                  <button
                    type="button"
                    className="btn btn--primary"
                    onClick={() => handleSaveSection({ silent: false })}
                    disabled={saving}
                  >
                    <ThemeIcon icon={FloppyDiskIcon} size={17} />
                    <span>
                      {saving
                        ? 'सहेजा जा रहा है… (Saving…)'
                        : 'सहेजें और प्रकाशित करें (Save & Publish)'}
                    </span>
                  </button>
                </div>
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

              {activeTab === 'site' && (
                <div className="admin-form">
                  <div className="admin-card">
                    <h3>मुख्य पृष्ठ व संस्था परिचय (Home Hero &amp; Identity)</h3>
                    <div className="admin-form" style={{ marginTop: 'var(--space-md)' }}>
                      <div className="grid-2">
                        <div className="admin-field">
                          <label htmlFor="site-org-name">संस्था नाम (Organization Hindi Name)</label>
                          <input
                            id="site-org-name"
                            className="admin-input"
                            type="text"
                            value={draft.orgName || ''}
                            onChange={(e) => updateDraft((p) => ({ ...p, orgName: e.target.value }))}
                          />
                        </div>
                        <div className="admin-field">
                          <label htmlFor="site-org-en">अंग्रेजी नाम (English Name)</label>
                          <input
                            id="site-org-en"
                            className="admin-input"
                            type="text"
                            value={draft.orgNameEn || ''}
                            onChange={(e) => updateDraft((p) => ({ ...p, orgNameEn: e.target.value }))}
                          />
                        </div>
                      </div>

                      <div className="admin-field">
                        <label htmlFor="site-hero-headline">मुख्य शीर्षक (Hero Headline)</label>
                        <input
                          id="site-hero-headline"
                          className="admin-input"
                          type="text"
                          value={draft.heroHeadline || ''}
                          onChange={(e) => updateDraft((p) => ({ ...p, heroHeadline: e.target.value }))}
                        />
                      </div>

                      <div className="admin-field">
                        <label htmlFor="site-hero-lead">मुख्य पृष्ठ परिचय वाक्य (Hero Introduction)</label>
                        <textarea
                          id="site-hero-lead"
                          className="admin-textarea"
                          rows={3}
                          value={draft.heroLead || ''}
                          onChange={(e) => updateDraft((p) => ({ ...p, heroLead: e.target.value }))}
                        />
                      </div>

                      <div className="admin-field">
                        <label htmlFor="site-short-desc">पादलेख संक्षिप्त परिचय (Footer Description)</label>
                        <textarea
                          id="site-short-desc"
                          className="admin-textarea"
                          rows={2}
                          value={draft.shortDesc || ''}
                          onChange={(e) => updateDraft((p) => ({ ...p, shortDesc: e.target.value }))}
                        />
                      </div>

                      <MediaField
                        id="site-hero-img"
                        label="मुख्य पृष्ठ चित्र (Home Hero Photograph)"
                        type="image"
                        value={draft.heroImage?.src || ''}
                        mediaItems={mediaState.items}
                        onUploaded={refreshMedia}
                        onChange={(nextUrl) =>
                          updateDraft((p) => ({
                            ...p,
                            heroImage: { ...(p.heroImage || {}), src: nextUrl },
                          }))
                        }
                      />

                      <div className="admin-field">
                        <label htmlFor="site-hero-caption">मुख्य चित्र विवरण (Hero Photo Caption)</label>
                        <input
                          id="site-hero-caption"
                          className="admin-input"
                          type="text"
                          value={draft.heroImage?.caption || ''}
                          onChange={(e) =>
                            updateDraft((p) => ({
                              ...p,
                              heroImage: { ...(p.heroImage || {}), caption: e.target.value },
                            }))
                          }
                        />
                      </div>
                    </div>
                  </div>

                  <div className="admin-card">
                    <h3>संपर्क एवं आधिकारिक लिंक (Contact &amp; Official Links)</h3>
                    <div className="admin-form" style={{ marginTop: 'var(--space-md)' }}>
                      <div className="grid-2">
                        <div className="admin-field">
                          <label htmlFor="site-contact-addr">कार्यक्षेत्र / पता (Address)</label>
                          <input
                            id="site-contact-addr"
                            className="admin-input"
                            type="text"
                            value={draft.contact?.address || ''}
                            onChange={(e) =>
                              updateDraft((p) => ({
                                ...p,
                                contact: { ...(p.contact || {}), address: e.target.value },
                              }))
                            }
                          />
                        </div>
                        <div className="admin-field">
                          <label htmlFor="site-contact-phone">ईमेल व दूरभाष (Email &amp; Phone)</label>
                          <input
                            id="site-contact-phone"
                            className="admin-input"
                            type="text"
                            value={draft.contact?.emailPhone || ''}
                            onChange={(e) =>
                              updateDraft((p) => ({
                                ...p,
                                contact: { ...(p.contact || {}), emailPhone: e.target.value },
                              }))
                            }
                          />
                        </div>
                      </div>

                      <div className="grid-3">
                        <div className="admin-field">
                          <label htmlFor="site-yt-url">यूट्यूब चैनल लिंक (YouTube URL)</label>
                          <input
                            id="site-yt-url"
                            className="admin-input"
                            type="url"
                            value={draft.youtubeUrl || ''}
                            onChange={(e) => updateDraft((p) => ({ ...p, youtubeUrl: e.target.value }))}
                          />
                        </div>
                        <div className="admin-field">
                          <label htmlFor="site-yt-handle">यूट्यूब हैंडल (YouTube Handle)</label>
                          <input
                            id="site-yt-handle"
                            className="admin-input"
                            type="text"
                            value={draft.youtubeHandle || ''}
                            onChange={(e) => updateDraft((p) => ({ ...p, youtubeHandle: e.target.value }))}
                          />
                        </div>
                        <div className="admin-field">
                          <label htmlFor="site-wiki-url">विकिपीडिया लिंक (Wikipedia URL)</label>
                          <input
                            id="site-wiki-url"
                            className="admin-input"
                            type="url"
                            value={draft.wikipediaUrl || ''}
                            onChange={(e) => updateDraft((p) => ({ ...p, wikipediaUrl: e.target.value }))}
                          />
                        </div>
                      </div>
                    </div>
                    {renderSaveFooter()}
                  </div>
                </div>
              )}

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
                      <label htmlFor="nl-sub-email">सदस्यता ईमेल (Subscribe Email, Optional)</label>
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
                  <div className="admin-field" style={{ marginTop: 'var(--space-md)' }}>
                    <label htmlFor="about-mission">संस्था संकल्प वाक्य (Mission Statement)</label>
                    <textarea
                      id="about-mission"
                      className="admin-textarea"
                      rows={2}
                      value={draft.missionStatement || ''}
                      onChange={(e) =>
                        updateDraft((prev) => ({ ...prev, missionStatement: e.target.value }))
                      }
                    />
                  </div>
                </div>
              )}

              {subTabs.length > 1 && (
                <div style={{ marginBottom: 'var(--space-md)' }}>
                  <span className="admin-step-label">
                    उप-अनुभाग चुनें (Select Sub-section)
                  </span>
                  <div className="admin-subtabs" role="tablist" aria-label="उप-अनुभाग (Sub-sections)">
                    {subTabs.map((sub, idx) => (
                      <button
                        key={sub.path}
                        type="button"
                        role="tab"
                        className="admin-subtab"
                        aria-selected={subTabIndex === idx}
                        onClick={() => handleSelectSubTab(idx)}
                      >
                        <span>{sub.label}</span>
                        {sub.labelEn && (
                          <span className="admin-sub-en" lang="en" translate="no">
                            ({sub.labelEn})
                          </span>
                        )}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {activeSubTab && (
                <div className="admin-workspace">
                  <div className="admin-card">
                    <span className="admin-step-label">
                      सूची में से चुनें या नया जोड़ें (Pick Item or Add New)
                    </span>
                    <div className="admin-list-head">
                      <h3>
                        {activeSubTab.label}
                        {activeSubTab.labelEn ? ` / ${activeSubTab.labelEn}` : ''} ({currentList.length})
                      </h3>
                      <button type="button" className="btn btn--primary" onClick={() => handleAddItem('')}>
                        <ThemeIcon icon={Add01Icon} size={17} />
                        <span>नई प्रविष्टि जोड़ें (Add New)</span>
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
                            onClick={() => handleSelectItem(item)}
                          >
                            <strong>{item[activeSubTab.titleKey] || '(शीर्षक रिक्त / Untitled)'}</strong>
                            {item[activeSubTab.subtitleKey] && (
                              <span className="muted">{item[activeSubTab.subtitleKey]}</span>
                            )}
                            {categoryField && item[categoryField.key] && categoryField.key !== activeSubTab.subtitleKey && (
                              <span className="admin-item-cat">{item[categoryField.key]}</span>
                            )}
                          </button>
                          <div className="admin-row-actions">
                            <button
                              type="button"
                              className="table-action admin-edit-row-btn inline-icon-link"
                              onClick={() => handleSelectItem(item)}
                              title="संपादित करें (Edit)"
                            >
                              <ThemeIcon icon={Edit02Icon} size={14} />
                              <span>संपादित करें (Edit)</span>
                            </button>
                            <button
                              type="button"
                              className="table-action inline-icon-link"
                              onClick={() => handleMoveItem(idx, -1)}
                              disabled={idx === 0}
                              title="ऊपर ले जाएं (Move Up)"
                              aria-label="ऊपर ले जाएं (Move Up)"
                            >
                              <ThemeIcon icon={ArrowUp01Icon} size={14} />
                              <span>ऊपर</span>
                            </button>
                            <button
                              type="button"
                              className="table-action inline-icon-link"
                              onClick={() => handleMoveItem(idx, 1)}
                              disabled={idx === currentList.length - 1}
                              title="नीचे ले जाएं (Move Down)"
                              aria-label="नीचे ले जाएं (Move Down)"
                            >
                              <ThemeIcon icon={ArrowDown01Icon} size={14} />
                              <span>नीचे</span>
                            </button>
                            <button
                              type="button"
                              className="table-action admin-delete-btn inline-icon-link"
                              onClick={() => handleDeleteItem(idx)}
                              title="हटाएं (Delete)"
                              aria-label="हटाएं (Delete)"
                            >
                              <ThemeIcon icon={Delete02Icon} size={14} />
                              <span>हटाएं</span>
                            </button>
                          </div>
                        </div>
                      ))}
                      {!currentList.length && (
                        <p className="muted">
                          इस सूची में कोई प्रविष्टि नहीं है। नई प्रविष्टि जोड़ें। (No items yet. Click Add New.)
                        </p>
                      )}
                    </div>
                  </div>

                  <div className="admin-card" ref={editorRef}>
                    <span className="admin-step-label">
                      विवरण संपादित करें (स्वतः सहेजा जाता है) / Edit Details (Auto-saves)
                    </span>
                    <h3 className="head-main">
                      <ThemeIcon icon={Edit02Icon} size={19} />
                      <span>संपादन प्रपत्र (Edit Selected Item)</span>
                    </h3>
                    {activeItem && (
                      <div
                        className={`admin-edit-banner ${
                          isNewItem ? 'admin-edit-banner--new' : 'admin-edit-banner--existing'
                        }`}
                      >
                        <div>
                          {isNewItem ? (
                            <strong>नई प्रविष्टि जोड़ी जा रही है (Creating NEW Item)</strong>
                          ) : (
                            <>
                              <strong>
                                सहेजा जा चुका है (Saved : Editing EXISTING:{' '}
                                {activeItem[activeSubTab.titleKey] || 'प्रविष्टि'}):
                              </strong>{' '}
                              <span>
                                नया लेख जोड़ने के लिए यह बटन दबाएं, ताकि पुराना लेख न बदले। (To avoid
                                overwriting this item, click below to add a new entry.)
                              </span>
                            </>
                          )}
                        </div>
                        <div className="admin-editor-quick-actions">
                          {categoryField && activeCategoryValue && (
                            <button
                              type="button"
                              className="btn"
                              onClick={() => handleAddItem(activeCategoryValue)}
                            >
                              <ThemeIcon icon={Add01Icon} size={16} />
                              <span>
                                + इसी श्रेणी में नया जोड़ें (Add New in "{activeCategoryValue}")
                              </span>
                            </button>
                          )}
                          <button
                            type="button"
                            className="btn"
                            onClick={() => handleAddItem('')}
                          >
                            <ThemeIcon icon={Add01Icon} size={16} />
                            <span>+ खाली नई प्रविष्टि (+ Add Blank New)</span>
                          </button>
                        </div>
                      </div>
                    )}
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
                          if (field.type === 'categorySelect') {
                            return (
                              <CategoryField
                                key={field.key}
                                id={inputId}
                                label={field.label}
                                value={value}
                                options={getCategoryOptions(field)}
                                onChange={(nextCat) => handleItemFieldChange(field.key, nextCat, field)}
                                onAddCategory={(catName) => handleAddCategory(field.catKey, catName)}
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
                        {renderSaveFooter(true)}
                      </div>
                    ) : justSavedMeta ? (
                      <div className="admin-saved-card" role="status">
                        <div className="admin-edit-banner admin-edit-banner--new" style={{ marginTop: 0 }}>
                          <strong>सफलतापूर्वक सहेजा गया और प्रकाशित हो गया! (Saved &amp; Published Live)</strong>
                          <div style={{ marginTop: '4px' }}>
                            <strong>{justSavedMeta.title}</strong>
                            {justSavedMeta.category && (
                              <span className="muted" style={{ marginLeft: '8px' }}>
                                ({justSavedMeta.category})
                              </span>
                            )}
                          </div>
                        </div>
                        <p className="muted">
                          अगला कदम चुनें: नया लेख जोड़ें ताकि पिछला लेख सुरक्षित रहे। (Choose next step so the saved entry is not overwritten.)
                        </p>
                        <div className="admin-saved-actions">
                          {categoryField && justSavedMeta.category && (
                            <button
                              type="button"
                              className="btn btn--primary"
                              onClick={() => handleAddItem(justSavedMeta.category)}
                            >
                              <ThemeIcon icon={Add01Icon} size={17} />
                              <span>
                                + इसी श्रेणी में एक और नया जोड़ें (+ Add Another in "{justSavedMeta.category}")
                              </span>
                            </button>
                          )}
                          <button
                            type="button"
                            className="btn"
                            onClick={() => handleAddItem('')}
                          >
                            <ThemeIcon icon={Add01Icon} size={17} />
                            <span>+ खाली नई प्रविष्टि जोड़ें (+ Add Blank New)</span>
                          </button>
                          <button
                            type="button"
                            className="btn"
                            onClick={() => {
                              const targetId = justSavedMeta.id;
                              setJustSavedMeta(null);
                              setSelectedId(targetId);
                            }}
                          >
                            <ThemeIcon icon={Edit02Icon} size={17} />
                            <span>इसी लेख को पुनः संपादित करें (Re-open Saved Item)</span>
                          </button>
                        </div>
                      </div>
                    ) : (
                      <div className="admin-empty-editor">
                        <p>
                          बाएँ पैनल से किसी मौजूदा लेख को बदलने के लिए <strong>संपादित करें (Edit)</strong> दबाएं, या नया लेख जोड़ने के लिए नीचे बटन दबाएं।
                        </p>
                        <p className="muted" style={{ fontSize: 'var(--text-sm)' }}>
                          Click Edit on any row on the left to modify an existing item, or add a new entry below without overwriting old articles.
                        </p>
                        <div className="admin-saved-actions">
                          <button
                            type="button"
                            className="btn btn--primary"
                            onClick={() => handleAddItem('')}
                          >
                            <ThemeIcon icon={Add01Icon} size={18} />
                            <span>+ नई प्रविष्टि जोड़ें (+ Add New)</span>
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              )}

              {activeTab === 'about' && (
                <div className="admin-form" style={{ marginTop: 'var(--space-xl)' }}>
                  <div className="admin-card">
                    <h3>डॉ. कामिनी स्मृति सम्मान (Memorial Tribute)</h3>
                    <div className="admin-form" style={{ marginTop: 'var(--space-md)' }}>
                      <div className="admin-field">
                        <label htmlFor="about-kamini-title">सम्मान शीर्षक (Tribute Title)</label>
                        <input
                          id="about-kamini-title"
                          className="admin-input"
                          type="text"
                          value={draft.kaminiTribute?.title || ''}
                          onChange={(e) =>
                            updateDraft((prev) => ({
                              ...prev,
                              kaminiTribute: { ...(prev.kaminiTribute || {}), title: e.target.value },
                            }))
                          }
                        />
                      </div>
                      <div className="admin-field">
                        <label htmlFor="about-kamini-body">स्मृति विवरण (Tribute Description)</label>
                        <textarea
                          id="about-kamini-body"
                          className="admin-textarea"
                          rows={3}
                          value={draft.kaminiTribute?.body || ''}
                          onChange={(e) =>
                            updateDraft((prev) => ({
                              ...prev,
                              kaminiTribute: { ...(prev.kaminiTribute || {}), body: e.target.value },
                            }))
                          }
                        />
                      </div>
                    </div>
                  </div>

                  <div className="admin-card">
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
                    {renderSaveFooter()}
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
                    <MediaField
                      id="sevi-sp-img"
                      label="अनुभाग चित्र (Spotlight Photo)"
                      type="image"
                      value={draft.seviSpotlight.image?.src || ''}
                      mediaItems={mediaState.items}
                      onUploaded={refreshMedia}
                      onChange={(nextUrl) =>
                        updateDraft((prev) => ({
                          ...prev,
                          seviSpotlight: {
                            ...prev.seviSpotlight,
                            image: { ...(prev.seviSpotlight.image || {}), src: nextUrl },
                          },
                        }))
                      }
                    />
                    <div className="admin-field">
                      <label htmlFor="sevi-sp-alt">चित्र विवरण / Alt (Photo Alt Text)</label>
                      <input
                        id="sevi-sp-alt"
                        className="admin-input"
                        type="text"
                        value={draft.seviSpotlight.image?.alt || ''}
                        onChange={(e) =>
                          updateDraft((prev) => ({
                            ...prev,
                            seviSpotlight: {
                              ...prev.seviSpotlight,
                              image: { ...(prev.seviSpotlight.image || {}), alt: e.target.value },
                            },
                          }))
                        }
                      />
                    </div>
                  </div>
                  {renderSaveFooter()}
                </div>
              )}
            </div>
          )}
        </div>
      </section>
    </Layout>
  );
}
