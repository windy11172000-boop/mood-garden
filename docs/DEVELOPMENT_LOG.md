# 開發紀錄

## 2026-12-10｜Phase 01

- 確認 `C:\Users\user\mood-garden` 是獨立的空白工作區，並以 `git init -b main` 建立本機儲存庫。
- 確認工具版本為 Node.js v26.14.0、npm 11.21.3、Git 2.56.1.windows.2。PowerShell 封鎖 `npm.ps1`，因此使用 `npm.cmd` 執行 npm 指令。
- 建立 React、TypeScript、Vite 和 ESLint 設定，以及只顯示專案名稱與「專案初始化完成」的暫時首頁。
- 建立原始碼和靜態素材目錄，以 `.gitkeep` 保留空資料夾。
- 新增 README、產品規格、Git 忽略規則和無金鑰的 `.env.example`。
- npm 初次連線套件登錄站受到沙箱限制，經授權重試後安裝成功，並產生 `package-lock.json`。npm 稽核回報 0 個已知弱點，安裝時提示 ESLint 9 已停止支援，以及 esbuild 安裝腳本未列入允許清單。
- Vite 預設載入設定時遇到 Windows 沙箱的目錄存取限制。改由 Node 原生載入設定後，`npm.cmd run build` 與 `npm.cmd run lint` 均以狀態碼 0 完成。建置產生 `dist/`，由 Git 忽略。
- 啟動本機開發伺服器，確認 `http://127.0.0.1:5173/` 可回傳首頁 HTML。
- Git 位於 `main`，尚無提交，遠端設定為空。
