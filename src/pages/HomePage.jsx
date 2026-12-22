import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Award01Icon,
  BookOpen01Icon,
  Calendar03Icon,
  LibraryIcon,
  Mail01Icon,
  NewspaperIcon,
  QuillWrite01Icon,
  Shield01Icon,
  Video01Icon,
} from '@hugeicons/core-free-icons';
import Layout from '../components/Layout';
import YouTubeIcon from '../components/YouTubeIcon';
import { SectionIcon, ThemeIcon } from '../components/ThemeIcon';
import AnimatedContent from '../components/reactbits/AnimatedContent';
import AnimatedList from '../components/reactbits/AnimatedList';
import Carousel from '../components/reactbits/Carousel';
import CountUp from '../components/reactbits/CountUp';
import FadeContent from '../components/reactbits/FadeContent';
import RubberSegment from '../components/reactbits/RubberSegment';
import SpotlightCard from '../components/reactbits/SpotlightCard';
import { useContent } from '../context/ContentContext';

export default function HomePage() {
  const {
    site,
    news: newsData,
    programs: programsData,
    gallery: galleryData,
    newsletters,
    rakshak: rakshakData,
  } = useContent();
  const [programTab, setProgramTab] = useState('vhs');
  const navigate = useNavigate();

  const divisions = rakshakData?.divisions || [];
  const divisionSlides = divisions.map((div) => (
    <div className="vhs-division-slide" key={div.id}>
      <div>
        <div className="vhs-division-head">
          <span className="vhs-division-badge">प्रभाग {div.number}</span>
          <ThemeIcon icon={Shield01Icon} size={18} />
        </div>
        <h3 className="vhs-division-title" style={{ marginTop: 'var(--space-sm)' }}>
          {div.title}
        </h3>
        <div className="vhs-division-en" lang="en" translate="no">
          {div.titleEn}
        </div>
        <p className="vhs-division-summary" style={{ marginTop: 'var(--space-sm)' }}>
          {div.summary}
        </p>
      </div>
      <div>
        <p className="vhs-division-note">{div.slotNote}</p>
        <div style={{ marginTop: 'var(--space-sm)' }}>
          <Link className="ledger-link" to={`/bhasha-rakshak#${div.id}`}>
            {div.title} विवरण देखें →
          </Link>
        </div>
      </div>
    </div>
  ));

  const newsItems = newsData.newsItems.map((item) => ({
    title: item.title,
    description: item.description,
    meta: item.meta,
    link: item.link
  }));

  const credits = (
    <>
      Photographs:{' '}
      <a href="https://commons.wikimedia.org/wiki/File:%E0%A4%B5%E0%A5%88%E0%A4%B6%E0%A5%8D%E0%A4%B5%E0%A4%BF%E0%A4%95_%E0%A4%B9%E0%A4%BF%E0%A4%82%E0%A4%A6%E0%A5%80_%E0%A4%B8%E0%A4%AE%E0%A5%8D%E0%A4%AE%E0%A5%87%E0%A4%B2%E0%A4%A8_2014_-_%E0%A4%B8%E0%A4%AD%E0%A4%BE%E0%A4%97%E0%A4%BE%E0%A4%B0.jpg">वैश्विक हिंदी सम्मेलन</a> (CC BY-SA 4.0),{' '}
      <a href="https://commons.wikimedia.org/wiki/File:Fountain_pen_writing_(literacy).jpg">Petar Milošević</a> (CC BY-SA 4.0),{' '}
      <a href="https://commons.wikimedia.org/wiki/File:Old_Books_01.JPG">Ch. Maderthoner</a> (CC0, Wikimedia Commons)
    </>
  );

  return (
    <Layout credits={credits}>
      <section className="hero" aria-labelledby="hero-title">
        <div className="container hero-grid">
          <div className="hero-copy">
            <div className="hero-logo-crest keep-motion">
              <div className="hero-logo-emblem">
                <img
                  src="/logo/Latest%20LOGO.jpg"
                  width="84"
                  height="85"
                  alt="वैश्विक हिंदी सम्मेलन आधिकारिक प्रतीक चिह्न"
                />
              </div>
              <div className="hero-logo-caption">
                <span className="hero-logo-tag">आधिकारिक प्रतीक चिह्न</span>
                <span className="hero-logo-sub">{site.orgName} ({site.orgNameEn})</span>
              </div>
            </div>
            <h1 id="hero-title">
              {site.heroHeadline}{' '}
              <span className="head-en" lang="en" translate="no">
                Vaishwik Hindi Sammelan (Global Hindi Conference)
              </span>
            </h1>
            <p className="lead">{site.heroLead}</p>
            <div className="hero-actions">
              <Link className="btn btn--primary" to="/karyakram">
                <ThemeIcon icon={Calendar03Icon} size={18} />
                <span>भाषा कार्यक्रम देखें</span>
              </Link>
              <Link className="btn" to="/bhasha-rakshak">
                <ThemeIcon icon={Shield01Icon} size={18} />
                <span>भारतीय भाषा रक्षक</span>
              </Link>
            </div>
          </div>

          <div className="hero-visual">
            <figure className="photo photo--hero" data-slot="hero" data-alt={site.heroImage.alt}>
              <img
                src={site.heroImage.src}
                sizes="(min-width: 60rem) 55vw, 100vw"
                width={site.heroImage.width}
                height={site.heroImage.height}
                alt={site.heroImage.alt}
                fetchPriority="high"
              />
            </figure>
            <p className="caption">{site.heroImage.caption}</p>
          </div>
        </div>
      </section>

      <section className="impact-strip" aria-label="समुदाय एवं प्रमुख आंकड़े">
        <div className="container">
          <div className="impact-grid">
            <div className="impact-stat">
              <span className="impact-number">
                <CountUp to={12500} separator="," suffix="+" duration={1.3} />
              </span>
              <span className="impact-label">सक्रिय भाषा-प्रेमी सदस्य</span>
              <span className="impact-sub">गूगल ई-मेल एवं सोशल मीडिया मंच</span>
            </div>
            <div className="impact-stat">
              <span className="impact-number">
                <CountUp to={8500} separator="," suffix="+" duration={1.3} />
              </span>
              <span className="impact-label">गूगल समूह संवाद सदस्य</span>
              <span className="impact-sub" translate="no">hindimumbai@googlegroups.com</span>
            </div>
            <div className="impact-stat">
              <span className="impact-number">
                <CountUp to={2012} duration={1.1} />
              </span>
              <span className="impact-label">आधारशिला वर्ष (मुंबई)</span>
              <span className="impact-sub">वैश्विक हिंदी सम्मेलन एवं ई-संगोष्ठी</span>
            </div>
            <div className="impact-stat">
              <span className="impact-number">
                <CountUp to={divisions.length || 6} duration={0.9} />
              </span>
              <span className="impact-label">भारतीय भाषा रक्षक प्रभाग</span>
              <span className="impact-sub">प्रहरी, सेनानी, विश्वदूत व सम्मान</span>
            </div>
          </div>
        </div>
      </section>

      <section className="section--roomy" aria-labelledby="news-title">
        <div className="container">
          <div className="section-head">
            <h2 id="news-title">
              <span className="head-main">
                <SectionIcon icon={NewspaperIcon} />
                <span>नवीनतम भाषा समाचार</span>
              </span>
              <span className="head-en" lang="en" translate="no">
                Latest Language News &amp; Updates
              </span>
            </h2>
            <p className="lead">हिंदी, भारतीय भाषाओं और अंतर्राष्ट्रीय संवाद से जुड़ी ताजा सूचनाएं तथा प्रेस विज्ञप्तियां।</p>
          </div>

          <FadeContent duration={0.5} threshold={0.1}>
            <AnimatedList
              className="vhs-animated-list"
              items={newsItems}
              theme="light"
              accentColor="#2b45a8"
              radius={2}
              maxHeight={380}
              showGradients={false}
              onItemSelect={(item) => {
                if (!item?.link) return;
                if (/^(https?:|mailto:)/i.test(item.link)) {
                  window.open(item.link, '_blank', 'noopener,noreferrer');
                } else {
                  navigate(item.link);
                }
              }}
            />
          </FadeContent>
        </div>
      </section>

      <section className="section band--paper fibre" aria-labelledby="sevi-title">
        <div className="container split">
          <div className="split-copy">
            <h2 id="sevi-title">
              <span className="head-main">
                <SectionIcon icon={Award01Icon} />
                <span>{newsData.seviSpotlight.title}</span>
              </span>
              <span className="head-en" lang="en" translate="no">
                Indian Language Champions in the News
              </span>
            </h2>
            <p className="lead">{newsData.seviSpotlight.lead}</p>
            <p>{newsData.seviSpotlight.body}</p>
            <div>
              <Link className="btn" to="/bhasha-rakshak#sevi">भाषा सेवी विवरण पढ़ें</Link>
            </div>
          </div>

          <div className="split-media">
            <figure className="photo photo--split" data-slot="sevi" data-alt={newsData.seviSpotlight.image.alt}>
              <img
                src={newsData.seviSpotlight.image.src}
                sizes="(min-width: 60rem) 50vw, 100vw"
                width={newsData.seviSpotlight.image.width}
                height={newsData.seviSpotlight.image.height}
                style={{ objectPosition: '30% 50%' }}
                loading="lazy"
                alt={newsData.seviSpotlight.image.alt}
              />
            </figure>
          </div>
        </div>
      </section>

      <section className="section--deep band--pigment" aria-labelledby="programs-title">
        <div className="container">
          <div className="section-head">
            <h2 id="programs-title">
              <span className="head-main">
                <SectionIcon icon={Calendar03Icon} />
                <span>भाषा कार्यक्रम</span>
              </span>
              <span className="head-en" lang="en" translate="no">
                Conferences &amp; Indian Language Initiatives
              </span>
            </h2>
            <p className="lead">वैश्विक हिंदी सम्मेलन कार्यक्रम तथा भारतीय भाषाओं के नए कार्यक्रम।</p>
          </div>

          <div className="vhs-rubber-wrap">
            <RubberSegment
              className="vhs-rubber-segment"
              aria-label="कार्यक्रम श्रेणियां"
              value={programTab}
              onChange={(next) => setProgramTab(next)}
              equalSlots={false}
              radius={2}
              inset={4}
              items={[
                { value: 'vhs', label: 'वैश्विक हिंदी सम्मेलन कार्यक्रम' },
                { value: 'indian', label: 'भारतीय भाषाओं के नए कार्यक्रम' },
              ]}
            />
          </div>

          <AnimatedContent
            key={programTab}
            trigger="mount"
            distance={14}
            duration={0.32}
          >
            <ul
              className="ledger"
              id="panel-home-programs"
              aria-label={programTab === 'vhs' ? 'वैश्विक हिंदी सम्मेलन कार्यक्रम' : 'भारतीय भाषाओं के नए कार्यक्रम'}
            >
              {(programTab === 'vhs' ? programsData.vhsPrograms.slice(0, 8) : programsData.indianLanguagePrograms).map((prog) => (
                <li className="ledger-row" key={prog.id}>
                  <span className="ledger-index">{prog.category}</span>
                  <span className="ledger-title">{prog.title}</span>
                  <span className="ledger-desc">{prog.description}</span>
                  <Link
                    className="ledger-link"
                    to={programTab === 'vhs' ? '/karyakram#vhs' : '/karyakram#indian-languages'}
                  >
                    पूरा कार्यक्रम
                  </Link>
                </li>
              ))}
            </ul>
            {programTab === 'vhs' && programsData.vhsPrograms.length > 8 && (
              <div style={{ marginTop: 'var(--space-lg)' }}>
                <Link className="btn btn--light" to="/karyakram#vhs">
                  सभी {programsData.vhsPrograms.length} कार्यक्रम देखें →
                </Link>
              </div>
            )}
          </AnimatedContent>
        </div>
      </section>

      <section className="section--roomy" aria-labelledby="material-title">
        <div className="container">
          <div className="section-head">
            <h2 id="material-title">
              <span className="head-main">
                <SectionIcon icon={LibraryIcon} />
                <span>नवीनतम भाषा सामग्री</span>
              </span>
              <span className="head-en" lang="en" translate="no">
                Latest Language Resources &amp; Publications
              </span>
            </h2>
            <p className="lead">भाषा शोध, पुस्तकें, पत्रिकाएं तथा समाचार कतरनों का व्यवस्थित पठन संग्रह।</p>
          </div>

          <FadeContent duration={0.55} stagger={0.08} threshold={0.1} className="grid-3">
            <SpotlightCard className="vhs-spotlight" theme="light" spotlightColor="#2b45a8" intensity={0.08}>
              <h3>
                <span className="head-main">
                  <ThemeIcon icon={QuillWrite01Icon} size={20} />
                  <span>नवीनतम आलेख एवं सामग्री</span>
                </span>
                <span className="head-en" lang="en" translate="no">
                  Latest Articles &amp; Study Material
                </span>
              </h3>
              <p>विषय, श्रेणी, लेखक तथा प्रकाशित आलेख भंडार का व्यवस्थित संकलन।</p>
              <Link className="ledger-link" to="/prakashan#samagri">आलेख एवं सामग्री पढ़ें</Link>
            </SpotlightCard>

            <SpotlightCard className="vhs-spotlight" theme="light" spotlightColor="#2b45a8" intensity={0.08}>
              <h3>
                <span className="head-main">
                  <ThemeIcon icon={BookOpen01Icon} size={20} />
                  <span>पुस्तकालय (पुस्तक, पत्रिका एवं लेख)</span>
                </span>
                <span className="head-en" lang="en" translate="no">
                  Library of Books, Journals &amp; Writings
                </span>
              </h3>
              <p>पुस्तकों, पत्रिकाओं तथा प्रकाशित लेखों का वर्षवार पुस्तकालय संग्रह।</p>
              <Link className="ledger-link" to="/prakashan#books">पुस्तकालय देखें</Link>
            </SpotlightCard>

            <SpotlightCard className="vhs-spotlight" theme="light" spotlightColor="#2b45a8" intensity={0.08}>
              <h3>
                <span className="head-main">
                  <ThemeIcon icon={NewspaperIcon} size={20} />
                  <span>अभिलेखागार एवं यूट्यूब मंच</span>
                </span>
                <span className="head-en" lang="en" translate="no">
                  Archives &amp; Official YouTube Channel
                </span>
              </h3>
              <p>प्रेस कतरन, चित्र दीर्घा और वीडियो दीर्घा (यूट्यूब चैनल सहित)।</p>
              <div className="hero-actions">
                <Link className="ledger-link" to="/gallery">अभिलेखागार खोलें</Link>
                <Link className="ledger-link ledger-link--yt" to="/videos">
                  <YouTubeIcon size={20} />
                  <span>यूट्यूब वीडियो दीर्घा</span>
                </Link>
              </div>
            </SpotlightCard>
          </FadeContent>

          <div className="newsletter-banner">
            <div>
              <h3>
                <span className="head-main">
                  <SectionIcon icon={Mail01Icon} />
                  <span>गूगल समूह न्यूज़लेटर एवं ई-संगोष्ठी</span>
                </span>
                <span className="head-en" lang="en" translate="no">
                  Google Groups Newsletters ({newsletters.memberCountLabel})
                </span>
              </h3>
              <p className="muted" style={{ marginTop: 'var(--space-xs)' }}>
                {newsletters.groupDescription}
              </p>
            </div>
            <div className="hero-actions">
              <Link className="btn btn--primary" to="/newsletters">
                सभी न्यूज़लेटर अंक देखें
              </Link>
              {newsletters.googleGroupUrl && (
                <a
                  className="btn"
                  href={newsletters.googleGroupUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  गूगल समूह खोलें
                </a>
              )}
            </div>
          </div>

          <div style={{ marginTop: 'var(--space-2xl)' }}>
            <div className="section-head" style={{ marginBottom: 'var(--space-lg)' }}>
              <h3>
                <span className="head-main">
                  <SectionIcon icon={Video01Icon} />
                  <span>वीडियो दीर्घा (प्रमुख सत्र)</span>
                </span>
                <span className="head-en" lang="en" translate="no">
                  Featured Video Sessions
                </span>
              </h3>
              <div className="hero-actions">
                <Link className="btn" to="/videos">सभी वीडियो अभिलेख देखें</Link>
                <a
                  className="btn btn--primary"
                  href={site.youtubeUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <YouTubeIcon size={20} />
                  <span>यूट्यूब चैनल</span>
                </a>
              </div>
            </div>

            <AnimatedContent
              distance={20}
              duration={0.45}
              stagger={0.08}
              threshold={0.08}
              className="grid-3 video-grid"
              style={{ marginBottom: 0 }}
            >
              {galleryData.videos.slice(0, 3).map((v) => (
                <article className="video-card" key={v.id}>
                  <div className="video-frame">
                    <iframe
                      src={`https://www.youtube.com/embed/${v.videoId}`}
                      title={v.title}
                      loading="lazy"
                      allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                      referrerPolicy="strict-origin-when-cross-origin"
                      allowFullScreen
                    />
                  </div>
                  <div className="video-meta">
                    <span className="video-channel-row ledger-index">
                      <YouTubeIcon size={20} />
                      <span>{v.occasion} ({v.date}, {v.location})</span>
                    </span>
                    <h4 className="video-title">{v.title}</h4>
                  </div>
                </article>
              ))}
            </AnimatedContent>
          </div>
        </div>
      </section>

      <section className="section band--paper" aria-labelledby="rakshak-home-title">
        <div className="container split split--reverse">
          <div className="split-media">
            {divisionSlides.length > 0 ? (
              <Carousel
                className="vhs-carousel"
                theme="light"
                items={divisionSlides}
                baseWidth={520}
                aspectRatio={1.28}
                effect="slide"
                indicator="dots"
                arrows={true}
                loop={true}
                radius={2}
              />
            ) : (
              <figure className="photo photo--split" data-slot="books" data-alt="प्राचीन एवं सांस्कृतिक पुस्तकों का संग्रह">
                <img
                  src="https://upload.wikimedia.org/wikipedia/commons/thumb/c/ca/Old_Books_01.JPG/1280px-Old_Books_01.JPG"
                  sizes="(min-width: 60rem) 42vw, 100vw"
                  width="2400"
                  height="2466"
                  loading="lazy"
                  alt="चमड़े की जिल्द वाली चार प्राचीन पुस्तकों का संग्रह"
                />
              </figure>
            )}
          </div>

          <div className="split-copy">
            <h2 id="rakshak-home-title">
              <span className="head-main">
                <SectionIcon icon={Shield01Icon} />
                <span>भारतीय भाषा रक्षक</span>
              </span>
              <span className="head-en" lang="en" translate="no">
                Bhartiya Bhasha Rakshak (Guardians of Indian Languages)
              </span>
            </h2>
            <p className="lead">भारत भाषा प्रहरी, भारतीय भाषा सेनानी, हिंदी के विश्वदूत, भाषा सेवी, सम्मान प्राप्तकर्ता तथा हिंदी के द्वीप।</p>
            <p>भाषा आंदोलन और सांस्कृतिक संवर्धन को समर्पित व्यक्तित्वों एवं वैश्विक हिंदी केंद्रों की छह प्रमुख श्रेणियों का परिचय एक स्थान पर उपलब्ध है।</p>
            <div>
              <Link className="btn btn--primary" to="/bhasha-rakshak">सभी छह श्रेणियां देखें</Link>
            </div>
          </div>
        </div>
      </section>
    </Layout>
  );
}
