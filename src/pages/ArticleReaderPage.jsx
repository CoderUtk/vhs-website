import { Link, useLocation, useParams } from 'react-router-dom';
import Layout from '../components/Layout';
import { useContent } from '../context/ContentContext';

export default function ArticleReaderPage() {
  const { id } = useParams();
  const { pathname } = useLocation();
  const { newsletters, publications } = useContent();

  const isNewsletter = pathname.startsWith('/newsletters/');

  let record = null;
  if (isNewsletter) {
    const issue = (newsletters.issues || []).find((item) => item.id === id);
    if (issue) {
      record = {
        tagLabel: issue.issueNumber || 'न्यूज़लेटर अंक',
        title: issue.topic,
        author: issue.author,
        date: issue.date,
        leadText: issue.summary,
        content: issue.content,
        backTo: '/newsletters',
        backLabel: 'सभी न्यूज़लेटर अंक',
        pdfReaderTo: issue.pdfUrl ? `/read/newsletter/${issue.id}` : '',
        externalUrl: issue.url || newsletters.googleGroupUrl,
        externalLabel: 'गूगल समूह (hindimumbai) खोलें',
      };
    }
  } else {
    const latest = (publications.latestArticles || []).find((item) => item.id === id);
    if (latest) {
      const hasExternal = /^https?:/i.test((latest.link || '').trim());
      record = {
        tagLabel: latest.category || 'आलेख',
        title: latest.title,
        author: latest.author,
        date: latest.date,
        leadText: latest.subject,
        content: latest.content,
        backTo: '/prakashan#samagri',
        backLabel: 'सामग्री एवं प्रकाशन',
        pdfReaderTo: latest.pdfUrl ? `/read/article/${latest.id}` : '',
        externalUrl: hasExternal ? latest.link : newsletters.googleGroupUrl,
        externalLabel: hasExternal ? 'स्रोत लिंक खोलें' : 'गूगल समूह (hindimumbai) खोलें',
      };
    } else {
      const repo = (publications.publishedRepository || []).find((item) => item.id === id);
      if (repo) {
        const hasExternal = /^https?:/i.test((repo.link || '').trim());
        record = {
          tagLabel: repo.category || 'प्रकाशित लेख',
          title: repo.article,
          author: repo.author,
          date: repo.date,
          leadText: '',
          content: repo.content,
          backTo: '/prakashan#bhandar',
          backLabel: 'प्रकाशित आलेख भंडार',
          pdfReaderTo: repo.pdfUrl ? `/read/repo/${repo.id}` : '',
          externalUrl: hasExternal ? repo.link : newsletters.googleGroupUrl,
          externalLabel: hasExternal ? 'स्रोत लिंक खोलें' : 'गूगल समूह (hindimumbai) खोलें',
        };
      }
    }
  }

  if (!record) {
    return (
      <Layout pageTitle="आलेख उपलब्ध नहीं | वैश्विक हिंदी सम्मेलन">
        <section className="hero hero--banner" aria-labelledby="not-found-title">
          <div className="container">
            <div className="hero-copy">
              <h1 id="not-found-title">
                आलेख उपलब्ध नहीं है{' '}
                <span className="head-en" lang="en" translate="no">
                  Article Not Found
                </span>
              </h1>
              <p className="lead">वांछित आलेख या न्यूज़लेटर अंक उपलब्ध नहीं है अथवा हटा दिया गया है।</p>
              <div className="hero-actions">
                <Link className="btn btn--primary" to="/newsletters">गूगल समूह न्यूज़लेटर</Link>
                <Link className="btn" to="/prakashan">सामग्री एवं प्रकाशन</Link>
              </div>
            </div>
          </div>
        </section>
      </Layout>
    );
  }

  const paragraphs = (record.content || '')
    .split(/\n\s*\n/)
    .map((p) => p.trim())
    .filter(Boolean);

  return (
    <Layout pageTitle={`${record.title} | वैश्विक हिंदी सम्मेलन`}>
      <section className="hero hero--banner" aria-labelledby="reader-title">
        <div className="container">
          <div className="hero-copy">
            <span className="ledger-index">{record.tagLabel}</span>
            <h1 id="reader-title">{record.title}</h1>
            {(record.author || record.date) && (
              <p className="article-meta">
                {record.author && <span>लेखक / प्रेषक: {record.author}</span>}
                {record.date && <span className="num">दिनांक: {record.date}</span>}
              </p>
            )}
            <div className="hero-actions">
              <Link className="btn btn--primary" to={record.backTo}>
                {record.backLabel}
              </Link>
              {record.pdfReaderTo && (
                <Link className="btn" to={record.pdfReaderTo}>
                  PDF रूप में पढ़ें (View PDF)
                </Link>
              )}
              {record.externalUrl && (
                <a
                  className="btn"
                  href={record.externalUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  {record.externalLabel}
                </a>
              )}
            </div>
          </div>
        </div>
      </section>

      <section className="section--roomy" aria-label="पूर्ण आलेख पाठ">
        <div className="container">
          <article className="article-reader">
            {record.leadText && (
              <p className="lead" style={{ marginBottom: 'var(--space-lg)' }}>
                {record.leadText}
              </p>
            )}
            <div className="article-prose">
              {paragraphs.length ? (
                paragraphs.map((para, idx) => <p key={idx}>{para}</p>)
              ) : (
                <p className="muted">पूर्ण पाठ व्यवस्थापक पटल (/admin) द्वारा शीघ्र जोड़ा जाएगा।</p>
              )}
            </div>

            <div className="hero-actions" style={{ marginTop: 'var(--space-2xl)' }}>
              <Link className="btn btn--primary" to={record.backTo}>
                {record.backLabel}
              </Link>
              {record.externalUrl && (
                <a
                  className="btn"
                  href={record.externalUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  {record.externalLabel}
                </a>
              )}
            </div>
          </article>
        </div>
      </section>
    </Layout>
  );
}
