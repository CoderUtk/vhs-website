import { useState, useEffect } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import {
  Archive01Icon,
  BookOpen01Icon,
  Calendar03Icon,
  Cancel01Icon,
  Edit02Icon,
  EyeIcon,
  Home01Icon,
  InformationCircleIcon,
  LockPasswordIcon,
  Logout01Icon,
  Mail01Icon,
  Menu01Icon,
  Shield01Icon,
} from '@hugeicons/core-free-icons';
import YouTubeIcon from './YouTubeIcon';
import { ThemeIcon } from './ThemeIcon';
import { useContent } from '../context/ContentContext';

const ROUTE_TO_ADMIN_TAB = {
  '/': 'site',
  '/about': 'about',
  '/karyakram': 'programs',
  '/prakashan': 'publications',
  '/bhasha-rakshak': 'rakshak',
  '/gallery': 'gallery',
  '/abhilekhagar': 'gallery',
  '/videos': 'gallery',
  '/newsletters': 'newsletters',
};

const NAV_ICONS = {
  '/': Home01Icon,
  '/about': InformationCircleIcon,
  '/karyakram': Calendar03Icon,
  '/prakashan': BookOpen01Icon,
  '/bhasha-rakshak': Shield01Icon,
  '/gallery': Archive01Icon,
};

const ROUTE_META = {
  '/': {
    title: 'वैश्विक हिंदी सम्मेलन | Vaishwik Hindi Sammelan',
    description: 'वैश्विक हिंदी सम्मेलन का आधिकारिक मंच: हिंदी और भारतीय भाषाओं के संवर्धन, कार्यक्रमों, प्रकाशनों तथा भारतीय भाषा रक्षकों का संग्रह।'
  },
  '/about': {
    title: 'हमारे बारे में (About Us) | वैश्विक हिंदी सम्मेलन',
    description: 'वैश्विक हिंदी सम्मेलन का परिचय, उद्देश्य, चार आधार और संपर्क विवरण।'
  },
  '/karyakram': {
    title: 'भाषा कार्यक्रम (Language Programs) | वैश्विक हिंदी सम्मेलन',
    description: 'वैश्विक हिंदी सम्मेलन कार्यक्रम तथा भारतीय भाषाओं के नए कार्यक्रमों की संपूर्ण रूपरेखा।'
  },
  '/prakashan': {
    title: 'सामग्री एवं प्रकाशन (Material & Press) | वैश्विक हिंदी सम्मेलन',
    description: 'नवीनतम आलेख एवं सामग्री, प्रकाशित आलेख भंडार तथा पुस्तकालय संग्रह।'
  },
  '/bhasha-rakshak': {
    title: 'भारतीय भाषा रक्षक (Bhartiya Bhasha Rakshak) | वैश्विक हिंदी सम्मेलन',
    description: 'भारत भाषा प्रहरी, भारतीय भाषा सेनानी, हिंदी के विश्वदूत, भाषा सेवी, सम्मान प्राप्तकर्ता, हिंदी के द्वीप एवं परिचय।'
  },
  '/gallery': {
    title: 'अभिलेखागार (Archives & Gallery) | वैश्विक हिंदी सम्मेलन',
    description: 'प्रेस कतरन, चित्र दीर्घा तथा वीडियो दीर्घा (यूट्यूब चैनल सहित)।'
  },
  '/abhilekhagar': {
    title: 'अभिलेखागार (Archives & Gallery) | वैश्विक हिंदी सम्मेलन',
    description: 'प्रेस कतरन, चित्र दीर्घा तथा वीडियो दीर्घा (यूट्यूब चैनल सहित)।'
  },
  '/videos': {
    title: 'यूट्यूब वीडियो दीर्घा (YouTube Videos) | वैश्विक हिंदी सम्मेलन',
    description: 'वैश्विक हिंदी सम्मेलन के आधिकारिक यूट्यूब चैनल के सभी एम्बेडेड वीडियो सत्र एवं संगोष्ठी अभिलेख।'
  },
  '/newsletters': {
    title: 'गूगल समूह न्यूज़लेटर (Newsletters) | वैश्विक हिंदी सम्मेलन',
    description: 'वैश्विक हिंदी सम्मेलन गूगल ई-मेल समूह, मासिक बुलेटिन तथा ई-संगोष्ठी अंक संग्रह।'
  },
  '/admin': {
    title: 'व्यवस्थापक पटल (Admin CMS) | वैश्विक हिंदी सम्मेलन',
    description: 'सामग्री, प्रकाशन, समाचार, न्यूज़लेटर, भाषा रक्षक एवं वीडियो दीर्घा प्रबंधन पटल।'
  }
};

