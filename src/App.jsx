import { useState } from "react";
import { callClaude, callClaudeWithImage, parseJSON } from "./api";
import { runJava } from "./executor";

import InputTab   from "./tabs/InputTab";
import AnalyzeTab from "./tabs/AnalyzeTab";
import TestgenTab from "./tabs/TestgenTab";
import CodegenTab from "./tabs/CodegenTab";
import JudgeTab   from "./tabs/JudgeTab";

// ─── Tab config ───────────────────────────────────────────────────────────────
const TABS = [
  { id: "input",   label: "📝 Nhập đề"  },
  { id: "analyze", label: "🔍 Phân tích" },
  { id: "testgen", label: "⚡ Testcase"  },
  { id: "codegen", label: "💻 Code mẫu" },
  { id: "judge",   label: "⚖️ Judge"    },
];

// ─── Root ─────────────────────────────────────────────────────────────────────
export default function App() {
  // ── shared state ──────────────────────────────────────────────────────────
  const [tab, setTab]               = useState("input");
  const [problemType, setProblemType] = useState("ICPC");
  const [problemText, setProblemText] = useState("");
  const [imageBase64, setImageBase64] = useState(null);
  const [imageMime,   setImageMime]   = useState("image/png");

  // ── analysis ──────────────────────────────────────────────────────────────
  const [analysis,        setAnalysis]        = useState("");
  const [analysisLoading, setAnalysisLoading] = useState(false);

  // ── testcases ─────────────────────────────────────────────────────────────
  const [testcases,     setTestcases]     = useState([]);
  const [checker,       setChecker]       = useState("");
  const [testgenRaw,    setTestgenRaw]    = useState("");
  const [testgenLoading,setTestgenLoading]= useState(false);

  // ── code ──────────────────────────────────────────────────────────────────
  const [codes,         setCodes]         = useState({ ac: "", wa: "", tle: "" });
  const [codeLoading,   setCodeLoading]   = useState({ ac: false, wa: false, tle: false });

  // ── judge ─────────────────────────────────────────────────────────────────
  const [judgeResults, setJudgeResults] = useState([]);
  const [judgeLog,     setJudgeLog]     = useState("");
  const [judgeRunning, setJudgeRunning] = useState(false);

  // ── Step 1: Analyze ────────────────────────────────────────────────────────
  async function handleAnalyze() {
    if (!problemText && !imageBase64) return;
    setAnalysisLoading(true);
    setAnalysis("");
    setTab("analyze");

    const sys    = `Bạn là chuyên gia lập trình thi đấu (${problemType}). Phân tích đề bài chi tiết, trả lời bằng tiếng Việt.`;
    const prompt = `Phân tích đề bài sau:\n\n${problemText}\n\nBao gồm:\n1. Tóm tắt bài toán\n2. Input / Output format\n3. Ràng buộc (constraints)\n4. Thuật toán gợi ý (kèm lý do)\n5. Edge cases cần lưu ý\n6. Độ phức tạp mục tiêu`;

    try {
      if (imageBase64) {
        const res = await callClaudeWithImage(imageBase64, imageMime, prompt, sys);
        setAnalysis(res);
      } else {
        await callClaude([{ role: "user", content: prompt }], sys, setAnalysis);
      }
    } catch (e) {
      setAnalysis("❌ Lỗi: " + e.message);
    }

    setAnalysisLoading(false);
  }

  // ── Step 2: Generate testcases ─────────────────────────────────────────────
  async function handleGenTestcases() {
    if (!analysis) return;
    setTestgenLoading(true);
    setTestcases([]);
    setTestgenRaw("");
    setTab("testgen");

    const sys    = `Bạn là chuyên gia tạo testcase cho ${problemType}. Chỉ trả về JSON hợp lệ, không có markdown, không giải thích.`;
    const prompt = `Phân tích bài toán:\n${analysis}\n\nĐề gốc:\n${problemText}\n\nTrả về JSON với cấu trúc:\n{\n  "testcases": [\n    {"id":1,"name":"Sample 1","input":"...","expected_output":"...","type":"sample","note":"giải thích ngắn"},\n    ...\n  ],\n  "checker": "equal",\n  "checker_note": "So sánh bằng nhau, bỏ whitespace thừa"\n}\n\nLoại testcase:\n- type="sample"      : ví dụ từ đề (ít nhất 2)\n- type="corner"      : edge case (ít nhất 3): n=1, n=0, số âm, overflow, chuỗi rỗng...\n- type="stress"      : random lớn vừa (ít nhất 3)\n- type="performance" : test n tối đa (ít nhất 2)\n\nMỗi testcase PHẢI có expected_output chính xác.`;

    try {
      const raw = await callClaude([{ role: "user", content: prompt }], sys, setTestgenRaw);
      const parsed = parseJSON(raw);
      if (parsed?.testcases) {
        setTestcases(parsed.testcases.map((t) => ({ ...t, runs: [] })));
        setChecker(parsed.checker_note || "So sánh bằng nhau");
      } else {
        setTestgenRaw(raw + "\n\n⚠️ Không parse được JSON — hiển thị raw.");
      }
    } catch (e) {
      setTestgenRaw("❌ Lỗi: " + e.message);
    }

    setTestgenLoading(false);
  }

  // ── Step 3: Generate code ──────────────────────────────────────────────────
  async function handleGenCode(type) {
    if (!analysis) return;
    setCodeLoading((p) => ({ ...p, [type]: true }));
    setCodes((p)      => ({ ...p, [type]: "" }));
    setTab("codegen");

    const DESC = {
      ac:  "Viết code ĐÚNG hoàn toàn, tối ưu thời gian và bộ nhớ.",
      wa:  "Viết code có BUG TINH VI (off-by-one, sai công thức, tràn int, thiếu edge case). Code phải trông hợp lý nhưng cho kết quả sai một số test.",
      tle: "Viết code CHO KẾT QUẢ ĐÚNG nhưng CHẠY QUÁ CHẬM (brute-force O(n²) hoặc O(n³) thay vì thuật toán tối ưu).",
    };

    const sys    = `Bạn là lập trình viên Java cho ${problemType}. Chỉ trả về code Java hoàn chỉnh, không giải thích.`;
    const prompt = `Đề bài:\n${problemText}\n\nPhân tích:\n${analysis}\n\nYêu cầu: ${DESC[type]}\n\nQuy tắc:\n- Dùng Scanner đọc input\n- Dùng System.out.println / System.out.print cho output\n- Không dùng BufferedReader (trừ khi thực sự cần)\n- Code phải compile và chạy được\n- Chỉ trả về code Java, không markdown`;

    try {
      const raw = await callClaude(
        [{ role: "user", content: prompt }],
        sys,
        (t) => setCodes((p) => ({ ...p, [type]: t }))
      );
      const clean = raw.replace(/```java\n?|```\n?/g, "").trim();
      setCodes((p) => ({ ...p, [type]: clean }));
    } catch (e) {
      setCodes((p) => ({ ...p, [type]: "❌ Lỗi: " + e.message }));
    }

    setCodeLoading((p) => ({ ...p, [type]: false }));
  }

  // ── Step 4: Judge ──────────────────────────────────────────────────────────
  async function handleJudge() {
    if (!testcases.length) return;
    setJudgeRunning(true);
    setJudgeResults([]);
    setJudgeLog("");
    setTab("judge");

    const activeCodes = [
      { label: "AC", mode: "AC",  code: codes.ac },
      { label: "WA", mode: "WA",  code: codes.wa },
      { label: "TLE", mode: "TLE", code: codes.tle },
    ].filter((c) => c.code.trim());

    const results = [];
    let log = `Judge started — ${testcases.length} testcase(s), ${activeCodes.length} solution(s)\n${"─".repeat(56)}\n`;
    setJudgeLog(log);

    for (const tc of testcases) {
      log += `\n▶ TC #${tc.id}  ${tc.name}\n`;
      setJudgeLog(log);

      const tcResult = { ...tc, runs: [] };

      // Run each code against this testcase
      for (const { label, mode, code } of activeCodes) {
        const exec = await runJava(code, tc.input, mode);
        const verdict = exec.status;
        tcResult.runs.push({ label, ...exec, verdict });
        log += `   [${label.padEnd(3)}] ${verdict.padEnd(3)}  ${String(exec.time).padStart(5)}ms  mem:${exec.memory}MB\n`;
        setJudgeLog(log);
      }

      // AI verify the expected output
      if (tc.expected_output) {
        try {
          const vPrompt = `Bài toán:\n${problemText}\n\nVới input:\n${tc.input}\n\nExpected output là:\n${tc.expected_output}\n\nOutput này có đúng không? Trả lời bắt đầu bằng ĐÚNG hoặc SAI, sau đó giải thích ngắn (1-2 câu).`;
          const vRes = await callClaude(
            [{ role: "user", content: vPrompt }],
            "Bạn là judge chuyên nghiệp, kiểm tra expected output của testcase lập trình thi đấu.",
            null
          );
          tcResult.aiVerify = vRes.slice(0, 200).trim();
          log += `   [AI ] ${tcResult.aiVerify.slice(0, 80)}\n`;
          setJudgeLog(log);
        } catch {
          tcResult.aiVerify = "";
        }
      }

      results.push(tcResult);
      setJudgeResults([...results]);
    }

    const passCount = results.filter((r) => r.runs.every((x) => x.verdict === "AC")).length;
    log += `\n${"─".repeat(56)}\n✅ Judge xong — ${passCount}/${results.length} testcase AC trên mọi solution.\n`;
    setJudgeLog(log);
    setJudgeRunning(false);
  }

  // ── Derived ────────────────────────────────────────────────────────────────
  const hasCode = codes.ac || codes.wa || codes.tle;
  const canJudge = testcases.length > 0 && !!hasCode;

  // ── Pipeline progress ──────────────────────────────────────────────────────
  const pipeline = [
    { label: "Đề bài",   done: !!(problemText || imageBase64) },
    { label: "Phân tích",done: !!analysis },
    { label: "Testcase", done: testcases.length > 0 },
    { label: "Code",     done: !!hasCode },
    { label: "Judge",    done: judgeResults.length > 0 },
  ];

  // ── Render ─────────────────────────────────────────────────────────────────
  return (
    <div
      style={{
        background: "linear-gradient(160deg, #070d1a 0%, #0d1b2a 60%, #07111e 100%)",
        minHeight: "100vh",
        fontFamily: "'JetBrains Mono', 'Fira Code', 'Cascadia Code', monospace",
        color: "#e2e8f0",
      }}
    >
      {/* ── Header ─────────────────────────────────────────────────────── */}
      <header
        style={{
          display: "flex",
          alignItems: "center",
          gap: 16,
          padding: "14px 28px",
          borderBottom: "1px solid rgba(6,182,212,0.2)",
          background: "rgba(6,182,212,0.04)",
          flexWrap: "wrap",
        }}
      >
        <div
          style={{
            width: 40,
            height: 40,
            borderRadius: 10,
            background: "linear-gradient(135deg, #06b6d4, #8b5cf6)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            fontSize: 22,
            flexShrink: 0,
          }}
        >
          🏆
        </div>
        <div>
          <div style={{ fontSize: 17, fontWeight: 700, color: "#06b6d4", letterSpacing: 1 }}>
            CP Judge System
          </div>
          <div style={{ fontSize: 10, color: "#334155" }}>
            AI-Powered Testcase Generator · Checker · Judge
          </div>
        </div>

        {/* problem type pills */}
        <div style={{ marginLeft: "auto", display: "flex", gap: 6, flexWrap: "wrap" }}>
          {["IOI", "ICPC", "Codeforces", "USACO", "AtCoder"].map((t) => (
            <button
              key={t}
              onClick={() => setProblemType(t)}
              style={{
                padding: "4px 12px",
                borderRadius: 6,
                fontSize: 11,
                fontWeight: 700,
                fontFamily: "inherit",
                border: `1px solid ${problemType === t ? "#06b6d4" : "rgba(100,116,139,0.3)"}`,
                background: problemType === t ? "rgba(6,182,212,0.15)" : "transparent",
                color: problemType === t ? "#06b6d4" : "#475569",
                cursor: "pointer",
                transition: "all 0.15s",
              }}
            >
              {t}
            </button>
          ))}
        </div>
      </header>

      {/* ── Tabs ───────────────────────────────────────────────────────── */}
      <nav
        style={{
          display: "flex",
          borderBottom: "1px solid rgba(100,116,139,0.15)",
          background: "rgba(0,0,0,0.25)",
          padding: "0 28px",
          overflowX: "auto",
        }}
      >
        {TABS.map((t) => (
          <button
            key={t.id}
            onClick={() => setTab(t.id)}
            style={{
              padding: "11px 20px",
              fontSize: 12,
              fontWeight: 600,
              fontFamily: "inherit",
              border: "none",
              background: "transparent",
              color: tab === t.id ? "#06b6d4" : "#475569",
              borderBottom: `2px solid ${tab === t.id ? "#06b6d4" : "transparent"}`,
              cursor: "pointer",
              transition: "all 0.15s",
              whiteSpace: "nowrap",
            }}
          >
            {t.label}
          </button>
        ))}
      </nav>

      {/* ── Tab content ────────────────────────────────────────────────── */}
      <main style={{ padding: "24px 28px", maxWidth: 1200, margin: "0 auto" }}>
        {tab === "input" && (
          <InputTab
            problemText={problemText}
            setProblemText={setProblemText}
            problemType={problemType}
            setProblemType={setProblemType}
            imageBase64={imageBase64}
            imageMime={imageMime}
            setImageBase64={setImageBase64}
            setImageMime={setImageMime}
            onAnalyze={handleAnalyze}
          />
        )}

        {tab === "analyze" && (
          <AnalyzeTab
            analysis={analysis}
            loading={analysisLoading}
            onReanalyze={handleAnalyze}
            onNext={handleGenTestcases}
          />
        )}

        {tab === "testgen" && (
          <TestgenTab
            testcases={testcases}
            checker={checker}
            rawOutput={testgenRaw}
            loading={testgenLoading}
            onRegenerate={handleGenTestcases}
            onNext={() => setTab("codegen")}
          />
        )}

        {tab === "codegen" && (
          <CodegenTab
            codes={codes}
            loading={codeLoading}
            onGenCode={handleGenCode}
            onJudge={handleJudge}
            canJudge={canJudge}
            disabled={!analysis}
          />
        )}

        {tab === "judge" && (
          <JudgeTab
            results={judgeResults}
            log={judgeLog}
            running={judgeRunning}
            onJudge={handleJudge}
            canJudge={canJudge}
          />
        )}
      </main>

      {/* ── Pipeline progress bar ───────────────────────────────────────── */}
      <div
        style={{
          position: "fixed",
          bottom: 16,
          right: 16,
          padding: "10px 18px",
          borderRadius: 10,
          background: "rgba(7,13,26,0.92)",
          border: "1px solid rgba(100,116,139,0.25)",
          backdropFilter: "blur(10px)",
          display: "flex",
          gap: 14,
          fontSize: 11,
          flexWrap: "wrap",
          maxWidth: 460,
          zIndex: 100,
        }}
      >
        {pipeline.map((s, i) => (
          <span
            key={i}
            style={{ color: s.done ? "#10b981" : "#1e293b", transition: "color 0.3s" }}
          >
            {s.done ? "✅" : "○"} {s.label}
          </span>
        ))}
      </div>
    </div>
  );
}
