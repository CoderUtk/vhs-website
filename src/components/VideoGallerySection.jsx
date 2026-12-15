import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Video01Icon } from '@hugeicons/core-free-icons';
import YouTubeIcon from './YouTubeIcon';
import { SectionIcon } from './ThemeIcon';
import { useContent } from '../context/ContentContext';

export default function VideoGallerySection({ defaultShowAll = false, showHeading = true }) {
  const { site, gallery: galleryData } = useContent();
  const [showAllVideos, setShowAllVideos] = useState(defaultShowAll);

  const embeddedVideos = useMemo(
    () => (showAllVideos ? galleryData.videos : galleryData.videos.filter((v) => v.featured)),
    [showAllVideos, galleryData.videos]
  );

  return (
    <>
      {showHeading && (
        <div className="section-head">
          <h2 id="video-title">
            <span className="head-main">
              <SectionIcon icon={Video01Icon} />
              <span>वीडियो दीर्घा</span>
            </span>
            <span className="head-en" lang="en" translate="no">
              Video Archive &amp; Official YouTube Sessions
            </span>
          </h2>
          <p className="lead">
            सम्मेलन और संगोष्ठियों के वीडियो अभिलेख। सभी वीडियो आधिकारिक यूट्यूब चैनल{' '}
            <a href={site.youtubeUrl} target="_blank" rel="noopener noreferrer" translate="no">
              {site.youtubeHandle}
            </a>{' '}
            पर उपलब्ध हैं।
          </p>
        </div>
      )}

      <div className="hero-actions" style={{ marginBottom: 'var(--space-xl)' }}>
        <a className="btn btn--primary" href={site.youtubeUrl} target="_blank" rel="noopener noreferrer">
          <YouTubeIcon size={20} />
          <span>यूट्यूब पर चैनल खोलें ({site.youtubeHandle})</span>
        </a>
        {!defaultShowAll && (
          <>
            <button
              className="btn"
              type="button"
              onClick={() => setShowAllVideos((prev) => !prev)}
            >
              {showAllVideos
                ? 'प्रमुख 6 वीडियो दिखाएं'
                : `सभी ${galleryData.videos.length} वीडियो प्लेयर दिखाएं`}
            </button>
            <Link className="btn" to="/videos">
              समर्पित वीडियो पृष्ठ खोलें
            </Link>
          </>
        )}
      </div>

      <div className="grid-3 video-grid">
        {embeddedVideos.map((v) => (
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
              <h3 className="video-title">{v.title}</h3>
            </div>
          </article>
        ))}
      </div>

      <div className="table-wrap" id="video-list">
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
            {galleryData.videos.map((v) => (
              <tr key={v.id}>
                <td data-label="शीर्षक">
                  <a className="ledger-title-link ledger-link--yt" href={v.url} target="_blank" rel="noopener noreferrer">
                    <YouTubeIcon size={20} />
                    <span>{v.title}</span>
                  </a>
                </td>
                <td data-label="अवसर">{v.occasion}</td>
                <td className="num" data-label="दिनांक">{v.date}</td>
                <td data-label="स्थान">{v.location}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}
