# 美術素材清單

Phase 02 共登記 40 項素材，均為 `pending`，目前沒有圖檔。程式以 `src/data/assetManifest.ts` 為查詢入口。

| 類別 | 數量 | 素材 ID |
| --- | ---: | --- |
| 角色 | 6 | `character.nuan`、`character.didi`、`character.pupu`、`character.shushu`、`character.yoyo`、`character.jiujiu` |
| 場景 | 2 | `scene.garden-map`、`scene.research-journal` |
| 故事 | 12 | 下表各故事的 `.event` 與 `.action` |
| 植物 | 15 | `plant.sunflower`、`plant.forget-me-not`、`plant.tulip`、`plant.lavender`、`plant.daisy`、`plant.calendula`、`plant.cosmos`、`plant.pansy`、`plant.dandelion`、`plant.hyacinth`、`plant.lily-of-the-valley`、`plant.hydrangea`、`plant.water-lily`、`plant.rosemary`、`plant.chamomile` |
| UI | 5 | `ui.seed`、`ui.garden-plot`、`ui.breathing-flower`、`ui.stepping-stone`、`ui.kind-words-card` |

| 故事 ID 前綴 | 事件插畫 `.event` | 建設性行動插畫 `.action` |
| --- | --- | --- |
| `story.fallen-castle` | 城堡意外被碰倒 | 放下手上的物品，協力收拾積木 |
| `story.recess-alone` | 小禾在長椅上畫葉子 | 小晴詢問並尊重小禾獨處 |
| `story.imperfect-test` | 小恩收到考卷 | 老師陪小恩用圖理解題目 |
| `story.first-presentation` | 小米等待上台，手心出汗 | 小米用提示卡開始報告 |
| `story.personal-space` | 小安的書被拿走 | 小安拉開距離，向老師求助 |
| `story.different-ideas` | 同組成員同時想畫在紙中央 | 輪流表達後共畫草圖並保留空白 |

素材完成後放入相符的 `public/assets/` 類別目錄。清單以 `ready` 搭配可由網站載入的 `/assets/…` 路徑記錄實際檔案，並透過資料驗證測試確認檔案存在。角色可描繪不同心情，故事插畫應避免用表情暗示只有一種合理感受。

Phase 03 的 40 項正式素材仍為 `pending`。首頁、列表、花園與呼吸活動使用 CSS 色塊和內嵌 SVG 介面圖示，僅作為 V1 占位，不在清單登記為 `ready`。故事以分段文字閱讀。
