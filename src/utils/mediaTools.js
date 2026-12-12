export async function compressImageFile(file, maxDim = 1200, quality = 0.82) {
  const objectUrl = URL.createObjectURL(file);
  try {
    const img = await new Promise((resolve, reject) => {
      const el = new Image();
      el.onload = () => resolve(el);
      el.onerror = () => reject(new Error('चित्र पढ़ा नहीं जा सका। (Could not decode image)'));
      el.src = objectUrl;
    });

    const srcW = img.naturalWidth || img.width;
    const srcH = img.naturalHeight || img.height;
    const scale = Math.min(1, maxDim / Math.max(srcW, srcH));
    const width = Math.max(1, Math.round(srcW * scale));
    const height = Math.max(1, Math.round(srcH * scale));

    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d');
    ctx.drawImage(img, 0, 0, width, height);

    const exportBlob = (mime) =>
      new Promise((resolve) => canvas.toBlob((b) => resolve(b), mime, quality));

    let blob = await exportBlob('image/webp');
    let ext = 'webp';
    if (!blob || blob.type !== 'image/webp') {
      blob = await exportBlob('image/jpeg');
      ext = 'jpg';
    }
    if (!blob) return file;
    if (file.size <= blob.size && file.size <= 350 * 1024 && scale === 1) {
      return file;
    }

    const stem = (file.name || 'image').replace(/\.[^.]+$/, '');
    return new File([blob], `${stem}.${ext}`, { type: blob.type });
  } finally {
    URL.revokeObjectURL(objectUrl);
  }
}

export async function extractPdfCoverFile(pdfSource, maxWidth = 640) {
  const [pdfjs, workerModule] = await Promise.all([
    import('pdfjs-dist'),
    import('pdfjs-dist/build/pdf.worker.min.mjs?url'),
  ]);
  pdfjs.GlobalWorkerOptions.workerSrc = workerModule.default;

  const docInput =
    typeof pdfSource === 'string'
      ? pdfSource
      : { data: await pdfSource.arrayBuffer() };

  const loadingTask = pdfjs.getDocument(docInput);
  try {
    const pdf = await loadingTask.promise;
    const page = await pdf.getPage(1);
    const baseViewport = page.getViewport({ scale: 1 });
    const scale = Math.min(2.2, Math.max(0.5, maxWidth / baseViewport.width));
    const viewport = page.getViewport({ scale });

    const canvas = document.createElement('canvas');
    canvas.width = Math.round(viewport.width);
    canvas.height = Math.round(viewport.height);
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    await page.render({ canvasContext: ctx, viewport }).promise;

    const exportBlob = (mime) =>
      new Promise((resolve) => canvas.toBlob((b) => resolve(b), mime, 0.85));

    let blob = await exportBlob('image/webp');
    let ext = 'webp';
    if (!blob || blob.type !== 'image/webp') {
      blob = await exportBlob('image/jpeg');
      ext = 'jpg';
    }
    if (!blob) throw new Error('PDF आवरण चित्र बन नहीं सका।');

    return new File([blob], `pdf-cover-${Date.now()}.${ext}`, { type: blob.type });
  } finally {
    await loadingTask.destroy();
  }
}

export function formatBytes(bytes) {
  const num = Number(bytes) || 0;
  if (num < 1024) return `${num} B`;
  if (num < 1024 * 1024) return `${(num / 1024).toFixed(1)} KB`;
  if (num < 1024 * 1024 * 1024) return `${(num / (1024 * 1024)).toFixed(2)} MB`;
  return `${(num / (1024 * 1024 * 1024)).toFixed(2)} GB`;
}

export function getInitials(name) {
  const honorifics = /^(डॉ\.?|प्रो\.?|श्रीमती|श्री|सुश्री|अधिवक्ता)\s*/i;
  const cleaned = (name || '').replace(honorifics, '').trim();
  if (!cleaned) return 'स';
  const words = cleaned.split(/\s+/).filter(Boolean);
  if (words.length >= 2) {
    return `${Array.from(words[0])[0] || ''}${Array.from(words[1])[0] || ''}`;
  }
  return Array.from(words[0]).slice(0, 2).join('');
}
