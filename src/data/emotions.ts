import type { Emotion } from '../types/materials.ts'

// 精靈介紹不同情緒，每一位也都會感受到所有情緒。
export const emotionCharacterNote = '每一位情緒精靈都可能開心、難過、生氣、害怕、平靜或緊張。'

export const emotions = [
  {
    id: 'happy', name: '開心', themeColor: { name: '暖黃色', hex: '#F2CE62' }, plantId: 'sunflower',
    character: { name: '暖暖', englishName: 'Nuan', featuredPlantId: 'sunflower', illustrationId: 'character.nuan' },
    definition: '遇到喜歡或期待的事情時，心裡可能會覺得亮亮的，想多停留一下。',
    situations: ['下課和同學玩到喜歡的遊戲', '終於摺出一直想做的紙船', '收到家人手寫的小卡片'],
    bodySignals: ['嘴角往上揚', '腳步變輕快', '忍不住笑出聲'],
    expression: ['用一句話分享讓自己開心的事', '畫出想記住的畫面'],
    selfCare: ['停一下，感受這個喜歡的時刻', '玩得很起勁時也記得喝水休息'],
    task: { prompt: '你畫完喜歡的圖，想分享給正在看書的同學。可以怎麼做？', options: [
      { id: 'happy.ask', label: '先問同學現在方便看嗎', feedback: { message: '先問一聲，就能分享你的開心，也讓同學決定何時方便。' } },
      { id: 'happy.wait', label: '把圖收好，下課再分享', feedback: { message: '等一下再分享也是好方法，你可以先把這個喜歡的時刻記下來。' } },
      { id: 'happy.take-book', label: '抽走同學的書，要他立刻看', feedback: { message: '你很想分享，抽走書卻可能嚇到同學。可以先問，或等他有空。' } },
    ] },
  },
  {
    id: 'sad', name: '難過', themeColor: { name: '淡藍色', hex: '#ACD2E8' }, plantId: 'forget-me-not',
    character: { name: '滴滴', englishName: 'Didi', featuredPlantId: 'forget-me-not', illustrationId: 'character.didi' },
    definition: '失去在意的東西，或事情和期待不同時，心裡可能有點沉，想要被陪伴或自己待一下。',
    situations: ['期待的戶外課因下雨取消', '喜歡的鉛筆找不到了', '常一起玩的朋友搬家了'],
    bodySignals: ['眼眶熱熱的', '喉嚨像卡了一下', '肩膀垂下來'],
    expression: ['告訴信任的人「我有點難過」', '用圖畫或幾個字寫下在意的事'],
    selfCare: ['找個安全舒服的地方坐一下', '請信任的人陪一會兒，或給自己一點安靜時間'],
    task: { prompt: '戶外課取消，你很失望。現在可以怎麼照顧自己？', options: [
      { id: 'sad.share', label: '告訴老師我很期待，所以有點難過', feedback: { message: '說出期待落空的感覺，可以讓老師知道你可能需要一點支持。' } },
      { id: 'sad.pause', label: '到教室的座位安靜一下', feedback: { message: '在安全的地方休息一下，可以讓自己慢慢適應改變。' } },
      { id: 'sad.force', label: '命令自己馬上笑出來', feedback: { message: '你可以讓難過待一會兒。想哭或暫時說不出話時，也可以請信任的人陪你。' } },
    ] },
  },
  {
    id: 'angry', name: '生氣', themeColor: { name: '珊瑚紅', hex: '#EB887E' }, plantId: 'tulip',
    character: { name: '噗噗', englishName: 'Pupu', featuredPlantId: 'tulip', illustrationId: 'character.pupu' },
    definition: '遇到不公平、被打擾或界線被碰到時，心裡可能像一下子變熱，提醒你有事情很在意。',
    situations: ['好不容易排到，卻有人插隊', '還沒同意，同學就拿走自己的橡皮擦', '說話時一直被打斷'],
    bodySignals: ['臉變熱', '手握得很緊', '聲音變大'],
    expression: ['說「我還在用，請先問我」', '告訴老師發生了什麼和自己需要什麼'],
    selfCare: ['先把手上的東西放下', '退一步，在安全的地方讓呼吸慢一點'],
    task: { prompt: '同學插隊時，你握緊拳頭。下一步可以怎麼做？', options: [
      { id: 'angry.speak', label: '把手放鬆，說「我排在這裡，請到後面排」', feedback: { message: '清楚說明位置和需求，能保護自己的權益，也讓身體保持安全。' } },
      { id: 'angry.help', label: '請值日老師幫忙', feedback: { message: '如果自己說很困難，可以請老師協助大家照順序排。' } },
      { id: 'angry.push', label: '推同學讓他離開', feedback: { message: '被插隊會讓人生氣，推人可能讓人跌倒。可以拉開距離，找老師協助。' } },
    ] },
  },
  {
    id: 'afraid', name: '害怕', themeColor: { name: '淡紫色', hex: '#C8B9E5' }, plantId: 'lavender',
    character: { name: '縮縮', englishName: 'Shushu', featuredPlantId: 'lavender', illustrationId: 'character.shushu' },
    definition: '遇到讓你擔心會有危險或不確定是否安全的事，身體可能提醒你先停下來看看。',
    situations: ['窗外突然打了一聲大雷', '一隻陌生的大狗朝自己跑來', '在不熟悉的校舍找不到班級'],
    bodySignals: ['心跳變快', '背或肩膀縮起來', '雙腿一下子停住'],
    expression: ['說「我有點怕，想請你陪我」', '指出讓自己覺得不安全的位置或事情'],
    selfCare: ['先走到有老師或可信任大人的地方', '請信任的大人先一起確認安全'],
    task: { prompt: '聽見雷聲讓你嚇一跳，這時可以做什麼？', options: [
      { id: 'afraid.adult', label: '留在教室裡，告訴老師我有點害怕', feedback: { message: '留在室內，再請老師說明情況或陪你一下，可以照顧自己的安全與感受。' } },
      { id: 'afraid.buddy', label: '問同桌願不願意陪我坐一下', feedback: { message: '你可以開口找陪伴。如果同桌不方便，也可以請老師幫忙。' } },
      { id: 'afraid.run', label: '跑到操場看雷從哪裡來', feedback: { message: '想知道雷從哪裡來很自然，打雷時請留在室內，並問老師想知道的事。' } },
    ] },
  },
  {
    id: 'calm', name: '平靜', themeColor: { name: '鼠尾草綠', hex: '#A8B99C' }, plantId: 'daisy',
    character: { name: '悠悠', englishName: 'Yoyo', featuredPlantId: 'daisy', illustrationId: 'character.yoyo' },
    definition: '當你覺得目前的情況可以慢慢應付，心裡和身體可能有一點安穩。',
    situations: ['坐在教室裡慢慢翻故事書', '畫完圖，把筆一支一支收好', '午休前聽著窗外的雨聲'],
    bodySignals: ['肩膀自然放下', '呼吸比較平順', '手指沒有握緊'],
    expression: ['說「我現在覺得很安穩」', '用一個顏色畫出現在的感覺'],
    selfCare: ['留一點時間做讓自己安穩的事', '記住自己喜歡的安靜角落'],
    task: { prompt: '在圖書角看書時，你覺得很平靜。你可以怎麼留意這個感覺？', options: [
      { id: 'calm.notice', label: '留意肩膀放鬆和椅子托住身體的感覺', feedback: { message: '身體的感覺可以幫你認出平靜。每個人的訊號都可能不一樣。' } },
      { id: 'calm.draw', label: '下課後畫下這個舒服的小角落', feedback: { message: '畫下舒服的地方，下次想休息時就多了一個可以想到的位置。' } },
      { id: 'calm.forever', label: '要求自己以後都只能保持平靜', feedback: { message: '心情會變動。喜歡平靜的時刻，也可以允許自己有其他感受。' } },
    ] },
  },
  {
    id: 'nervous', name: '緊張', themeColor: { name: '蜜桃橘', hex: '#F4B38D' }, plantId: 'calendula',
    character: { name: '糾糾', englishName: 'Jiujiu', featuredPlantId: 'calendula', illustrationId: 'character.jiujiu' },
    definition: '事情快開始，而你很在意或還不知道會怎樣時，身體可能先忙了起來。',
    situations: ['輪到自己上台介紹作品', '第一次參加新的社團', '快要和不熟悉的同學一起闖關'],
    bodySignals: ['手心出汗', '肚子緊緊的', '話一下子說得很快'],
    expression: ['說「我有點緊張，想先練一次」', '指出最擔心的一小部分'],
    selfCare: ['準備一張寫有關鍵字的提示卡', '請信任的人陪自己先試一遍'],
    task: { prompt: '輪到你介紹作品前，肚子緊緊的。你可以試哪個方法？', options: [
      { id: 'nervous.note', label: '在小紙上寫下開頭要講的三個字', feedback: { message: '關鍵字能幫你想起第一句話，開頭可以從小小一步開始。' } },
      { id: 'nervous.practice', label: '請同學先聽我說第一句', feedback: { message: '先找一個人練習，再問老師能提供什麼支持，都是可以嘗試的做法。' } },
      { id: 'nervous.hide', label: '偷偷離開教室，讓大家找不到我', feedback: { message: '想暫停一下很可以理解。為了讓老師知道你安全，可以先說你需要到指定的地方休息。' } },
    ] },
  },
] as const satisfies readonly Emotion[]
