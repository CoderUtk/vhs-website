import { useRef, useState } from 'react';
import {
  CloudUploadIcon,
  Delete02Icon,
  FolderLibraryIcon,
  Pdf01Icon,
  SparklesIcon,
} from '@hugeicons/core-free-icons';
import { compressImageFile, extractPdfCoverFile, formatBytes } from '../utils/mediaTools';
import { ThemeIcon } from './ThemeIcon';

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
        setBusy('चित्र संपीड़ित एवं अपलोड हो रहा है… (Compressing & uploading…)');
        fileToUpload = await compressImageFile(rawFile);
      } else {
        setBusy('PDF अपलोड हो रहा है… (Uploading PDF…)');
        setLocalPdfFile(rawFile);
      }

      const uploaded = await uploadMediaFileToR2(fileToUpload);
      onChange(uploaded.url);
      if (onUploaded) await onUploaded(uploaded);
      setNotice(`अपलोड पूर्ण (Uploaded): ${uploaded.filename} (${formatBytes(uploaded.sizeBytes)})`);
    } catch (err) {
      setError(err?.message || 'अपलोड विफल रहा (Upload failed).');
    } finally {
      setBusy('');
    }
  };

  const handleExtractCover = async () => {
    if (!onExtractCover || (!localPdfFile && !value)) return;
    setError('');
    setNotice('');
    setBusy('पृष्ठ 1 से आवरण चित्र बन रहा है… (Extracting Page 1…)');
    try {
      const coverFile = await extractPdfCoverFile(localPdfFile || value);
      const uploaded = await uploadMediaFileToR2(coverFile);
      onExtractCover(uploaded.url);
      if (onUploaded) await onUploaded(uploaded);
      setNotice(`आवरण चित्र सहेजा गया (Cover saved: ${formatBytes(uploaded.sizeBytes)})`);
    } catch (err) {
      setError(
        err?.message ||
          'PDF पृष्ठ 1 से आवरण चित्र नहीं बन सका (Could not extract Page 1; upload cover image separately if blocked by CORS).'
      );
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
        placeholder={
          type === 'pdf'
            ? 'PDF लिंक पेस्ट करें या नीचे अपलोड करें (Paste PDF URL or upload)'
            : 'चित्र लिंक पेस्ट करें या नीचे अपलोड करें (Paste image URL or upload)'
        }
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
            <ThemeIcon icon={Delete02Icon} size={15} />
            <span>चित्र हटाएं (Remove)</span>
          </button>
        </div>
      )}

      {value && type === 'pdf' && (
        <div className="media-preview-row">
          <span className="media-pdf-badge inline-icon-link">
            <ThemeIcon icon={Pdf01Icon} size={16} />
            <span>{value}</span>
          </span>
          <button
            type="button"
            className="table-action admin-delete-btn"
            onClick={() => {
              setLocalPdfFile(null);
              onChange('');
            }}
          >
            <ThemeIcon icon={Delete02Icon} size={15} />
            <span>PDF हटाएं (Remove)</span>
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
          <ThemeIcon icon={CloudUploadIcon} size={17} />
          <span>
            {busy
              ? busy
              : type === 'pdf'
                ? 'PDF अपलोड करें (Upload PDF, max 25 MB)'
                : 'चित्र अपलोड करें (Upload Image)'}
          </span>
        </button>

        <button
          type="button"
          className="btn"
          disabled={Boolean(busy)}
          onClick={() => setPickerOpen((prev) => !prev)}
        >
          <ThemeIcon icon={FolderLibraryIcon} size={17} />
          <span>
            {pickerOpen
              ? 'लाइब्रेरी बंद करें (Close)'
              : `मीडिया लाइब्रेरी (Library: ${matchingMedia.length})`}
          </span>
        </button>

        {type === 'pdf' && value && onExtractCover && (
          <button
            type="button"
            className="btn"
            disabled={Boolean(busy)}
            onClick={handleExtractCover}
          >
            <ThemeIcon icon={SparklesIcon} size={17} />
            <span>PDF पृष्ठ 1 को आवरण बनाएं (Use Page 1 as Cover)</span>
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
                    <span className="media-pdf-icon">
                      <ThemeIcon icon={Pdf01Icon} size={22} />
                    </span>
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
              अभी कोई {type === 'pdf' ? 'PDF' : 'चित्र'} अपलोड नहीं किया गया है। (No {type === 'pdf' ? 'PDF' : 'image'} uploaded yet.)
            </p>
          )}
        </div>
      )}
    </div>
  );
}
