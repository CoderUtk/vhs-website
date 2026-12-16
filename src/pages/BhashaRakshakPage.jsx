import { useState, useEffect, useRef } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import {
  Award01Icon,
  CheckmarkCircle02Icon,
  Globe02Icon,
  LibraryIcon,
  QuillWrite01Icon,
  Shield01Icon,
  UserGroupIcon,
} from '@hugeicons/core-free-icons';
import Layout from '../components/Layout';
import SmartLink from '../components/SmartLink';
import { SectionIcon, ThemeIcon } from '../components/ThemeIcon';
import AnimatedContent from '../components/reactbits/AnimatedContent';
import GlideSelect from '../components/reactbits/GlideSelect';
import SpotlightCard from '../components/reactbits/SpotlightCard';
import { useContent } from '../context/ContentContext';
import { getInitials } from '../utils/mediaTools';

const DIVISION_ICONS = [
  Shield01Icon,
  Award01Icon,
  Globe02Icon,
  QuillWrite01Icon,
  CheckmarkCircle02Icon,
  LibraryIcon,
];

export default function BhashaRakshakPage() {
  const { rakshak: rakshakData } = useContent();
  const { hash } = useLocation();
  const navigate = useNavigate();
  const tabRefs = useRef([]);
  const [activeId, setActiveId] = useState(rakshakData.divisions[0]?.id || 'prahari');
  const [profileCategory, setProfileCategory] = useState('सभी');
  const [query, setQuery] = useState('');

  useEffect(() => {
    const slug = hash.slice(1);
    if (slug && rakshakData.divisions.some((d) => d.id === slug)) {
      setActiveId(slug);
    }
  }, [hash]);

  const selectDivision = (id, syncHash = true) => {
    setActiveId(id);
    if (syncHash) navigate(`#${id}`, { replace: true });
  };

  const handleTabKeyDown = (e, idx) => {
    const len = rakshakData.divisions.length;
    let nextIdx = null;
    if (e.key === 'ArrowRight' || e.key === 'ArrowDown') nextIdx = (idx + 1) % len;
    else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') nextIdx = (idx - 1 + len) % len;
    if (nextIdx !== null) {
      e.preventDefault();
      const next = rakshakData.divisions[nextIdx];
      selectDivision(next.id, true);
      tabRefs.current[nextIdx]?.focus({ preventScroll: true });
    }
  };

  const activeDivision =
    rakshakData.divisions.find((d) => d.id === activeId) || rakshakData.divisions[0];

  const q = query.trim().toLowerCase();
  const filteredProfiles = rakshakData.profiles.filter((p) => {
    const matchesCat = profileCategory === 'सभी' || p.category === profileCategory;
    const matchesQuery =
      !q ||
      p.name.toLowerCase().includes(q) ||
      p.category.toLowerCase().includes(q) ||
      p.articleTitle.toLowerCase().includes(q);
    return matchesCat && matchesQuery;
  });

  const filteredDivisions = !q
    ? rakshakData.divisions
    : rakshakData.divisions.filter(
        (d) =>
          d.title.toLowerCase().includes(q) ||
          d.titleEn.toLowerCase().includes(q) ||
          d.summary.toLowerCase().includes(q) ||
          d.role.toLowerCase().includes(q)
      );

  const profileCategoryOptions = ['सभी', ...rakshakData.divisions.map((d) => d.title)].map((cat) => ({
    value: cat,
    label: cat,
    tag: String(
      cat === 'सभी'
        ? rakshakData.profiles.length
        : rakshakData.profiles.filter((p) => p.category === cat).length
    ),
  }));

  const credits = (
    <>
      Photographs:{' '}
      <a href="https://commons.wikimedia.org/wiki/File:BlackInkBottle.JPG">Eric Magnan</a> (CC BY-SA 4.0, Wikimedia Commons)
    </>
  );

  return (
    <Layout credits={credits}>
      <section className="hero hero--banner" aria-labelledby="rakshak-title">
        <div className="container">
          <div className="hero-copy">
            <h1 id="rakshak-title">
              भारतीय भाषा रक्षक{' '}
              <span className="head-en" lang="en" translate="no">
                Bhartiya Bhasha Rakshak (Guardians of Indian Languages)
              </span>
            </h1>
            <p className="lead">भारत और विश्व भर में हिंदी तथा भारतीय भाषाओं की रक्षा, सेवा व प्रसार करने वाले छह प्रमुख सम्मान एवं परिचय प्रभाग।</p>
          </div>
        </div>
      </section>

      <section className="section--roomy" aria-labelledby="rakshak-dir-title">
        <div className="container">
          <div className="section-head">
            <h2 id="rakshak-dir-title">
              <span className="head-main">
                <SectionIcon icon={Shield01Icon} />
                <span>रक्षक श्रेणियां एवं परिचय निर्देशिका</span>
              </span>
              <span className="head-en" lang="en" translate="no">
                Six Honor Divisions &amp; Overview
              </span>
            </h2>
            <p className="lead">नीचे दिए गए छह प्रभागों में से श्रेणी चुनकर संबंधित भूमिका और विवरण देखें।</p>
          </div>

          <div className="seg" role="tablist" aria-label="भारतीय भाषा रक्षक छह श्रेणियां">
            {rakshakData.divisions.map((div, idx) => (
              <button
                key={div.id}
                ref={(el) => {
                  tabRefs.current[idx] = el;
                }}
                className="tab"
                role="tab"
                type="button"
                id={`tab-${div.id}`}
                tabIndex={activeId === div.id ? 0 : -1}
                aria-selected={activeId === div.id}
                aria-controls={div.id}
                onClick={() => selectDivision(div.id, true)}
                onKeyDown={(e) => handleTabKeyDown(e, idx)}
              >
                <ThemeIcon icon={DIVISION_ICONS[idx % DIVISION_ICONS.length]} size={16} />
                <span>{Number(div.number)}. {div.title}</span>
              </button>
            ))}
          </div>

          <SpotlightCard
            className="vhs-spotlight vhs-spotlight--paper2"
            theme="light"
            spotlightColor="#2b45a8"
            intensity={0.08}
          >
            <div className="split" id={activeDivision.id} role="tabpanel" aria-labelledby={`tab-${activeDivision.id}`}>
              <div className="split-copy">
                <h3>
                  {Number(activeDivision.number)}. {activeDivision.title}{' '}
                  <span className="head-en" lang="en" translate="no">
                    {activeDivision.titleEn}
                  </span>
                </h3>
                <p className="lead">{activeDivision.summary}</p>
                <p>मुख्य भूमिका: {activeDivision.role}</p>
                <p>
                  अभिलेख स्थिति: <span className="fill" data-fill={activeDivision.id}>{activeDivision.slotNote}</span>
                </p>
              </div>

              <div className="split-media">
                <figure className="photo photo--split" data-slot="rakshak-ink" data-alt="स्याही और लेखनी का प्रतीकात्मक चित्र">
                  <img
                    src="https://upload.wikimedia.org/wikipedia/commons/thumb/c/c0/BlackInkBottle.JPG/1280px-BlackInkBottle.JPG"
                    sizes="(min-width: 60rem) 48vw, 100vw"
                    width="3310"
                    height="2216"
                    style={{ objectPosition: '55% 50%' }}
                    loading="lazy"
                    alt="काली स्याही की खुली कांच की दवात"
                  />
                </figure>
              </div>
            </div>
          </SpotlightCard>
        </div>
      </section>

      <section className="section band--paper fibre" id="parichay" aria-labelledby="parichay-title">
        <div className="container">
          <div className="section-head">
            <h2 id="parichay-title">
              <span className="head-main">
                <SectionIcon icon={UserGroupIcon} />
                <span>भारत भाषा रक्षक परिचय</span>
              </span>
              <span className="head-en" lang="en" translate="no">
                Honoree Profiles &amp; Biographical Directory
              </span>
            </h2>
            <p className="lead">नाम, श्रेणी, चित्र तथा परिचय आलेख के लिंक सहित भाषा रक्षक सूची।</p>
          </div>

          <div className="search-row">
            <input
              id="rakshak-search"
              name="rakshak-search"
              className="search-input"
              type="search"
              autoComplete="off"
              enterKeyHint="search"
              aria-label="भारत भाषा रक्षक खोजें"
              placeholder="नाम या श्रेणी खोजें (जैसे: प्रहरी, सेनानी, विश्वदूत)…"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
            <div className="vhs-filter-control">
              <span className="vhs-filter-label">श्रेणी फ़िल्टर:</span>
              <GlideSelect
                className="vhs-glide-select"
                ariaLabel="परिचय श्रेणी फ़िल्टर"
                options={profileCategoryOptions}
                value={profileCategory}
                onChange={(val) => setProfileCategory(val)}
                menuWidth={320}
                align="right"
                radius={2}
                size="md"
              />
            </div>
          </div>

          <div className="filter-status-bar" role="status" aria-live="polite">
            <span>
              श्रेणी: <strong>{profileCategory}</strong>
            </span>
            <span>
              कुल <strong>{filteredProfiles.length}</strong> परिचय
            </span>
          </div>

          <AnimatedContent
            key={`${profileCategory}-${q}`}
            trigger="mount"
            distance={14}
            duration={0.34}
            stagger={0.035}
            className="people-grid"
          >
            {filteredProfiles.map((profile) => {
              const hasPortrait =
                profile.image && !profile.image.includes('Latest%20LOGO');
              return (
                <article className="person-card" key={profile.id}>
                  <div className="person-media">
                    {hasPortrait ? (
                      <img
                        className="person-avatar"
                        src={profile.image}
                        alt={profile.name}
                        loading="lazy"
                      />
                    ) : (
                      <span className="person-initials" aria-hidden="true">
                        {getInitials(profile.name)}
                      </span>
                    )}
                  </div>
                  <div className="person-body">
                    <span className="ledger-index">{profile.category}</span>
                    <h3 className="person-name">{profile.name}</h3>
                    <SmartLink className="ledger-link" to={profile.articleLink}>
                      {profile.articleTitle}
                    </SmartLink>
                  </div>
                </article>
              );
            })}
            {!filteredProfiles.length && (
              <p className="muted">कोई मेल खाने वाली परिचय प्रविष्टि नहीं मिली।</p>
            )}
          </AnimatedContent>
        </div>
      </section>

      <section className="section" aria-labelledby="all-six-title">
        <div className="container">
          <div className="section-head">
            <h2 id="all-six-title">
              छहों प्रभागों की समग्र तालिका{' '}
              <span className="head-en" lang="en" translate="no">
                Summary Ledger of All Six Divisions
              </span>
            </h2>
            <p className="lead">सभी श्रेणियों की संरचना एक दृष्टि में।</p>
          </div>

          <div className="table-wrap">
            <table className="ledger-table ledger-table--responsive">
              <thead>
                <tr>
                  <th>हिंदी श्रेणी</th>
                  <th>क्रमांक</th>
                  <th>अंग्रेजी नाम</th>
                  <th>मुख्य भूमिका</th>
                  <th>विवरण</th>
                </tr>
              </thead>
              <tbody>
                {filteredDivisions.map((div) => (
                  <tr key={div.id}>
                    <td data-label="हिंदी श्रेणी">
                      <span className="ledger-primary-title">{div.title}</span>
                    </td>
                    <td className="num" data-label="क्रमांक">{div.number}</td>
                    <td translate="no" data-label="अंग्रेजी नाम">{div.titleEn}</td>
                    <td data-label="मुख्य भूमिका">{div.role}</td>
                    <td data-label="विवरण">
                      <button
                        type="button"
                        className="action-pill"
                        style={{ cursor: 'pointer', fontFamily: 'inherit' }}
                        onClick={() => {
                          selectDivision(div.id, true);
                          document.getElementById('rakshak-dir-title')?.scrollIntoView({ behavior: 'smooth' });
                        }}
                      >
                        विवरण देखें
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>
    </Layout>
  );
}
