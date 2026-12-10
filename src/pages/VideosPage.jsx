import { Link } from 'react-router-dom';
import Layout from '../components/Layout';
import VideoGallerySection from '../components/VideoGallerySection';
import YouTubeIcon from '../components/YouTubeIcon';
import site from '../data/site.json';

export default function VideosPage() {
  return (
    <Layout>
      <section className="hero hero--banner" aria-labelledby="videos-page-title">
        <div className="container">
          <div className="hero-copy">
            <h1 id="videos-page-title">
              यूट्यूब वीडियो दीर्घा{' '}
              <span className="head-en" lang="en" translate="no">
                Embedded YouTube Video Archive ({site.youtubeHandle})
              </span>
            </h1>
            <p className="lead">
              वैश्विक हिंदी सम्मेलन, जनभाषा में न्याय अभियान तथा वैश्विक ई-संगोष्ठी के सभी 13 प्रमुख वीडियो सत्र सीधे इसी पृष्ठ पर देखे जा सकते हैं।
            </p>
            <div className="hero-actions">
              <a className="btn btn--primary" href="#video-list">
                वीडियो सूची तालिका देखें
              </a>
              <a className="btn" href={site.youtubeUrl} target="_blank" rel="noopener noreferrer">
                <YouTubeIcon size={20} />
                <span>यूट्यूब चैनल ({site.youtubeHandle})</span>
              </a>
              <Link className="btn" to="/gallery">संपूर्ण अभिलेखागार</Link>
            </div>
          </div>
        </div>
      </section>

      <section className="section--roomy" id="video-gallery" aria-label="यूट्यूब वीडियो संग्रह">
        <div className="container">
          <VideoGallerySection defaultShowAll={true} showHeading={false} />
        </div>
      </section>
    </Layout>
  );
}
