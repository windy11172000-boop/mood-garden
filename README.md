# Mood Garden 小小情緒研究所

適合國小三至四年級學生的社會情緒學習（SEL）個人課程專案。每一種心情，都值得被好好照顧。

Phase 02 建立教材資料、種子與種植規則、本機進度服務，以及素材清單。網站仍使用 Phase 01 的暫時首頁。

## 本機開發

本階段使用 Node.js v26.14.0 與 npm 11.21.3。安裝依賴後啟動開發伺服器。

```powershell
npm.cmd ci
npm.cmd run dev
```

開啟終端顯示的本機網址（預設為 http://localhost:5173）。Windows PowerShell 環境以 `npm.cmd` 執行 npm 指令。

## 教材與資料驗證

在 Windows PowerShell 執行以下指令。測試使用 Node.js 內建測試工具及原生 TypeScript 支援。

```powershell
npm.cmd test
npm.cmd run build
npm.cmd run lint
```

- `src/types/` 定義教材、素材與本機進度資料型別。
- `src/data/` 包含六種情緒、六篇故事、三種活動、十五種植物、固定任務和素材清單。
- `src/features/` 提供呼吸進度及故事完成判斷的純邏輯。
- `src/services/gardenProgress.ts` 提供版本化進度儲存，遇到瀏覽器儲存限制時改用服務實例的記憶體。
- `tests/` 驗證教材結構、素材引用、呼吸控制、任務及儲存規則。

本階段無須建立 `.env`。詳細內容見 [產品規格](docs/PROJECT_SPEC.md)、[開發紀錄](docs/DEVELOPMENT_LOG.md) 和 [素材清單](docs/ASSET_MANIFEST.md)。
