export default function YouTubeIcon({ className = 'yt-icon', size = 20 }) {
  const height = Math.round(size * 0.72);
  return (
    <svg
      className={className}
      width={size}
      height={height}
      viewBox="0 0 28 20"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      focusable="false"
    >
      <rect width="28" height="20" rx="4" fill="#FF0000" />
      <path d="M11.2 14.3V5.7L18.6 10L11.2 14.3Z" fill="#FFFFFF" />
    </svg>
  );
}
