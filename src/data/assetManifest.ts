import type { AssetId } from '../types/materials.ts'
import { emotions } from './emotions.ts'
import { plants } from './plants.ts'
import { stories } from './stories.ts'

type AssetCategory = 'characters' | 'scenes' | 'stories' | 'plants' | 'ui'
export type AssetEntry = { readonly id: AssetId; readonly category: AssetCategory; readonly label: string } & (
  | { readonly status: 'pending'; readonly path?: never }
  | { readonly status: 'ready'; readonly path: `/assets/${AssetCategory}/${string}` }
)

function pending(id: AssetId, category: AssetCategory, label: string): AssetEntry {
  return { id, category, label, status: 'pending' }
}

export const assetManifest: readonly AssetEntry[] = [
  ...emotions.map(({ character }) => pending(character.illustrationId, 'characters', character.name)),
  pending('scene.garden-map', 'scenes', '花園地圖背景'),
  pending('scene.research-journal', 'scenes', '研究手帳背景'),
  ...stories.flatMap(({ title, illustrations }) => [
    pending(illustrations.event, 'stories', `${title}｜事件`),
    pending(illustrations.constructiveAction, 'stories', `${title}｜建設性行動`),
  ]),
  ...plants.map(({ illustrationId, name }) => pending(illustrationId, 'plants', name)),
  pending('ui.seed', 'ui', '種子圖示'),
  pending('ui.garden-plot', 'ui', '種植格'),
  pending('ui.breathing-flower', 'ui', '呼吸花朵'),
  pending('ui.stepping-stone', 'ui', '冷靜步石'),
  pending('ui.kind-words-card', 'ui', '暖心語句卡'),
]
