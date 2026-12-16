import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  BookOpen01Icon,
  Globe02Icon,
  Mail01Icon,
  Pdf01Icon,
} from '@hugeicons/core-free-icons';
import Layout from '../components/Layout';
import SmartLink from '../components/SmartLink';
import Pagination, { DEFAULT_PAGE_SIZE } from '../components/Pagination';
import { SectionIcon, ThemeIcon } from '../components/ThemeIcon';
import { useContent } from '../context/ContentContext';

export default function NewslettersPage() {
  const { newsletters } = useContent();
  const [query, setQuery] = useState('');
  const [page, setPage] = useState(1);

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
  const safePage = Math.min(page, Math.max(1, Math.ceil(issues.length / DEFAULT_PAGE_SIZE)));
  const pagedIssues = issues.slice((safePage - 1) * DEFAULT_PAGE_SIZE, safePage * DEFAULT_PAGE_SIZE);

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
                  <ThemeIcon icon={Globe02Icon} size={18} />
                  <span>गूगल समूह से जुड़ें / पढ़ें (Open Google Group)</span>
                </a>
              )}
              {newsletters.subscribeEmail && (
                <a className="btn" href={`mailto:${newsletters.subscribeEmail}`}>
                  <ThemeIcon icon={Mail01Icon} size={18} />
                  <span>ईमेल से सदस्यता लें</span>
                </a>
              )}
              <Link className="btn" to="/prakashan">
                <ThemeIcon icon={BookOpen01Icon} size={18} />
                <span>सामग्री एवं प्रकाशन</span>
              </Link>
            </div>
          </div>
        </div>
      </section>

      <section className="section--roomy" id="issues" aria-labelledby="newsletter-issues-title">
        <div className="container">
          <div className="section-head">
            <h2 id="newsletter-issues-title">
              <span className="head-main">
                <SectionIcon icon={Mail01Icon} />
                <span>प्रकाशित न्यूज़लेटर एवं ई-संगोष्ठी अंक</span>
              </span>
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
              onChange={(e) => {
                setQuery(e.target.value);
                setPage(1);
              }}
            />
          </div>

          <div className="filter-status-bar" role="status" aria-live="polite">
            <span>
              {query.trim() ? (
                <>
                  खोज: <strong>{query}</strong>
                </>
              ) : (
                <>सभी न्यूज़लेटर अंक</>
              )}
            </span>
            <span>
              कुल <strong>{issues.length}</strong> अंक
            </span>
          </div>

          <div className="table-wrap">
            <table className="ledger-table ledger-table--responsive">
              <thead>
                <tr>
                  <th>विषय एवं सारांश</th>
                  <th>अंक व दिनांक</th>
                  <th>पठन</th>
                </tr>
              </thead>
              <tbody>
                {pagedIssues.map((item) => {
                  const hasFullContent = Boolean((item.content || '').trim());
                  return (
                    <tr key={item.id}>
                      <td data-label="विषय एवं सारांश">
                        {hasFullContent ? (
                          <Link className="ledger-title-link" to={`/newsletters/${item.id}`}>
                            {item.topic}
                          </Link>
                        ) : item.pdfUrl ? (
                          <Link className="ledger-title-link" to={`/read/newsletter/${item.id}`}>
                            {item.topic}
                          </Link>
                        ) : (
                          <span className="ledger-primary-title">{item.topic}</span>
                        )}
                        {item.author && (
                          <div>
                            <span className="meta-tag">लेखक / प्रेषक: {item.author}</span>
                          </div>
                        )}
                        {item.summary && (
                          <div className="ledger-sub">{item.summary}</div>
                        )}
                      </td>
                      <td className="num" data-label="अंक व दिनांक">
                        <strong>अंक {item.issueNumber}</strong>
                        {item.date && <div className="muted num">{item.date}</div>}
                      </td>
                      <td data-label="पठन">
                        <div className="hero-actions" style={{ paddingTop: 0 }}>
                          {hasFullContent ? (
                            <Link className="action-pill" to={`/newsletters/${item.id}`}>
                              पूरा आलेख पढ़ें
                            </Link>
                          ) : (
                            <SmartLink className="action-pill" to={item.url || newsletters.googleGroupUrl}>
                              समूह में देखें
                            </SmartLink>
                          )}
                          {item.pdfUrl && (
                            <Link className="action-pill" to={`/read/newsletter/${item.id}`}>
                              <ThemeIcon icon={Pdf01Icon} size={16} />
                              <span>PDF पढ़ें</span>
                            </Link>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
                {!issues.length && (
                  <tr>
                    <td colSpan={3}>कोई मेल खाने वाला न्यूज़लेटर अंक नहीं मिला।</td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          <Pagination
            totalItems={issues.length}
            currentPage={safePage}
            onPageChange={setPage}
            scrollTargetId="issues"
            label="न्यूज़लेटर पृष्ठ नेविगेशन (Newsletter Pagination)"
          />
        </div>
      </section>
    </Layout>
  );
}
