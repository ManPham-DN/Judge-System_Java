import Btn from "../components/Btn";
import StreamBox from "../components/StreamBox";

export default function AnalyzeTab({ analysis, loading, onReanalyze, onNext }) {
  return (
    <div style={{ display: "grid", gap: 16 }}>
      <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
        <Btn color="#06b6d4" disabled={loading} onClick={onReanalyze}>
          {loading ? "⏳ Đang phân tích..." : "🔄 Phân tích lại"}
        </Btn>
        {analysis && !loading && (
          <Btn color="#10b981" onClick={onNext}>
            ⚡ Tạo testcase →
          </Btn>
        )}
      </div>

      <StreamBox text={analysis} loading={loading} label="📊 KẾT QUẢ PHÂN TÍCH AI" maxHeight={520} />
    </div>
  );
}
