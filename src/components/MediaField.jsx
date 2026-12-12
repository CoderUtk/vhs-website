import { useRef, useState } from 'react';
import { compressImageFile, extractPdfCoverFile, formatBytes } from '../utils/mediaTools';

export async function uploadMediaFileToR2(file) {
  const formData = new FormData();
  formData.append('file', file);

  const res = await fetch('/api/admin/media/upload', {
    method: 'POST',
    headers: { 'X-Requested-With': 'vhs-admin' },
    body: formData,
  });
  const data = await res.json();
  if (!res.ok || !data?.ok) {
    throw new Error(data?.error || 'अपलोड विफल रहा (Upload failed)');
  }
  return data;
}

export default function MediaField({
  id,
  label,
  type = 'image',
  value = '',
  onChange,
  mediaItems = [],
  onUploaded,
  onExtractCover,
}) {
  const fileInputRef = useRef(null);
  const [busy, setBusy] = useState('');
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [pickerOpen, setPickerOpen] = useState(false);
  const [localPdfFile, setLocalPdfFile] = useState(null);

  const matchingMedia = mediaItems.filter((item) => item.kind === type);

  const handleFileSelect = async (e) => {
    const rawFile = e.target.files?.[0];
    e.target.value = '';
    if (!rawFile) return;

    setError('');
    setNotice('');
    try {
      let fileToUpload = rawFile;
      if (type === 'image') {
        setBusy('चित्र संपीड़ित एवं अपलोड हो रहा है…');
        fileToUpload = await compressImageFile(rawFile);
      } else {
        setBusy('PDF अपलोड हो रहा है…');
        setLocalPdfFile(rawFile);
      }

      const uploaded = await uploadMediaFileToR2(fileToUpload);
      onChange(uploaded.url);
      if (onUploaded) await onUploaded(uploaded);
      setNotice(`अपलोड पूर्ण: ${uploaded.filename} (${formatBytes(uploaded.sizeBytes)})`);
    } catch (err) {
      setError(err?.message || 'अपलोड विफल रहा।');
    } finally {
      setBusy('');
    }
  };

  const handleExtractCover = async () => {
    if (!onExtractCover || (!localPdfFile && !value)) return;
    setError('');
    setNotice('');
    setBusy('पृष्ठ 1 से आवरण चित्र बन रहा है…');
    try {
      const coverFile = await extractPdfCoverFile(localPdfFile || value);
      const uploaded = await uploadMediaFileToR2(coverFile);
      onExtractCover(uploaded.url);
      if (onUploaded) await onUploaded(uploaded);
      setNotice(`आवरण चित्र सहेजा गया (${formatBytes(uploaded.sizeBytes)})`);
    } catch (err) {
      setError(err?.message || 'PDF पृष्ठ 1 से आवरण चित्र नहीं बन सका (बाहरी CORS लिंक होने पर आवरण अलग से अपलोड करें)।');
    } finally {
      setBusy('');
    }
  };

  return (
    <div className="admin-field media-field">
      <label htmlFor={id}>{label}</label>

      <input
        id={id}
        className="admin-input"
        type="text"
        value={value || ''}
        placeholder={type === 'pdf' ? 'PDF लिंक पेस्ट करें या नीचे अपलोड करें' : 'चित्र लिंक पेस्ट करें या नीचे अपलोड करें'}
        onChange={(e) => {
          setLocalPdfFile(null);
          onChange(e.target.value);
        }}
      />

      {value && type === 'image' && (
        <div className="media-preview-row">
          <img className="media-preview-img" src={value} alt={label} />
          <button
            type="button"
            className="table-action admin-delete-btn"
            onClick={() => onChange('')}
          >
            चित्र हटाएं
          </button>
        </div>
      )}

      {value && type === 'pdf' && (
        <div className="media-preview-row">
          <span className="media-pdf-badge">{value}</span>
          <button
            type="button"
            className="table-action admin-delete-btn"
            onClick={() => {
              setLocalPdfFile(null);
              onChange('');
            }}
          >
            PDF हटाएं
          </button>
        </div>
      )}

      <input
        ref={fileInputRef}
        type="file"
        accept={type === 'pdf' ? 'application/pdf,.pdf' : 'image/jpeg,image/png,image/webp,image/gif'}
        hidden
        onChange={handleFileSelect}
      />

      <div className="media-field-actions">
        <button
          type="button"
          className="btn"
          disabled={Boolean(busy)}
          onClick={() => fileInputRef.current?.click()}
        >
          {busy ? busy : type === 'pdf' ? 'PDF अपलोड करें (अधिकतम 25 MB)' : 'चित्र अपलोड करें (ऑटो-कम्प्रेस)'}
        </button>

        <button
          type="button"
          className="btn"
          disabled={Boolean(busy)}
          onClick={() => setPickerOpen((prev) => !prev)}
        >
          {pickerOpen
            ? 'लाइब्रेरी बंद करें'
            : `मीडिया लाइब्रेरी (${matchingMedia.length})`}
        </button>

        {type === 'pdf' && value && onExtractCover && (
          <button
            type="button"
            className="btn"
            disabled={Boolean(busy)}
            onClick={handleExtractCover}
          >
            PDF पृष्ठ 1 को आवरण बनाएं
          </button>
        )}
      </div>

      {notice && <p className="muted" style={{ fontSize: 'var(--text-xs)' }}>{notice}</p>}
      {error && (
        <div className="admin-status admin-status--error" role="alert">
          {error}
        </div>
      )}

      {pickerOpen && (
        <div className="media-picker-box">
          {matchingMedia.length ? (
            <div className="media-picker-grid">
              {matchingMedia.map((item) => (
                <button
                  key={item.key}
                  type="button"
                  className={`media-picker-item${value === item.url ? ' is-selected' : ''}`}
                  onClick={() => {
                    setLocalPdfFile(null);
                    onChange(item.url);
                    setPickerOpen(false);
                  }}
                >
                  {type === 'image' ? (
                    <img src={item.url} alt={item.filename} loading="lazy" />
                  ) : (
                    <span className="media-pdf-icon">PDF</span>
                  )}
                  <span className="media-picker-name">{item.filename}</span>
                  <span className="muted" style={{ fontSize: '0.7rem' }}>
                    {formatBytes(item.sizeBytes)}
                  </span>
                </button>
              ))}
            </div>
          ) : (
            <p className="muted" style={{ fontSize: 'var(--text-xs)' }}>
              अभी कोई {type === 'pdf' ? 'PDF' : 'चित्र'} अपलोड नहीं किया गया है।
            </p>
          )}
        </div>
      )}
    </div>
  );
}
