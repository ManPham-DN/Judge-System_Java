import { useRef } from "react";
import Btn from "../components/Btn";

const TYPES = ["IOI", "ICPC", "Codeforces", "USACO", "AtCoder"];

export default function InputTab({
  problemText,
  setProblemText,
  problemType,
  setProblemType,
  imageBase64,
  imageMime,
  setImageBase64,
  setImageMime,
  onAnalyze,
}) {
  const fileRef = useRef();

  function handleFile(e) {
    const file = e.target.files[0];
    if (!file) return;
    setImageMime(file.type);
    const reader = new FileReader();
    reader.onload = (ev) => setImageBase64(ev.target.result.split(",")[1]);
    reader.readAsDataURL(file);
  }

  const canProceed = problemText.trim().length > 0 || !!imageBase64;

  return (
    <div style={{ display: "grid", gap: 20 }}>
      {/* Problem type */}
      <div>
        <div style={sectionLabel}>🏷️ LOẠI ĐỀ THI</div>
        <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
          {TYPES.map((t) => (
            <button
              key={t}
              onClick={() => setProblemType(t)}
              style={{
                padding: "6px 16px",
                borderRadius: 6,
                fontSize: 12,
                fontWeight: 700,
                fontFamily: "inherit",
                border: `1px solid ${problemType === t ? "#06b6d4" : "rgba(100,116,139,0.3)"}`,
                background: problemType === t ? "rgba(6,182,212,0.15)" : "transparent",
                color: problemType === t ? "#06b6d4" : "#64748b",
                cursor: "pointer",
                transition: "all 0.15s",
              }}
            >
              {t}
            </button>
          ))}
        </div>
      </div>

      {/* Text input */}
      <div>
        <div style={sectionLabel}>📄 ĐỀ BÀI (TEXT)</div>
        <textarea
          value={problemText}
          onChange={(e) => setProblemText(e.target.value)}
          placeholder={`Dán nội dung đề bài ${problemType} vào đây...\n\nVí dụ:\nGiven N integers, find the maximum subarray sum.\nInput: First line N (1 ≤ N ≤ 10^5).\nOutput: Maximum subarray sum.\nExample input: 5\\n-2 1 -3 4 -1 2 1 -5 4\nExample output: 6`}
          style={{
            width: "100%",
            minHeight: 220,
            padding: "14px 16px",
            borderRadius: 10,
            border: "1px solid rgba(100,116,139,0.3)",
            background: "rgba(0,0,0,0.4)",
            color: "#e2e8f0",
            fontSize: 13,
            fontFamily: "inherit",
            lineHeight: 1.7,
            resize: "vertical",
            outline: "none",
            transition: "border-color 0.15s",
          }}
          onFocus={(e) => (e.target.style.borderColor = "rgba(6,182,212,0.5)")}
          onBlur={(e) => (e.target.style.borderColor = "rgba(100,116,139,0.3)")}
        />
      </div>

      {/* Image upload */}
      <div
        style={{
          padding: 18,
          borderRadius: 10,
          border: "1px dashed rgba(139,92,246,0.4)",
          background: "rgba(139,92,246,0.03)",
        }}
      >
        <div style={{ ...sectionLabel, color: "#a78bfa" }}>🖼️ HOẶC UPLOAD ẢNH ĐỀ (PNG / JPG / PDF)</div>
        <div style={{ display: "flex", alignItems: "center", gap: 14, flexWrap: "wrap" }}>
          <input ref={fileRef} type="file" accept="image/*,.pdf" onChange={handleFile} style={{ display: "none" }} />
          <Btn color="#8b5cf6" onClick={() => fileRef.current.click()}>
            📁 Chọn file ảnh
          </Btn>
          {imageBase64 ? (
            <span style={{ fontSize: 12, color: "#10b981" }}>✅ Đã tải ({imageMime})</span>
          ) : (
            <span style={{ fontSize: 12, color: "#475569" }}>Chưa chọn file</span>
          )}
          {imageBase64 && (
            <button
              onClick={() => setImageBase64(null)}
              style={{ fontSize: 11, color: "#ef4444", background: "none", border: "none", cursor: "pointer", fontFamily: "inherit" }}
            >
              ✕ Xoá
            </button>
          )}
        </div>
        {imageBase64 && (
          <img
            src={`data:${imageMime};base64,${imageBase64}`}
            alt="Problem"
            style={{ marginTop: 12, maxHeight: 240, borderRadius: 8, border: "1px solid rgba(100,116,139,0.3)" }}
          />
        )}
      </div>

      <Btn color="#06b6d4" disabled={!canProceed} onClick={onAnalyze}>
        🚀 PHÂN TÍCH ĐỀ BÀI →
      </Btn>
    </div>
  );
}

const sectionLabel = {
  fontSize: 11,
  fontWeight: 700,
  color: "#64748b",
  letterSpacing: 1,
  marginBottom: 10,
};
