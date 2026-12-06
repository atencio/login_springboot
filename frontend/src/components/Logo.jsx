export default function Logo({ size = 30, light = false }) {
  const stroke = light ? '#ffffff' : '#14656F';
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" fill="none" aria-hidden="true">
      <path d="M7 24 16 8l9 16" stroke={stroke} strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M7 24h18" stroke={stroke} strokeWidth="2.2" strokeLinecap="round" />
      <circle cx="7" cy="24" r="3" fill={stroke} />
      <circle cx="25" cy="24" r="3" fill={stroke} />
      <circle cx="16" cy="8" r="3.4" fill="#E8A33D" />
    </svg>
  );
}