export default function Layout({ children, credits, pageTitle }) {
  const { site, adminSession, logoutAdmin } = useContent();
  const [menuOpen, setMenuOpen] = useState(false);
  const { pathname, hash } = useLocation();
  const isAdminRoute = pathname === '/admin';
  const editTab = ROUTE_TO_ADMIN_TAB[pathname] || 'site';

  useEffect(() => {
    const meta = ROUTE_META[pathname] || ROUTE_META['/'];
    document.title = pageTitle || meta.title;
    const descEl = document.querySelector('meta[name="description"]');
    if (descEl) descEl.setAttribute('content', meta.description);
    const canonicalEl = document.querySelector('link[rel="canonical"]');
    if (canonicalEl) {
      canonicalEl.setAttribute(
        'href',
        `https://vhs-website.navalo.workers.dev${pathname === '/' ? '/' : pathname}`
      );
    }
  }, [pathname, pageTitle]);

  useEffect(() => {
    setMenuOpen(false);
    if (hash) {
      const target = document.getElementById(hash.slice(1));
      if (target) {
        target.scrollIntoView();
        return;
      }
    }
    window.scrollTo(0, 0);
  }, [pathname, hash]);

  useEffect(() => {
    if (!menuOpen) return;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') setMenuOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [menuOpen]);

  return (
    <>
      <div className="hindi-watermark" aria-hidden="true">
        <svg className="hindi-watermark-svg" width="100%" height="100%" xmlns="http://www.w3.org/2000/svg">
          <defs>
            <pattern id="devanagari-bg" width="520" height="360" patternUnits="userSpaceOnUse">
              <text x="24" y="68" fontSize="42" fontWeight="600" fill="currentColor" opacity="0.85">
                अ आ इ ई उ ऊ ए ऐ ओ औ
              </text>
              <text x="48" y="148" fontSize="34" fontWeight="500" fill="currentColor" opacity="0.7">
                क ख ग घ च छ ज झ ट ठ ड ढ ण
              </text>
              <text x="16" y="228" fontSize="36" fontWeight="500" fill="currentColor" opacity="0.65">
                त थ द ध न प फ ब भ म य र ल व
              </text>
              <text x="72" y="308" fontSize="44" fontWeight="600" fill="currentColor" opacity="0.8">
                श ष स ह क्ष त्र ज्ञ हिंदी ॥
              </text>
            </pattern>
          </defs>
          <rect width="100%" height="100%" fill="url(#devanagari-bg)" />
          <text
            x="94%"
            y="88%"
            textAnchor="end"
            fontSize="220"
            fontWeight="700"
            fill="currentColor"
            opacity="0.45"
          >
            हिंदी
          </text>
        </svg>
      </div>

      <a className="skip-link" href="#main-content">
        मुख्य सामग्री पर जाएं
      </a>

      {adminSession?.authenticated && (
        <div className="admin-mode-bar" role="region" aria-label="व्यवस्थापक मोड सूचना (Admin Mode)">
          <div className="container admin-mode-bar-inner">
            <div className="admin-mode-badge">
              <span className="admin-mode-dot" aria-hidden="true" />
              <ThemeIcon icon={LockPasswordIcon} size={17} />
              <span>व्यवस्थापक मोड सक्रिय (ADMIN MODE)</span>
            </div>
            <div className="admin-bar-actions">
              {!isAdminRoute ? (
                <>
                  <Link className="admin-bar-btn admin-bar-btn--primary" to={`/admin?tab=${editTab}`}>
                    <ThemeIcon icon={Edit02Icon} size={16} />
                    <span>इस पृष्ठ को संपादित करें (Edit This Page)</span>
                  </Link>
                  <Link className="admin-bar-btn" to="/admin">
                    <span>सभी अनुभाग (All Admin Sections)</span>
                  </Link>
                </>
              ) : (
                <Link className="admin-bar-btn admin-bar-btn--primary" to="/">
                  <ThemeIcon icon={EyeIcon} size={16} />
                  <span>लाइव वेबसाइट देखें (View Website)</span>
                </Link>
              )}
              <button type="button" className="admin-bar-btn" onClick={logoutAdmin}>
                <ThemeIcon icon={Logout01Icon} size={16} />
                <span>लॉगआउट (Sign Out)</span>
              </button>
            </div>
          </div>
        </div>
      )}

      <header className={`site-header${adminSession?.authenticated ? ' site-header--below-admin' : ''}`}>
        <div className="container nav-bar">
          <Link className="brand" to="/" aria-label="वैश्विक हिंदी सम्मेलन मुख्य पृष्ठ">
            <span className="brand-mark brand-mark--animated keep-motion" data-slot="logo" data-alt="वैश्विक हिंदी सम्मेलन का प्रतीक चिह्न">
              <img
                src="/logo/Latest%20LOGO%20-%20small.jpg"
                width="108"
                height="92"
                alt="वैश्विक हिंदी सम्मेलन प्रतीक चिह्न"
              />
            </span>
            <span className="brand-text">
              <span className="brand-title">{site.orgName}</span>
              <span className="brand-sub" translate="no">{site.orgNameEn}</span>
            </span>
          </Link>

          <button
            className="nav-toggle"
            type="button"
            aria-expanded={menuOpen}
            aria-controls="primary-nav"
            aria-label={menuOpen ? 'मेनू बंद करें (Close Menu)' : 'मेनू खोलें (Open Menu)'}
            onClick={() => setMenuOpen((prev) => !prev)}
          >
            <ThemeIcon icon={menuOpen ? Cancel01Icon : Menu01Icon} size={18} />
            <span>मेनू</span>
          </button>

          <nav aria-label="मुख्य नेविगेशन">
            <ul className={`nav-links${menuOpen ? ' is-open' : ''}`} id="primary-nav">
              {site.nav.map((item) => (
                <li key={item.to}>
                  <NavLink
                    to={item.to}
                    end={item.to === '/'}
                    className={({ isActive }) => (isActive ? 'is-active' : undefined)}
                  >
                    <ThemeIcon icon={NAV_ICONS[item.to]} size={17} className="nav-icon" />
                    <span className="nav-label">
                      <span>{item.label}</span>
                      {item.labelEn && (
                        <span className="nav-label-en" lang="en" translate="no">{item.labelEn}</span>
                      )}
                    </span>
                  </NavLink>
                </li>
              ))}
              <li>
                <NavLink
                  to="/videos"
                  className={({ isActive }) => `nav-yt-link${isActive ? ' is-active' : ''}`}
                >
                  <YouTubeIcon size={20} />
                  <span className="nav-label">
                    <span>यूट्यूब</span>
                    <span className="nav-label-en" lang="en" translate="no">YouTube</span>
                  </span>
                </NavLink>
              </li>
            </ul>
          </nav>
        </div>
      </header>

      <main id="main-content" tabIndex={-1}>{children}</main>

      <footer className="site-footer">
        <div className="container">
          <div className="footer-grid">
            <div className="footer-brand">
              <img
                className="footer-logo"
                src="/logo/Latest%20LOGO.jpg"
                width="108"
                height="109"
                alt="वैश्विक हिंदी सम्मेलन प्रतीक चिह्न"
                loading="lazy"
              />
              <div>
                <p className="brand-title">{site.orgName}</p>
                <p className="caption">{site.shortDesc}</p>
              </div>
            </div>

            <ul className="footer-links">
              <li><Link to="/">मुख्य पृष्ठ (Home)</Link></li>
              <li><Link to="/about">हमारे बारे में (About Us)</Link></li>
              <li><Link to="/about#contact">संपर्क करें (Contact Us)</Link></li>
              <li><Link to="/karyakram#vhs">वैश्विक हिंदी सम्मेलन कार्यक्रम</Link></li>
              <li><Link to="/karyakram#indian-languages">भारतीय भाषाओं के नए कार्यक्रम</Link></li>
              <li><Link to="/prakashan#samagri">नवीनतम आलेख एवं सामग्री</Link></li>
              <li><Link to="/prakashan#bhandar">प्रकाशित आलेख भंडार</Link></li>
              <li><Link to="/prakashan#books">पुस्तकालय</Link></li>
              <li><Link to="/bhasha-rakshak#parichay">भारत भाषा रक्षक परिचय</Link></li>
              <li><Link to="/gallery#press-cuttings">अभिलेखागार: प्रेस कतरन</Link></li>
              <li><Link to="/gallery#photo-gallery">अभिलेखागार: चित्र दीर्घा</Link></li>
              <li><Link to="/gallery#video-gallery">अभिलेखागार: वीडियो दीर्घा</Link></li>
              <li>
                <Link className="footer-yt-link" to="/videos">
                  <YouTubeIcon size={18} />
                  <span>यूट्यूब वीडियो दीर्घा</span>
                </Link>
              </li>
              <li>
                <a className="footer-yt-link" href={site.youtubeUrl} target="_blank" rel="noopener noreferrer">
                  <YouTubeIcon size={18} />
                  <span>यूट्यूब चैनल ({site.youtubeHandle})</span>
                </a>
              </li>
              <li>
                <Link className="inline-icon-link" to="/newsletters">
                  <ThemeIcon icon={Mail01Icon} size={16} />
                  <span>गूगल समूह न्यूज़लेटर</span>
                </Link>
              </li>
              <li>
                <Link className="inline-icon-link" to="/admin">
                  <ThemeIcon icon={LockPasswordIcon} size={16} />
                  <span>व्यवस्थापक लॉगिन (Admin)</span>
                </Link>
              </li>
            </ul>
          </div>

          <div className="footer-meta">
            <span>{site.orgName}, द्विभाषी संस्करण (हिंदी प्रमुख, अंग्रेजी सहायक)</span>
            {credits && <span data-credits>{credits}</span>}
          </div>
        </div>
      </footer>
    </>
  );
}
