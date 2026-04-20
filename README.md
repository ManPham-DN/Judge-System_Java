# 🏆 CP Judge System

AI-powered tool để phân tích đề thi lập trình (IOI/ICPC/Codeforces...), sinh testcase, sinh code mẫu AC/WA/TLE, và tự động judge.

---

## 🚀 Cài đặt & Chạy

### 1. Clone / copy project

```
cp-judge/
├── public/index.html
├── src/
│   ├── index.js
│   ├── App.jsx          ← main app
│   ├── api.js           ← Claude API wrappers
│   ├── executor.js      ← Java execution (sim + real backend)
│   ├── components/
│   │   ├── Badge.jsx
│   │   ├── Btn.jsx
│   │   ├── Spinner.jsx
│   │   └── StreamBox.jsx
│   └── tabs/
│       ├── InputTab.jsx
│       ├── AnalyzeTab.jsx
│       ├── TestgenTab.jsx
│       ├── CodegenTab.jsx
│       └── JudgeTab.jsx
├── backend/server.js    ← (tuỳ chọn) backend Node.js chạy Java thật
├── package.json
└── .env.example
```

### 2. Cấu hình API key

```bash
cp .env.example .env
# Mở .env và điền API key Anthropic của bạn:
# REACT_APP_ANTHROPIC_API_KEY=sk-ant-...
```

### 3. Cài dependencies & chạy

```bash
npm install
npm start
# Mở http://localhost:3000
```

---

## ⚙️ (Tuỳ chọn) Backend để chạy Java thật

Mặc định hệ thống dùng **simulation** (giả lập AC/WA/TLE).  
Để biên dịch và thực thi Java thực sự:

```bash
# Yêu cầu: Node.js + Java JDK trong PATH
cd backend
npm init -y
npm install express cors
node server.js
# Server chạy tại http://localhost:4000
```

Sau đó thêm vào `.env`:
```
REACT_APP_BACKEND_URL=http://localhost:4000
```

---

## 📋 Luồng sử dụng

| Bước | Tab | Mô tả |
|------|-----|-------|
| 1 | 📝 Nhập đề | Dán text hoặc upload ảnh đề IOI/ICPC/CF... |
| 2 | 🔍 Phân tích | AI phân tích: tóm tắt, constraints, thuật toán, edge case |
| 3 | ⚡ Testcase | AI sinh JSON testcase: sample, corner, stress, performance |
| 4 | 💻 Code mẫu | AI sinh code Java AC / WA (có bug) / TLE (brute-force) |
| 5 | ⚖️ Judge | Chạy từng testcase, AI verify expected output, hiển thị verdict |

---

## 🔑 Lấy API key Anthropic

1. Truy cập https://console.anthropic.com/
2. Tạo tài khoản / đăng nhập
3. Settings → API Keys → Create Key
4. Copy vào file `.env`
