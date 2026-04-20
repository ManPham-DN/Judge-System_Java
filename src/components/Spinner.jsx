export default function Spinner({ size = 16 }) {
  return (
    <svg
      style={{ width: size, height: size, animation: "spin 0.8s linear infinite" }}
      viewBox="0 0 24 24"
      fill="none"
    >
      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
      <circle cx="12" cy="12" r="10" stroke="rgba(6,182,212,0.25)" strokeWidth="4" />
      <path fill="#06b6d4" d="M4 12a8 8 0 018-8v4a4 4 0 00-4 4H4z" />
    </svg>
  );
}
