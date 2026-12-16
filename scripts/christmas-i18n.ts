// 圣诞礼物盒（public/christmas/index.html）的翻译。简体中文写在页面本身里，这里是其他 9 种语言。
// 键和页面里的 data-t / data-tp / data-ta 属性、脚本里的 L 对象一一对应；scripts/christmas-pages.ts 用它生成各语言版。
// 俄语版以“圣诞和新年”为主题：俄罗斯人过新年比过圣诞隆重（东正教圣诞在 1 月 7 日）。
// 这个文件不要 import 别的模块。

export interface XmasDict {
  // <head>
  title: string
  desc: string
  ogTitle: string
  ogDesc: string
  // 页面上的固定文字（data-t / data-tp / data-ta）
  h1: string
  sub: string
  lblTo: string
  phTo: string
  lblFrom: string
  phFrom: string
  lblGift: string
  lblMsg: string
  nextWish: string
  lblTheme: string
  previewBtn: string
  makeBtn: string
  copyBtn: string
  shareBtn: string
  resNote: string
  linkAria: string
  howH2: string
  steps: [string, string, string, string]
  faqH2: string
  faq: [string, string][]
  tapHint: string
  boxAria: string
  langs: string
  // 脚本里用的文字：{t} 收礼人，{f} 送礼人，{g} 礼物
  soundOn: string
  soundOff: string
  result: string
  friend: string
  copied: string
  emptyMsg: string
  shareTitle: string
  shareText: string
  someone: string
  oTitleTo: string
  oTitleYou: string
  docTitle: string
  previewTitle: string
  dear: string
  dearNone: string
  giftLine: string
  sign: string
  again: string
  back: string
  mine: string
  /** [按钮上的短名, 卡片上的全称]，顺序：小熊、围巾、巧克力、热可可、耳机、鲜花、游戏机、书、蛋糕、手表、戒指、好运 */
  gifts: [string, string][]
  wishes: string[]
  /** 红、绿、蓝、香槟金 */
  themes: [string, string, string, string]
}

