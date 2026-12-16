import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Book02Icon,
  BookOpen01Icon,
  File01Icon,
  FolderLibraryIcon,
  Mail01Icon,
  NewspaperIcon,
  Pdf01Icon,
  QuillWrite01Icon,
} from '@hugeicons/core-free-icons';
import Layout from '../components/Layout';
import SmartLink from '../components/SmartLink';
import Pagination, { DEFAULT_PAGE_SIZE } from '../components/Pagination';
import { SectionIcon, ThemeIcon } from '../components/ThemeIcon';
import AnimatedContent from '../components/reactbits/AnimatedContent';
import Folder from '../components/reactbits/Folder';
import GlideSelect from '../components/reactbits/GlideSelect';
import RubberSegment from '../components/reactbits/RubberSegment';
import TiltedCard from '../components/reactbits/TiltedCard';
import { useContent } from '../context/ContentContext';

const LIBRARY_TABS = [
  { id: 'books', label: 'पुस्तकें', icon: Book02Icon },
  { id: 'magazines', label: 'पत्रिकाएं', icon: NewspaperIcon },
  { id: 'writings', label: 'प्रकाशित लेख', icon: File01Icon }
];

export default function PublicationsPage() {
  const { publications: publicationsData, newsletters } = useContent();
  const [articleQuery, setArticleQuery] = useState('');
  const [latestPage, setLatestPage] = useState(1);
  const [repoCategory, setRepoCategory] = useState('सभी');
  const [repoPage, setRepoPage] = useState(1);
  const [libTab, setLibTab] = useState('books');
  const [writingsPage, setWritingsPage] = useState(1);
  const [selectedDoc, setSelectedDoc] = useState('');

  const aq = articleQuery.trim().toLowerCase();
  const filteredLatest = !aq
    ? publicationsData.latestArticles
    : publicationsData.latestArticles.filter(
        (item) =>
          item.subject.toLowerCase().includes(aq) ||
          item.category.toLowerCase().includes(aq) ||
          item.author.toLowerCase().includes(aq) ||
          item.title.toLowerCase().includes(aq)
      );
  const safeLatestPage = Math.min(
    latestPage,
    Math.max(1, Math.ceil(filteredLatest.length / DEFAULT_PAGE_SIZE))
  );
  const pagedLatest = filteredLatest.slice(
    (safeLatestPage - 1) * DEFAULT_PAGE_SIZE,
    safeLatestPage * DEFAULT_PAGE_SIZE
  );

  const validRepo = (publicationsData.publishedRepository || []).filter((item) =>
    Boolean((item.article || item.pdfUrl || item.content || item.link || '').trim())
  );
  const repoCategories = [
    'सभी',
    ...Array.from(new Set(validRepo.map((item) => (item.category || '').trim()).filter(Boolean))),
  ];
  const filteredRepo =
    repoCategory === 'सभी'
      ? validRepo
      : validRepo.filter((item) => (item.category || '').trim() === repoCategory);
  const safeRepoPage = Math.min(
    repoPage,
    Math.max(1, Math.ceil(filteredRepo.length / DEFAULT_PAGE_SIZE))
  );
  const pagedRepo = filteredRepo.slice(
    (safeRepoPage - 1) * DEFAULT_PAGE_SIZE,
    safeRepoPage * DEFAULT_PAGE_SIZE
  );

  const writingsList = publicationsData.library.publishedWritings || [];
  const safeWritingsPage = Math.min(
    writingsPage,
    Math.max(1, Math.ceil(writingsList.length / DEFAULT_PAGE_SIZE))
  );
  const pagedWritings = writingsList.slice(
    (safeWritingsPage - 1) * DEFAULT_PAGE_SIZE,
    safeWritingsPage * DEFAULT_PAGE_SIZE
  );

  const repoSelectOptions = repoCategories.map((cat) => ({
    value: cat,
    label: cat,
    tag: String(
      cat === 'सभी'
        ? validRepo.length
        : validRepo.filter((item) => (item.category || '').trim() === cat).length
    ),
  }));

  const credits = (
    <>
      Photographs:{' '}
      <a href="https://commons.wikimedia.org/wiki/File:Old_Books_01.JPG">Ch. Maderthoner</a> (CC0, Wikimedia Commons)
    </>
  );

  return (
    <Layout credits={credits}>
      <section className="hero hero--banner" aria-labelledby="pub-title">
        <div className="container">
          <div className="hero-copy">
            <h1 id="pub-title">
              सामग्री एवं प्रकाशन{' '}
              <span className="head-en" lang="en" translate="no">
                Articles, Repository &amp; Publications
              </span>
            </h1>
            <p className="lead">नवीनतम आलेख एवं सामग्री, प्रकाशित आलेख भंडार तथा पुस्तकालय संग्रह।</p>
            <div className="hero-actions">
              <a className="btn btn--primary" href="#samagri">
                <ThemeIcon icon={QuillWrite01Icon} size={18} />
                <span>नवीनतम आलेख एवं सामग्री</span>
              </a>
              <a className="btn" href="#bhandar">
                <ThemeIcon icon={FolderLibraryIcon} size={18} />
                <span>प्रकाशित आलेख भंडार</span>
              </a>
              <a className="btn" href="#books">
                <ThemeIcon icon={BookOpen01Icon} size={18} />
                <span>पुस्तकालय</span>
              </a>
              <a className="btn" href="#newsletters">
                <ThemeIcon icon={Mail01Icon} size={18} />
                <span>गूगल समूह न्यूज़लेटर</span>
              </a>
            </div>
          </div>
        </div>
      </section>

      <section className="section--roomy" id="samagri" aria-labelledby="samagri-title">
        <div className="container">
          <div className="section-head">
            <h2 id="samagri-title">
              <span className="head-main">
                <SectionIcon icon={QuillWrite01Icon} />
                <span>नवीनतम आलेख एवं सामग्री</span>
              </span>
              <span className="head-en" lang="en" translate="no">
                Latest Articles &amp; Language Material
              </span>
            </h2>
            <p className="lead">आलेख सूची: विषय, श्रेणी, लेखक का नाम और संबंधित आलेख लिंक।</p>
          </div>

          <div className="search-row">
            <input
              id="articles-search"
              name="articles-search"
              className="search-input"
              type="search"
              autoComplete="off"
              enterKeyHint="search"
              aria-label="नवीनतम आलेख खोजें"
              placeholder="विषय, श्रेणी या लेखक खोजें…"
              value={articleQuery}
              onChange={(e) => {
                setArticleQuery(e.target.value);
                setLatestPage(1);
              }}
            />
          </div>

          <div className="filter-status-bar" role="status" aria-live="polite">
            <span>
              {aq ? (
                <>
                  खोज: <strong>{articleQuery}</strong>
                </>
              ) : (
                <>सभी नवीनतम आलेख</>
              )}
            </span>
            <span>
              कुल <strong>{filteredLatest.length}</strong> लेख
            </span>
          </div>

          <div className="table-wrap">
            <table className="ledger-table ledger-table--responsive">
              <thead>
                <tr>
                  <th>आलेख शीर्षक व विषय</th>
                  <th>लेखक का नाम</th>
                  <th>पठन</th>
                </tr>
              </thead>
              <tbody>
                {pagedLatest.map((item) => {
                  const hasContent = Boolean((item.content || '').trim());
                  return (
                    <tr key={item.id}>
                      <td data-label="आलेख शीर्षक व विषय">
                        {hasContent ? (
                          <Link className="ledger-title-link" to={`/article/${item.id}`}>
                            {item.title}
                          </Link>
                        ) : item.pdfUrl ? (
                          <Link className="ledger-title-link" to={`/read/article/${item.id}`}>
                            {item.title}
                          </Link>
                        ) : (item.link || '').trim() ? (
                          <SmartLink className="ledger-title-link" to={item.link}>
                            {item.title}
                          </SmartLink>
                        ) : (
                          <span className="ledger-primary-title">{item.title}</span>
                        )}
                        {item.subject && <div className="ledger-sub">{item.subject}</div>}
                        {item.category && <span className="meta-tag">{item.category}</span>}
                      </td>
                      <td data-label="लेखक का नाम">{item.author}</td>
                      <td data-label="पठन">
                        <div className="hero-actions" style={{ paddingTop: 0 }}>
                          {hasContent && (
                            <Link className="action-pill" to={`/article/${item.id}`}>
                              <span>पूरा आलेख पढ़ें</span>
                            </Link>
                          )}
                          {item.pdfUrl && (
                            <Link className="action-pill" to={`/read/article/${item.id}`}>
                              <ThemeIcon icon={Pdf01Icon} size={16} />
                              <span>PDF पढ़ें</span>
                            </Link>
                          )}
                          {!hasContent && !item.pdfUrl && (item.link || '').trim() && (
                            <SmartLink className="action-pill" to={item.link}>
                              <span>लिंक खोलें</span>
                            </SmartLink>
                          )}
                          {!hasContent && !item.pdfUrl && !(item.link || '').trim() && (
                            <span className="muted">संदर्भ</span>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
                {!filteredLatest.length && (
                  <tr>
                    <td colSpan={3}>कोई मेल खाने वाला आलेख नहीं मिला।</td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          <Pagination
            totalItems={filteredLatest.length}
            currentPage={safeLatestPage}
            onPageChange={setLatestPage}
            scrollTargetId="samagri"
            label="नवीनतम आलेख पृष्ठ नेविगेशन (Latest Articles Pagination)"
          />
        </div>
      </section>

      <section className="section band--paper fibre" id="bhandar" aria-labelledby="bhandar-title">
        <div className="container">
          <div className="section-head">
            <h2 id="bhandar-title">
              <span className="head-main">
                <SectionIcon icon={FolderLibraryIcon} />
                <span>प्रकाशित आलेख भंडार</span>
              </span>
              <span className="head-en" lang="en" translate="no">
                Published Articles Repository
              </span>
            </h2>
            <p className="lead">श्रेणी, लेखक और प्रकाशित लेखों का व्यवस्थित भंडार।</p>
          </div>

          <div className="search-row">
            <div className="vhs-filter-control">
              <span className="vhs-filter-label">श्रेणी चुनें:</span>
              <GlideSelect
                className="vhs-glide-select"
                ariaLabel="प्रकाशित आलेख भंडार श्रेणियां"
                options={repoSelectOptions}
                value={repoCategory}
                onChange={(val) => {
                  setRepoCategory(val);
                  setRepoPage(1);
                }}
                menuWidth={340}
                radius={2}
                size="md"
              />
            </div>
          </div>

          <div className="filter-status-bar" role="status" aria-live="polite">
            <span>
              श्रेणी: <strong>{repoCategory}</strong>
            </span>
            <span>
              कुल <strong>{filteredRepo.length}</strong> लेख
            </span>
          </div>

          <div className="table-wrap">
            <table className="ledger-table ledger-table--responsive">
              <thead>
                <tr>
                  <th>लेख (शीर्षक)</th>
                  <th>लेखक</th>
                  <th>पठन</th>
                </tr>
              </thead>
              <tbody>
                {pagedRepo.map((item) => {
                  const hasContent = Boolean((item.content || '').trim());
                  return (
                    <tr key={item.id}>
                      <td data-label="लेख">
                        {hasContent ? (
                          <Link className="ledger-title-link" to={`/article/${item.id}`}>
                            {item.article}
                          </Link>
                        ) : item.pdfUrl ? (
                          <Link className="ledger-title-link" to={`/read/repo/${item.id}`}>
                            {item.article}
                          </Link>
                        ) : (item.link || '').trim() ? (
                          <SmartLink className="ledger-title-link" to={item.link}>
                            {item.article}
                          </SmartLink>
                        ) : (
                          <span className="ledger-primary-title">{item.article}</span>
                        )}
                        {repoCategory === 'सभी' && item.category && (
                          <div>
                            <span className="meta-tag">{item.category}</span>
                          </div>
                        )}
                      </td>
                      <td data-label="लेखक">{item.author}</td>
                      <td data-label="पठन">
                        <div className="hero-actions" style={{ paddingTop: 0 }}>
                          {hasContent && (
                            <Link className="action-pill" to={`/article/${item.id}`}>
                              <span>पूरा आलेख पढ़ें</span>
                            </Link>
                          )}
                          {item.pdfUrl && (
                            <Link className="action-pill" to={`/read/repo/${item.id}`}>
                              <ThemeIcon icon={Pdf01Icon} size={16} />
                              <span>PDF पढ़ें</span>
                            </Link>
                          )}
                          {!hasContent && !item.pdfUrl && (item.link || '').trim() && (
                            <SmartLink className="action-pill" to={item.link}>
                              <span>लिंक खोलें</span>
                            </SmartLink>
                          )}
                          {!hasContent && !item.pdfUrl && !(item.link || '').trim() && (
                            <span className="muted">संदर्भ</span>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
                {!filteredRepo.length && (
                  <tr>
                    <td colSpan={3}>इस श्रेणी में अभी कोई लेख उपलब्ध नहीं है।</td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          <Pagination
            totalItems={filteredRepo.length}
            currentPage={safeRepoPage}
            onPageChange={setRepoPage}
            scrollTargetId="bhandar"
            label="प्रकाशित आलेख भंडार पृष्ठ नेविगेशन (Repository Pagination)"
          />
        </div>
      </section>

      <section className="section--deep" id="books" aria-labelledby="books-title">
        <div className="container split">
          <div className="split-copy">
            <h2 id="books-title">
              <span className="head-main">
                <SectionIcon icon={BookOpen01Icon} />
                <span>पुस्तकालय</span>
              </span>
              <span className="head-en" lang="en" translate="no">
                Library: Books, Magazines &amp; Published Writings
              </span>
            </h2>
            <p className="lead">पुस्तकें, पत्रिकाएं तथा प्रकाशित लेखों का वर्षवार पुस्तकालय अभिलेख।</p>
            <p>
              वर्तमान अंक एवं प्रकाशन विवरण:{' '}
              <span className="fill" data-fill="book-catalogue">{publicationsData.bookCatalogueSlot}</span>
            </p>
            <div>
              <Link className="btn" to="/gallery#press-cuttings">अभिलेखागार में प्रेस कतरन देखें</Link>
            </div>
          </div>

          <div className="split-media">
            <figure className="photo photo--split" data-slot="books-showcase" data-alt="पुस्तकें और पत्रिका अंकों का चित्र">
              <img
                src="https://upload.wikimedia.org/wikipedia/commons/thumb/c/ca/Old_Books_01.JPG/1280px-Old_Books_01.JPG"
                sizes="(min-width: 60rem) 45vw, 100vw"
                width="2400"
                height="2466"
                loading="lazy"
                alt="सजी हुई चार प्राचीन साहित्यिक पुस्तकें"
              />
            </figure>
          </div>
        </div>

        <div className="container" style={{ marginTop: 'var(--space-2xl)' }}>
          <div className="vhs-rubber-wrap">
            <RubberSegment
              className="vhs-rubber-segment"
              aria-label="पुस्तकालय अनुभाग"
              value={libTab}
              onChange={(val) => setLibTab(val)}
              equalSlots={false}
              radius={2}
              inset={4}
              items={LIBRARY_TABS.map((tab) => ({
                value: tab.id,
                label: tab.label,
                icon: <ThemeIcon icon={tab.icon} size={16} />,
              }))}
            />
          </div>

          <AnimatedContent key={libTab} trigger="mount" distance={14} duration={0.32}>
            <div id="lib-panel" aria-label={LIBRARY_TABS.find((t) => t.id === libTab)?.label}>
              {libTab === 'books' && (
                <div className="book-grid">
                  {publicationsData.library.books.map((b) => (
                    <article className="book-card" key={b.id}>
                      <TiltedCard
                        className="vhs-book-tilt"
                        imageSrc={b.coverImage || undefined}
                        altText={b.bookName}
                        captionText={`${b.bookName} — विवरण देखने हेतु क्लिक करें`}
                        containerWidth="100%"
                        containerHeight="auto"
                        imageWidth="100%"
                        imageHeight="100%"
                        rotateAmplitude={8}
                        scaleOnHover={1.03}
                        glare={0.22}
                        shadow={0.35}
                        radius={2}
                        showTooltip={false}
                        intro={false}
                        flipOnClick={true}
                        backContent={
                          <div className="vhs-book-back">
                            <div>
                              <span className="vhs-book-back-tag">पुस्तक विवरण</span>
                              <h4 className="vhs-book-back-title" style={{ marginTop: 'var(--space-xs)' }}>
                                {b.bookName}
                              </h4>
                              <p className="vhs-book-back-meta" style={{ marginTop: 'var(--space-xs)' }}>
                                <strong>लेखक:</strong> {b.author}
                              </p>
                              <p className="vhs-book-back-meta" style={{ marginTop: 'var(--space-2xs)' }}>
                                <strong>प्रकाशन:</strong> {b.monthYear}
                              </p>
                            </div>
                            <span className="vhs-book-back-hint">आवरण देखने हेतु पुनः क्लिक करें</span>
                          </div>
                        }
                      >
                        {!b.coverImage && (
                          <div className="book-cover-fallback" aria-hidden="true">
                            <span className="book-cover-title">{b.bookName}</span>
                            <span className="book-cover-author">{b.author}</span>
                          </div>
                        )}
                      </TiltedCard>
                      <div className="book-body">
                        <span className="ledger-index num">{b.monthYear}</span>
                        <h3 className="book-title">{b.bookName}</h3>
                        <p className="muted" style={{ fontSize: 'var(--text-sm)' }}>{b.author}</p>
                        <span className="vhs-book-flip-hint">आवरण पर क्लिक कर के विवरण पलटें</span>
                        {b.pdfUrl && (
                          <Link className="btn btn--primary" to={`/read/book/${b.id}`}>
                            <ThemeIcon icon={Pdf01Icon} size={17} />
                            <span>PDF पढ़ें (Read PDF)</span>
                          </Link>
                        )}
                      </div>
                    </article>
                  ))}
                </div>
              )}

              {libTab === 'magazines' && (
                <div className="book-grid">
                  {publicationsData.library.magazines.map((m) => (
                    <article className="book-card" key={m.id}>
                      <TiltedCard
                        className="vhs-book-tilt"
                        imageSrc={m.coverImage || undefined}
                        altText={m.magazineName}
                        captionText={`${m.magazineName} — विवरण देखने हेतु क्लिक करें`}
                        containerWidth="100%"
                        containerHeight="auto"
                        imageWidth="100%"
                        imageHeight="100%"
                        rotateAmplitude={8}
                        scaleOnHover={1.03}
                        glare={0.22}
                        shadow={0.35}
                        radius={2}
                        showTooltip={false}
                        intro={false}
                        flipOnClick={true}
                        backContent={
                          <div className="vhs-book-back">
                            <div>
                              <span className="vhs-book-back-tag">पत्रिका विवरण</span>
                              <h4 className="vhs-book-back-title" style={{ marginTop: 'var(--space-xs)' }}>
                                {m.magazineName}
                              </h4>
                              <p className="vhs-book-back-meta" style={{ marginTop: 'var(--space-xs)' }}>
                                <strong>संपादक / प्रकाशक:</strong> {m.publisher}
                              </p>
                              <p className="vhs-book-back-meta" style={{ marginTop: 'var(--space-2xs)' }}>
                                <strong>अंक / आवृत्ति:</strong> {m.monthYear}
                              </p>
                            </div>
                            <span className="vhs-book-back-hint">आवरण देखने हेतु पुनः क्लिक करें</span>
                          </div>
                        }
                      >
                        {!m.coverImage && (
                          <div className="book-cover-fallback" aria-hidden="true">
                            <span className="book-cover-title">{m.magazineName}</span>
                            <span className="book-cover-author">{m.publisher}</span>
                          </div>
                        )}
                      </TiltedCard>
                      <div className="book-body">
                        <span className="ledger-index num">{m.monthYear}</span>
                        <h3 className="book-title">{m.magazineName}</h3>
                        <p className="muted" style={{ fontSize: 'var(--text-sm)' }}>{m.publisher}</p>
                        <span className="vhs-book-flip-hint">आवरण पर क्लिक कर के विवरण पलटें</span>
                        {m.pdfUrl && (
                          <Link className="btn btn--primary" to={`/read/magazine/${m.id}`}>
                            <ThemeIcon icon={Pdf01Icon} size={17} />
                            <span>PDF पढ़ें (Read PDF)</span>
                          </Link>
                        )}
                      </div>
                    </article>
                  ))}
                </div>
              )}

              {libTab === 'writings' && (
                <div className="table-wrap">
                  <table className="ledger-table ledger-table--responsive">
                    <thead>
                      <tr>
                        <th>प्रकाशित लेख</th>
                        <th>लेखक</th>
                        <th>पुस्तक/पत्रिका का नाम</th>
                        <th>माह/ वर्ष</th>
                        <th>पठन</th>
                      </tr>
                    </thead>
                    <tbody>
                      {pagedWritings.map((w) => (
                        <tr key={w.id}>
                          <td data-label="प्रकाशित लेख">
                            {w.pdfUrl ? (
                              <Link className="ledger-title-link" to={`/read/writing/${w.id}`}>
                                {w.articleTitle}
                              </Link>
                            ) : (
                              <span className="ledger-primary-title">{w.articleTitle}</span>
                            )}
                          </td>
                          <td data-label="लेखक">{w.author}</td>
                          <td data-label="पुस्तक/पत्रिका का नाम">{w.publicationName}</td>
                          <td className="num" data-label="माह/ वर्ष">{w.monthYear}</td>
                          <td data-label="पठन">
                            {w.pdfUrl ? (
                              <Link className="action-pill" to={`/read/writing/${w.id}`}>
                                <ThemeIcon icon={Pdf01Icon} size={16} />
                                <span>PDF पढ़ें</span>
                              </Link>
                            ) : (
                              <span className="muted">संदर्भ</span>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
              {libTab === 'writings' && (
                <Pagination
                  totalItems={writingsList.length}
                  currentPage={safeWritingsPage}
                  onPageChange={setWritingsPage}
                  scrollTargetId="books"
                  label="प्रकाशित लेख पृष्ठ नेविगेशन (Published Writings Pagination)"
                />
              )}
            </div>
          </AnimatedContent>

          <div className="folder-shelf">
            <div className="folder-slot">
              <Folder
                mode="book"
                variant="solid"
                theme="light"
                color="#2b45a8"
                label="पुस्तक संग्रह"
                size={0.9}
                intro={false}
                draggable={false}
                items={publicationsData.bookFolders}
                onItemClick={(item) => setSelectedDoc(item?.title || '')}
              />
              <span className="folder__caption">पुस्तक एवं स्मारिका संदूक</span>
              <span className="folder__meta">क्लिक कर के प्रकाशित संग्रह देखें</span>
            </div>

            <div className="folder-slot">
              <Folder
                mode="flap"
                variant="solid"
                theme="light"
                color="#6e563d"
                label="आलेख भंडार"
                size={0.9}
                intro={false}
                draggable={false}
                items={publicationsData.publishedRepository.map((r) => ({ title: r.article, meta: r.category }))}
                onItemClick={(item) => setSelectedDoc(item?.title || '')}
              />
              <span className="folder__caption">प्रकाशित आलेख संग्रह</span>
              <span className="folder__meta">लेख देखने हेतु फोल्डर खोलें</span>
            </div>

            <div className="folder-slot">
              <Folder
                mode="flap"
                variant="solid"
                theme="light"
                color="#4d6082"
                label="नवीनतम सामग्री"
                size={0.9}
                intro={false}
                draggable={false}
                items={publicationsData.latestArticles.map((m) => ({ title: m.title, meta: m.category }))}
                onItemClick={(item) => setSelectedDoc(item?.title || '')}
              />
              <span className="folder__caption">मानकीकरण एवं शोध प्रलेख</span>
              <span className="folder__meta">प्रलेख चुनने हेतु फोल्डर खोलें</span>
            </div>
          </div>

          {selectedDoc && (
            <p className="caption" role="status" aria-live="polite">
              चयनित संग्रह: <strong>{selectedDoc}</strong>
            </p>
          )}
        </div>
      </section>

      <section className="section band--paper" id="newsletters" aria-labelledby="pub-newsletters-title">
        <div className="container">
          <div className="section-head">
            <h2 id="pub-newsletters-title">
              <span className="head-main">
                <SectionIcon icon={Mail01Icon} />
                <span>गूगल समूह न्यूज़लेटर</span>
              </span>
              <span className="head-en" lang="en" translate="no">
                Google Groups Newsletters
              </span>
            </h2>
            <p className="lead">{newsletters.groupDescription}</p>
          </div>

          <div className="hero-actions" style={{ marginBottom: 'var(--space-xl)' }}>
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
            <Link className="btn" to="/newsletters">सभी न्यूज़लेटर अंक देखें</Link>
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
                {(newsletters.issues || []).slice(0, 3).map((item) => {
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
                        {item.summary && <div className="ledger-sub">{item.summary}</div>}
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
              </tbody>
            </table>
          </div>
        </div>
      </section>
    </Layout>
  );
}
