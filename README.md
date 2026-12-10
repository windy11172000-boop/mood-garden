# Mood Garden 小小情緒研究所

[開啟正式網站](https://mood-garden-omega.vercel.app/)

適合國小三至四年級學生的社會情緒學習（SEL）個人課程專案。每一種心情，都值得被好好照顧。

Phase 04 更新為研究手帳風格的 V2。從首頁可進入情緒圖書館、故事探索屋、心情休憩池和我的秘密花園。

## 本機開發

本階段使用 Node.js v26.14.0 與 npm 11.21.3。安裝依賴後啟動開發伺服器。

```powershell
npm.cmd ci
npm.cmd run dev
```

開啟終端顯示的本機網址（預設為 http://localhost:5173）。Windows PowerShell 環境以 `npm.cmd` 執行 npm 指令。

人工驗收可使用已驗證的正式建置預覽。若 Vite 開發模式在受限 Windows 環境中無法完成依賴最佳化，也可以用這個方式啟動。

```powershell
npm.cmd run build
npm.cmd run preview
```

預覽網址依終端顯示為準，預設為 http://localhost:4173。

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
- `src/pages/` 提供四個學習區域，`src/App.tsx` 管理導覽、共用進度與每日心情簽到。
- `src/services/gardenProgress.ts` 提供版本化進度儲存，遇到瀏覽器儲存限制時改用服務實例的記憶體。
- `tests/` 驗證教材結構、素材引用、呼吸控制、任務及儲存規則。

## 網站操作

- 首次進入可選一種心情，或按「先跳過」。同一天重整仍可直接使用網站，首頁也可手動開啟簽到。
- 圖鑑選一個做法即可看回饋。故事依序閱讀、回答並自行前進，完成三段後可看結尾和總結。
- 休憩池可完成六輪呼吸、五步石，或選一張語句卡與配色後確認。
- 任務種子可在「我的秘密花園」種植。花園底部有進度重置，須再確認一次。
- 故事朗讀需要瀏覽器提供可用的合成語音。換段、離開或切換速度會停止當前朗讀，速度可選正常或慢速。

進度保存在此瀏覽器。瀏覽器拒絕儲存時，畫面會提示進度可能在重新載入後消失。簽到的情緒與暖心語句選擇都只留在當下畫面。

## V2 設計

本階段直接閱讀並套用 Anthropic 的 `frontend-design` 指引。原文沒有獨立版本號，以 Git 提交 `41bbe19d1a1a7eaab5e7bb9050a417e5c6cffc8f` 識別。授權為 Apache License 2.0。以文件作為設計參考，網站未納入 Skill 檔案或執行工具。[SKILL.md](https://github.com/anthropics/skills/blob/41bbe19d1a1a7eaab5e7bb9050a417e5c6cffc8f/skills/frontend-design/SKILL.md) · [授權](https://github.com/anthropics/skills/blob/41bbe19d1a1a7eaab5e7bb9050a417e5c6cffc8f/skills/frontend-design/LICENSE.txt)

以植物 SVG 作為首頁視覺焦點，搭配奶油紙色、森林綠、粉彩索引與襯線標題。故事用較短行寬與明確的階段頁籤，花園用色邊與文字標示種植狀態。V1、V2 均以 Microsoft Edge 在 1280 × 900 像素視窗拍攝。

| 畫面 | V1 | V2 |
| --- | --- | --- |
| 首頁 | [V1 首頁](docs/screenshots/v1-home.png) | [V2 首頁](docs/screenshots/v2-home.png) |
| 故事互動 | [V1 故事](docs/screenshots/v1-story.png) | [V2 故事](docs/screenshots/v2-story.png) |

本階段無須建立 `.env`。詳細內容見 [產品規格](docs/PROJECT_SPEC.md)、[開發紀錄](docs/DEVELOPMENT_LOG.md) 和 [素材清單](docs/ASSET_MANIFEST.md)。
