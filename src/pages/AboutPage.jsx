import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Award01Icon,
  Globe02Icon,
  LibraryIcon,
  Mail01Icon,
  UserGroupIcon,
} from '@hugeicons/core-free-icons';
import Layout from '../components/Layout';
import YouTubeIcon from '../components/YouTubeIcon';
import AnimatedContent from '../components/reactbits/AnimatedContent';
import CircularGallery from '../components/reactbits/CircularGallery';
import CountUp from '../components/reactbits/CountUp';
import SpotlightCard from '../components/reactbits/SpotlightCard';
import { SectionIcon, ThemeIcon } from '../components/ThemeIcon';
import { useContent } from '../context/ContentContext';

export default function AboutPage() {
  const { site, about, newsletters } = useContent();
  const [activeMemberIdx, setActiveMemberIdx] = useState(0);

  const committeeMembers = about.executiveCommittee || [];
  const committeeItems = committeeMembers.map((member) => ({
    image: member.photo || '/logo/Latest%20LOGO%20-%20small.jpg',
    text: member.name,
    description: member.role,
    alt: `${member.name} (${member.role})`,
  }));
  const safeMemberIdx = Math.min(
    activeMemberIdx,
    Math.max(0, committeeItems.length - 1)
  );
  const credits = (
    <>
      Photographs:{' '}
      <a href="https://commons.wikimedia.org/wiki/File:Interior_of_Cantys_Bookshop_July_2022.jpg">Nick-D</a> (CC BY-SA 4.0, Wikimedia Commons)
    </>
  );

  return (
    <Layout credits={credits}>
      <section className="hero hero--banner" aria-labelledby="about-title">
        <div className="container">
          <div className="hero-copy">
            <h1 id="about-title">
              हमारे बारे में{' '}
              <span className="head-en" lang="en" translate="no">
                About Vaishwik Hindi Sammelan
              </span>
            </h1>
            <p className="lead">{site.heroLead}</p>
            <p className="muted">{about.founded}</p>
            <div className="hero-actions">
              <a className="btn btn--primary" href="#committee">
                <ThemeIcon icon={UserGroupIcon} size={18} />
                <span>कार्य-समिति एवं पदाधिकारी</span>
              </a>
              <a className="btn" href="#kamini-tribute">
                <ThemeIcon icon={Award01Icon} size={18} />
                <span>डॉ. कामिनी स्मृति सम्मान</span>
              </a>
              <a className="btn" href={site.wikipediaUrl} target="_blank" rel="noopener noreferrer">
                <ThemeIcon icon={Globe02Icon} size={18} />
                <span>विकिपीडिया पृष्ठ देखें</span>
              </a>
              <a className="btn" href="#contact">
                <ThemeIcon icon={Mail01Icon} size={18} />
                <span>संपर्क करें</span>
              </a>
            </div>
          </div>
        </div>
      </section>

      <section className="section band--paper fibre" aria-labelledby="mission-title">
        <div className="container">
          <h2 className="visually-hidden" id="mission-title">हमारा संकल्प</h2>
          <p className="statement">
            {about.missionStatement ||
              'विदेशी भाषा के बंधन से मुक्त होकर जनभाषा और भारतीय भाषाओं के माध्यम से ही ज्ञान-विज्ञान, शिक्षा, रोजगार व संस्कृति का विकास संभव है।'}
          </p>
          <p className="caption" style={{ marginTop: 'var(--space-lg)' }}>{about.community}</p>
          <div className="impact-grid" style={{ marginTop: 'var(--space-xl)' }}>
            <div className="impact-stat">
              <span className="impact-number">
                <CountUp to={12500} separator="," suffix="+" duration={1.3} />
              </span>
              <span className="impact-label">कुल भाषा-प्रेमी सदस्य</span>
            </div>
            <div className="impact-stat">
              <span className="impact-number">
                <CountUp to={8500} separator="," suffix="+" duration={1.3} />
              </span>
              <span className="impact-label">गूगल ई-मेल समूह सदस्य</span>
            </div>
            <div className="impact-stat">
              <span className="impact-number">
                <CountUp to={4000} separator="," suffix="+" duration={1.2} />
              </span>
              <span className="impact-label">सोशल मीडिया समूह सदस्य</span>
            </div>
            <div className="impact-stat">
              <span className="impact-number">
                <CountUp to={committeeMembers.length || 12} duration={0.9} />
              </span>
              <span className="impact-label">केंद्रीय कार्य-समिति सदस्य</span>
            </div>
          </div>
        </div>
      </section>

      <section className="section--roomy" aria-labelledby="pillars-title">
        <div className="container">
          <div className="section-head">
            <h2 id="pillars-title">
              <span className="head-main">
                <SectionIcon icon={LibraryIcon} />
                <span>संगठन के चार प्रमुख आधार</span>
              </span>
              <span className="head-en" lang="en" translate="no">
                Four Foundational Pillars
              </span>
            </h2>
            <p className="lead">सांस्कृतिक धरोहर, ई-गवर्नेंस और आधुनिक संवाद के बीच सेतु बनाने वाले मुख्य कार्यक्षेत्र।</p>
          </div>

          <AnimatedContent
            className="pillars-grid"
            distance={18}
            duration={0.45}
            stagger={0.07}
            threshold={0.08}
          >
            {(about.pillars || []).map((pillar) => (
              <SpotlightCard
                key={pillar.id || pillar.index}
                className="vhs-spotlight vhs-spotlight--paper2"
                theme="light"
                spotlightColor="#2b45a8"
                intensity={0.08}
              >
                <span className="ledger-index">{pillar.index}</span>
                <h3>{pillar.title}</h3>
                <p style={{ color: 'var(--color-ink-2)' }}>{pillar.description}</p>
                {pillar.link && (
                  <div style={{ marginTop: 'auto' }}>
                    <Link className="ledger-link" to={pillar.link}>
                      {pillar.linkLabel || 'विवरण देखें'} →
                    </Link>
                  </div>
                )}
              </SpotlightCard>
            ))}
          </AnimatedContent>
        </div>
      </section>

      <section className="section band--paper" id="committee" aria-labelledby="committee-title">
        <div className="container">
          <div className="section-head">
            <h2 id="committee-title">
              <span className="head-main">
                <SectionIcon icon={UserGroupIcon} />
                <span>कार्य-समिति एवं पदाधिकारी</span>
              </span>
              <span className="head-en" lang="en" translate="no">
                Executive Committee &amp; Leadership
              </span>
            </h2>
            <p className="lead">वैश्विक हिंदी सम्मेलन का संचालन करने वाली केंद्रीय कार्य-समिति एवं मार्गदर्शक मंडल।</p>
          </div>

          {committeeItems.length > 0 && (
            <>
              <div className="committee-carousel-wrap">
                <CircularGallery
                  items={committeeItems}
                  bend={2.5}
                  textColor="#2a1f18"
                  font="700 28px 'Noto Sans Devanagari', sans-serif"
                  borderRadius={0.05}
                  scrollEase={0.06}
                  autoScroll={0.8}
                  selectedIndex={safeMemberIdx}
                  onActiveChange={(idx) => setActiveMemberIdx(idx)}
                />
              </div>

              <div className="committee-roster" aria-label="पदाधिकारी त्वरित चयन (Quick Select)">
                {committeeItems.map((m, idx) => (
                  <button
                    key={committeeMembers[idx]?.id || `${m.description}-${idx}`}
                    type="button"
                    className={`committee-roster-btn${safeMemberIdx === idx ? ' is-active' : ''}`}
                    aria-pressed={safeMemberIdx === idx}
                    onClick={() => setActiveMemberIdx(idx)}
                  >
                    <strong>{m.text}</strong>
                    <span>{m.description}</span>
                  </button>
                ))}
              </div>
            </>
          )}

          <ul className="ledger" style={{ marginTop: 'var(--space-2xl)' }}>
            <li className="ledger-row">
              <span className="ledger-index">मंडल 01</span>
              <span className="ledger-title">मार्गदर्शक मंडल</span>
              <span className="ledger-desc">{about.mentors}</span>
            </li>
            <li className="ledger-row">
              <span className="ledger-index">मंडल 02</span>
              <span className="ledger-title">सलाहकार मंडल</span>
              <span className="ledger-desc">{about.advisors}</span>
            </li>
            <li className="ledger-row">
              <span className="ledger-index">मंडल 03</span>
              <span className="ledger-title">वैश्विक समन्वयक</span>
              <span className="ledger-desc">{about.globalCoordinators}</span>
            </li>
            <li className="ledger-row">
              <span className="ledger-index">मंडल 04</span>
              <span className="ledger-title">राष्ट्रीय समन्वयक</span>
              <span className="ledger-desc">{about.nationalCoordinators}</span>
            </li>
          </ul>
        </div>
      </section>

      <section className="section--roomy" id="kamini-tribute" aria-labelledby="kamini-title">
        <div className="container">
          <div className="section-head">
            <h2 id="kamini-title">
              <span className="head-main">
                <SectionIcon icon={Award01Icon} />
                <span>{about.kaminiTribute?.title}</span>
              </span>
              <span className="head-en" lang="en" translate="no">
                Dr. Kamini Memorial Global Hindi Service Award
              </span>
            </h2>
            <p className="lead">संस्था की सह-संस्थापिका एवं व्यवस्था-प्रभारी डॉ. श्रीमती कामिनी गुप्ता की स्मृति में स्थापित सम्मान।</p>
          </div>
          <p>{about.kaminiTribute?.body}</p>
        </div>
      </section>

      <section className="section band--paper" id="contact" aria-labelledby="contact-title">
        <div className="container split">
          <div className="split-copy">
            <h2 id="contact-title">
              <span className="head-main">
                <SectionIcon icon={Mail01Icon} />
                <span>संपर्क करें</span>
              </span>
              <span className="head-en" lang="en" translate="no">
                Contact Us &amp; Organization Details
              </span>
            </h2>
            <p className="lead">देश-विदेश के सभी भारतीय-भाषा प्रेमी बिना किसी शुल्क के इस भाषा-संवर्धन प्रयास से जुड़ सकते हैं।</p>
            <dl className="contact-details-list">
              <div>
                <dt>पंजीकृत कार्यक्षेत्र (Registered Office)</dt>
                <dd>{site.contact?.address}</dd>
              </div>
              <div>
                <dt>संपर्क ईमेल एवं दूरभाष (Email &amp; Phone)</dt>
                <dd>{site.contact?.emailPhone}</dd>
              </div>
              {(newsletters?.googleGroupUrl || newsletters?.subscribeEmail) && (
                <div>
                  <dt>गूगल ई-मेल समूह (Google Group)</dt>
                  <dd className="hero-actions" style={{ paddingTop: 0 }}>
                    {newsletters.googleGroupUrl && (
                      <a
                        className="action-pill"
                        href={newsletters.googleGroupUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        <ThemeIcon icon={Globe02Icon} size={16} />
                        <span>गूगल समूह खोलें</span>
                      </a>
                    )}
                    {newsletters.subscribeEmail && (
                      <a className="action-pill" href={`mailto:${newsletters.subscribeEmail}`}>
                        <ThemeIcon icon={Mail01Icon} size={16} />
                        <span>{newsletters.subscribeEmail}</span>
                      </a>
                    )}
                  </dd>
                </div>
              )}
              <div>
                <dt>आधिकारिक चैनल (Official Channels)</dt>
                <dd className="hero-actions" style={{ paddingTop: 0 }}>
                  {site.youtubeUrl && (
                    <a
                      className="action-pill"
                      href={site.youtubeUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      <YouTubeIcon size={18} />
                      <span>यूट्यूब ({site.youtubeHandle})</span>
                    </a>
                  )}
                  {site.wikipediaUrl && (
                    <a
                      className="action-pill"
                      href={site.wikipediaUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      <ThemeIcon icon={Globe02Icon} size={16} />
                      <span>विकिपीडिया</span>
                    </a>
                  )}
                </dd>
              </div>
            </dl>
          </div>

          <div className="split-media">
            <figure className="photo photo--split" data-slot="about-photo" data-alt="पुस्तकालय एवं पठन कक्ष का चित्र">
              <img
                src="https://upload.wikimedia.org/wikipedia/commons/thumb/3/33/Interior_of_Cantys_Bookshop_July_2022.jpg/1280px-Interior_of_Cantys_Bookshop_July_2022.jpg"
                sizes="(min-width: 60rem) 50vw, 100vw"
                width="4032"
                height="3024"
                loading="lazy"
                alt="ऊंची पुस्तक अलमारियों से सजा अध्ययन कक्ष"
              />
            </figure>
          </div>
        </div>
      </section>
    </Layout>
  );
}
