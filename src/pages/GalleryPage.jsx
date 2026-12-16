import { useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  Image01Icon,
  NewspaperIcon,
  Pdf01Icon,
  Video01Icon,
} from '@hugeicons/core-free-icons';
import Layout from '../components/Layout';
import YouTubeIcon from '../components/YouTubeIcon';
import { SectionIcon, ThemeIcon } from '../components/ThemeIcon';
import SmartLink from '../components/SmartLink';
import Pagination, { DEFAULT_PAGE_SIZE } from '../components/Pagination';
import VideoGallerySection from '../components/VideoGallerySection';
import AccordionGallery from '../components/reactbits/AccordionGallery';
import Masonry from '../components/reactbits/Masonry';
import Folder from '../components/reactbits/Folder';
import { useContent } from '../context/ContentContext';

export default function GalleryPage() {
  const { gallery: galleryData } = useContent();
  const [searchParams, setSearchParams] = useSearchParams();
  const [cuttingCategory, setCuttingCategory] = useState('सभी');
  const [cuttingPage, setCuttingPage] = useState(1);

  const categories = useMemo(() => {
    const set = new Set(galleryData.photos.map((p) => p.category));
    return ['सभी', ...Array.from(set)];
  }, [galleryData.photos]);

  const paramCat = searchParams.get('category');
  const category = paramCat && categories.includes(paramCat) ? paramCat : 'सभी';

  const setCategory = (cat) => {
    if (cat === 'सभी') setSearchParams({}, { replace: true });
    else setSearchParams({ category: cat }, { replace: true });
  };

  const cuttingCategories = useMemo(
    () => ['सभी', ...Array.from(new Set(galleryData.pressCuttings.map((c) => c.category)))],
    [galleryData.pressCuttings]
  );

  const filteredCuttings = useMemo(
    () =>
      cuttingCategory === 'सभी'
        ? galleryData.pressCuttings
        : galleryData.pressCuttings.filter((c) => c.category === cuttingCategory),
    [cuttingCategory, galleryData.pressCuttings]
  );
  const safeCuttingPage = Math.min(
    cuttingPage,
    Math.max(1, Math.ceil(filteredCuttings.length / DEFAULT_PAGE_SIZE))
  );
  const pagedCuttings = filteredCuttings.slice(
    (safeCuttingPage - 1) * DEFAULT_PAGE_SIZE,
    safeCuttingPage * DEFAULT_PAGE_SIZE
  );

  const filteredPhotos = useMemo(
    () =>
      category === 'सभी'
        ? galleryData.photos
        : galleryData.photos.filter((p) => p.category === category),
    [category, galleryData.photos]
  );

  const accordionItems = galleryData.photos.slice(0, 5).map((p) => ({
    image: p.image,
    label: p.title,
    link: '#masonry-grid'
  }));

  const masonryItems = filteredPhotos.map((p) => ({
    id: p.id,
    img: p.image,
    width: p.width,
    height: p.height,
    title: p.title,
    alt: p.title,
    description: `${p.occasion} (${p.date}, ${p.location})`
  }));

  const credits = (
    <>
      Photographs:{' '}
      <a href="https://commons.wikimedia.org/wiki/File:%E0%A4%B5%E0%A5%88%E0%A4%B6%E0%A5%8D%E0%A4%B5%E0%A4%BF%E0%A4%95_%E0%A4%B9%E0%A4%BF%E0%A4%82%E0%A4%A6%E0%A5%80_%E0%A4%B8%E0%A4%AE%E0%A5%8D%E0%A4%AE%E0%A5%87%E0%A4%B2%E0%A4%A8_2014_-_%E0%A4%B8%E0%A4%AD%E0%A4%BE%E0%A4%97%E0%A4%BE%E0%A4%B0.jpg">वैश्विक हिंदी सम्मेलन</a> (CC BY-SA 4.0),{' '}
      <a href="https://commons.wikimedia.org/wiki/File:13-11-02-olb-by-RalfR-03.jpg">Ralf Roletschek</a> (CC BY 3.0),{' '}
      <a href="https://commons.wikimedia.org/wiki/File:Fountain_pen_writing_(literacy).jpg">Petar Milošević</a> (CC BY-SA 4.0),{' '}
      <a href="https://commons.wikimedia.org/wiki/File:Wood_Type_close-up.jpg">Adam Lusch</a> (CC BY-SA 2.0),{' '}
      <a href="https://commons.wikimedia.org/wiki/File:Old_Books_01.JPG">Ch. Maderthoner</a> (CC0),{' '}
      <a href="https://commons.wikimedia.org/wiki/File:Interior_of_Cantys_Bookshop_July_2022.jpg">Nick-D</a> (CC BY-SA 4.0, Wikimedia Commons)
    </>
  );

  return (
    <Layout credits={credits}>
      <section className="hero hero--banner" aria-labelledby="gallery-title">
        <div className="container">
          <div className="hero-copy">
            <h1 id="gallery-title">
              अभिलेखागार{' '}
              <span className="head-en" lang="en" translate="no">
                Archives, Press Cuttings, Photo &amp; Video Gallery
              </span>
            </h1>
            <p className="lead">प्रेस कतरन, चित्र दीर्घा तथा वीडियो दीर्घा (वैश्विक हिंदी सम्मेलन यूट्यूब चैनल सहित) का व्यवस्थित संग्रह।</p>
            <div className="hero-actions">
              <a className="btn btn--primary" href="#press-cuttings">
                <ThemeIcon icon={NewspaperIcon} size={18} />
                <span>प्रेस कतरन</span>
              </a>
              <a className="btn" href="#photo-gallery">
                <ThemeIcon icon={Image01Icon} size={18} />
                <span>चित्र दीर्घा</span>
              </a>
              <a className="btn" href="#video-gallery">
                <ThemeIcon icon={Video01Icon} size={18} />
                <span>वीडियो दीर्घा</span>
              </a>
              <Link className="btn" to="/videos">
                <YouTubeIcon size={20} />
                <span>यूट्यूब वीडियो पृष्ठ</span>
              </Link>
            </div>
          </div>
        </div>
      </section>

      <section className="section--roomy" id="press-cuttings" aria-labelledby="cuttings-title">
        <div className="container split">
          <div className="split-copy">
            <h2 id="cuttings-title">
              <span className="head-main">
                <SectionIcon icon={NewspaperIcon} />
                <span>प्रेस कतरन</span>
              </span>
              <span className="head-en" lang="en" translate="no">
                Newspaper &amp; Magazine Press Cuttings
              </span>
            </h2>
            <p className="lead">समाचार पत्रों और पत्रिकाओं में प्रकाशित समाचार एवं आलेखों का श्रेणीवार संकलन।</p>

            <div className="seg" role="tablist" aria-label="प्रेस कतरन श्रेणियां">
              {cuttingCategories.map((cat) => (
                <button
                  key={cat}
                  className="tab"
                  role="tab"
                  type="button"
                  aria-selected={cuttingCategory === cat}
                  onClick={() => {
                    setCuttingCategory(cat);
                    setCuttingPage(1);
                  }}
                >
                  {cat}
                </button>
              ))}
            </div>

            <div className="filter-status-bar" role="status" aria-live="polite">
              <span>
                श्रेणी: <strong>{cuttingCategory}</strong>
              </span>
              <span>
                कुल <strong>{filteredCuttings.length}</strong> कतरन
              </span>
            </div>

            <div className="table-wrap">
              <table className="ledger-table ledger-table--responsive">
                <thead>
                  <tr>
                    <th>समाचार / आलेख शीर्षक</th>
                    <th>पठन</th>
                  </tr>
                </thead>
                <tbody>
                  {pagedCuttings.map((item) => {
                    const hasLink = Boolean((item.link || '').trim());
                    return (
                      <tr key={item.id}>
                        <td data-label="समाचार / आलेख">
                          {hasLink ? (
                            <SmartLink className="ledger-title-link" to={item.link}>{item.headline}</SmartLink>
                          ) : item.pdfUrl ? (
                            <Link className="ledger-title-link" to={`/read/cutting/${item.id}`}>{item.headline}</Link>
                          ) : (
                            <span className="ledger-primary-title">{item.headline}</span>
                          )}
                          {cuttingCategory === 'सभी' && item.category && (
                            <div>
                              <span className="meta-tag">{item.category}</span>
                            </div>
                          )}
                        </td>
                        <td data-label="पठन">
                          <div className="hero-actions" style={{ paddingTop: 0 }}>
                            {item.pdfUrl && (
                              <Link className="action-pill" to={`/read/cutting/${item.id}`}>
                                <ThemeIcon icon={Pdf01Icon} size={16} />
                                <span>PDF पढ़ें (View PDF)</span>
                              </Link>
                            )}
                            {hasLink && !item.pdfUrl && (
                              <SmartLink className="action-pill" to={item.link}>
                                <span>लिंक खोलें</span>
                              </SmartLink>
                            )}
                            {!item.pdfUrl && !hasLink && (
                              <span className="muted">संग्रह</span>
                            )}
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            <Pagination
              totalItems={filteredCuttings.length}
              currentPage={safeCuttingPage}
              onPageChange={setCuttingPage}
              scrollTargetId="press-cuttings"
              label="प्रेस कतरन पृष्ठ नेविगेशन (Press Cuttings Pagination)"
            />
          </div>

          <div className="split-media">
            <div className="folder-slot">
              <Folder
                mode="flap"
                variant="solid"
                theme="light"
                color="#6e563d"
                label="प्रेस कतरन"
                size={1}
                intro={false}
                draggable={false}
                items={galleryData.cuttingFolders}
              />
              <span className="folder__caption">पत्र-पत्रिका कतरन अभिलेखागार</span>
              <span className="folder__meta">क्लिक कर के कतरन सूची देखें</span>
            </div>
          </div>
        </div>
      </section>

      <section className="section--roomy band--paper" id="photo-gallery" aria-labelledby="gallery-grid-title">
        <div className="container">
          <div className="section-head">
            <h2 id="gallery-grid-title">
              <span className="head-main">
                <SectionIcon icon={Image01Icon} />
                <span>चित्र दीर्घा</span>
              </span>
              <span className="head-en" lang="en" translate="no">
                Conference Photo Archive
              </span>
            </h2>
            <p className="lead">अवसर, दिनांक, स्थान और शीर्षक सहित छायाचित्र। किसी भी चित्र पर क्लिक कर के बड़ा दृश्य (Lightbox) खोलें।</p>
          </div>

          <AccordionGallery
            className="vhs-accordion"
            items={accordionItems}
            defaultIndex={1}
            accentColor="#2b45a8"
            overlayColor="#2a1f18"
            textColor="#f5efe6"
            height={380}
            gap={10}
            radius={2}
            grayscale={false}
          />

          <div id="masonry-grid" style={{ marginTop: 'var(--space-2xl)' }}>
            <div className="seg" role="tablist" aria-label="चित्र दीर्घा श्रेणियां">
              {categories.map((cat) => (
                <button
                  key={cat}
                  className="tab"
                  role="tab"
                  type="button"
                  aria-selected={category === cat}
                  onClick={() => setCategory(cat)}
                >
                  {cat}
                </button>
              ))}
            </div>

            <Masonry
              className="vhs-masonry"
              items={masonryItems}
              columns="auto"
              columnWidth={340}
              gap={24}
              radius={2}
              hoverEffect="lift"
              captions="always"
              lightbox={true}
              draggable={false}
              revealOnScroll={false}
            />
          </div>

          <div className="table-wrap" style={{ marginTop: 'var(--space-2xl)' }}>
            <table className="ledger-table ledger-table--responsive">
              <thead>
                <tr>
                  <th>शीर्षक</th>
                  <th>अवसर</th>
                  <th>दिनांक</th>
                  <th>स्थान</th>
                </tr>
              </thead>
              <tbody>
                {filteredPhotos.map((p) => (
                  <tr key={p.id}>
                    <td data-label="शीर्षक">
                      <span className="ledger-primary-title">{p.title}</span>
                    </td>
                    <td data-label="अवसर">{p.occasion}</td>
                    <td className="num" data-label="दिनांक">{p.date}</td>
                    <td data-label="स्थान">{p.location}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      <section className="section--deep" id="video-gallery" aria-labelledby="video-title">
        <div className="container">
          <VideoGallerySection defaultShowAll={false} showHeading={true} />
        </div>
      </section>
    </Layout>
  );
}
