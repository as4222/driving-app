export function BackChevron() {
  return (
    <svg width="9" height="15" viewBox="0 0 9 15" fill="none">
      <path d="M8 1L1 7.5L8 14" stroke="#13293D" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function ForwardChevron() {
  return (
    <svg width="7" height="12" viewBox="0 0 7 12" fill="none">
      <path d="M1 1l5 5-5 5" stroke="#B9D6DE" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function PinIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
      <circle cx="7" cy="5" r="2.3" stroke="#1477E6" strokeWidth="1.4" />
      <path d="M2 12c0-3.5 2.2-5.3 5-5.3s5 1.8 5 5.3" stroke="#1477E6" strokeWidth="1.4" fill="none" />
    </svg>
  );
}

export function SearchIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
      <circle cx="6" cy="6" r="4.5" stroke="#5C7683" strokeWidth="1.4" />
      <path d="M9.5 9.5L13 13" stroke="#5C7683" strokeWidth="1.4" strokeLinecap="round" />
    </svg>
  );
}

export function InfoIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
      <circle cx="8" cy="8" r="7" stroke="#1477E6" strokeWidth="1.3" />
      <path d="M8 4.5v4l2.6 1.5" stroke="#1477E6" strokeWidth="1.3" strokeLinecap="round" />
    </svg>
  );
}

export function DestPinIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
      <path d="M8 14s5-4.4 5-8a5 5 0 10-10 0c0 3.6 5 8 5 8z" stroke="#1477E6" strokeWidth="1.4" />
      <circle cx="8" cy="6" r="1.8" stroke="#1477E6" strokeWidth="1.4" />
    </svg>
  );
}

export function WarningIcon({ color }) {
  return (
    <svg width="18" height="18" viewBox="0 0 18 18" fill="none" style={{ flexShrink: 0, marginTop: 1 }}>
      <path d="M9 2 L16.5 15 H1.5 Z" fill="none" stroke={color} strokeWidth="1.6" strokeLinejoin="round" />
      <path d="M9 7v3.5" stroke={color} strokeWidth="1.6" strokeLinecap="round" />
      <circle cx="9" cy="12.6" r="0.9" fill={color} />
    </svg>
  );
}

export function TurnIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 18 18" fill="none">
      <path d="M9 2v14M9 2l-5 5M9 2l5 5" stroke="#1477E6" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function Toggle({ on, onClick }) {
  return (
    <div
      onClick={onClick}
      style={{
        width: 46, height: 27, borderRadius: 14, padding: 2, cursor: 'pointer',
        background: on ? '#16A34A' : '#D6EAE3', display: 'flex', alignItems: 'center', transition: 'background 0.15s',
      }}
    >
      <div
        style={{
          width: 23, height: 23, borderRadius: 12, background: '#fff',
          boxShadow: '0 1px 3px rgba(0,0,0,0.25)',
          transform: `translateX(${on ? 19 : 0}px)`, transition: 'transform 0.15s',
        }}
      />
    </div>
  );
}
