import type { PictureBook } from './pictureBooks.ts'
import type { EmotionId, PlantId } from '../types/materials.ts'
import type { GardenProgressV3 } from '../types/progress.ts'

export type GameId = keyof GardenProgressV3['games']
type GameArt = PictureBook['art']

const art = (setting: GameArt['setting'], cast: GameArt['cast'], prop: string): GameArt =>
  ({ setting, cast, prop, dialogue: ['', '', ''] })

export const games = [
  { id: 'expression-match', name: '心情翻翻樂', description: '翻開角色和心情字卡，找出一組一組的好朋友。', place: '葉子遊戲桌', badge: '心情觀察家', seed: 'violet', art: art('studio', ['rabbit', 'cat'], '葉子畫') },
  { id: 'emotion-detective', name: '小小情緒偵探', description: '找一找場景裡的線索，再想想角色可能有什麼感受。', place: '線索觀察站', badge: '細心線索員', seed: 'jasmine', art: art('library', ['fox', 'bear'], '紙條') },
  { id: 'mood-toolbox', name: '心情工具箱', description: '為故事角色挑一樣工具，練習找安全、合適的做法。', place: '樹下工具棚', badge: '安全行動員', seed: 'oxalis', art: art('playground', ['bear', 'rabbit'], '溜滑梯') },
] as const satisfies readonly { id: GameId; name: string; description: string; place: string; badge: string; seed: PlantId; art: GameArt }[]

export interface DetectiveCase {
  readonly title: string
  readonly scene: string
  readonly art: GameArt
  readonly clues: readonly [string, string, string]
  readonly plausible: readonly EmotionId[]
  readonly ask: string
}

export const detectiveCases: readonly DetectiveCase[] = [
  { title: '雨中的觀察課', scene: '觀察課突然改到教室。阿栗在窗邊看著自己的放大鏡。', art: art('hallway', ['bear', 'rabbit'], '雨傘'),
    clues: ['阿栗把放大鏡放在膝上。', '雨滴打在窗戶上，操場沒有人。', '阿栗說「我昨晚就準備好了」。'], plausible: ['sad', 'nervous'], ask: '你期待做什麼？改到室內後，你現在想怎麼做？' },
  { title: '展示架上的畫', scene: '米米剛把紫色葉子畫放在展示架上。小橘走近看。', art: art('studio', ['cat', 'fox'], '葉子畫'),
    clues: ['米米手指勾著自己的衣角。', '畫角有米米自己加上的星星。', '米米說「我想知道你看到什麼」。'], plausible: ['happy', 'nervous'], ask: '你想分享自己喜歡的地方嗎？也可以晚一點再說。' },
  { title: '借書還回來了', scene: '小芽在圖書館看到尋找好幾天的書，阿栗把書帶過來。', art: art('library', ['rabbit', 'bear'], '借來的書'),
    clues: ['小芽的肩膀放鬆了一點。', '借書卡上是小芽等的那一本。', '小芽說「原來在這裡」。'], plausible: ['calm', 'happy'], ask: '找到書之後，你現在有什麼感受？' },
  { title: '桌邊突然一聲響', scene: '教室突然傳來響聲，小橘停住了。桌子的積木有幾塊在地上。', art: art('classroom', ['fox', 'cat'], '積木'),
    clues: ['小橘縮了肩，往聲音方向看。', '桌邊有剛掉下來的積木。', '小橘說「有沒有人碰到？」'], plausible: ['afraid', 'nervous'], ask: '你還好嗎？我們要不要先請老師確認安全？' },
  { title: '溜滑梯出口的隊伍', scene: '輪到小芽滑下去時，出口有幾個同學擠在一起。', art: art('playground', ['rabbit', 'fox'], '溜滑梯'),
    clues: ['小芽還坐在上面，手抓著扶手。', '出口沒有空位。', '小芽說「可以先站開嗎？」'], plausible: ['afraid', 'angry', 'nervous'], ask: '你需要我們讓開一點，或請值日老師來嗎？' },
  { title: '剛練好的一句話', scene: '阿栗和米米在報告前練習。阿栗終於把開頭說完。', art: art('classroom', ['bear', 'cat'], '海報'),
    clues: ['阿栗講完後笑了一下。', '他又看了一次手上的提示。', '他說「下一句我還要試試」。'], plausible: ['happy', 'nervous', 'calm'], ask: '剛剛哪個部分讓你有感覺？下一步需要陪你練嗎？' },
  { title: '少了一個空位', scene: '小橘到走廊集合時，原本幫他留的位置有人坐了。', art: art('hallway', ['fox', 'rabbit'], '名牌'),
    clues: ['小橘站在一旁，輕輕握著名牌。', '椅背上還掛著原本的名牌。', '小橘說「我還能坐這裡嗎？」'], plausible: ['sad', 'angry', 'nervous'], ask: '你剛剛在意的是座位，還是有別的事想說？' },
  { title: '一張沒有署名的紙條', scene: '米米在資料夾裡找到一張畫著小花的紙條。', art: art('library', ['cat', 'rabbit'], '紙條'),
    clues: ['米米把紙條翻到背面。', '紙條沒有寫名字。', '米米小聲問「是留給我的嗎？」'], plausible: ['happy', 'nervous'], ask: '看到紙條時你怎麼想？我們也可以先確認紙條給誰。' },
]

