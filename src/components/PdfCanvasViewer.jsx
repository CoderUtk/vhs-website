import { useCallback, useEffect, useRef, useState } from 'react';
import {
  ArrowLeft01Icon,
  ArrowRight01Icon,
  BookOpen01Icon,
  Scroll01Icon,
  ZoomInAreaIcon,
  ZoomOutAreaIcon,
} from '@hugeicons/core-free-icons';
import { GlobalWorkerOptions, getDocument } from 'pdfjs-dist';
import pdfWorkerUrl from 'pdfjs-dist/build/pdf.worker.min.mjs?url';
import { ThemeIcon } from './ThemeIcon';

GlobalWorkerOptions.workerSrc = pdfWorkerUrl;

function PdfPageCanvas({ pdf, pageNum, zoom, containerWidth }) {
  const canvasRef = useRef(null);

  useEffect(() => {
    let cancelled = false;
    let renderTask = null;

    (async () => {
      try {
        const page = await pdf.getPage(pageNum);
        if (cancelled || !canvasRef.current) return;

        const baseVp = page.getViewport({ scale: 1 });
        const availW = Math.max(260, (containerWidth || 820) - 24);
        const fitScale = Math.min(2.0, availW / baseVp.width);
        const displayScale = Math.max(0.4, fitScale * zoom);
        const dpr = Math.min(window.devicePixelRatio || 1, 2);

        const cssVp = page.getViewport({ scale: displayScale });
        const renderVp = page.getViewport({ scale: displayScale * dpr });

        const canvas = canvasRef.current;
        canvas.width = Math.floor(renderVp.width);
        canvas.height = Math.floor(renderVp.height);
        canvas.style.width = `${Math.floor(cssVp.width)}px`;
        canvas.style.height = `${Math.floor(cssVp.height)}px`;

        const ctx = canvas.getContext('2d');
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(0, 0, canvas.width, canvas.height);

        renderTask = page.render({ canvasContext: ctx, viewport: renderVp });
        await renderTask.promise;
      } catch (err) {
        if (err?.name !== 'RenderingCancelledException') {
          // Non-cancellation errors handled smoothly by page container
        }
      }
    })();

    return () => {
      cancelled = true;
      if (renderTask) {
        try {
          renderTask.cancel();
        } catch {
          // Ignore cancel errors
        }
      }
    };
  }, [pdf, pageNum, zoom, containerWidth]);

  return (
    <div className="pdf-page-box">
      <canvas ref={canvasRef} className="pdf-page-canvas" />
      <span className="pdf-page-num num">पृष्ठ {pageNum}</span>
    </div>
  );
}

