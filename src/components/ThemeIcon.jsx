import { HugeiconsIcon } from '@hugeicons/react';

export function ThemeIcon({ icon, size = 18, strokeWidth = 1.65, className = '' }) {
  if (!icon) return null;
  const cls = className ? `theme-icon ${className}` : 'theme-icon';
  return (
    <HugeiconsIcon
      icon={icon}
      size={size}
      strokeWidth={strokeWidth}
      color="currentColor"
      aria-hidden="true"
      className={cls}
    />
  );
}

export function SectionIcon({ icon, size = 20 }) {
  if (!icon) return null;
  return (
    <span className="section-icon-badge" aria-hidden="true">
      <ThemeIcon icon={icon} size={size} />
    </span>
  );
}
