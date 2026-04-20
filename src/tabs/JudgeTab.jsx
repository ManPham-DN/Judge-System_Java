import Badge from "../components/Badge";
import Btn from "../components/Btn";

function RunResult({ run }) {
  return (
    <div style={{ textAlign: "center", minWidth: 56 }}>
      <Badge label={run.verdict} />
      <div style={{ fontSize: 9, color: "#64748b", marginTop: 3 }}>
        {run.label.split(" ")[0]}
      </div>
      <div style={{ fontSize: 9, color: "#475569" }}>{run.time}ms</div>
    </div>
  );
}

function TestcaseRow({ tc }) {
  const allAC = tc.runs?.every((r) => r.verdict === "AC");
  const anyWA  = tc.runs?.some((r)  => r.verdict === "WA");
  const acVerified = tc.aiVerify?.trimStart().startsWith("ĐÚNG");

  return (
    <div
      style={{
        padding: 14,
        borderRadius: 10,
        border: `1px solid ${allAC ? "rgba(16,185,129,0.2)" : "rgba(239,68,68,0.2)"}`,
        background: "rgba(0,0,0,0.3)",
      }}
    >
      {/* top row */}
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: 12 }}>
        <div style={{ flex: 1 }}>
          <span style={{ fontSize: 12, fontWeight: 700, color: "#94a3b8" }}>
            #{tc.id} — {tc.name}
          </span>
          {tc.note && (
            <div style={{ fontSize: 11, color: "#64748b", fontStyle: "italic", marginTop: 3 }}>
              💡 {tc.note}
            </div>
          )}
        </div>

        {/* verdict chips */}
        <div style={{ display: "flex", gap: 10 }}>
          {tc.runs?.map((r, i) => <RunResult key={i} run={r} />)}
        </div>
      </div>

      {/* input / expected output mini preview */}
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8, marginTop: 10 }}>
        {[
          { label: "INPUT", val: tc.input,           color: "#a5f3fc" },
          { label: "EXPECTED",  val: tc.expected_output, color: "#86efac" },
        ].map(({ label, val, color }) => (
          <div key={label}>
            <div style={{ fontSize: 10, color: "#475569", marginBottom: 3, letterSpacing: 0.7 }}>{label}</div>
            <pre
              style={{
                margin: 0,
                padding: "5px 8px",
                borderRadius: 5,
                background: "rgba(0,0,0,0.5)",
                fontSize: 10,
                color,
                whiteSpace: "pre-wrap",
                maxHeight: 60,
                overflowY: "auto",
                fontFamily: "inherit",
              }}
            >
              {val || "—"}
            </pre>
          </div>
        ))}
      </div>

      {/* AI verify */}
      {tc.aiVerify && (
        <div
          style={{
            marginTop: 8,
            padding: "6px 10px",
            borderRadius: 6,
            background: acVerified ? "rgba(16,185,129,0.08)" : "rgba(239,68,68,0.08)",
            border: `1px solid ${acVerified ? "rgba(16,185,129,0.3)" : "rgba(239,68,68,0.3)"}`,
            fontSize: 11,
            color: acVerified ? "#6ee7b7" : "#fca5a5",
          }}
        >
          🤖 AI Verify: {tc.aiVerify}
        </div>
      )}
    </div>
  );
}

export default function JudgeTab({ results, log, running, onJudge, canJudge }) {
  const total = results.length;
  const passed = results.filter((r) => r.runs?.every((x) => x.verdict === "AC")).length;

  return (
    <div style={{ display: "grid", gap: 16 }}>
      {/* header controls */}
      <div style={{ display: "flex", gap: 12, alignItems: "center", flexWrap: "wrap" }}>
        <Btn color="#8b5cf6" disabled={running || !canJudge} onClick={onJudge}>
          {running ? "⏳ Đang judge..." : "▶ Chạy Judge"}
        </Btn>
        {total > 0 && (
          <span style={{ fontSize: 12, color: "#94a3b8" }}>
            Hoàn thành{" "}
            <strong style={{ color: "#10b981" }}>{total}</strong> testcase —{" "}
            <strong style={{ color: passed === total ? "#10b981" : "#f87171" }}>
              {passed}/{total}
            </strong>{" "}
            AC
          </span>
        )}
      </div>

      {/* results */}
      {results.length > 0 && (
        <div style={{ display: "grid", gap: 10 }}>
          {results.map((tc) => (
            <TestcaseRow key={tc.id} tc={tc} />
          ))}
        </div>
      )}

      {/* log */}
      {log && (
        <div>
          <div style={{ fontSize: 11, color: "#475569", fontWeight: 700, marginBottom: 6, letterSpacing: 0.8 }}>
            📋 JUDGE LOG
          </div>
          <pre
            style={{
              padding: 14,
              borderRadius: 10,
              border: "1px solid rgba(100,116,139,0.2)",
              background: "rgba(0,0,0,0.5)",
              fontSize: 11,
              color: "#64748b",
              whiteSpace: "pre-wrap",
              maxHeight: 280,
              overflowY: "auto",
              fontFamily: "inherit",
              lineHeight: 1.7,
            }}
          >
            {log}
          </pre>
        </div>
      )}

      {/* empty state */}
      {!results.length && !running && (
        <div
          style={{
            padding: 50,
            textAlign: "center",
            color: "#334155",
            fontSize: 13,
          }}
        >
          <div style={{ fontSize: 48, marginBottom: 14 }}>⚖️</div>
          Cần có <strong style={{ color: "#64748b" }}>testcase</strong> và ít nhất{" "}
          <strong style={{ color: "#64748b" }}>1 code mẫu</strong> để chạy judge.
        </div>
      )}
    </div>
  );
}
