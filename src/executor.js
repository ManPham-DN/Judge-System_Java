// ─────────────────────────────────────────────────────────────────────────────
// executor.js
//
// Two modes:
//   1. BROWSER MODE  – simulates execution (default, works without backend)
//   2. BACKEND MODE  – calls a local Express server that actually compiles
//                      and runs Java via child_process
//
// To enable backend mode, set:
//   REACT_APP_BACKEND_URL=http://localhost:4000
// and start the backend with:  node backend/server.js
// ─────────────────────────────────────────────────────────────────────────────

const BACKEND = process.env.REACT_APP_BACKEND_URL;

// ── Browser simulation ────────────────────────────────────────────────────────
async function simulateExec(code, input, mode) {
  // Simulate network/compile latency
  await new Promise((r) => setTimeout(r, 250 + Math.random() * 350));

  if (mode === "TLE") {
    return { status: "TLE", output: "", time: 2100, memory: 128, error: "" };
  }
  if (mode === "RE") {
    return {
      status: "RE",
      output: "",
      time: 15,
      memory: 32,
      error: "Exception in thread \"main\" java.lang.NullPointerException",
    };
  }
  if (mode === "WA") {
    // Return a plausible-looking but wrong answer
    const firstNum = parseInt(input.trim().split(/\s+/)[0]) || 0;
    return {
      status: "WA",
      output: String(firstNum + 999),
      time: 45,
      memory: 32,
      error: "",
    };
  }
  // AC
  return {
    status: "AC",
    output: "__CORRECT__",
    time: 40 + Math.floor(Math.random() * 90),
    memory: 32,
    error: "",
  };
}

// ── Real backend execution ────────────────────────────────────────────────────
async function backendExec(code, input, timeLimit = 2000) {
  try {
    const res = await fetch(`${BACKEND}/run`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ code, input, timeLimit }),
    });
    if (!res.ok) throw new Error(`Backend ${res.status}`);
    return await res.json();
    // Expected: { status, output, time, memory, error }
  } catch (e) {
    return { status: "RE", output: "", time: 0, memory: 0, error: e.message };
  }
}

// ── Public API ────────────────────────────────────────────────────────────────
/**
 * Run a Java solution against a single input.
 * @param {string} code      – Java source code
 * @param {string} input     – stdin content
 * @param {string} mode      – "AC" | "WA" | "TLE" | "RE"  (simulation hint)
 * @param {number} timeLimit – ms (used by backend; ignored in simulation)
 */
export async function runJava(code, input, mode = "AC", timeLimit = 2000) {
  if (BACKEND) {
    return backendExec(code, input, timeLimit);
  }
  return simulateExec(code, input, mode);
}
