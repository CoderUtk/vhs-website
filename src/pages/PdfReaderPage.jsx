import { Link, useParams } from 'react-router-dom';
import { ArrowLeft01Icon, BookOpen01Icon } from '@hugeicons/core-free-icons';
import Layout from '../components/Layout';
import PdfCanvasViewer from '../components/PdfCanvasViewer';
import { ThemeIcon } from '../components/ThemeIcon';
import { useContent } from '../context/ContentContext';

function resolvePdfRecord(kind, id, { publications, newsletters, gallery }) {
  if (kind === 'book') {
    const item = (publications.library?.books || []).find((b) => b.id === id);
    if (item) {
      return {
        tagLabel: 'पुस्तक (Book PDF)',
        title: item.bookName,
        author: item.author,
        date: item.monthYear,
        coverImage: item.coverImage,
        pdfUrl: item.pdfUrl,
        backTo: '/prakashan#books',
        backLabel: 'पुस्तकालय पर लौटें',
      };
    }
  } else if (kind === 'magazine') {
    const item = (publications.library?.magazines || []).find((m) => m.id === id);
    if (item) {
      return {
        tagLabel: 'पत्रिका (Magazine PDF)',
        title: item.magazineName,
        author: item.publisher,
        date: item.monthYear,
        coverImage: item.coverImage,
        pdfUrl: item.pdfUrl,
        backTo: '/prakashan#books',
        backLabel: 'पुस्तकालय पर लौटें',
      };
    }
  } else if (kind === 'writing') {
    const item = (publications.library?.publishedWritings || []).find((w) => w.id === id);
    if (item) {
      return {
        tagLabel: item.publicationName || 'प्रकाशित लेख',
        title: item.articleTitle,
        author: item.author,
        date: item.monthYear,
        coverImage: item.coverImage,
        pdfUrl: item.pdfUrl,
        backTo: '/prakashan#books',
        backLabel: 'पुस्तकालय पर लौटें',
      };
    }
  } else if (kind === 'article') {
    const item = (publications.latestArticles || []).find((a) => a.id === id);
    if (item) {
      return {
        tagLabel: item.category || 'आलेख PDF',
        title: item.title,
        author: item.author,
        date: item.date,
        coverImage: item.coverImage,
        pdfUrl: item.pdfUrl,
        backTo: '/prakashan#samagri',
        backLabel: 'नवीनतम आलेख पर लौटें',
        textReaderTo: (item.content || '').trim() ? `/article/${item.id}` : '',
      };
    }
  } else if (kind === 'repo') {
    const item = (publications.publishedRepository || []).find((r) => r.id === id);
    if (item) {
      return {
        tagLabel: item.category || 'संग्रह PDF',
        title: item.article,
        author: item.author,
        date: item.date,
        coverImage: item.coverImage,
        pdfUrl: item.pdfUrl,
        backTo: '/prakashan#bhandar',
        backLabel: 'प्रकाशित भंडार पर लौटें',
        textReaderTo: (item.content || '').trim() ? `/article/${item.id}` : '',
      };
    }
  } else if (kind === 'newsletter') {
    const item = (newsletters.issues || []).find((n) => n.id === id);
    if (item) {
      return {
        tagLabel: item.issueNumber || 'न्यूज़लेटर PDF',
        title: item.topic,
        author: item.author,
        date: item.date,
        coverImage: item.coverImage,
        pdfUrl: item.pdfUrl,
        backTo: '/newsletters',
        backLabel: 'न्यूज़लेटर सूची पर लौटें',
        textReaderTo: (item.content || '').trim() ? `/newsletters/${item.id}` : '',
      };
    }
  } else if (kind === 'cutting') {
    const item = (gallery.pressCuttings || []).find((c) => c.id === id);
    if (item) {
      return {
        tagLabel: item.category || 'प्रेस कतरन PDF',
        title: item.headline,
        author: '',
        date: '',
        coverImage: '',
        pdfUrl: item.pdfUrl,
        backTo: '/gallery#press-cuttings',
        backLabel: 'प्रेस कतरन पर लौटें',
      };
    }
  }
  return null;
}

export default function PdfReaderPage() {
  const { kind, id } = useParams();
  const content = useContent();
  const record = resolvePdfRecord(kind, id, content);

  if (!record || !record.pdfUrl) {
    return (
      <Layout pageTitle="PDF उपलब्ध नहीं | वैश्विक हिंदी सम्मेलन">
        <section className="hero hero--banner" aria-labelledby="pdf-missing-title">
          <div className="container">
            <div className="hero-copy">
              <h1 id="pdf-missing-title">
                PDF प्रलेख उपलब्ध नहीं है{' '}
                <span className="head-en" lang="en" translate="no">
                  PDF Document Not Available
                </span>
              </h1>
              <p className="lead">इस प्रविष्टि के लिए PDF फ़ाइल अपलोड नहीं की गई है या हटा दी गई है।</p>
              <div className="hero-actions">
                <Link className="btn btn--primary" to="/prakashan">सामग्री एवं प्रकाशन</Link>
                <Link className="btn" to="/newsletters">गूगल समूह न्यूज़लेटर</Link>
              </div>
            </div>
          </div>
        </section>
      </Layout>
    );
  }

  return (
    <Layout pageTitle={`${record.title} (PDF) | वैश्विक हिंदी सम्मेलन`}>
      <section className="hero hero--banner" aria-labelledby="pdf-reader-title">
        <div className="container">
          <div className="hero-copy">
            <span className="ledger-index">{record.tagLabel}</span>
            <h1 id="pdf-reader-title">{record.title}</h1>
            {(record.author || record.date) && (
              <p className="article-meta">
                {record.author && <span>लेखक / प्रकाशक: {record.author}</span>}
                {record.date && <span className="num">दिनांक / अवधि: {record.date}</span>}
              </p>
            )}
            <div className="hero-actions">
              <Link className="btn btn--primary" to={record.backTo}>
                <ThemeIcon icon={ArrowLeft01Icon} size={17} />
                <span>{record.backLabel}</span>
              </Link>
              {record.textReaderTo && (
                <Link className="btn" to={record.textReaderTo}>
                  <ThemeIcon icon={BookOpen01Icon} size={17} />
                  <span>आलेख पाठ रूप में पढ़ें</span>
                </Link>
              )}
            </div>
          </div>
        </div>
      </section>

      <section className="section--roomy" aria-label="PDF पठन कक्ष">
        <div className="container">
          <PdfCanvasViewer url={record.pdfUrl} title={record.title} />
        </div>
      </section>
    </Layout>
  );
}
