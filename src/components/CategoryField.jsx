import { useMemo, useState } from 'react';
import { Add01Icon, Cancel01Icon, CheckmarkCircle02Icon } from '@hugeicons/core-free-icons';
import { ThemeIcon } from './ThemeIcon';

export default function CategoryField({
  id,
  label,
  value = '',
  options = [],
  onChange,
  onAddCategory,
}) {
  const [adding, setAdding] = useState(false);
  const [newName, setNewName] = useState('');
  const [addedMsg, setAddedMsg] = useState('');

  const uniqueOptions = useMemo(() => {
    const seen = new Set();
    const list = [];
    for (const raw of [...options, value]) {
      const cleaned = (raw || '').trim();
      if (cleaned && !seen.has(cleaned)) {
        seen.add(cleaned);
        list.push(cleaned);
      }
    }
    return list;
  }, [options, value]);

  const handleConfirmAdd = () => {
    const trimmed = newName.trim();
    if (!trimmed) return;
    if (onAddCategory) onAddCategory(trimmed);
    onChange(trimmed);
    setNewName('');
    setAdding(false);
    setAddedMsg(`"${trimmed}" श्रेणी जोड़ी गई (Category saved for reuse)`);
  };

  return (
    <div className="admin-field">
      <label htmlFor={id}>{label}</label>
      <div className="category-field-row">
        <select
          id={id}
          className="admin-select"
          value={value || ''}
          onChange={(e) => {
            setAddedMsg('');
            if (e.target.value === '__ADD_NEW__') {
              setAdding(true);
            } else {
              onChange(e.target.value);
            }
          }}
        >
          <option value="">श्रेणी चुनें (Select Category)</option>
          {uniqueOptions.map((opt) => (
            <option key={opt} value={opt}>
              {opt}
            </option>
          ))}
          <option value="__ADD_NEW__">+ नई श्रेणी जोड़ें (+ Add New Category)</option>
        </select>

        <button
          type="button"
          className="btn category-add-trigger"
          onClick={() => {
            setAdding((prev) => !prev);
            setAddedMsg('');
          }}
        >
          <ThemeIcon icon={adding ? Cancel01Icon : Add01Icon} size={17} />
          <span>{adding ? 'बंद करें (Close)' : '+ नई श्रेणी (+ New)'}</span>
        </button>
      </div>

      {adding && (
        <div className="category-add-box">
          <input
            type="text"
            className="admin-input"
            aria-label="नई श्रेणी का नाम (New Category Name)"
            placeholder="नई श्रेणी का नाम लिखें (Enter new category name)"
            value={newName}
            onChange={(e) => setNewName(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                e.preventDefault();
                handleConfirmAdd();
              }
            }}
          />
          <button
            type="button"
            className="btn btn--primary"
            onClick={handleConfirmAdd}
            disabled={!newName.trim()}
          >
            <ThemeIcon icon={CheckmarkCircle02Icon} size={17} />
            <span>जोड़ें (Add)</span>
          </button>
        </div>
      )}

      {addedMsg && (
        <p className="muted" style={{ fontSize: 'var(--text-xs)' }}>
          {addedMsg}
        </p>
      )}
    </div>
  );
}