export const XMAS: Record<string, XmasDict> = {
  'zh-TW': {
    title: '聖誕禮物盒｜線上送朋友一份聖誕禮物，寫祝福產生專屬連結，免費',
    desc: '免費線上聖誕禮物盒：寫下祝福、挑一份禮物，產生專屬連結傳給朋友。對方打開是飄雪星空裡的 3D 禮盒，點一下蓋子飛起、彩帶煙火炸開，禮物升起、祝福卡展開。不用下載，手機電腦都能拆。',
    ogTitle: '聖誕禮物盒｜送朋友一份會發光的聖誕禮物',
    ogDesc: '寫下祝福、挑一份禮物，產生專屬連結傳給朋友，對方打開就能拆開你的聖誕禮物。',
    h1: '聖誕禮物盒',
    sub: '寫一句祝福，挑一份禮物，產生連結傳給朋友 —— 對方打開就能拆開你的聖誕禮物',
    lblTo: '送給', phTo: '朋友的名字或暱稱', lblFrom: '你的名字', phFrom: '讓對方知道是誰送的',
    lblGift: '挑一份禮物', lblMsg: '祝福語', nextWish: '換一句', lblTheme: '禮盒顏色',
    previewBtn: '先拆開看看', makeBtn: '產生禮物連結', copyBtn: '複製連結', shareBtn: '傳送給…',
    resNote: '可以傳到 LINE、Messenger 或任何聊天軟體；改了祝福要重新產生一次連結。', linkAria: '禮物連結',
    howH2: '怎麼送一份聖誕禮物',
    steps: [
      '填上朋友的名字和你的名字，挑一份禮物：小熊、圍巾、巧克力、熱可可，或者「一整年的好運」。',
      '寫一句祝福，或點「換一句」用現成的聖誕祝福，再選一個禮盒顏色。',
      '點「先拆開看看」自己預覽一遍，滿意了點「產生禮物連結」，複製傳給朋友。',
      '朋友打開連結，會看到飄雪星空裡的 3D 禮盒。點一下，蓋子飛起、彩帶和煙火炸開，禮物升起來，你的祝福卡也跟著展開。',
    ],
    faqH2: '常見問題',
    faq: [
      ['對方需要下載什麼嗎？', '不需要。對方點開連結就能在瀏覽器裡拆禮物，手機和電腦都可以。'],
      ['祝福存在哪裡？別人看得到嗎？', '祝福和禮物寫在連結的 # 後面，不會上傳到我們的伺服器。拿到這個連結的人都能打開，所以只傳給你想送的人。'],
      ['傳出去之後還能改嗎？', '連結本身不能改。改好祝福後重新產生一個連結，再傳一次就好。'],
      ['禮物是真的嗎？', '是一份電子禮物：一個能拆開的 3D 禮盒、你挑的禮物和你寫的祝福卡，不涉及付款和實體商品。'],
    ],
    tapHint: '點一下禮盒，拆開看看', boxAria: '拆開禮物', langs: '語言',
    soundOn: '聲音：開', soundOff: '聲音：關',
    result: '禮物包好了！把連結傳給 {t}：', friend: '朋友', copied: '已複製，快傳給對方吧', emptyMsg: '先寫一句祝福吧',
    shareTitle: '{f}送你一份聖誕禮物', shareText: '點開拆禮物 🎁', someone: '有人',
    oTitleTo: '{f} 給 {t} 送來一份聖誕禮物', oTitleYou: '{f} 給你送來一份聖誕禮物',
    docTitle: '{f}送你一份聖誕禮物 🎁', previewTitle: '預覽：聖誕禮物盒',
    dear: '親愛的 {t}：', dearNone: '親愛的你：', giftLine: '🎁 送你{g}', sign: '—— {f}',
    again: '再拆一次', back: '← 返回修改', mine: '我也送一份',
    gifts: [['泰迪熊', '一隻泰迪熊'], ['圍巾', '一條暖暖的圍巾'], ['巧克力', '一盒巧克力'], ['熱可可', '一杯熱可可'], ['耳機', '一副耳機'], ['鮮花', '一束鮮花'],
      ['遊戲機', '一台遊戲機'], ['好書', '一本好書'], ['聖誕蛋糕', '一個聖誕蛋糕'], ['手錶', '一支手錶'], ['戒指', '一枚戒指'], ['好運', '一整年的好運']],
    wishes: [
      '聖誕快樂！願你新的一年，所求皆如願，所行皆坦途。',
      '平安夜平平安安，聖誕節開開心心，往後的日子都閃閃發光。',
      '今年的雪還沒下，想你的心已經先到了。聖誕快樂！',
      '謝謝你今年一直都在。聖誕快樂，明年也請多多指教。',
      '願你被這個世界溫柔以待，有人陪你看雪，也有人陪你過冬。',
      '給你最好的禮物，是一整年的好運氣。聖誕快樂！',
    ],
    themes: ['經典紅', '松林綠', '冰雪藍', '香檳金'],
  },

  en: {
    title: 'Christmas Gift Box | Send a friend an online Christmas gift with your own message – free',
    desc: 'Free online Christmas gift box: write a message, pick a gift and get a link to send to a friend. They open it to a 3D gift box under falling snow – one tap and the lid flies off, confetti bursts, the gift rises and your card unfolds. No app needed, works on phone and computer.',
    ogTitle: 'Christmas Gift Box | Send a friend a glowing Christmas gift',
    ogDesc: 'Write a message, pick a gift and send the link – your friend opens it and unwraps your Christmas gift.',
    h1: 'Christmas Gift Box',
    sub: 'Write a message, pick a gift and send the link to a friend – they open it and unwrap your Christmas gift',
    lblTo: 'To', phTo: 'Your friend’s name or nickname', lblFrom: 'From', phFrom: 'So they know who sent it',
    lblGift: 'Pick a gift', lblMsg: 'Your message', nextWish: 'Another one', lblTheme: 'Box color',
    previewBtn: 'Unwrap it first', makeBtn: 'Create gift link', copyBtn: 'Copy link', shareBtn: 'Send to…',
    resNote: 'Send it in any chat app. If you change the message, create a new link.', linkAria: 'Gift link',
    howH2: 'How to send a Christmas gift',
    steps: [
      'Fill in your friend’s name and yours, then pick a gift: a teddy bear, a scarf, chocolates, hot cocoa – or a whole year of good luck.',
      'Write a message, or tap “Another one” for a ready-made Christmas wish, then choose a box color.',
      'Tap “Unwrap it first” to preview it yourself. When you are happy, tap “Create gift link” and send it to your friend.',
      'Your friend opens the link and sees a 3D gift box under a starry, snowy sky. One tap and the lid flies off, confetti and fireworks burst, the gift rises and your card unfolds.',
    ],
    faqH2: 'FAQ',
    faq: [
      ['Does my friend need to download anything?', 'No. They just open the link and unwrap the gift in their browser, on a phone or a computer.'],
      ['Where is my message stored? Can others see it?', 'Your message and gift are written into the link after the #, and are never uploaded to our server. Anyone with the link can open it, so only send it to the person it is for.'],
      ['Can I change it after sending?', 'The link itself can’t be changed. Edit your message, create a new link and send that one instead.'],
      ['Is the gift real?', 'It is a digital gift: a 3D box to unwrap, the gift you picked and your card. No payment and no real product involved.'],
    ],
    tapHint: 'Tap the box to unwrap it', boxAria: 'Unwrap the gift', langs: 'Languages',
    soundOn: 'Sound: on', soundOff: 'Sound: off',
    result: 'Your gift is wrapped! Send this link to {t}:', friend: 'your friend', copied: 'Copied – now send it!', emptyMsg: 'Write a message first',
    shareTitle: '{f} sent you a Christmas gift', shareText: 'Tap to unwrap 🎁', someone: 'Someone',
    oTitleTo: '{f} sent {t} a Christmas gift', oTitleYou: '{f} sent you a Christmas gift',
    docTitle: '{f} sent you a Christmas gift 🎁', previewTitle: 'Preview: Christmas Gift Box',
    dear: 'Dear {t},', dearNone: 'Hi there,', giftLine: '🎁 A gift for you: {g}', sign: '– {f}',
    again: 'Unwrap again', back: '← Back to edit', mine: 'Send one too',
    gifts: [['Teddy', 'a teddy bear'], ['Scarf', 'a cozy scarf'], ['Chocolates', 'a box of chocolates'], ['Cocoa', 'a mug of hot cocoa'], ['Headphones', 'a pair of headphones'], ['Flowers', 'a bunch of flowers'],
      ['Console', 'a game console'], ['Book', 'a good book'], ['Cake', 'a Christmas cake'], ['Watch', 'a watch'], ['Ring', 'a ring'], ['Good luck', 'a whole year of good luck']],
    wishes: [
      'Merry Christmas! May the new year bring you everything you wish for.',
      'Wishing you a peaceful Christmas Eve and a joyful Christmas Day.',
      'The snow hasn’t come yet, but my wishes got here first. Merry Christmas!',
      'Thank you for being there this year. Merry Christmas – here’s to the next one!',
      'May the world be gentle with you, and may you have someone to watch the snow with.',
      'The best gift I can give you is a whole year of good luck. Merry Christmas!',
    ],
    themes: ['Classic red', 'Pine green', 'Snow blue', 'Champagne gold'],
  },

  ja: {
    title: 'クリスマスギフトボックス｜メッセージ付きのクリスマスプレゼントをリンクで贈ろう（無料）',
    desc: '無料のオンライン・クリスマスギフトボックス。メッセージを書いてプレゼントを選ぶと、友だちに送れるリンクができます。開くと雪の降る星空に 3D のプレゼント箱。タップするとふたが飛び、紙吹雪と花火がはじけ、プレゼントとメッセージカードが現れます。アプリ不要、スマホでもパソコンでも。',
    ogTitle: 'クリスマスギフトボックス｜光るクリスマスプレゼントを友だちに',
    ogDesc: 'メッセージを書いてプレゼントを選び、リンクを送るだけ。開いた人があなたのプレゼントを開けられます。',
    h1: 'クリスマスギフトボックス',
    sub: 'メッセージを書いてプレゼントを選び、リンクを友だちに送ろう —— 開くとあなたのプレゼントを開けられます',
    lblTo: 'だれに', phTo: '相手の名前やニックネーム', lblFrom: 'あなたの名前', phFrom: 'だれからか分かるように',
    lblGift: 'プレゼントを選ぶ', lblMsg: 'メッセージ', nextWish: 'ほかの文にする', lblTheme: '箱の色',
    previewBtn: '先に開けてみる', makeBtn: 'ギフトリンクを作る', copyBtn: 'リンクをコピー', shareBtn: '送る…',
    resNote: 'LINE などどのチャットアプリにも送れます。メッセージを変えたら、リンクを作り直してください。', linkAria: 'ギフトリンク',
    howH2: 'クリスマスプレゼントの贈り方',
    steps: [
      '相手の名前と自分の名前を入れて、プレゼントを選びます。テディベア、マフラー、チョコレート、ホットココア、それとも「一年分の幸運」？',
      'メッセージを書くか、「ほかの文にする」で用意された文を選び、箱の色を決めます。',
      '「先に開けてみる」で自分で確認し、よければ「ギフトリンクを作る」を押して、リンクを友だちに送ります。',
      '友だちがリンクを開くと、雪の降る星空に 3D のプレゼント箱。タップするとふたが飛び、紙吹雪と花火がはじけ、プレゼントが浮かび上がってメッセージカードが開きます。',
    ],
    faqH2: 'よくある質問',
    faq: [
      ['相手は何かダウンロードする必要がありますか？', 'いいえ。リンクを開けばブラウザでそのまま開けられます。スマホでもパソコンでも大丈夫です。'],
      ['メッセージはどこに保存されますか？ほかの人に見られますか？', 'メッセージとプレゼントはリンクの # のあとに書かれていて、サーバーには送られません。リンクを持っている人ならだれでも開けるので、贈りたい相手にだけ送ってください。'],
      ['送ったあとで変更できますか？', 'リンク自体は変更できません。メッセージを直して新しいリンクを作り、もう一度送ってください。'],
      ['プレゼントは本物ですか？', 'デジタルのプレゼントです。開けられる 3D の箱、選んだプレゼント、あなたのメッセージカードで、支払いや実際の商品はありません。'],
    ],
    tapHint: '箱をタップして開けてみよう', boxAria: 'プレゼントを開ける', langs: '言語',
    soundOn: 'サウンド：オン', soundOff: 'サウンド：オフ',
    result: 'プレゼントの準備ができました！ このリンクを {t} に送ってください：', friend: '友だち', copied: 'コピーしました。送ってあげよう！', emptyMsg: 'まずメッセージを書いてください',
    shareTitle: '{f}からクリスマスプレゼントが届きました', shareText: 'タップして開けてね 🎁', someone: 'だれか',
    oTitleTo: '{f} から {t} へクリスマスプレゼントが届きました', oTitleYou: '{f} からクリスマスプレゼントが届きました',
    docTitle: '{f}からクリスマスプレゼント 🎁', previewTitle: 'プレビュー：クリスマスギフトボックス',
    dear: '{t} へ', dearNone: 'あなたへ', giftLine: '🎁 プレゼント：{g}', sign: '—— {f} より',
    again: 'もう一度開ける', back: '← 編集に戻る', mine: '自分も贈る',
    gifts: [['テディベア', 'テディベア'], ['マフラー', 'あったかいマフラー'], ['チョコ', 'チョコレートの詰め合わせ'], ['ココア', 'ホットココア'], ['ヘッドホン', 'ヘッドホン'], ['花束', '花束'],
      ['ゲーム機', 'ゲーム機'], ['本', 'おすすめの本'], ['ケーキ', 'クリスマスケーキ'], ['腕時計', '腕時計'], ['指輪', '指輪'], ['幸運', '一年分の幸運']],
    wishes: [
      'メリークリスマス！新しい一年が、願いの叶う素敵な年になりますように。',
      '穏やかなイブと、笑顔いっぱいのクリスマスを。',
      '雪はまだだけど、気持ちだけ先に届けます。メリークリスマス！',
      '今年もそばにいてくれてありがとう。来年もよろしくね。',
      'あなたのまわりが、やさしさでいっぱいの冬になりますように。',
      'いちばんのプレゼントは、一年分の幸運。メリークリスマス！',
    ],
    themes: ['クラシックレッド', 'フォレストグリーン', 'スノーブルー', 'シャンパンゴールド'],
  },

  ko: {
    title: '크리스마스 선물 상자｜메시지를 담은 크리스마스 선물을 링크로 보내세요 (무료)',
    desc: '무료 온라인 크리스마스 선물 상자: 메시지를 쓰고 선물을 고르면 친구에게 보낼 링크가 만들어져요. 열면 눈 내리는 별밤에 3D 선물 상자가 나타나고, 누르면 뚜껑이 날아가며 색종이와 불꽃이 터지고 선물과 메시지 카드가 펼쳐집니다. 앱 설치 없이 휴대폰과 컴퓨터에서 모두 열 수 있어요.',
    ogTitle: '크리스마스 선물 상자｜반짝이는 크리스마스 선물을 친구에게',
    ogDesc: '메시지를 쓰고 선물을 고른 뒤 링크만 보내면, 친구가 열어서 당신의 선물을 풀어 볼 수 있어요.',
    h1: '크리스마스 선물 상자',
    sub: '메시지를 쓰고 선물을 골라 링크를 친구에게 보내세요 —— 친구가 열면 당신의 선물을 풀어 볼 수 있어요',
    lblTo: '받는 사람', phTo: '친구 이름이나 별명', lblFrom: '보내는 사람', phFrom: '누가 보냈는지 알 수 있게',
    lblGift: '선물 고르기', lblMsg: '메시지', nextWish: '다른 문구', lblTheme: '상자 색',
    previewBtn: '먼저 열어 보기', makeBtn: '선물 링크 만들기', copyBtn: '링크 복사', shareBtn: '보내기…',
    resNote: '카카오톡 등 어떤 메신저로도 보낼 수 있어요. 메시지를 바꾸면 링크를 다시 만들어 주세요.', linkAria: '선물 링크',
    howH2: '크리스마스 선물 보내는 방법',
    steps: [
      '친구 이름과 내 이름을 쓰고 선물을 고르세요. 곰인형, 목도리, 초콜릿, 핫초코, 아니면 ‘1년치 행운’도 있어요.',
      '메시지를 쓰거나 ‘다른 문구’를 눌러 준비된 크리스마스 인사를 고르고, 상자 색을 정하세요.',
      '‘먼저 열어 보기’로 직접 확인한 뒤 마음에 들면 ‘선물 링크 만들기’를 눌러 친구에게 보내세요.',
      '친구가 링크를 열면 눈 내리는 별밤에 3D 선물 상자가 보여요. 누르면 뚜껑이 날아가고 색종이와 불꽃이 터지며, 선물이 떠오르고 메시지 카드가 펼쳐집니다.',
    ],
    faqH2: '자주 묻는 질문',
    faq: [
      ['받는 사람이 뭔가 설치해야 하나요?', '아니요. 링크를 열면 브라우저에서 바로 선물을 열 수 있어요. 휴대폰과 컴퓨터 모두 가능합니다.'],
      ['메시지는 어디에 저장되나요? 다른 사람이 볼 수 있나요?', '메시지와 선물은 링크의 # 뒤에 담겨 있고 서버로 전송되지 않아요. 링크가 있는 사람은 누구나 열 수 있으니 보내고 싶은 사람에게만 보내세요.'],
      ['보낸 뒤에 수정할 수 있나요?', '링크 자체는 바꿀 수 없어요. 메시지를 고친 뒤 새 링크를 만들어 다시 보내 주세요.'],
      ['진짜 선물인가요?', '디지털 선물이에요. 열어 볼 수 있는 3D 상자, 고른 선물, 직접 쓴 메시지 카드로 결제나 실제 상품은 없습니다.'],
    ],
    tapHint: '상자를 눌러 열어 보세요', boxAria: '선물 열기', langs: '언어',
    soundOn: '소리: 켬', soundOff: '소리: 끔',
    result: '선물 포장 완료! 이 링크를 {t}에게 보내세요:', friend: '친구', copied: '복사했어요. 이제 보내 주세요!', emptyMsg: '먼저 메시지를 써 주세요',
    shareTitle: '{f}의 크리스마스 선물이 도착했어요', shareText: '눌러서 선물을 열어 보세요 🎁', someone: '누군가',
    oTitleTo: '{t}에게 {f}의 크리스마스 선물이 도착했어요', oTitleYou: '{f}의 크리스마스 선물이 도착했어요',
    docTitle: '{f}의 크리스마스 선물 🎁', previewTitle: '미리 보기: 크리스마스 선물 상자',
    dear: '{t}에게', dearNone: '소중한 당신에게', giftLine: '🎁 선물: {g}', sign: '—— {f}',
    again: '다시 열기', back: '← 수정하기', mine: '나도 보내기',
    gifts: [['곰인형', '곰인형'], ['목도리', '따뜻한 목도리'], ['초콜릿', '초콜릿 한 상자'], ['핫초코', '따뜻한 핫초코'], ['헤드폰', '헤드폰'], ['꽃다발', '꽃다발'],
      ['게임기', '게임기'], ['책', '좋은 책 한 권'], ['케이크', '크리스마스 케이크'], ['시계', '손목시계'], ['반지', '반지'], ['행운', '1년치 행운']],
    wishes: [
      '메리 크리스마스! 새해에는 바라는 일 모두 이루어지길 바라요.',
      '평안한 크리스마스이브, 행복한 크리스마스 보내세요.',
      '아직 눈은 안 왔지만, 마음은 먼저 보내요. 메리 크리스마스!',
      '올해도 곁에 있어 줘서 고마워요. 내년에도 잘 부탁해요.',
      '따뜻한 사람들과 함께하는 포근한 겨울 되길 바라요.',
      '최고의 선물은 1년치 행운이에요. 메리 크리스마스!',
    ],
    themes: ['클래식 레드', '소나무 그린', '스노 블루', '샴페인 골드'],
  },

  es: {
    title: 'Caja de regalo de Navidad | Envía un regalo de Navidad online con tu mensaje, gratis',
    desc: 'Caja de regalo de Navidad online y gratis: escribe un mensaje, elige un regalo y obtén un enlace para enviárselo a un amigo. Al abrirlo verá una caja de regalo en 3D bajo la nieve: un toque y la tapa sale volando, estallan confeti y fuegos artificiales, aparece el regalo y se abre tu tarjeta. Sin descargas, en móvil y ordenador.',
    ogTitle: 'Caja de regalo de Navidad | Envía a un amigo un regalo que brilla',
    ogDesc: 'Escribe un mensaje, elige un regalo y envía el enlace: tu amigo lo abre y desenvuelve tu regalo de Navidad.',
    h1: 'Caja de regalo de Navidad',
    sub: 'Escribe un mensaje, elige un regalo y envía el enlace a un amigo: al abrirlo desenvolverá tu regalo de Navidad',
    lblTo: 'Para', phTo: 'Nombre o apodo de tu amigo', lblFrom: 'De', phFrom: 'Para que sepa quién lo envía',
    lblGift: 'Elige un regalo', lblMsg: 'Tu mensaje', nextWish: 'Otro mensaje', lblTheme: 'Color de la caja',
    previewBtn: 'Ábrelo antes tú', makeBtn: 'Crear enlace del regalo', copyBtn: 'Copiar enlace', shareBtn: 'Enviar a…',
    resNote: 'Envíalo por WhatsApp o cualquier app de mensajes. Si cambias el mensaje, crea un enlace nuevo.', linkAria: 'Enlace del regalo',
    howH2: 'Cómo enviar un regalo de Navidad',
    steps: [
      'Escribe el nombre de tu amigo y el tuyo, y elige un regalo: un osito, una bufanda, bombones, chocolate caliente… o un año entero de buena suerte.',
      'Escribe un mensaje o pulsa «Otro mensaje» para usar una felicitación ya escrita, y elige el color de la caja.',
      'Pulsa «Ábrelo antes tú» para verlo primero. Cuando te guste, pulsa «Crear enlace del regalo» y envíaselo a tu amigo.',
      'Tu amigo abre el enlace y ve una caja de regalo en 3D bajo un cielo estrellado con nieve. Con un toque la tapa sale volando, estallan confeti y fuegos artificiales, el regalo sube y se abre tu tarjeta.',
    ],
    faqH2: 'Preguntas frecuentes',
    faq: [
      ['¿Mi amigo tiene que descargar algo?', 'No. Solo abre el enlace y desenvuelve el regalo en el navegador, desde el móvil o el ordenador.'],
      ['¿Dónde se guarda mi mensaje? ¿Lo pueden ver otros?', 'El mensaje y el regalo van escritos en el enlace, después del #, y nunca se suben a nuestro servidor. Cualquiera con el enlace puede abrirlo, así que envíalo solo a quien va dirigido.'],
      ['¿Puedo cambiarlo después de enviarlo?', 'El enlace no se puede modificar. Cambia el mensaje, crea un enlace nuevo y envía ese.'],
      ['¿El regalo es real?', 'Es un regalo digital: una caja en 3D para abrir, el regalo que elegiste y tu tarjeta. No hay pagos ni productos reales.'],
    ],
    tapHint: 'Toca la caja para abrirla', boxAria: 'Abrir el regalo', langs: 'Idiomas',
    soundOn: 'Sonido: sí', soundOff: 'Sonido: no',
    result: '¡Regalo envuelto! Envía este enlace a {t}:', friend: 'tu amigo', copied: 'Copiado. ¡Ahora envíalo!', emptyMsg: 'Escribe primero un mensaje',
    shareTitle: '{f} te ha enviado un regalo de Navidad', shareText: 'Toca para abrirlo 🎁', someone: 'Alguien',
    oTitleTo: '{f} le ha enviado un regalo de Navidad a {t}', oTitleYou: '{f} te ha enviado un regalo de Navidad',
    docTitle: '{f} te ha enviado un regalo de Navidad 🎁', previewTitle: 'Vista previa: Caja de regalo de Navidad',
    dear: '¡Hola, {t}!', dearNone: '¡Hola!', giftLine: '🎁 Tu regalo: {g}', sign: '— {f}',
    again: 'Abrir otra vez', back: '← Volver a editar', mine: 'Enviar uno yo también',
    gifts: [['Osito', 'un osito de peluche'], ['Bufanda', 'una bufanda calentita'], ['Bombones', 'una caja de bombones'], ['Chocolate', 'una taza de chocolate caliente'], ['Auriculares', 'unos auriculares'], ['Flores', 'un ramo de flores'],
      ['Consola', 'una consola'], ['Libro', 'un buen libro'], ['Tarta', 'una tarta de Navidad'], ['Reloj', 'un reloj'], ['Anillo', 'un anillo'], ['Suerte', 'un año entero de buena suerte']],
    wishes: [
      '¡Feliz Navidad! Que el año nuevo te traiga todo lo que deseas.',
      'Te deseo una Nochebuena tranquila y una Navidad llena de alegría.',
      'La nieve todavía no ha llegado, pero mis buenos deseos sí. ¡Feliz Navidad!',
      'Gracias por estar ahí este año. ¡Feliz Navidad y a por el próximo!',
      'Que la vida te trate con cariño y tengas con quien ver caer la nieve.',
      'El mejor regalo que puedo darte es un año entero de buena suerte. ¡Feliz Navidad!',
    ],
    themes: ['Rojo clásico', 'Verde pino', 'Azul nieve', 'Oro champán'],
  },

  pt: {
    title: 'Caixa de presente de Natal | Envie um presente de Natal online com sua mensagem, grátis',
    desc: 'Caixa de presente de Natal online e grátis: escreva uma mensagem, escolha um presente e gere um link para enviar a um amigo. Ao abrir, ele vê uma caixa de presente em 3D sob a neve: um toque e a tampa voa, confete e fogos explodem, o presente sobe e seu cartão se abre. Sem baixar nada, no celular e no computador.',
    ogTitle: 'Caixa de presente de Natal | Envie um presente que brilha',
    ogDesc: 'Escreva uma mensagem, escolha um presente e envie o link: seu amigo abre e desembrulha seu presente de Natal.',
    h1: 'Caixa de presente de Natal',
    sub: 'Escreva uma mensagem, escolha um presente e envie o link para um amigo: ao abrir, ele desembrulha seu presente de Natal',
    lblTo: 'Para', phTo: 'Nome ou apelido do seu amigo', lblFrom: 'De', phFrom: 'Para saber quem enviou',
    lblGift: 'Escolha um presente', lblMsg: 'Sua mensagem', nextWish: 'Outra mensagem', lblTheme: 'Cor da caixa',
    previewBtn: 'Abrir antes', makeBtn: 'Criar link do presente', copyBtn: 'Copiar link', shareBtn: 'Enviar para…',
    resNote: 'Envie pelo WhatsApp ou qualquer app de mensagens. Se mudar a mensagem, crie um novo link.', linkAria: 'Link do presente',
    howH2: 'Como enviar um presente de Natal',
    steps: [
      'Escreva o nome do seu amigo e o seu, e escolha um presente: um ursinho, um cachecol, bombons, chocolate quente… ou um ano inteiro de sorte.',
      'Escreva uma mensagem ou toque em “Outra mensagem” para usar uma pronta, e escolha a cor da caixa.',
      'Toque em “Abrir antes” para ver como fica. Se gostar, toque em “Criar link do presente” e envie ao seu amigo.',
      'Seu amigo abre o link e vê uma caixa de presente em 3D sob um céu estrelado com neve. Com um toque, a tampa voa, confete e fogos explodem, o presente sobe e seu cartão se abre.',
    ],
    faqH2: 'Perguntas frequentes',
    faq: [
      ['Meu amigo precisa baixar alguma coisa?', 'Não. É só abrir o link e desembrulhar o presente no navegador, no celular ou no computador.'],
      ['Onde minha mensagem fica salva? Outras pessoas podem ver?', 'A mensagem e o presente ficam escritos no link, depois do #, e nunca são enviados ao nosso servidor. Qualquer pessoa com o link pode abrir, então envie só para quem vai receber o presente.'],
      ['Posso mudar depois de enviar?', 'O link em si não pode ser alterado. Mude a mensagem, crie um novo link e envie de novo.'],
      ['O presente é de verdade?', 'É um presente digital: uma caixa em 3D para abrir, o presente que você escolheu e o seu cartão. Não há pagamento nem produto real.'],
    ],
    tapHint: 'Toque na caixa para abrir', boxAria: 'Abrir o presente', langs: 'Idiomas',
    soundOn: 'Som: ligado', soundOff: 'Som: desligado',
    result: 'Presente embrulhado! Envie este link para {t}:', friend: 'seu amigo', copied: 'Copiado! Agora é só enviar.', emptyMsg: 'Escreva uma mensagem primeiro',
    shareTitle: '{f} enviou um presente de Natal para você', shareText: 'Toque para abrir 🎁', someone: 'Alguém',
    oTitleTo: '{f} enviou um presente de Natal para {t}', oTitleYou: '{f} enviou um presente de Natal para você',
    docTitle: '{f} enviou um presente de Natal para você 🎁', previewTitle: 'Prévia: Caixa de presente de Natal',
    dear: 'Olá, {t}!', dearNone: 'Olá!', giftLine: '🎁 Seu presente: {g}', sign: '— {f}',
    again: 'Abrir de novo', back: '← Voltar e editar', mine: 'Quero enviar um também',
    gifts: [['Ursinho', 'um ursinho de pelúcia'], ['Cachecol', 'um cachecol quentinho'], ['Bombons', 'uma caixa de bombons'], ['Chocolate', 'uma caneca de chocolate quente'], ['Fones', 'um fone de ouvido'], ['Flores', 'um buquê de flores'],
      ['Videogame', 'um videogame'], ['Livro', 'um bom livro'], ['Bolo', 'um bolo de Natal'], ['Relógio', 'um relógio'], ['Anel', 'um anel'], ['Sorte', 'um ano inteiro de sorte']],
    wishes: [
      'Feliz Natal! Que o ano novo traga tudo o que você deseja.',
      'Desejo uma véspera tranquila e um Natal cheio de alegria.',
      'A neve não vem, mas meus votos chegaram primeiro. Feliz Natal!',
      'Obrigado por estar por perto este ano. Feliz Natal e que venha o próximo!',
      'Que este fim de ano seja cheio de carinho e de boas companhias.',
      'O melhor presente que posso te dar é um ano inteiro de sorte. Feliz Natal!',
    ],
    themes: ['Vermelho clássico', 'Verde pinheiro', 'Azul neve', 'Dourado champanhe'],
  },

  fr: {
    title: 'Boîte cadeau de Noël | Offrez un cadeau de Noël en ligne avec votre message, gratuit',
    desc: 'Boîte cadeau de Noël en ligne et gratuite : écrivez un message, choisissez un cadeau et obtenez un lien à envoyer à un ami. En l’ouvrant, il découvre une boîte cadeau en 3D sous la neige : un toucher et le couvercle s’envole, confettis et feux d’artifice éclatent, le cadeau s’élève et votre carte se déplie. Sans téléchargement, sur mobile et ordinateur.',
    ogTitle: 'Boîte cadeau de Noël | Offrez un cadeau qui brille',
    ogDesc: 'Écrivez un message, choisissez un cadeau et envoyez le lien : votre ami l’ouvre et déballe votre cadeau de Noël.',
    h1: 'Boîte cadeau de Noël',
    sub: 'Écrivez un message, choisissez un cadeau et envoyez le lien à un ami : en l’ouvrant, il déballera votre cadeau de Noël',
    lblTo: 'Pour', phTo: 'Prénom ou surnom de votre ami', lblFrom: 'De la part de', phFrom: 'Pour qu’il sache qui l’envoie',
    lblGift: 'Choisissez un cadeau', lblMsg: 'Votre message', nextWish: 'Un autre message', lblTheme: 'Couleur de la boîte',
    previewBtn: 'L’ouvrir d’abord', makeBtn: 'Créer le lien cadeau', copyBtn: 'Copier le lien', shareBtn: 'Envoyer à…',
    resNote: 'Envoyez-le par n’importe quelle messagerie. Si vous modifiez le message, créez un nouveau lien.', linkAria: 'Lien du cadeau',
    howH2: 'Comment offrir un cadeau de Noël',
    steps: [
      'Indiquez le prénom de votre ami et le vôtre, puis choisissez un cadeau : un ours en peluche, une écharpe, des chocolats, un chocolat chaud… ou une année entière de chance.',
      'Écrivez un message ou appuyez sur « Un autre message » pour un vœu tout prêt, puis choisissez la couleur de la boîte.',
      'Appuyez sur « L’ouvrir d’abord » pour avoir un aperçu. Si cela vous plaît, appuyez sur « Créer le lien cadeau » et envoyez-le à votre ami.',
      'Votre ami ouvre le lien et voit une boîte cadeau en 3D sous un ciel étoilé et enneigé. Un toucher, et le couvercle s’envole, confettis et feux d’artifice éclatent, le cadeau s’élève et votre carte se déplie.',
    ],
    faqH2: 'Questions fréquentes',
    faq: [
      ['Mon ami doit-il télécharger quelque chose ?', 'Non. Il lui suffit d’ouvrir le lien pour déballer le cadeau dans son navigateur, sur mobile ou sur ordinateur.'],
      ['Où mon message est-il enregistré ? D’autres peuvent-ils le voir ?', 'Le message et le cadeau sont inscrits dans le lien, après le #, et ne sont jamais envoyés à notre serveur. Toute personne qui a le lien peut l’ouvrir : envoyez-le seulement à son destinataire.'],
      ['Puis-je le modifier après l’envoi ?', 'Le lien lui-même ne peut pas être modifié. Changez le message, créez un nouveau lien et envoyez-le.'],
      ['Le cadeau est-il réel ?', 'C’est un cadeau numérique : une boîte en 3D à ouvrir, le cadeau que vous avez choisi et votre carte. Aucun paiement ni produit réel.'],
    ],
    tapHint: 'Touchez la boîte pour l’ouvrir', boxAria: 'Ouvrir le cadeau', langs: 'Langues',
    soundOn: 'Son : activé', soundOff: 'Son : coupé',
    result: 'Cadeau emballé ! Envoyez ce lien à {t} :', friend: 'votre ami', copied: 'Copié ! Il ne reste plus qu’à l’envoyer.', emptyMsg: 'Écrivez d’abord un message',
    shareTitle: '{f} vous a envoyé un cadeau de Noël', shareText: 'Touchez pour l’ouvrir 🎁', someone: 'Quelqu’un',
    oTitleTo: '{f} a envoyé un cadeau de Noël à {t}', oTitleYou: '{f} vous a envoyé un cadeau de Noël',
    docTitle: '{f} vous a envoyé un cadeau de Noël 🎁', previewTitle: 'Aperçu : Boîte cadeau de Noël',
    dear: 'Pour {t},', dearNone: 'Pour toi,', giftLine: '🎁 Ton cadeau : {g}', sign: '— {f}',
    again: 'Ouvrir à nouveau', back: '← Revenir modifier', mine: 'J’en envoie un aussi',
    gifts: [['Nounours', 'un ours en peluche'], ['Écharpe', 'une écharpe bien chaude'], ['Chocolats', 'une boîte de chocolats'], ['Chocolat chaud', 'une tasse de chocolat chaud'], ['Casque', 'un casque audio'], ['Fleurs', 'un bouquet de fleurs'],
      ['Console', 'une console de jeux'], ['Livre', 'un bon livre'], ['Bûche', 'une bûche de Noël'], ['Montre', 'une montre'], ['Bague', 'une bague'], ['Chance', 'une année entière de chance']],
    wishes: [
      'Joyeux Noël ! Que la nouvelle année t’apporte tout ce que tu souhaites.',
      'Je te souhaite un réveillon paisible et un Noël plein de joie.',
      'La neige n’est pas encore là, mais mes vœux arrivent les premiers. Joyeux Noël !',
      'Merci d’avoir été là cette année. Joyeux Noël, et vivement la prochaine !',
      'Que cet hiver soit doux, avec quelqu’un pour regarder la neige tomber avec toi.',
      'Le plus beau cadeau que je puisse t’offrir : une année entière de chance. Joyeux Noël !',
    ],
    themes: ['Rouge classique', 'Vert sapin', 'Bleu neige', 'Or champagne'],
  },

  de: {
    title: 'Weihnachtsgeschenkbox | Online ein Weihnachtsgeschenk mit eigener Nachricht verschicken, kostenlos',
    desc: 'Kostenlose Online-Weihnachtsgeschenkbox: Nachricht schreiben, Geschenk aussuchen und einen Link erstellen, den du einem Freund schickst. Beim Öffnen erscheint eine 3D-Geschenkbox im Schneegestöber – ein Tipp, und der Deckel fliegt davon, Konfetti und Feuerwerk explodieren, das Geschenk steigt auf und deine Karte klappt auf. Ohne Download, auf Handy und Computer.',
    ogTitle: 'Weihnachtsgeschenkbox | Schick ein leuchtendes Weihnachtsgeschenk',
    ogDesc: 'Nachricht schreiben, Geschenk aussuchen, Link verschicken – dein Freund öffnet ihn und packt dein Weihnachtsgeschenk aus.',
    h1: 'Weihnachtsgeschenkbox',
    sub: 'Schreib eine Nachricht, such ein Geschenk aus und schick den Link an einen Freund – beim Öffnen packt er dein Weihnachtsgeschenk aus',
    lblTo: 'Für', phTo: 'Name oder Spitzname', lblFrom: 'Von', phFrom: 'Damit man weiß, von wem es ist',
    lblGift: 'Geschenk aussuchen', lblMsg: 'Deine Nachricht', nextWish: 'Andere Nachricht', lblTheme: 'Farbe der Box',
    previewBtn: 'Erst selbst auspacken', makeBtn: 'Geschenk-Link erstellen', copyBtn: 'Link kopieren', shareBtn: 'Senden an…',
    resNote: 'Verschick ihn per WhatsApp oder in jeder anderen Chat-App. Wenn du die Nachricht änderst, erstelle einen neuen Link.', linkAria: 'Geschenk-Link',
    howH2: 'So verschickst du ein Weihnachtsgeschenk',
    steps: [
      'Trag den Namen deines Freundes und deinen eigenen ein und such ein Geschenk aus: einen Teddy, einen Schal, Pralinen, heiße Schokolade – oder ein ganzes Jahr voller Glück.',
      'Schreib eine Nachricht oder tippe auf „Andere Nachricht“ für einen fertigen Weihnachtsgruß, und wähl die Farbe der Box.',
      'Tippe auf „Erst selbst auspacken“ für eine Vorschau. Gefällt es dir, tippe auf „Geschenk-Link erstellen“ und schick den Link ab.',
      'Dein Freund öffnet den Link und sieht eine 3D-Geschenkbox unter einem verschneiten Sternenhimmel. Ein Tipp, und der Deckel fliegt davon, Konfetti und Feuerwerk explodieren, das Geschenk steigt auf und deine Karte klappt auf.',
    ],
    faqH2: 'Häufige Fragen',
    faq: [
      ['Muss der Empfänger etwas herunterladen?', 'Nein. Er öffnet einfach den Link und packt das Geschenk im Browser aus – auf dem Handy oder am Computer.'],
      ['Wo wird meine Nachricht gespeichert? Können andere sie sehen?', 'Nachricht und Geschenk stehen im Link hinter dem # und werden nie an unseren Server geschickt. Jeder mit dem Link kann ihn öffnen – schick ihn also nur an die Person, für die er gedacht ist.'],
      ['Kann ich es nach dem Verschicken ändern?', 'Der Link selbst lässt sich nicht ändern. Pass die Nachricht an, erstelle einen neuen Link und schick diesen.'],
      ['Ist das Geschenk echt?', 'Es ist ein digitales Geschenk: eine 3D-Box zum Auspacken, das ausgesuchte Geschenk und deine Karte. Keine Zahlung, kein echtes Produkt.'],
    ],
    tapHint: 'Tippe auf die Box, um sie zu öffnen', boxAria: 'Geschenk öffnen', langs: 'Sprachen',
    soundOn: 'Ton: an', soundOff: 'Ton: aus',
    result: 'Geschenk verpackt! Schick diesen Link an {t}:', friend: 'deinen Freund', copied: 'Kopiert – jetzt nur noch verschicken!', emptyMsg: 'Schreib zuerst eine Nachricht',
    shareTitle: '{f} hat dir ein Weihnachtsgeschenk geschickt', shareText: 'Tippen zum Auspacken 🎁', someone: 'Jemand',
    oTitleTo: '{f} hat {t} ein Weihnachtsgeschenk geschickt', oTitleYou: '{f} hat dir ein Weihnachtsgeschenk geschickt',
    docTitle: '{f} hat dir ein Weihnachtsgeschenk geschickt 🎁', previewTitle: 'Vorschau: Weihnachtsgeschenkbox',
    dear: 'Hallo {t},', dearNone: 'Hallo du,', giftLine: '🎁 Dein Geschenk: {g}', sign: '– {f}',
    again: 'Noch einmal auspacken', back: '← Zurück zum Bearbeiten', mine: 'Selbst eins verschicken',
    gifts: [['Teddy', 'ein Teddybär'], ['Schal', 'ein kuscheliger Schal'], ['Pralinen', 'eine Schachtel Pralinen'], ['Kakao', 'eine Tasse heiße Schokolade'], ['Kopfhörer', 'Kopfhörer'], ['Blumen', 'ein Blumenstrauß'],
      ['Konsole', 'eine Spielkonsole'], ['Buch', 'ein gutes Buch'], ['Stollen', 'ein Christstollen'], ['Uhr', 'eine Armbanduhr'], ['Ring', 'ein Ring'], ['Glück', 'ein ganzes Jahr voller Glück']],
    wishes: [
      'Frohe Weihnachten! Möge dir das neue Jahr alles bringen, was du dir wünschst.',
      'Ich wünsche dir einen ruhigen Heiligabend und ein fröhliches Weihnachtsfest.',
      'Der Schnee ist noch nicht da, aber meine Wünsche schon. Frohe Weihnachten!',
      'Danke, dass du dieses Jahr für mich da warst. Frohe Weihnachten – auf das nächste Jahr!',
      'Ich wünsche dir einen warmen Winter mit lieben Menschen an deiner Seite.',
      'Das schönste Geschenk für dich: ein ganzes Jahr voller Glück. Frohe Weihnachten!',
    ],
    themes: ['Klassisch Rot', 'Tannengrün', 'Schneeblau', 'Champagnergold'],
  },

  ru: {
    title: 'Подарок на Рождество и Новый год | Отправьте другу онлайн-подарок с поздравлением, бесплатно',
    desc: 'Бесплатная онлайн-коробка с подарком: напишите поздравление, выберите подарок и получите ссылку для друга. Открыв её, он увидит 3D-коробку под снегопадом — одно касание, и крышка взлетает, вспыхивают конфетти и салют, подарок поднимается, а открытка раскрывается. Без скачивания, на телефоне и компьютере.',
    ogTitle: 'Подарок на Рождество и Новый год | Отправьте другу сияющий подарок',
    ogDesc: 'Напишите поздравление, выберите подарок и отправьте ссылку — друг откроет её и распакует ваш подарок.',
    h1: 'Подарок на Рождество и Новый год',
    sub: 'Напишите поздравление, выберите подарок и отправьте ссылку другу — открыв её, он распакует ваш подарок',
    lblTo: 'Кому', phTo: 'Имя или прозвище друга', lblFrom: 'От кого', phFrom: 'Чтобы было понятно, от кого подарок',
    lblGift: 'Выберите подарок', lblMsg: 'Поздравление', nextWish: 'Другое поздравление', lblTheme: 'Цвет коробки',
    previewBtn: 'Сначала открыть самому', makeBtn: 'Создать ссылку на подарок', copyBtn: 'Скопировать ссылку', shareBtn: 'Отправить…',
    resNote: 'Отправьте её в Telegram, WhatsApp или любом мессенджере. Если измените поздравление, создайте новую ссылку.', linkAria: 'Ссылка на подарок',
    howH2: 'Как отправить подарок',
    steps: [
      'Впишите имя друга и своё, затем выберите подарок: плюшевого мишку, шарф, конфеты, горячий шоколад — или целый год удачи.',
      'Напишите поздравление или нажмите «Другое поздравление», чтобы взять готовое, и выберите цвет коробки.',
      'Нажмите «Сначала открыть самому», чтобы посмотреть, как всё выглядит. Если нравится, нажмите «Создать ссылку на подарок» и отправьте её другу.',
      'Друг открывает ссылку и видит 3D-коробку под звёздным небом и снегопадом. Одно касание — крышка взлетает, вспыхивают конфетти и салют, подарок поднимается, а ваша открытка раскрывается.',
    ],
    faqH2: 'Частые вопросы',
    faq: [
      ['Другу нужно что-то скачивать?', 'Нет. Достаточно открыть ссылку — подарок распакуется прямо в браузере, на телефоне или компьютере.'],
      ['Где хранится поздравление? Его могут увидеть другие?', 'Поздравление и подарок записаны в самой ссылке после знака # и никогда не отправляются на наш сервер. Открыть её может любой, у кого она есть, поэтому отправляйте её только тому, кому предназначен подарок.'],
      ['Можно ли изменить подарок после отправки?', 'Саму ссылку изменить нельзя. Исправьте поздравление, создайте новую ссылку и отправьте её.'],
      ['Подарок настоящий?', 'Это цифровой подарок: 3D-коробка, которую можно открыть, выбранный подарок и ваша открытка. Никаких оплат и реальных товаров.'],
    ],
    tapHint: 'Нажмите на коробку, чтобы открыть', boxAria: 'Открыть подарок', langs: 'Языки',
    soundOn: 'Звук: вкл', soundOff: 'Звук: выкл',
    // имя без склонений: русские падежи шаблоном не подставить, поэтому фразы построены так, чтобы имя стояло в именительном падеже
    result: 'Подарок упакован! Отправьте эту ссылку получателю:', friend: 'друг', copied: 'Скопировано — осталось отправить!', emptyMsg: 'Сначала напишите поздравление',
    shareTitle: '{f} дарит вам подарок', shareText: 'Нажмите, чтобы открыть 🎁', someone: 'Кто-то',
    oTitleTo: '{t}, {f} дарит вам подарок', oTitleYou: '{f} дарит вам подарок',
    docTitle: '{f} дарит вам подарок 🎁', previewTitle: 'Предпросмотр подарка',
    dear: 'Привет, {t}!', dearNone: 'Привет!', giftLine: '🎁 Твой подарок: {g}', sign: '— {f}',
    again: 'Открыть ещё раз', back: '← Вернуться к редактированию', mine: 'Отправить свой подарок',
    gifts: [['Мишка', 'плюшевый мишка'], ['Шарф', 'тёплый шарф'], ['Конфеты', 'коробка конфет'], ['Какао', 'чашка горячего шоколада'], ['Наушники', 'наушники'], ['Цветы', 'букет цветов'],
      ['Приставка', 'игровая приставка'], ['Книга', 'хорошая книга'], ['Торт', 'праздничный торт'], ['Часы', 'часы'], ['Кольцо', 'кольцо'], ['Удача', 'целый год удачи']],
    wishes: [
      'С Рождеством и Новым годом! Пусть сбудется всё, что ты загадаешь.',
      'Тёплого и спокойного праздника, а в новом году — только хорошего.',
      'Снег ещё не выпал, а мои поздравления уже здесь. С праздником!',
      'Спасибо, что ты рядом. С праздником — и до встречи в новом году!',
      'Пусть зима будет уютной, а рядом будут любимые люди.',
      'Мой лучший подарок тебе — целый год удачи. С Новым годом!',
    ],
    themes: ['Классический красный', 'Еловый зелёный', 'Снежно-синий', 'Золотое шампанское'],
  },
}
