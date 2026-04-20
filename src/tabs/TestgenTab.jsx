import Btn from "../components/Btn";
import StreamBox from "../components/StreamBox";

const TYPE_STYLE = {
  sample:      { bg: "rgba(6,182,212,0.08)",  border: "rgba(6,182,212,0.3)",  color: "#06b6d4"  },
  corner:      { bg: "rgba(239,68,68,0.08)",  border: "rgba(239,68,68,0.3)",  color: "#f87171"  },
  stress:      { bg: "rgba(245,158,11,0.08)", border: "rgba(245,158,11,0.3)", color: "#fbbf24"  },
  performance: { bg: "rgba(139,92,246,0.08)", border: "rgba(139,92,246,0.3)", color: "#a78bfa"  },
};

function TestcaseCard({ tc }) {
  const s = TYPE_STYLE[tc.type] || TYPE_STYLE.corner;
  return (
    <div
      style={{
        padding: 14,
        borderRadius: 10,
        border: `1px solid ${s.border}`,
        background: s.bg,
      }}
    >
      <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 10, alignItems: "center" }}>
        <span style={{ fontSize: 12, fontWeight: 700, color: "#94a3b8" }}>
          #{tc.id} — {tc.name}
        </span>
        <span
          style={{
            fontSize: 10,
            padding: "2px 8px",
            borderRadius: 4,
            background: "rgba(0,0,0,0.3)",
            color: s.color,
            fontWeight: 700,
            border: `1px solid ${s.border}`,
          }}
        >
          {(tc.type || "?").toUpperCase()}
        </span>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
        {[
          { label: "INPUT", content: tc.input, color: "#a5f3fc" },
          { label: "EXPECTED OUTPUT", content: tc.expected_output, color: "#86efac" },
        ].map(({ label, content, color }) => (
          <div key={label}>
            <div style={{ fontSize: 10, color: "#64748b", marginBottom: 4, letterSpacing: 0.8 }}>{label}</div>
            <pre
              style={{
                margin: 0,
                padding: "8px 10px",
                borderRadius: 6,
                background: "rgba(0,0,0,0.5)",
                fontSize: 11,
                color,
                whiteSpace: "pre-wrap",
                maxHeight: 90,
                overflowY: "auto",
                fontFamily: "inherit",
              }}
            >
              {content || "—"}
            </pre>
          </div>
        ))}
      </div>

      {tc.note && (
        <div style={{ marginTop: 8, fontSize: 11, color: "#64748b", fontStyle: "italic" }}>
          💡 {tc.note}
        </div>
      )}
    </div>
  );
}

export default function TestgenTab({ testcases, checker, rawOutput, loading, onRegenerate, onNext }) {
  return (
    <div style={{ display: "grid", gap: 16 }}>
      <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
        <Btn color="#10b981" disabled={loading} onClick={onRegenerate}>
          {loading ? "⏳ Đang tạo testcase..." : "🔄 Tạo lại testcase"}
        </Btn>
        {testcases.length > 0 && !loading && (
          <Btn color="#f59e0b" onClick={onNext}>
            💻 Sinh code mẫu →
          </Btn>
        )}
      </div>

      {/* Stats bar */}
      {testcases.length > 0 && (
        <div style={{ display: "flex", gap: 16, flexWrap: "wrap" }}>
          {["sample", "corner", "stress", "performance"].map((type) => {
            const count = testcases.filter((t) => t.type === type).length;
            if (!count) return null;
            const s = TYPE_STYLE[type];
            return (
              <div key={type} style={{ fontSize: 11, color: s.color }}>
                <span style={{ fontWeight: 700 }}>{count}</span> {type}
              </div>
            );
          })}
          <div style={{ fontSize: 11, color: "#64748b" }}>
            Tổng: <strong style={{ color: "#e2e8f0" }}>{testcases.length}</strong> testcase
          </div>
        </div>
      )}

      {/* Checker info */}
      {checker && (
        <div
          style={{
            padding: "8px 14px",
            borderRadius: 8,
            border: "1px solid rgba(245,158,11,0.3)",
            background: "rgba(245,158,11,0.05)",
            fontSize: 12,
            color: "#fcd34d",
          }}
        >
          <strong>📋 Checker:</strong> {checker}
        </div>
      )}

      {/* Testcase cards */}
      {testcases.length > 0 ? (
        <div style={{ display: "grid", gap: 10 }}>
          {testcases.map((tc) => (
            <TestcaseCard key={tc.id} tc={tc} />
          ))}
        </div>
      ) : (
        <StreamBox text={rawOutput} loading={loading} label="📦 RAW OUTPUT" />
      )}
    </div>
  );
}
