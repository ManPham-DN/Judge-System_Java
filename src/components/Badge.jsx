// Badge.jsx – Verdict chip (AC / WA / TLE / RE / pending)
export default function Badge({ label }) {
  const map = {
    AC:      { bg: "rgba(16,185,129,0.15)",  border: "rgba(16,185,129,0.4)",  color: "#6ee7b7" },
    WA:      { bg: "rgba(239,68,68,0.15)",   border: "rgba(239,68,68,0.4)",   color: "#fca5a5" },
    TLE:     { bg: "rgba(245,158,11,0.15)",  border: "rgba(245,158,11,0.4)",  color: "#fcd34d" },
    RE:      { bg: "rgba(139,92,246,0.15)",  border: "rgba(139,92,246,0.4)",  color: "#c4b5fd" },
    pending: { bg: "rgba(100,116,139,0.15)", border: "rgba(100,116,139,0.4)", color: "#94a3b8" },
  };
  const s = map[label] || map.pending;
  return (
    <span
      style={{
        display: "inline-block",
        padding: "2px 10px",
        borderRadius: 5,
        fontSize: 11,
        fontWeight: 700,
        fontFamily: "inherit",
        background: s.bg,
        border: `1px solid ${s.border}`,
        color: s.color,
        letterSpacing: 0.5,
      }}
    >
      {label}
    </span>
  );
}
