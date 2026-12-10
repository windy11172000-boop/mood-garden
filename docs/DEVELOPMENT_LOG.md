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

## 2026-12-10｜Phase 02

- 核對 Git 根目錄、`main` 與空白遠端設定，檢查 Phase 01 待提交檔案及鎖定檔的來源。首次提交因缺少 Git 身分而中止，收到指定身分後以單次命令提交原始索引。Phase 01 提交為 `2f1f02c8b89c0d94fc915c0a50f0d19e1cd9bfe3`（`chore: initialize Mood Garden project`）。Phase 02 變更留在工作區供審查。
- 建立嚴格型別的六種情緒與角色、六篇原創故事、三種調節活動、十五種植物和固定任務對應。六篇故事均提供三階段、各三個選項，以及獨立回饋。
- 建立呼吸狀態純邏輯、故事三階段完成判斷，以及版本化本機進度服務。每日 Check-in 只存單一本地日期標記。
- 建立 40 項 `pending` 素材識別，保留 Phase 01 暫時首頁。補上常見金鑰檔案副檔名的 Git 忽略規則。
- `npm.cmd test` 通過 14 項，涵蓋教材資料、素材檔案約束、種子與種植、損毀與版本處理、儲存降級、時區日期與呼吸控制。
- `npm.cmd run build` 與 `npm.cmd run lint` 均以狀態碼 0 完成。Phase 02 未新增依賴。
- 目前核心模組尚未接上頁面。LocalStorage 降級後的資料僅保留在服務實例中，且不提供多分頁寫入合併。所有圖片仍待補。
