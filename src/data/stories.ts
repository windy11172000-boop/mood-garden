import type { Story } from '../types/materials.ts'

export const stories = [
  {
    id: "fallen-castle", title: "倒下的積木城堡", grades: [3, 4], plantId: "cosmos",
    objectives: [
      { competency: "自我覺察", goal: "辨認城堡倒下時可能同時出現的生氣與失落。" },
      { competency: "社會覺察", goal: "分辨看到的意外和對同學想法的猜測。" },
      { competency: "人際技巧", goal: "清楚表達需要並討論修復方法。" },
    ],
    body: "下課前，小宇和同學用積木蓋了一座有三座塔的城堡。他剛把最後一塊放上去，小樂轉身拿紙時，手肘不小心碰到桌邊。城堡一下子倒了，幾塊積木滾到地上。小宇臉熱熱的，手也握緊了。他花了好久才把塔疊好，現在又得從頭來。小樂停下來，低頭看著地上的積木。小宇把手放到桌面上，想著要先說自己的感受，還是先請小樂幫忙把積木撿回來。",
    illustrations: { event: "story.fallen-castle.event", constructiveAction: "story.fallen-castle.action" },
    stages: [
      {
        id: "awareness", title: "情緒覺察", prompt: "小宇此刻可能有什麼感受？",
        options: [
          {
            id: "fallen-castle.awareness.angry",
            label: "生氣，因為花了很多時間",
            feedback: { message: "花了心力的作品倒了，生氣是可能的感受。握緊的手也可能在提醒小宇先停一下。" },
          },
          {
            id: "fallen-castle.awareness.sad",
            label: "失落，因為期待看到城堡完成",
            feedback: { message: "期待看到城堡完成，卻看到它倒了，可能會讓小宇覺得失落。" },
          },
          {
            id: "fallen-castle.awareness.mixed",
            label: "又生氣又失落",
            feedback: { message: "兩種感受可以同時出現。小宇可以慢慢說出在意的事。" },
          },
        ],
      },
      {
        id: "perspective", title: "換位思考", prompt: "小樂低頭看積木，你怎麼理解他的反應？",
        options: [
          {
            id: "fallen-castle.perspective.accident",
            label: "他可能嚇到了，可以問他剛剛怎麼了",
            feedback: { message: "小樂碰倒城堡是意外。他可能也嚇了一跳，可以用平穩的聲音問他看到了什麼。" },
          },
          {
            id: "fallen-castle.perspective.guess",
            label: "他低著頭，所以一定覺得丟臉",
            feedback: { message: "低頭有好幾種可能，例如找積木或在想接下來怎麼做。可以問他願不願意談談。" },
          },
          {
            id: "fallen-castle.perspective.check",
            label: "我知道城堡倒了，想等他自己說",
            feedback: { message: "先留一點時間很合理。等兩人都能開口，再一起確認發生的事。" },
          },
        ],
      },
      {
        id: "action", title: "行動選擇", prompt: "小宇可以怎麼做？",
        options: [
          {
            id: "fallen-castle.action.repair",
            label: "說自己很失落，問小樂能不能一起撿積木",
            feedback: { message: "用自己的感受開頭，再說出需要。可以先一起撿，再決定何時重蓋。", safety: "safe" },
          },
          {
            id: "fallen-castle.action.pause",
            label: "先退一步，再請小樂幫忙把積木集中",
            feedback: { message: "給自己一點空間能讓手和聲音慢下來，也方便和小樂談下一步。", safety: "safe" },
          },
          {
            id: "fallen-castle.action.throw",
            label: "把積木丟向小樂",
            feedback: { message: "城堡倒了會讓人很生氣，丟積木可能打傷人。先把積木放下，或請老師來幫忙。", safety: "unsafe" },
          },
        ],
      },
    ],
    summary: "意外帶來的感受值得被聽見。說出需要後，可以一起想怎麼收拾和重建。",
    teacherGuide: ["請學生分開描述看見的事情、猜到的想法和自己的感受。", "可練習說「我需要先休息一下」。讓學生自己決定是否和對方談，也可以請老師協助。"],
  },
  {
    id: "recess-alone", title: "下課時的一個人", grades: [3, 4], plantId: "pansy",
    objectives: [
      { competency: "社會覺察", goal: "理解獨處可能有不同原因，透過詢問確認對方的需要。" },
      { competency: "人際技巧", goal: "用有選擇的邀請尊重同學的決定。" },
    ],
    body: "下課鐘響後，大家跑去玩，小晴抱著跳繩走出教室，看見小禾一個人坐在教室旁的長椅上。小禾把一本畫著樹葉的筆記本放在膝蓋上，不時抬頭看看走廊。小晴想起自己有時想安靜一下，有時又希望有人過來。她站在長椅旁，問小禾想自己坐，還是想有人陪。小禾說現在想把這片葉子畫完。小晴點點頭，說自己會去玩跳繩，如果小禾待會兒想加入，可以過來找她。",
    illustrations: { event: "story.recess-alone.event", constructiveAction: "story.recess-alone.action" },
    stages: [
      {
        id: "awareness", title: "情緒覺察", prompt: "小晴剛看見小禾時，可能有什麼感受？",
        options: [
          {
            id: "recess-alone.awareness.curious",
            label: "好奇小禾正在畫什麼",
            feedback: { message: "注意到膝蓋上的本子，可能讓小晴想多了解一點。可以先問方不方便看。" },
          },
          {
            id: "recess-alone.awareness.worried",
            label: "擔心小禾是不是想要人陪",
            feedback: { message: "擔心表示小晴在意同學。她可以輕聲問小禾想自己坐，還是想有人陪。" },
          },
          {
            id: "recess-alone.awareness.calm",
            label: "覺得很平靜，想起自己也愛安靜",
            feedback: { message: "自己的經驗可以提供線索，仍然可以讓小禾自己說想要什麼。" },
          },
        ],
      },
      {
        id: "perspective", title: "換位思考", prompt: "小禾一個人坐著，可能代表什麼？",
        options: [
          {
            id: "recess-alone.perspective.drawing",
            label: "可能只想專心畫完葉子",
            feedback: { message: "畫本提供了一個線索。詢問能讓小禾自己說現在在忙什麼。" },
          },
          {
            id: "recess-alone.perspective.company",
            label: "也可能想有人陪，可以先問",
            feedback: { message: "有些人想被陪伴，有些人想獨處。問一句能留下兩種選擇。" },
          },
          {
            id: "recess-alone.perspective.sad",
            label: "他一定很難過，大家得猜出原因",
            feedback: { message: "一個人坐著可能有很多原因。可以問現在想自己坐還是想有人陪。" },
          },
        ],
      },
      {
        id: "action", title: "行動選擇", prompt: "小禾說想先畫完，小晴可以怎麼做？",
        options: [
          {
            id: "recess-alone.action.respect",
            label: "點點頭，說想加入時可以來找我",
            feedback: { message: "小禾有安靜的空間，也知道稍後可以來找小晴。", safety: "safe" },
          },
          {
            id: "recess-alone.action.leave",
            label: "說好，先走開去玩跳繩",
            feedback: { message: "聽見對方的選擇後，先去做自己的事，也是尊重。", safety: "safe" },
          },
          {
            id: "recess-alone.action.pull",
            label: "拉著小禾的手，要他立刻去玩",
            feedback: { message: "你可能想陪他，拉人會讓他失去選擇，也可能拉傷。可以放開手並接受他的回答。", safety: "unsafe" },
          },
        ],
      },
    ],
    summary: "獨處有不同原因。用詢問和等待，讓對方自己決定想要的陪伴。",
    teacherGuide: ["用虛構對話比較「你現在想有人陪嗎？」和「我幫你決定」，討論兩種問法給了對方多少選擇。", "讓學生演練如何接受「我想自己待一下」。"],
  },
  {
    id: "imperfect-test", title: "不完美的考卷", grades: [3, 4], plantId: "dandelion",
    objectives: [
      { competency: "自我覺察", goal: "辨認期待落空時的感受，理解成績無法代表整個人的價值。" },
      { competency: "自我管理", goal: "選擇適合自己的休息方式，試一項新的學習方法。" },
      { competency: "人際技巧", goal: "說清楚卡住的地方並請求具體協助。" },
    ],
    body: "老師把數學考卷發回來時，小恩看見自己把兩題應用題的條件弄反了。他原本以為練習過就會做，現在胸口沉沉的，他把考卷翻過來，暫時不想看。旁邊的小佳問要不要一起看題目，小恩說他想先坐一下。等心情稍微平靜一些，他圈起一題看不懂的地方，下課去問老師可不可以用圖畫來想。老師和他一起把題目的兩個數量畫出來。小恩打算回家再試一題，看看畫圖能不能幫他讀懂題目。",
    illustrations: { event: "story.imperfect-test.event", constructiveAction: "story.imperfect-test.action" },
    stages: [
      {
        id: "awareness", title: "情緒覺察", prompt: "考卷發下來時，小恩可能有什麼感受？",
        options: [
          {
            id: "imperfect-test.awareness.disappointed",
            label: "失落，因為結果和期待不同",
            feedback: { message: "努力過還是卡住，可能讓人失落。他可以先坐一下，等自己想看時再打開考卷。" },
          },
          {
            id: "imperfect-test.awareness.nervous",
            label: "緊張，還不知道錯在哪裡",
            feedback: { message: "不知道怎麼下手會讓人緊張。等準備好時，可以先看一題。" },
          },
          {
            id: "imperfect-test.awareness.mixed",
            label: "有點難過，也有點想弄懂",
            feedback: { message: "感受可以同時出現。小恩可以先休息，再用自己的步調找線索。" },
          },
        ],
      },
      {
        id: "perspective", title: "換位思考", prompt: "小佳主動問要不要一起看，可能是什麼意思？",
        options: [
          {
            id: "imperfect-test.perspective.offer",
            label: "可能想幫忙，可以問他想怎麼看",
            feedback: { message: "這是一種可能。小恩可以問小佳是想一起讀題，還是想分享方法。" },
          },
          {
            id: "imperfect-test.perspective.judge",
            label: "他一定覺得小恩很差",
            feedback: { message: "只聽到一句邀請，還看不出小佳的想法。小恩也可以決定暫時先收起考卷。" },
          },
          {
            id: "imperfect-test.perspective.privacy",
            label: "也許只是問問，小恩能決定要不要給他看",
            feedback: { message: "小恩有權選擇如何處理自己的考卷，也可以晚一點找老師問。" },
          },
        ],
      },
      {
        id: "action", title: "行動選擇", prompt: "小恩想弄懂應用題，接下來可以做什麼？",
        options: [
          {
            id: "imperfect-test.action.ask",
            label: "圈起一題，請老師示範怎麼畫圖",
            feedback: { message: "先從一題試新方法，可以看清自己讀錯的地方，也比較容易說明需要。", safety: "safe" },
          },
          {
            id: "imperfect-test.action.rest",
            label: "先收好考卷，下課再約老師問",
            feedback: { message: "先休息一下，再問老師什麼時候可以一起看題目。", safety: "safe" },
          },
          {
            id: "imperfect-test.action.crumple",
            label: "把同桌的考卷揉掉，讓大家都沒有考卷",
            feedback: { message: "失落可能讓人想把考卷收起來。揉別人的紙會損壞他的東西，可以收好自己的考卷並找老師聊。", safety: "unsafe" },
          },
        ],
      },
    ],
    summary: "一張考卷提供練習的線索，人的價值涵蓋遠比一次分數更多的事。可以休息後再找支持。",
    teacherGuide: ["讓學生用虛構題目練習說出「我看不懂哪一步」。", "討論時保留成績隱私，請學生只分享願意分享的學習方法。"],
  },
  {
    id: "first-presentation", title: "第一次上台報告", grades: [3, 4], plantId: "hyacinth",
    objectives: [
      { competency: "自我覺察", goal: "察覺緊張時可能出現的身體訊號。" },
      { competency: "自我管理", goal: "嘗試用提示卡、短練習和站穩腳步減少負擔。" },
      { competency: "人際技巧", goal: "練習向同學或老師提出具體支持請求。" },
    ],
    body: "老師說下一組要報告時，小米把介紹校園樹木的海報抱在胸前。她的手心有點濕，想好的第一句話也突然忘了。她看到同組的小真正在整理圖片，便小聲問能不能先聽自己練一次。小真點頭，小米看著寫了「樹名、葉子、位置」的提示卡，慢慢念出第一句。輪到她走到台前時，她請老師讓她先看一眼卡片。她的心還跳得很快，於是把腳站穩，照著卡片上的第一個詞開始說。",
    illustrations: { event: "story.first-presentation.event", constructiveAction: "story.first-presentation.action" },
    stages: [
      {
        id: "awareness", title: "情緒覺察", prompt: "小米可能有什麼感受？",
        options: [
          {
            id: "first-presentation.awareness.nervous",
            label: "緊張，手心出汗又忘了第一句",
            feedback: { message: "這些訊號可能和緊張有關。她可以停一下，找一個能開始的小步驟。" },
          },
          {
            id: "first-presentation.awareness.excited",
            label: "有點期待，也有點緊張",
            feedback: { message: "想介紹自己準備的東西，又擔心忘詞，兩種感覺可以一起出現。" },
          },
          {
            id: "first-presentation.awareness.afraid",
            label: "怕大家聽不懂，心跳也變快",
            feedback: { message: "擔心別人聽不懂時可以找人先聽一小段，心跳變快也有多種原因。" },
          },
        ],
      },
      {
        id: "perspective", title: "換位思考", prompt: "小真正在整理圖片，她可能在想什麼？",
        options: [
          {
            id: "first-presentation.perspective.prepare",
            label: "也許在準備順序，可以先問她有沒有空",
            feedback: { message: "整理圖片是看得見的線索。問一句比替小真決定她有沒有空更清楚。" },
          },
          {
            id: "first-presentation.perspective.unwilling",
            label: "她沒先開口，所以一定不想幫忙",
            feedback: { message: "她可能專心在手邊的事。小米可以詢問，也可以在她不方便時找老師。" },
          },
          {
            id: "first-presentation.perspective.maybe",
            label: "也許小真也有點緊張，可以等她自己說",
            feedback: { message: "同組可能有不同的心情。留點空間，也能讓兩人討論各自需要什麼。" },
          },
        ],
      },
      {
        id: "action", title: "行動選擇", prompt: "忘了開頭時，小米可以怎麼做？",
        options: [
          {
            id: "first-presentation.action.card",
            label: "看提示卡，把第一個詞說成一句話",
            feedback: { message: "把整段變成一小步，能減少同時記很多話的負擔。", safety: "safe" },
          },
          {
            id: "first-presentation.action.support",
            label: "告訴老師有點緊張，問可不可以先練一句",
            feedback: { message: "說出具體需要，可以和老師一起找到合適的開始方式。", safety: "safe" },
          },
          {
            id: "first-presentation.action.leave",
            label: "趁大家沒注意跑出教室躲起來",
            feedback: { message: "想找地方休息很自然。先跟老師說一聲，請老師幫忙找個可以休息的地方。", safety: "unsafe" },
          },
        ],
      },
    ],
    summary: "就算心跳還很快，也可以按自己的步調嘗試。提示卡、短練習和求助都是可以選的方式。",
    teacherGuide: ["示範只寫三個關鍵字的提示卡，讓學生自行選擇練習方式。", "接受學生先對一位同學說、請搭檔開頭或暫停後再試。"],
  },
  {
    id: "personal-space", title: "請給我一點空間", grades: [3, 4], plantId: "lily-of-the-valley",
    objectives: [
      { competency: "自我覺察", goal: "辨識身體可能發出的界線提醒。" },
      { competency: "人際技巧", goal: "清楚說出拒絕和需求，也尊重別人的拒絕。" },
      { competency: "負責任的決定", goal: "在界線未被尊重時拉開距離並尋求老師協助。" },
    ],
    body: "午休前，小安拿著借來的漫畫往座位走。小樂一路跟在後面，說想看最後一頁，沒等小安回答就把書抽走。小安覺得肚子緊緊的，心裡很不舒服。他往旁邊退一步，說：「我不喜歡你一直跟著我。請把書還我，先讓我自己坐。」小樂還把書拿著，小安便走向老師旁邊，說明小樂跟著他、拿走書，以及自己已經請小樂停下。老師先請兩人拉開距離，再協助拿回書，讓小安回到自己覺得安心的位置。",
    illustrations: { event: "story.personal-space.event", constructiveAction: "story.personal-space.action" },
    stages: [
      {
        id: "awareness", title: "情緒覺察", prompt: "書突然被拿走，小安可能有什麼感受？",
        options: [
          {
            id: "personal-space.awareness.uncomfortable",
            label: "覺得不舒服，肚子緊緊的",
            feedback: { message: "身體變緊可能提醒小安需要空間。他可以先走到覺得安全的地方。" },
          },
          {
            id: "personal-space.awareness.angry",
            label: "生氣，因為小樂沒有先問",
            feedback: { message: "生氣可能提醒小安這個動作讓他不舒服。他可以說「請停下」，也可以直接找老師。" },
          },
          {
            id: "personal-space.awareness.afraid",
            label: "怕對方繼續跟過來，也有點慌",
            feedback: { message: "想確保安全很合理。小安可以直接到老師身邊求助。" },
          },
        ],
      },
      {
        id: "perspective", title: "換位思考", prompt: "怎麼理解小樂想看漫畫這件事？",
        options: [
          {
            id: "personal-space.perspective.curious",
            label: "他可能很好奇，仍然要先問並等回答",
            feedback: { message: "想看書可以直接問。如果小安說不，應把手收回並給他空間。" },
          },
          {
            id: "personal-space.perspective.friend",
            label: "他可能想聊天，可以用開口邀請的方式",
            feedback: { message: "有些人想打招呼，邀請時要讓對方能自由拒絕。" },
          },
          {
            id: "personal-space.perspective.guess",
            label: "他一定是故意要讓小安難受",
            feedback: { message: "只看見跟著和拿書，很難知道原因。可以先處理行為和安全，不必等弄懂他的想法才求助。" },
          },
        ],
      },
      {
        id: "action", title: "行動選擇", prompt: "如果小樂還拿著書，小安可以怎麼做？",
        options: [
          {
            id: "personal-space.action.tell",
            label: "走到老師身邊，說明跟著、拿書和自己已請他停下",
            feedback: { message: "把事情說清楚，老師比較能協助拿回書、讓兩人拉開距離。", safety: "safe" },
          },
          {
            id: "personal-space.action.move",
            label: "先到有老師的地方，再請老師一起處理",
            feedback: { message: "如果開口拒絕很難或對方仍跟著，可以先離開，到安全的地方求助。", safety: "safe" },
          },
          {
            id: "personal-space.action.grab",
            label: "抓住小樂的手，用力把書搶回來",
            feedback: { message: "想拿回書很合理，拉扯可能讓兩人受傷。可以先往後退，到老師身邊請他幫忙。", safety: "unsafe" },
          },
        ],
      },
    ],
    summary: "不舒服時可以說停、離開或直接求助。聽見拒絕的人需要停下動作並給對方空間。",
    teacherGuide: ["示範用平穩且清楚的語氣說「請停下」。學生也可以選擇直接找成人。", "用虛構情境討論界線，讓學生保有是否分享自身經驗的選擇。"],
  },
  {
    id: "different-ideas", title: "不一樣也沒關係", grades: [3, 4], plantId: "hydrangea",
    objectives: [
      { competency: "社會覺察", goal: "理解每個想法背後可能有不同的需求。" },
      { competency: "人際技巧", goal: "練習輪流表達和聽完同伴的想法。" },
      { competency: "負責任的決定", goal: "一起想出大家都能接受的方法。" },
    ],
    body: "美勞課上，小組要用一張大紙設計公園。小芸想畫有很多樹的步道，阿哲想放一座長長的溜滑梯，小岑則提議留一塊可以坐著聊天的地方。大家同時拿起筆，紙中央差點被畫上三種東西。小芸覺得有點煩，也擔心樹會沒有位置。小岑把筆先放下，請大家輪流用一句話說最在意的事。聽完後，他們試著在一角放遊具，讓樹蔭步道通到有長椅的地方，並留一塊空白等下一輪再決定。",
    illustrations: { event: "story.different-ideas.event", constructiveAction: "story.different-ideas.action" },
    stages: [
      {
        id: "awareness", title: "情緒覺察", prompt: "大家同時要畫紙中央，小芸可能有什麼感受？",
        options: [
          {
            id: "different-ideas.awareness.annoyed",
            label: "有點煩，因為還沒機會把想法說完",
            feedback: { message: "話被蓋過時可能心裡很急。可以請大家先放筆輪流說。" },
          },
          {
            id: "different-ideas.awareness.worried",
            label: "擔心樹沒有地方畫",
            feedback: { message: "小芸很在意樹的位置。她可以說說有樹對使用公園的人有什麼幫助。" },
          },
          {
            id: "different-ideas.awareness.excited",
            label: "期待大家的點子，也有點著急",
            feedback: { message: "想試很多點子和擔心時間不夠可以同時出現。先寫下來有助於慢慢談。" },
          },
        ],
      },
      {
        id: "perspective", title: "換位思考", prompt: "阿哲想放長溜滑梯，可能是什麼原因？",
        options: [
          {
            id: "different-ideas.perspective.play",
            label: "可能希望公園有好玩的地方，可以請他說說",
            feedback: { message: "遊具也許和玩的需要有關。聽他說最在意什麼，比只看草圖更清楚。" },
          },
          {
            id: "different-ideas.perspective.control",
            label: "一定是故意要佔最多位置",
            feedback: { message: "想畫大的設施有許多原因。可以先問阿哲最想保留的部分，再一起看看草圖上需要留多大的位置。" },
          },
          {
            id: "different-ideas.perspective.recent",
            label: "也許想起最近去過的公園，可以問問",
            feedback: { message: "想起某個地方是一個可能。請阿哲說自己的經驗，就有機會找到可以合用的點子。" },
          },
        ],
      },
      {
        id: "action", title: "行動選擇", prompt: "大家對紙中央有不同想法，可以怎麼做？",
        options: [
          {
            id: "different-ideas.action.turns",
            label: "輪流說需求，再用小紙試畫不同位置",
            feedback: { message: "先聽完再試畫，大家有機會找到能放下樹、遊具和座位的方式。", safety: "safe" },
          },
          {
            id: "different-ideas.action.reserve",
            label: "先畫已經同意的部分，把還有爭議的地方留白",
            feedback: { message: "留白給大家時間思考，也能先把全組同意的部分做起來。", safety: "safe" },
          },
          {
            id: "different-ideas.action.tear",
            label: "把不同意的同學草圖撕掉",
            feedback: { message: "很想趕快決定也可以理解，撕掉同學的作品會損壞他的東西。可把幾種草圖都放桌上再討論。", safety: "unsafe" },
          },
        ],
      },
    ],
    summary: "大家可以有不同想法。把各自的需要說清楚，再找能調整的共同方案。",
    teacherGuide: ["先給每個孩子同樣的發言機會，也允許用圖或字代替口頭發言。", "請學生指出共同方案保留了哪些需要，還有哪些可以下次再討論。"],
  },
] as const satisfies readonly Story[]

export const storyCompletionNote = '完成三個階段即可取得種子，所有選項都算完成當前階段。'
