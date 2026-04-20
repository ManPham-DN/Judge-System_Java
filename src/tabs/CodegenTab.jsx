import Btn from "../components/Btn";
import Spinner from "../components/Spinner";

const CODE_TYPES = [
  {
    key: "ac",
    label: "✅ AC Solution",
    btnLabel: "✅ Sinh AC Code",
    color: "#10b981",
    desc: "Đúng & tối ưu",
  },
  {
    key: "wa",
    label: "❌ WA Solution",
    btnLabel: "❌ Sinh WA Code",
    color: "#ef4444",
    desc: "Sai tinh vi (off-by-one, tràn số…)",
  },
  {
    key: "tle",
    label: "⏰ TLE Solution",
    btnLabel: "⏰ Sinh TLE Code",
    color: "#f59e0b",
    desc: "Đúng nhưng quá chậm",
  },
];

function CodePanel({ cfg, code, loading }) {
  return (
    <div
      style={{
        borderRadius: 10,
        border: `1px solid ${cfg.color}35`,
        overflow: "hidden",
        background: "rgba(0,0,0,0.4)",
        display: "flex",
        flexDirection: "column",
      }}
    >
      {/* header */}
      <div
        style={{
          padding: "8px 14px",
          background: `${cfg.color}12`,
          borderBottom: `1px solid ${cfg.color}25`,
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
        }}
      >
        <div>
          <span style={{ fontSize: 11, fontWeight: 700, color: cfg.color }}>{cfg.label}</span>
          <span style={{ fontSize: 10, color: "#475569", marginLeft: 8 }}>{cfg.desc}</span>
        </div>
        {loading && <Spinner />}
      </div>

      {/* code body */}
      <pre
        style={{
          margin: 0,
          padding: "12px 14px",
          fontSize: 11,
          color: "#cbd5e1",
          whiteSpace: "pre-wrap",
          wordBreak: "break-word",
          flex: 1,
          maxHeight: 360,
          overflowY: "auto",
          lineHeight: 1.65,
          fontFamily: "inherit",
        }}
      >
        {code || (
          <span style={{ color: "#1e293b", fontStyle: "italic" }}>
            Nhấn nút bên trên để sinh code...
          </span>
        )}
      </pre>
    </div>
  );
}

export default function CodegenTab({
  codes,       // { ac, wa, tle }
  loading,     // { ac, wa, tle }
  onGenCode,   // (type) => void
  onJudge,
  canJudge,
  disabled,
}) {
  return (
    <div style={{ display: "grid", gap: 16 }}>
      {/* action buttons */}
      <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
        {CODE_TYPES.map((cfg) => (
          <Btn
            key={cfg.key}
            color={cfg.color}
            disabled={loading[cfg.key] || disabled}
            onClick={() => onGenCode(cfg.key)}
          >
            {loading[cfg.key] ? `⏳ Đang sinh ${cfg.key.toUpperCase()}...` : cfg.btnLabel}
          </Btn>
        ))}
        {canJudge && (
          <Btn color="#8b5cf6" onClick={onJudge}>
            ⚖️ Chạy Judge →
          </Btn>
        )}
      </div>

      {/* 3-column code panels */}
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 12 }}>
        {CODE_TYPES.map((cfg) => (
          <CodePanel
            key={cfg.key}
            cfg={cfg}
            code={codes[cfg.key]}
            loading={loading[cfg.key]}
          />
        ))}
      </div>
    </div>
  );
}
