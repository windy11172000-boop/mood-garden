# Mood Garden 小小情緒研究所

適合國小三至四年級學生的社會情緒學習（SEL）個人課程專案。每一種心情，都值得被好好照顧。

Phase 01 提供 React、TypeScript、Vite 專案骨架和暫時首頁。

## 本機開發

本階段使用 Node.js v26.14.0 與 npm 11.21.3。安裝依賴後啟動開發伺服器。

```sh
npm ci
npm run dev
```

開啟終端顯示的本機網址（預設為 http://localhost:5173）。若 Windows PowerShell 封鎖 `npm.ps1`，請改用 `npm.cmd ci` 和 `npm.cmd run dev`。

```sh
npm run build
npm run lint
```

本階段無須建立 `.env`。產品範圍與執行紀錄見 [PROJECT_SPEC](docs/PROJECT_SPEC.md) 和 [DEVELOPMENT_LOG](docs/DEVELOPMENT_LOG.md)。
