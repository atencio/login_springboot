const GLYPHS = {
  success: <path className="swal-draw" d="m7.5 12.5 3 3 6-6.5" />,
  error: <path className="swal-draw" d="M8.5 8.5l7 7M15.5 8.5l-7 7" />,
  warning: <path className="swal-draw" d="M12 7.5v5.5M12 16.4v.1" />,
  info: <path className="swal-draw" d="M12 11v5.5M12 7.6v.1" />,
  question: <path className="swal-draw" d="M9.6 9.6a2.5 2.5 0 1 1 3.4 2.3c-.7.3-1 .8-1 1.5M12 16.4v.1" />,
};

export default function AlertIcon({ type }) {
  return (
    <div className={`swal-icon swal-icon-${type}`}>
      <svg viewBox="0 0 24 24" fill="none" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
        <circle className="swal-ring" cx="12" cy="12" r="10" />
        {GLYPHS[type] ?? GLYPHS.info}
      </svg>
    </div>
  );
}
