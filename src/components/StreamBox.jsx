import Spinner from "./Spinner";

export default function StreamBox({ text, loading, label, maxHeight = 280 }) {
  return (
    <div
      style={{
        borderRadius: 10,
        border: "1px solid rgba(100,116,139,0.25)",
        background: "rgba(0,0,0,0.35)",
        overflow: "hidden",
      }}
    >
      {/* header */}
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          padding: "7px 14px",
          background: "rgba(15,23,42,0.8)",
          borderBottom: "1px solid rgba(100,116,139,0.2)",
        }}
      >
        <span style={{ fontSize: 11, fontWeight: 700, color: "#64748b", letterSpacing: 0.8 }}>
          {label}
        </span>
        {loading && <Spinner />}
      </div>

      {/* body */}
      <pre
        style={{
          margin: 0,
          padding: "12px 14px",
          fontSize: 12,
          fontFamily: "inherit",
          color: "#cbd5e1",
          whiteSpace: "pre-wrap",
          wordBreak: "break-word",
          maxHeight,
          overflowY: "auto",
          lineHeight: 1.7,
        }}
      >
        {text || (
          <span style={{ color: "#334155", fontStyle: "italic" }}>chưa có dữ liệu...</span>
        )}
      </pre>
    </div>
  );
}
