export default function Btn({ children, onClick, disabled, color = "#06b6d4" }) {
  return (
    <button
      onClick={onClick}
      disabled={disabled}
      style={{
        padding: "10px 22px",
        borderRadius: 8,
        border: `1px solid ${disabled ? "rgba(100,116,139,0.25)" : color + "55"}`,
        background: disabled ? "rgba(100,116,139,0.08)" : `${color}18`,
        color: disabled ? "#475569" : color,
        fontSize: 12,
        fontWeight: 700,
        fontFamily: "inherit",
        letterSpacing: 0.5,
        cursor: disabled ? "not-allowed" : "pointer",
        transition: "all 0.15s",
        whiteSpace: "nowrap",
      }}
      onMouseEnter={(e) => {
        if (!disabled) e.currentTarget.style.background = `${color}28`;
      }}
      onMouseLeave={(e) => {
        if (!disabled) e.currentTarget.style.background = `${color}18`;
      }}
    >
      {children}
    </button>
  );
}
