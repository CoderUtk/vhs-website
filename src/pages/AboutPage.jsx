import { Link } from 'react-router-dom';
import {
  Award01Icon,
  Globe02Icon,
  LibraryIcon,
  Mail01Icon,
  UserGroupIcon,
} from '@hugeicons/core-free-icons';
import Layout from '../components/Layout';
import { SectionIcon, ThemeIcon } from '../components/ThemeIcon';
import { useContent } from '../context/ContentContext';
import { getInitials } from '../utils/mediaTools';
import site from '../data/site.json';

export default function AboutPage() {
  const { about } = useContent();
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
            </div>
          </div>
        </div>
      </section>

      <section className="section band--paper fibre" aria-labelledby="mission-title">
        <div className="container">
          <h2 className="visually-hidden" id="mission-title">हमारा संकल्प</h2>
          <p className="statement">विदेशी भाषा के बंधन से मुक्त होकर जनभाषा और भारतीय भाषाओं के माध्यम से ही ज्ञान-विज्ञान, शिक्षा, रोजगार व संस्कृति का विकास संभव है।</p>
          <p className="caption" style={{ marginTop: 'var(--space-lg)' }}>{about.community}</p>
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

          <ul className="ledger">
            <li className="ledger-row">
              <span className="ledger-index">आधार 01</span>
              <span className="ledger-title">हिंदी व राजभाषाओं का प्रसार</span>
              <span className="ledger-desc">जनतांत्रिक मूल्यों के अनुरूप सरकारी व गैर-सरकारी सूचनाएं, सुविधाएं और सेवाएं जनभाषा में उपलब्ध कराना।</span>
              <Link className="ledger-link" to="/karyakram#vhs">सम्मेलन कार्यक्रम</Link>
            </li>
            <li className="ledger-row">
              <span className="ledger-index">आधार 02</span>
              <span className="ledger-title">डिजिटल एवं भाषा प्रौद्योगिकी</span>
              <span className="ledger-desc">ई-गवर्नेंस, डिजिटल-इंडिया, कंप्यूटर व मोबाइल पर देवनागरी व भारतीय लिपियों में कार्य का प्रशिक्षण।</span>
              <Link className="ledger-link" to="/karyakram#indian-languages">भाषा कार्यक्रम</Link>
            </li>
            <li className="ledger-row">
              <span className="ledger-index">आधार 03</span>
              <span className="ledger-title">वैश्विक ई-संगोष्ठी एवं साहित्य</span>
              <span className="ledger-desc">गूगल समूह और सोशल मीडिया पर हजारों प्रतिभागियों के साथ विमर्श, पुस्तकों तथा पत्रिकाओं का समन्वय।</span>
              <Link className="ledger-link" to="/prakashan">प्रकाशन देखें</Link>
            </li>
            <li className="ledger-row">
              <span className="ledger-index">आधार 04</span>
              <span className="ledger-title">भाषा रक्षकों का परिचय एवं सम्मान</span>
              <span className="ledger-desc">भारत भाषा प्रहरी, भाषा सेनानी, विश्वदूत, भाषा सेवी और प्रवासी हिंदी केंद्रों का सम्मान।</span>
              <Link className="ledger-link" to="/bhasha-rakshak">रक्षक सूची</Link>
            </li>
          </ul>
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

          <div className="people-grid">
            {(about.executiveCommittee || []).map((member, idx) => (
              <article className="person-card" key={member.id || `${member.role}-${idx}`}>
                <div className="person-media">
                  {member.photo ? (
                    <img
                      className="person-avatar"
                      src={member.photo}
                      alt={member.name}
                      loading="lazy"
                    />
                  ) : (
                    <span className="person-initials" aria-hidden="true">
                      {getInitials(member.name)}
                    </span>
                  )}
                </div>
                <div className="person-body">
                  <span className="ledger-index">{member.role}</span>
                  <h3 className="person-name">{member.name}</h3>
                </div>
              </article>
            ))}
          </div>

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

      <section className="section band--paper" aria-labelledby="contact-title">
        <div className="container split">
          <div className="split-copy">
            <h2 id="contact-title">
              <span className="head-main">
                <SectionIcon icon={Mail01Icon} />
                <span>संगठन संपर्क विवरण</span>
              </span>
              <span className="head-en" lang="en" translate="no">
                Organization Contact Details
              </span>
            </h2>
            <p className="lead">देश-विदेश के सभी भारतीय-भाषा प्रेमी बिना किसी शुल्क के इस भाषा-संवर्धन प्रयास से जुड़ सकते हैं।</p>
            <p>पंजीकृत कार्यक्षेत्र: {site.contact.address}</p>
            <p>संपर्क ईमेल एवं दूरभाष: <span className="fill" data-fill="contact">{site.contact.emailPhone}</span></p>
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
