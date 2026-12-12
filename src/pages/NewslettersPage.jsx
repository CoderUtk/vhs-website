import { useState } from 'react';
import { Link } from 'react-router-dom';
import Layout from '../components/Layout';
import SmartLink from '../components/SmartLink';
import { useContent } from '../context/ContentContext';

export default function NewslettersPage() {
  const { newsletters } = useContent();
  const [query, setQuery] = useState('');

  const q = query.trim().toLowerCase();
  const issues = (newsletters.issues || []).filter(
    (item) =>
      !q ||
      (item.issueNumber || '').toLowerCase().includes(q) ||
      (item.topic || '').toLowerCase().includes(q) ||
      (item.author || '').toLowerCase().includes(q) ||
      (item.summary || '').toLowerCase().includes(q) ||
      (item.content || '').toLowerCase().includes(q) ||
      (item.date || '').toLowerCase().includes(q)
  );

  return (
    <Layout>
      <section className="hero hero--banner" aria-labelledby="newsletters-page-title">
        <div className="container">
          <div className="hero-copy">
            <h1 id="newsletters-page-title">
              गूगल समूह न्यूज़लेटर एवं ई-संगोष्ठी{' '}
              <span className="head-en" lang="en" translate="no">
                {newsletters.groupTitleEn || 'Google Groups Newsletters & E-Seminar Archive'}
              </span>
            </h1>
            <p className="lead">{newsletters.groupDescription}</p>
            {newsletters.memberCountLabel && (
              <p className="muted">{newsletters.memberCountLabel}</p>
            )}
            <div className="hero-actions">
              {newsletters.googleGroupUrl && (
                <a
                  className="btn btn--primary"
                  href={newsletters.googleGroupUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  गूगल समूह से जुड़ें / पढ़ें (Open Google Group)
                </a>
              )}
              {newsletters.subscribeEmail && (
                <a className="btn" href={`mailto:${newsletters.subscribeEmail}`}>
                  ईमेल से सदस्यता लें
                </a>
              )}
              <Link className="btn" to="/prakashan">सामग्री एवं प्रकाशन</Link>
            </div>
          </div>
        </div>
      </section>

      <section className="section--roomy" id="issues" aria-labelledby="newsletter-issues-title">
        <div className="container">
          <div className="section-head">
            <h2 id="newsletter-issues-title">
              प्रकाशित न्यूज़लेटर एवं ई-संगोष्ठी अंक{' '}
              <span className="head-en" lang="en" translate="no">
                Newsletter &amp; Google Group Issue Archive
              </span>
            </h2>
            <p className="lead">गूगल समूह पर प्रसारित मासिक बुलेटिन, परिचर्चा अंक तथा अभियान सारांश।</p>
          </div>

          <div className="search-row">
            <input
              id="newsletter-search"
              name="newsletter-search"
              className="search-input"
              type="search"
              autoComplete="off"
              enterKeyHint="search"
              aria-label="न्यूज़लेटर अंक खोजें"
              placeholder="विषय, अंक या दिनांक खोजें…"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
          </div>

          <div className="table-wrap">
            <table className="ledger-table">
              <thead>
                <tr>
                  <th>अंक</th>
                  <th>दिनांक</th>
                  <th>विषय एवं सारांश</th>
                  <th>लिंक</th>
                </tr>
              </thead>
              <tbody>
                {issues.map((item) => {
                  const hasFullContent = Boolean((item.content || '').trim());
                  return (
                    <tr key={item.id}>
                      <td className="num">{item.issueNumber}</td>
                      <td className="num">{item.date}</td>
                      <td>
                        {hasFullContent ? (
                          <Link className="ledger-link" style={{ fontSize: 'var(--text-md)' }} to={`/newsletters/${item.id}`}>
                            <strong>{item.topic}</strong>
                          </Link>
                        ) : (
                          <strong>{item.topic}</strong>
                        )}
                        {item.author && (
                          <div className="muted" style={{ marginTop: '2px', fontSize: 'var(--text-xs)' }}>
                            लेखक / प्रेषक: {item.author}
                          </div>
                        )}
                        {item.summary && (
                          <div className="muted" style={{ marginTop: '4px' }}>{item.summary}</div>
                        )}
                      </td>
                      <td>
                        <div className="hero-actions" style={{ paddingTop: 0 }}>
                          {hasFullContent ? (
                            <Link className="ledger-link" to={`/newsletters/${item.id}`}>
                              पूरा आलेख पढ़ें
                            </Link>
                          ) : (
                            <SmartLink className="ledger-link" to={item.url || newsletters.googleGroupUrl}>
                              समूह में देखें
                            </SmartLink>
                          )}
                          {item.pdfUrl && (
                            <Link className="ledger-link" to={`/read/newsletter/${item.id}`}>
                              PDF पढ़ें
                            </Link>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
                {!issues.length && (
                  <tr>
                    <td colSpan={4}>कोई मेल खाने वाला न्यूज़लेटर अंक नहीं मिला।</td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </section>
    </Layout>
  );
}
