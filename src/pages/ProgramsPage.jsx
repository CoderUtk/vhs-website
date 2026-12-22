import { useState } from 'react';
import { Calendar03Icon, Globe02Icon } from '@hugeicons/core-free-icons';
import Layout from '../components/Layout';
import { SectionIcon, ThemeIcon } from '../components/ThemeIcon';
import AnimatedContent from '../components/reactbits/AnimatedContent';
import Stepper, { Step } from '../components/reactbits/Stepper';
import { useContent } from '../context/ContentContext';

const MILESTONE_IDS = ['vhs-2012', 'vhs-2014', 'vhs-2018-06-09', 'vhs-2020', 'vhs-2022-11-26', 'vhs-2025-10-09'];

export default function ProgramsPage() {
  const { programs: programsData } = useContent();
  const [query, setQuery] = useState('');
  const [milestoneStep, setMilestoneStep] = useState(1);
  const q = query.trim().toLowerCase();

  const milestones = (() => {
    const byId = new Map(programsData.vhsPrograms.map((p) => [p.id, p]));
    const picked = MILESTONE_IDS.map((id) => byId.get(id)).filter(Boolean);
    return picked.length >= 3 ? picked : [...programsData.vhsPrograms].reverse().slice(0, 6);
  })();

  const filterList = (list) =>
    !q
      ? list
      : list.filter(
          (item) =>
            item.title.toLowerCase().includes(q) ||
            item.description.toLowerCase().includes(q) ||
            item.category.toLowerCase().includes(q) ||
            item.participants.toLowerCase().includes(q)
        );

  const vhsList = filterList(programsData.vhsPrograms);
  const indList = filterList(programsData.indianLanguagePrograms);

  const credits = (
    <>
      Photographs:{' '}
      <a href="https://commons.wikimedia.org/wiki/File:Open_Book_b%26w.jpg">Bibliothek Wissenschaftspark Albert Einstein</a> (CC BY-SA 4.0, Wikimedia Commons)
    </>
  );

  return (
    <Layout credits={credits}>
      <section className="hero hero--banner" aria-labelledby="programs-page-title">
        <div className="container">
          <div className="hero-copy">
            <h1 id="programs-page-title">
              भाषा कार्यक्रम{' '}
              <span className="head-en" lang="en" translate="no">
                Language Conferences &amp; Initiatives
              </span>
            </h1>
            <p className="lead">वैश्विक हिंदी सम्मेलन कार्यक्रम और भारतीय भाषाओं के नए कार्यक्रमों की संपूर्ण रूपरेखा।</p>
            <div className="hero-actions">
              <a className="btn btn--primary" href="#vhs">
                <ThemeIcon icon={Calendar03Icon} size={18} />
                <span>वैश्विक हिंदी सम्मेलन कार्यक्रम</span>
              </a>
              <a className="btn" href="#indian-languages">
                <ThemeIcon icon={Globe02Icon} size={18} />
                <span>भारतीय भाषाओं के नए कार्यक्रम</span>
              </a>
            </div>
          </div>
        </div>
      </section>

      <section className="section--roomy" id="vhs" aria-labelledby="vhs-prog-title">
        <div className="container">
          <div className="section-head">
            <h2 id="vhs-prog-title">
              <span className="head-main">
                <SectionIcon icon={Calendar03Icon} />
                <span>वैश्विक हिंदी सम्मेलन कार्यक्रम</span>
              </span>
              <span className="head-en" lang="en" translate="no">
                Vaishwik Hindi Sammelan Conferences &amp; Seminars (2012 to 2025)
              </span>
            </h2>
            <p className="lead">Vaishwik Hindi Sammelan Program के अंतर्गत आयोजित होने वाले प्रमुख सत्र एवं संगोष्ठियां।</p>
          </div>

          {milestones.length > 0 && (
            <div className="vhs-stepper-section" aria-label="सम्मेलन संवाद यात्रा (2012 से 2025)">
              <Stepper
                className="vhs-stepper"
                theme="light"
                orientation="vertical"
                linear={false}
                frame={true}
                radius={2}
                width="100%"
                step={milestoneStep}
                onStepChange={setMilestoneStep}
                onFinalStepCompleted={() => setMilestoneStep(1)}
                backButtonText="पिछला सत्र"
                nextButtonText="अगला सत्र"
                completeButtonText="प्रारंभ से देखें"
              >
                {milestones.map((m) => (
                  <Step key={m.id} title={m.title} description={m.category}>
                    <article className="vhs-stepper-card">
                      <span className="ledger-index">{m.category}</span>
                      <h3>{m.title}</h3>
                      <p>{m.description}</p>
                      {m.participants && (
                        <div className="vhs-stepper-meta">
                          <strong>सहभागिता एवं सम्मान:</strong> {m.participants}
                        </div>
                      )}
                    </article>
                  </Step>
                ))}
              </Stepper>
            </div>
          )}

          <div className="search-row">
            <input
              id="programs-search"
              name="programs-search"
              className="search-input"
              type="search"
              autoComplete="off"
              enterKeyHint="search"
              aria-label="कार्यक्रम खोजें"
              placeholder="कार्यक्रम खोजें (जैसे: संगोष्ठी, अनुवाद, राजभाषा)…"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
          </div>

          <div className="filter-status-bar" role="status" aria-live="polite">
            <span>
              {query.trim() ? (
                <>
                  खोज: <strong>{query}</strong>
                </>
              ) : (
                <>सभी सम्मेलन कार्यक्रम</>
              )}
            </span>
            <span>
              कुल <strong>{vhsList.length}</strong> कार्यक्रम
            </span>
          </div>

          <div className="table-wrap">
            <table className="ledger-table ledger-table--responsive">
              <thead>
                <tr>
                  <th>कार्यक्रम</th>
                  <th>तिथि व स्थान</th>
                  <th>विषय एवं उद्देश्य</th>
                  <th>सहभागिता व सम्मान</th>
                </tr>
              </thead>
              <tbody>
                {vhsList.map((row) => (
                  <tr key={row.id}>
                    <td data-label="कार्यक्रम">
                      <span className="ledger-primary-title">{row.title}</span>
                    </td>
                    <td data-label="तिथि व स्थान">{row.category}</td>
                    <td data-label="विषय एवं उद्देश्य">{row.description}</td>
                    <td data-label="सहभागिता व सम्मान">{row.participants}</td>
                  </tr>
                ))}
                {!vhsList.length && (
                  <tr>
                    <td colSpan={4}>कोई मेल खाने वाला सम्मेलन कार्यक्रम नहीं मिला।</td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      <section className="section band--paper fibre" id="indian-languages" aria-labelledby="indian-prog-title">
        <div className="container split">
          <div className="split-copy">
            <h2 id="indian-prog-title">
              <span className="head-main">
                <SectionIcon icon={Globe02Icon} />
                <span>भारतीय भाषाओं के नए कार्यक्रम</span>
              </span>
              <span className="head-en" lang="en" translate="no">
                Indian Languages Digital &amp; Script Initiatives
              </span>
            </h2>
            <p className="lead">Indian Languages Other Programs के तहत बहुभाषी साहित्य, अनुवाद और क्षेत्रीय भाषा संरक्षण पहल।</p>
            <AnimatedContent distance={16} duration={0.4}>
              <ul className="ledger">
                {indList.map((prog) => (
                  <li className="ledger-row" key={prog.id}>
                    <span className="ledger-index">{prog.category}</span>
                    <span className="ledger-title">{prog.title}</span>
                    <span className="ledger-desc">{prog.description}</span>
                  </li>
                ))}
              </ul>
            </AnimatedContent>
            <p>आगामी तिथि एवं आयोजन स्थान: <span className="fill" data-fill="program-schedule">{programsData.scheduleSlot}</span></p>
          </div>

          <div className="split-media">
            <figure className="photo photo--split" data-slot="programs-photo" data-alt="खुली पुस्तक और साहित्य अध्ययन का चित्र">
              <img
                src="https://upload.wikimedia.org/wikipedia/commons/thumb/2/29/Open_Book_b%26w.jpg/1280px-Open_Book_b%26w.jpg"
                sizes="(min-width: 60rem) 50vw, 100vw"
                width="2256"
                height="1504"
                style={{ objectPosition: '50% 60%' }}
                loading="lazy"
                alt="खुली हुई पुस्तक के मुड़े हुए पृष्ठ"
              />
            </figure>
          </div>
        </div>
      </section>
    </Layout>
  );
}
