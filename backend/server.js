/**
 * backend/server.js
 * ─────────────────────────────────────────────────────────────────────────────
 * Optional Express server để biên dịch và chạy Java thật trên máy local.
 * Chỉ cần nếu bạn muốn thực thi Java thực sự (không dùng simulation).
 *
 * Yêu cầu:
 *   - Node.js >= 16
 *   - Java JDK đã cài và có trong PATH (kiểm tra: javac -version)
 *
 * Cài đặt & chạy:
 *   cd backend
 *   npm init -y
 *   npm install express cors
 *   node server.js
 *
 * Sau đó trong .env của React app:
 *   REACT_APP_BACKEND_URL=http://localhost:4000
 * ─────────────────────────────────────────────────────────────────────────────
 */

const express    = require("express");
const cors       = require("cors");
const { exec }   = require("child_process");
const fs         = require("fs");
const path       = require("path");
const os         = require("os");
const { promisify } = require("util");

const execAsync = promisify(exec);
const app       = express();
const PORT      = process.env.PORT || 4000;

app.use(cors());
app.use(express.json({ limit: "2mb" }));

// ── Health check ─────────────────────────────────────────────────────────────
app.get("/", (_, res) => res.json({ status: "ok", service: "cp-judge-backend" }));

// ── Run endpoint ──────────────────────────────────────────────────────────────
app.post("/run", async (req, res) => {
  const { code, input = "", timeLimit = 2000 } = req.body;

  if (!code) return res.status(400).json({ error: "code is required" });

  // Extract class name from source
  const classMatch = code.match(/public\s+class\s+(\w+)/);
  const className  = classMatch ? classMatch[1] : "Solution";

  // Create temp directory
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), "cpjudge-"));
  const srcFile = path.join(tmpDir, `${className}.java`);
  const inFile  = path.join(tmpDir, "input.txt");

  const startTime = Date.now();

  try {
    // Write source and input
    fs.writeFileSync(srcFile, code, "utf8");
    fs.writeFileSync(inFile, input, "utf8");

    // ── Compile ───────────────────────────────────────────────────────────
    try {
      await execAsync(`javac ${srcFile}`, { timeout: 10000 });
    } catch (compileErr) {
      return res.json({
        status: "CE",
        output: "",
        error: compileErr.stderr || compileErr.message,
        time: 0,
        memory: 0,
      });
    }

    // ── Execute ───────────────────────────────────────────────────────────
    try {
      const { stdout, stderr } = await execAsync(
        `java -cp ${tmpDir} ${className} < ${inFile}`,
        { timeout: timeLimit + 500 }   // give a little extra for JVM startup
      );

      const elapsed = Date.now() - startTime;

      if (elapsed > timeLimit) {
        return res.json({ status: "TLE", output: "", error: "", time: elapsed, memory: 0 });
      }

      return res.json({
        status: "AC",
        output: stdout.trim(),
        error: stderr || "",
        time: elapsed,
        memory: 0,   // TODO: parse from java -verbose:gc if needed
      });
    } catch (runErr) {
      const elapsed = Date.now() - startTime;

      // Distinguish TLE from RE
      if (runErr.killed || elapsed > timeLimit) {
        return res.json({ status: "TLE", output: "", error: "", time: elapsed, memory: 0 });
      }

      return res.json({
        status: "RE",
        output: "",
        error: runErr.stderr || runErr.message,
        time: elapsed,
        memory: 0,
      });
    }
  } finally {
    // Cleanup temp files
    try { fs.rmSync(tmpDir, { recursive: true, force: true }); } catch {}
  }
});

app.listen(PORT, () => {
  console.log(`\n🚀 CP Judge Backend running at http://localhost:${PORT}`);
  console.log(`   POST /run  { code, input, timeLimit }`);
  console.log(`   Set REACT_APP_BACKEND_URL=http://localhost:${PORT} in React .env\n`);
});