export default function PdfCanvasViewer({ url, title }) {
  const wrapRef = useRef(null);
  const [pdf, setPdf] = useState(null);
  const [numPages, setNumPages] = useState(0);
  const [pageNum, setPageNum] = useState(1);
  const [pageInput, setPageInput] = useState('1');
  const [mode, setMode] = useState('single'); // 'single' | 'scroll'
  const [zoom, setZoom] = useState(1);
  const [containerWidth, setContainerWidth] = useState(820);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const updateWidth = () => {
      if (wrapRef.current) {
        setContainerWidth(wrapRef.current.clientWidth || 820);
      }
    };
    updateWidth();
    window.addEventListener('resize', updateWidth);
    return () => window.removeEventListener('resize', updateWidth);
  }, []);

  useEffect(() => {
    let active = true;
    let loadingTask = null;
    setLoading(true);
    setError('');
    setPdf(null);
    setPageNum(1);
    setPageInput('1');

    (async () => {
      try {
        loadingTask = getDocument({ url, disableRange: false, disableStream: false });
        const loadedDoc = await loadingTask.promise;
        if (!active) {
          await loadingTask.destroy();
          return;
        }
        setPdf(loadedDoc);
        setNumPages(loadedDoc.numPages || 1);
      } catch {
        if (active) {
          setError('PDF लोड नहीं हो सका। कृपया लिंक की जांच करें या बाद में प्रयास करें। (Could not load PDF)');
        }
      } finally {
        if (active) setLoading(false);
      }
    })();

    return () => {
      active = false;
      if (loadingTask) {
        loadingTask.destroy().catch(() => {});
      }
    };
  }, [url]);

  const goToPage = useCallback(
    (next) => {
      const clamped = Math.max(1, Math.min(numPages || 1, next));
      setPageNum(clamped);
      setPageInput(String(clamped));
    },
    [numPages]
  );

  useEffect(() => {
    if (mode !== 'single' || !numPages) return undefined;
    const onKeyDown = (e) => {
      const tag = e.target?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA') return;
      if (e.key === 'ArrowRight') {
        e.preventDefault();
        goToPage(pageNum + 1);
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        goToPage(pageNum - 1);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [mode, numPages, pageNum, goToPage]);

  const adjustZoom = (delta) => {
    setZoom((prev) => Math.max(0.75, Math.min(2.0, Number((prev + delta).toFixed(2)))));
  };

  return (
    <div className="pdf-viewer" aria-label={title ? `${title} PDF पाठक` : 'PDF पाठक'}>
      <div className="pdf-toolbar">
        <div className="seg" role="tablist" aria-label="पठन मोड" style={{ marginBottom: 0 }}>
          <button
            type="button"
            role="tab"
            className="tab"
            aria-selected={mode === 'single'}
            onClick={() => setMode('single')}
          >
            <ThemeIcon icon={BookOpen01Icon} size={16} />
            <span>एक पृष्ठ (Single Page)</span>
          </button>
          <button
            type="button"
            role="tab"
            className="tab"
            aria-selected={mode === 'scroll'}
            onClick={() => setMode('scroll')}
          >
            <ThemeIcon icon={Scroll01Icon} size={16} />
            <span>निरंतर स्क्रॉल (Scroll)</span>
          </button>
        </div>

        {mode === 'single' && numPages > 0 && (
          <div className="pdf-controls-group">
            <button
              type="button"
              className="btn pdf-ctrl-btn"
              onClick={() => goToPage(pageNum - 1)}
              disabled={pageNum <= 1}
            >
              <ThemeIcon icon={ArrowLeft01Icon} size={16} />
              <span>पिछला पृष्ठ</span>
            </button>
            <form
              className="pdf-page-jump"
              onSubmit={(e) => {
                e.preventDefault();
                const parsed = parseInt(pageInput, 10);
                if (!Number.isNaN(parsed)) goToPage(parsed);
              }}
            >
              <input
                type="text"
                inputMode="numeric"
                aria-label="पृष्ठ संख्या"
                className="pdf-page-input num"
                value={pageInput}
                onChange={(e) => setPageInput(e.target.value)}
                onBlur={() => {
                  const parsed = parseInt(pageInput, 10);
                  if (!Number.isNaN(parsed)) goToPage(parsed);
                  else setPageInput(String(pageNum));
                }}
              />
              <span className="num">/ {numPages}</span>
            </form>
            <button
              type="button"
              className="btn pdf-ctrl-btn"
              onClick={() => goToPage(pageNum + 1)}
              disabled={pageNum >= numPages}
            >
              <span>अगला पृष्ठ</span>
              <ThemeIcon icon={ArrowRight01Icon} size={16} />
            </button>
          </div>
        )}

        <div className="pdf-controls-group">
          <button
            type="button"
            className="btn pdf-ctrl-btn"
            onClick={() => adjustZoom(-0.25)}
            disabled={zoom <= 0.75}
            aria-label="ज़ूम कम करें (Zoom Out)"
          >
            <ThemeIcon icon={ZoomOutAreaIcon} size={17} />
          </button>
          <button
            type="button"
            className="btn pdf-ctrl-btn num"
            onClick={() => setZoom(1)}
            aria-label="100% ज़ूम (Reset Zoom)"
          >
            {Math.round(zoom * 100)}%
          </button>
          <button
            type="button"
            className="btn pdf-ctrl-btn"
            onClick={() => adjustZoom(0.25)}
            disabled={zoom >= 2.0}
            aria-label="ज़ूम बढ़ाएं (Zoom In)"
          >
            <ThemeIcon icon={ZoomInAreaIcon} size={17} />
          </button>
        </div>
      </div>

      <div
        ref={wrapRef}
        className="pdf-canvas-wrap"
        onContextMenu={(e) => e.preventDefault()}
      >
        {loading && <p className="muted">PDF पृष्ठ लोड हो रहे हैं…</p>}
        {error && <div className="admin-status admin-status--error" role="alert">{error}</div>}
        {!loading && !error && pdf && mode === 'single' && (
          <PdfPageCanvas pdf={pdf} pageNum={pageNum} zoom={zoom} containerWidth={containerWidth} />
        )}
        {!loading && !error && pdf && mode === 'scroll' && (
          <div className="pdf-scroll-stack">
            {Array.from({ length: numPages }, (_, idx) => (
              <PdfPageCanvas
                key={idx + 1}
                pdf={pdf}
                pageNum={idx + 1}
                zoom={zoom}
                containerWidth={containerWidth}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