export const tools = [
  { id: 'breathe', name: '慢慢呼吸', hint: '照舒服的速度呼吸，不用憋氣。' },
  { id: 'rest', name: '短暫休息', hint: '到安全的地方坐一下，等自己準備好。' },
  { id: 'draw', name: '畫下心情', hint: '想說的事情，可以先用顏色或圖案畫出來。' },
  { id: 'speak', name: '說出感受', hint: '說「我覺得……，我需要……」，讓對方知道。' },
  { id: 'adult', name: '找信任的大人', hint: '找老師或信任的大人，說發生的事和地點。' },
  { id: 'leave', name: '離開不安全處', hint: '先移到有人照看的安全位置；危險時接著找大人。' },
  { id: 'water', name: '喝口自己的水', hint: '在安全的地方喝自己的水，留一點時間給身體。' },
  { id: 'ask', name: '先問再猜', hint: '用「你剛才是……嗎？」讓對方自己說。' },
  { id: 'list', name: '拆成一小步', hint: '挑最小、做得到的一步，再決定下一步。' },
  { id: 'pause', name: '雙腳站穩', hint: '感覺雙腳碰到地面，先停一下再做決定。' },
] as const
export type ToolId = typeof tools[number]['id']
interface ToolCase {
  readonly title: string; readonly scene: string; readonly art: GameArt
  readonly strategies: Readonly<Partial<Record<ToolId, string>>>
  readonly nudge: string
}

export const toolCases: readonly ToolCase[] = [
  { title: '輪到我報告了', scene: '小芽摸到手心的汗，一時忘了開頭。老師還在等。', art: art('classroom', ['rabbit', 'cat'], '海報'),
    strategies: { breathe: '小芽慢慢吐一口氣，看著同學說出第一句。', list: '小芽先念出海報的標題，等想起來再說下一句。', adult: '小芽請老師讓他先看一眼提示卡，再開口。', pause: '小芽站穩，看到前排同學點頭，就從標題說起。' },
    nudge: '先選能讓小芽在原地安定，或幫他開始第一句的工具。' },
  { title: '遊具旁有人跌倒', scene: '阿栗跌下來說腳很痛，附近還有人跑動。小橘看到後停下。', art: art('playground', ['fox', 'bear'], '溜滑梯'),
    strategies: { adult: '小橘到旁邊找值日老師，說明阿栗跌倒的位置和哪裡痛，讓大人照顧。', leave: '小橘退到不會被撞到的位置，馬上向值日老師求助。' },
    nudge: '有人受傷時先找老師。不要叫受傷的人試著走、跑或自己撐起來。' },
  { title: '走廊裡又被攔住', scene: '同學連著幾天故意擋住米米，今天還不讓她走進教室。', art: art('hallway', ['cat', 'rabbit'], '名牌'),
    strategies: { adult: '米米在老師旁說出發生的地點和事情重複出現，請老師陪她回教室。', leave: '米米從安全的一側走到有老師的教室，請大人協助處理。' },
    nudge: '重複攔人時優先到安全處並找信任的大人。米米不必自己跟那些人爭辯。' },
  { title: '找不到自己的畫', scene: '美勞課後，小橘以為阿栗拿走了他的畫，但還沒有問過。', art: art('studio', ['fox', 'bear'], '葉子畫'),
    strategies: { ask: '小橘先問阿栗有沒有看見畫。阿栗指向收作品的架子。', speak: '小橘說他有些擔心，請阿栗和他一起找。', pause: '小橘站穩，先把看到和猜到的事分開，再開口問。' },
    nudge: '先分開看到的事和猜到的事，再選能確認或表達感受的工具。' },
  { title: '說好卻沒輪到我', scene: '桌遊時，米米等了好幾輪，大家的手都伸向同一張牌。', art: art('classroom', ['cat', 'fox'], '紙條'),
    strategies: { speak: '米米說「我等了一下，可以從我這輪開始嗎？」大家把手先收回。', pause: '米米停住伸出去的手，等桌上安靜再說自己還沒輪到。', rest: '米米先到老師看得到的座位休息，準備好再回來討論順序。' },
    nudge: '先找一個可以停住、說出需要或保持空間的方法。' },
  { title: '下雨不能出去觀察', scene: '出門前開始下雨，小芽把放大鏡放回桌上，還是很失望。', art: art('hallway', ['rabbit', 'bear'], '雨傘'),
    strategies: { draw: '小芽畫下原本想觀察的葉子，在圖旁留一格等下次補上。', rest: '小芽先坐一會兒，再決定要不要加入室內觀察。', list: '小芽先找到一顆種子和一張紙，做室內觀察的第一步。', water: '小芽到安全的座位喝了一口自己的水，給自己一下子。' },
    nudge: '不用強迫自己開心，可以先照顧自己，再想現在做得到的一件事。' },
  { title: '課業卡在第一題', scene: '阿栗盯著考卷看了很久，不知道要怎麼開始訂正。', art: art('classroom', ['bear', 'cat'], '考卷'),
    strategies: { list: '阿栗先圈一題，把題目中的兩個數字寫下來。', adult: '阿栗指給老師看自己卡在哪一句，請老師陪他讀。', rest: '阿栗先坐好休息一下，再拿出鉛筆做第一個小步驟。' },
    nudge: '可以從一小步開始，或讓大人知道卡在什麼地方。' },
  { title: '朋友暫時想要安靜', scene: '米米想找小芽說話，但小芽說現在想先把書讀完。', art: art('library', ['cat', 'rabbit'], '借來的書'),
    strategies: { ask: '米米問小芽想什麼時候再聊，然後讓他繼續讀書。', speak: '米米說自己想分享一件事，也說可以等小芽有空再聽。', draw: '米米先把想分享的事畫在自己的紙上，等朋友準備好。' },
    nudge: '先尊重小芽的選擇，再挑可以等待或照顧自己感受的工具。' },
]

export function toolboxFeedback(scenario: ToolCase, tool: ToolId) {
  const story = scenario.strategies[tool]
  return story ? { suitable: true as const, text: story } : { suitable: false as const, text: scenario.nudge }
}
