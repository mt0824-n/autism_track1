;(function () {
  'use strict'
  window.i18n = window.i18n || {}

  /* ── Supported locales ─────────────────────────────────── */
  window.i18n.LOCALES = ['en', 'zh-TW']
  window.i18n.currentLocale = 'en'

  /* ── Translation dictionary ────────────────────────────── */
  window.i18n.dict = {

    /* ---- Brand / Meta ------------------------------------ */
    brandName:        { en: 'StoryPath',           'zh-TW': '故事旅程' },
    brandTag:         { en: 'Calm School Quests',  'zh-TW': '校園冷靜任務' },

    /* ---- Menu -------------------------------------------- */
    menuTitle:        { en: 'Choose a quest',      'zh-TW': '選擇任務' },
    menuBlurb: {
      en:    'Play gentle school adventures. Read each beat, pick a plan, collect calm stars — a Social Story game that feels like a real quest.',
      'zh-TW': '體驗溫和的校園冒險。閱讀每一段故事、選擇計畫、收集冷靜星星——一款真實感十足的社交故事遊戲。'
    },
    pitch: {
      en:    'StoryPath turns Social Stories into short playable quests for autistic students: one calm beat at a time, kind choices, repair paths—not fail screens—and an educator log for caregivers and teachers.',
      'zh-TW': '故事旅程將社交故事轉化為適合自閉症學生的短小可玩任務：每次一個冷靜節拍、善意選擇、修復路徑——而非失敗畫面——並附有家長與教師日誌。'
    },

    /* ---- Buttons ----------------------------------------- */
    next:             { en: 'Next',                'zh-TW': '下一步' },
    start:            { en: 'Start',               'zh-TW': '開始' },
    startHint:        { en: 'One click — walk campus, talk, and try ★ quests.', 'zh-TW': '一鍵啟動——漫步校園、對話互動，挑戰 ★ 任務。' },
    playAgain:        { en: 'Play again',          'zh-TW': '再玩一次' },
    allStories:       { en: 'Quest map',           'zh-TW': '任務地圖' },
    viewEducator:     { en: 'Educator log',        'zh-TW': '教師日誌' },

    /* ---- Game Status ------------------------------------- */
    storyComplete:    { en: 'Quest clear!',        'zh-TW': '任務完成！' },
    decision:         { en: 'Your move',           'zh-TW': '輪到你了' },
    selfCoaching:     { en: 'Self-coaching',       'zh-TW': '自我引導' },
    helpfulPlan:      { en: 'Helpful plan',        'zh-TW': '有效計畫' },
    anotherTry:       { en: 'Another try',         'zh-TW': '再試一次' },
    hint:             { en: 'One idea at a time',  'zh-TW': '一次一個想法' },

    /* ---- Educator Panel ---------------------------------- */
    educatorTitle:    { en: 'Educator review',     'zh-TW': '教師複查' },
    educatorBlurb:    { en: 'See which plans a student explored. Data stays in this browser only.', 'zh-TW': '查看學生探索了哪些計畫。數據僅保留在此瀏覽器中。' },
    clearLogs:        { en: 'Clear local logs',    'zh-TW': '清除本地記錄' },
    recentSessions:   { en: 'Recent sessions',     'zh-TW': '最近的學習記錄' },

    /* ---- Rules Panel ------------------------------------- */
    rulesTitle:       { en: 'How StoryPath works', 'zh-TW': '故事旅程如何運作' },
    footnote: {
      en:    'Agent Creativity Hackathon · CodeBuddy (Tencent). Social Stories™ is a trademark of Carol Gray; educational demo only.',
      'zh-TW': '代理創意黑客松 · 騰訊 CodeBuddy 賽道。Social Stories™ 為 Carol Gray 的商標；僅供教育示範使用。'
    },

    /* ---- Navigation -------------------------------------- */
    navPlay:          { en: 'Play',                'zh-TW': '遊戲' },
    navEducator:      { en: 'Educator',            'zh-TW': '教師' },
    navRules:         { en: 'Rules',               'zh-TW': '規則' },

    /* ---- Pause Overlay ----------------------------------- */
    pausedTitle:      { en: 'Paused',              'zh-TW': '已暫停' },
    pausedBlurb:      { en: 'Take a breath. The story is waiting.', 'zh-TW': '深呼吸一下，故事在等你。' },
    resume:           { en: 'Resume',              'zh-TW': '繼續' },
    missions:         { en: 'Missions',            'zh-TW': '任務列表' },

    /* ---- Complete Screen --------------------------------- */
    replayQuest:      { en: 'Replay this quest',   'zh-TW': '重玩此任務' },
    tryOtherPath:     { en: 'Try the other path',  'zh-TW': '嘗試另一條路徑' },
    backToCampus:     { en: 'Back to campus',      'zh-TW': '回到校園' },

    /* ---- Educator Screen --------------------------------- */
    eduClose:         { en: '← Close',             'zh-TW': '← 關閉' },
    sessionCounts:    { en: 'Session counts (local device only)', 'zh-TW': '學習次數（僅限本裝置）' },
    studiedFinds:     { en: 'Studied finds',        'zh-TW': '已學習的發現' },
    noSessions:       { en: 'No sessions logged.', 'zh-TW': '尚無學習記錄。' },
    clearConfirm:     { en: 'Clear all local educator logs?', 'zh-TW': '確定要清除所有本地教師記錄嗎？' },

    /* ---- Rules Screen ------------------------------------ */
    backMissions:     { en: '← Missions',          'zh-TW': '← 任務' },
    rulesHow:         { en: 'How this adventure works', 'zh-TW': '這個冒險如何運作' },
    rulesHowBody: {
      en:    'Read the story one beat at a time. When a choice appears, pick a plan. Helpful plans earn calm stars. Every finished path earns a story star — alternate paths use a repair ending, never a fail screen.',
      'zh-TW': '每次閱讀一段故事，出現選擇時選擇計畫。有效計畫可獲得冷靜星星。每條完成的路徑均可獲得故事星星——替代路徑使用修復結局，絕不出現失敗畫面。'
    },
    rulesSocial:      { en: 'Social Story rules',  'zh-TW': '社交故事規則' },

    /* ---- In-Game UI -------------------------------------- */
    questMap:         { en: 'Quest map',            'zh-TW': '任務地圖' },
    skipReveal:       { en: 'Skip ▸',               'zh-TW': '跳過 ▸' },
    tapGlow:          { en: 'Tap the glow ▸',       'zh-TW': '點擊光點 ▸' },
    tapContinue:      { en: 'Tap to continue',      'zh-TW': '點擊繼續' },
    talkHero:         { en: 'Talk to hero',         'zh-TW': '與主角對話' },
    feelingsCheck:    { en: 'Feelings check',       'zh-TW': '感受確認' },
    feelingsGroup:    { en: 'How does the hero feel?', 'zh-TW': '主角感受如何？' },
    feelingCalm:      { en: 'Calm',                 'zh-TW': '冷靜' },
    feelingWorried:   { en: 'Worried',              'zh-TW': '擔心' },
    feelingBrave:     { en: 'Brave',                'zh-TW': '勇敢' },
    yourName:         { en: 'Your name',            'zh-TW': '你的名字' },
    heroNamePlaceholder: { en: 'Hero name (optional)', 'zh-TW': '英雄名稱（選填）' },
    outfitTint:       { en: 'Outfit tint',          'zh-TW': '服裝顏色' },
    sensoryComfort:   { en: 'Sensory comfort',      'zh-TW': '感官舒適設置' },
    motionLabel:      { en: 'Motion',               'zh-TW': '動效' },
    soundLabel:       { en: 'Sound',                'zh-TW': '聲音' },
    contrastLabel:    { en: 'Contrast',             'zh-TW': '對比度' },
    motionFull:       { en: 'Full',                 'zh-TW': '完整' },
    motionGentle:     { en: 'Gentle',               'zh-TW': '輕柔' },
    motionStill:      { en: 'Still',                'zh-TW': '靜止' },
    soundOn:          { en: 'On',                   'zh-TW': '開啟' },
    soundAmbience:    { en: 'Ambience',             'zh-TW': '環境音' },
    soundOff:         { en: 'Off',                  'zh-TW': '關閉' },
    contrastStandard: { en: 'Standard',             'zh-TW': '標準' },
    contrastHigh:     { en: 'High',                 'zh-TW': '高對比' },
    contrastSoft:     { en: 'Soft',                 'zh-TW': '柔和' },
    questJourney:     { en: 'Quest journey',        'zh-TW': '任務旅程' },
    chooseHero:       { en: 'Choose your hero',     'zh-TW': '選擇你的英雄' },
    jumpQuest:        { en: 'Or jump into a quest', 'zh-TW': '或直接進入任務' },
    questNumber:      { en: 'Quest ',               'zh-TW': '任務 ' },
    playBtn:          { en: '▶ Play',               'zh-TW': '▶ 開始' },
    hintKeys:         { en: 'Enter/Space next · Esc pause · 1 / 2 choose · tap hero / friends in-game', 'zh-TW': 'Enter/Space 繼續 · Esc 暫停 · 1/2 選擇 · 遊戲中點擊英雄/朋友' },

    /* ---- Explore Screen ---------------------------------- */
    campusExplore:    { en: 'Campus explore',       'zh-TW': '校園探索' },
    walkTalkDiscover: { en: 'Walk · Talk · Discover', 'zh-TW': '行走 · 對話 · 探索' },
    exploreObjective: { en: 'Explore · Find sparkles · Talk to friends', 'zh-TW': '探索 · 尋找閃光 · 與朋友交流' },
    exploreSub:       { en: 'Walk, talk, and follow colored paths. Press E near a glow.', 'zh-TW': '行走、對話，沿彩色路徑前進。靠近光點時按 E。' },
    comfortSettings:  { en: '⚙ Comfort',           'zh-TW': '⚙ 舒適設置' },
    helpBtn:          { en: '? Help',               'zh-TW': '? 幫助' },
    muteBtn:          { en: '🔇 Muted',             'zh-TW': '🔇 已靜音' },
    unmuteBtn:        { en: '🔊 Mute',              'zh-TW': '🔊 靜音' },
    findsList:        { en: 'Finds log',            'zh-TW': '收集記錄' },
    findsStudied:     { en: ' finds studied',       'zh-TW': ' 項發現已學習' },
    howToExplore:     { en: 'How to explore',       'zh-TW': '如何探索' },
    howToExploreBody: {
      en:    'WASD / arrows / click to walk · Walk up to a glow · Press E to Talk / Study / Enter / Rest · Colored paths lead to buildings · No timers or fail screens.',
      'zh-TW': 'WASD / 方向鍵 / 點擊移動 · 走近光點 · 按 E 對話/學習/進入/休息 · 彩色路徑通往建築 · 無計時器或失敗畫面。'
    },
    comfortTitle:     { en: 'Comfort',              'zh-TW': '舒適設置' },
    muteSound:        { en: 'Mute sound',           'zh-TW': '靜音' },
    reduceMotion:     { en: 'Reduce motion',        'zh-TW': '減少動效' },
    calmVisuals:      { en: 'Calm visuals',         'zh-TW': '平靜視覺' },
    simplifyUI:       { en: 'Simplify UI',          'zh-TW': '簡化介面' },
    realPhotos:       { en: 'Real photos',          'zh-TW': '真實照片' },
    repeatTutorial:   { en: 'Repeat tutorial',      'zh-TW': '重複教學' },
    closeBtn:         { en: 'Close',                'zh-TW': '關閉' },
    scheduleLabel:    { en: 'Schedule',             'zh-TW': '時間表' },
    educatorHold:     { en: 'Educator (hold)',      'zh-TW': '教師（長按）' },
    tutSkip:          { en: 'Skip',                 'zh-TW': '跳過' },
    startingQuest:    { en: 'Starting quest',       'zh-TW': '任務開始' },
    takeBreath:       { en: 'Take a calm breath…',  'zh-TW': '深呼吸一下……' },

    /* ---- Language Toggle --------------------------------- */
    langToggle:       { en: '繁中',                'zh-TW': 'EN' },
    langToggleTitle:  { en: 'Switch to Traditional Chinese', 'zh-TW': '切換至英文' },

    /* ---- Study card / explore verbs ---------------------- */
    studyCard:        { en: 'Study card',          'zh-TW': '學習卡' },
    studyMeaning:     { en: 'Meaning',             'zh-TW': '意思' },
    studyWhy:         { en: 'Why',                 'zh-TW': '原因' },
    studyTry:         { en: 'Try',                 'zh-TW': '試試' },
    studyFeeling:     { en: 'Feeling',             'zh-TW': '感受' },
    studyGotIt:       { en: 'Got it — keep exploring', 'zh-TW': '明白了——繼續探索' },
    verbStudy:        { en: 'Study',               'zh-TW': '學習' },
    verbTalk:         { en: 'Talk',                'zh-TW': '對話' },
    verbLook:         { en: 'Look',                'zh-TW': '看看' },
    verbPlay:         { en: 'Play',                'zh-TW': '玩玩' },
    verbRead:         { en: 'Read',                'zh-TW': '閱讀' },
    verbSit:          { en: 'Sit',                 'zh-TW': '坐下' },
    verbRest:         { en: 'Rest',                'zh-TW': '休息' },
    verbEnter:        { en: 'Enter',               'zh-TW': '進入' },
    verbPet:          { en: 'Pet',                 'zh-TW': '摸摸' },
    verbDoodle:       { en: 'Doodle',              'zh-TW': '塗鴉' },
    verbLeave:        { en: 'Leave',               'zh-TW': '離開' },
    verbNext:         { en: 'Next',                'zh-TW': '下一句' },
    verbBye:          { en: 'Bye',                 'zh-TW': '再見' },
    verbInteract:     { en: 'Interact',            'zh-TW': '互動' },
    talkToPrefix:     { en: 'Talk to ',            'zh-TW': '與' },
    talkToSuffix:     { en: '',                    'zh-TW': '對話' },
    schedDrill:       { en: 'Drill',               'zh-TW': '演習' },
    schedLunch:       { en: 'Lunch',               'zh-TW': '午餐' },
    schedHelp:        { en: 'Help',                'zh-TW': '求助' },
    threeJsChip:      { en: 'Three.js',            'zh-TW': '立體校園' },
    tutWalk:          { en: 'Use WASD or the arrows to walk.', 'zh-TW': '用 WASD 或方向鍵走路。' },
    tutGlow:          { en: 'Walk up to a glowing object and press E.', 'zh-TW': '走到發光物件旁邊，然後按 E。' },
    tutPath:          { en: 'Follow a colored path toward a building (try gold toward Main Hall).', 'zh-TW': '沿彩色路徑走向建築物（金色路徑通往正門大廳）。' },
    dialogueAsk:      { en: 'What would you like to do?', 'zh-TW': '想先做哪一件事？' },
    dialogueNext:     { en: 'What next?',          'zh-TW': '接下來呢？' },
    toastDog:         { en: 'The dog wags its tail!', 'zh-TW': '小狗搖了搖尾巴！' },
    toastCat:         { en: 'The cat blinks slowly. Soft hello.', 'zh-TW': '貓咪慢慢眨眼睛。輕輕打個招呼。' },
    toastDuck:        { en: 'The duck paddles once. Quack!', 'zh-TW': '鴨子划了一下水。嘎！' },
    toastBird:        { en: 'The bird flutters, then settles.', 'zh-TW': '小鳥拍了拍翅膀，然後停下來。' },
    animalDog:        { en: 'Dog',                 'zh-TW': '狗' },
    animalCat:        { en: 'Cat',                 'zh-TW': '貓' },
    animalDuck:       { en: 'Duck',                'zh-TW': '鴨' },
    animalBird:       { en: 'Bird',                'zh-TW': '鳥' },
    restToast:        { en: 'Take a calm moment.', 'zh-TW': '先安靜一下。' },
    difficultyEasy:   { en: 'Easy',                'zh-TW': '容易' },
    minutes4:         { en: '4 min',               'zh-TW': '4 分鐘' },
    titleBadge:       { en: 'PEGI-friendly · Ages school+', 'zh-TW': '適合校園年齡 · 溫和內容' },
    rulesType:        { en: 'Descriptive / Perspective / Coaching / Affirmative sentence types', 'zh-TW': '描述句／觀點句／引導句／肯定句' },
    rulesRating:      { en: 'Story Rating ≥ 4 · max one coaching line per path', 'zh-TW': '故事評分 ≥ 4 · 每條路徑最多一句引導' },
    rulesPerson:      { en: 'First/third person only — no “you” commands', 'zh-TW': '只用第一或第三人稱——不用命令式的「你」' },
    beatLabel:        { en: 'Beat ',               'zh-TW': '節拍 ' },
    finishConversation: { en: 'Finish conversation', 'zh-TW': '結束對話' },
    nextDialogueLine: { en: 'Next dialogue line',  'zh-TW': '下一句對話' },
    leaveCalmStation: { en: 'Leave calm station',  'zh-TW': '離開平靜站' },
    calmSpot:         { en: 'Calm spot',           'zh-TW': '平靜角落' },
    toastWalkCloser:  { en: 'Walk closer to a sparkle, friend, or door.', 'zh-TW': '再走近一點閃光、朋友或門口。' },
    toastCalmSpot:    { en: 'This is a calm spot.', 'zh-TW': '這裡是平靜的地方。' },
    confirmRest:      { en: '✓ Rest',              'zh-TW': '✓ 休息' },
    confirmTalkE:     { en: '✓ Press E · Talk',    'zh-TW': '✓ 按 E · 對話' },
    confirmFindPrefix:{ en: '✓ +1 Find · ',        'zh-TW': '✓ +1 發現 · ' },
    confirmStudyPrefix:{ en: '✓ Study · ',         'zh-TW': '✓ 學習 · ' },
    confirmTalkedPrefix:{ en: '✓ Talked with ',    'zh-TW': '✓ 已和 ' },
    confirmTalkedSuffix:{ en: '',                  'zh-TW': ' 對話' },
    confirmNewChatPrefix:{ en: 'New chat unlocked with ', 'zh-TW': '和 ' },
    confirmNewChatSuffix:{ en: '',                 'zh-TW': ' 解鎖了新對話' },
    animalFriend:     { en: 'Animal friend',       'zh-TW': '動物朋友' },
    niceDetail:       { en: 'Nice detail.',        'zh-TW': '這個細節很溫柔。' },
    friendWord:       { en: 'friend',              'zh-TW': '朋友' },
    closingFallback:  { en: 'Now I know a calm plan for this moment.', 'zh-TW': '我現在知道這個時刻的平靜計畫。' },
    helloFallback:    { en: 'Hello.',              'zh-TW': '你好。' },
    signHall:         { en: 'MAIN HALL',           'zh-TW': '正門大廳' },
    signLibrary:      { en: 'LIBRARY',             'zh-TW': '圖書館' },
    signCafeteria:    { en: 'CAFETERIA',           'zh-TW': '食堂' },
    signClassrooms:   { en: 'CLASSROOMS',          'zh-TW': '課室' },
    signBasketball:   { en: 'BASKETBALL COURT',    'zh-TW': '籃球場' },
    signFootball:     { en: 'FOOTBALL PITCH',      'zh-TW': '足球場' },
    signVolleyball:   { en: 'VOLLEYBALL COURT',    'zh-TW': '排球場' },
    signSoftee:       { en: 'ICE CREAM',           'zh-TW': '雪糕' },
    optionalLook:     { en: 'Optional look',       'zh-TW': '可看一看' },
    noChoicesPlay:    { en: 'No choices in this play.', 'zh-TW': '這次遊戲還沒有選擇。' }
  }

  var LOCALE_KEY = 'storypath-locale'

  function readSavedLocale() {
    try {
      var saved = localStorage.getItem(LOCALE_KEY)
      if (saved && window.i18n.LOCALES.indexOf(saved) >= 0) return saved
    } catch (err) {}
    return 'en'
  }

  window.i18n.currentLocale = readSavedLocale()
  if (typeof document !== 'undefined' && document.documentElement) {
    document.documentElement.lang = window.i18n.currentLocale
  }

  window.i18n.isZh = function () {
    return window.i18n.currentLocale === 'zh-TW'
  }

  /**
   * t(key) — Return the string for the current locale.
   * Falls back to English if the key is missing for the locale.
   */
  window.i18n.t = function (key) {
    var entry = window.i18n.dict[key]
    if (!entry) return key
    return entry[window.i18n.currentLocale] || entry['en'] || key
  }

  window.i18n.verb = function (english) {
    var map = {
      Study: 'verbStudy',
      Talk: 'verbTalk',
      Look: 'verbLook',
      Play: 'verbPlay',
      Read: 'verbRead',
      Sit: 'verbSit',
      Rest: 'verbRest',
      Enter: 'verbEnter',
      Pet: 'verbPet',
      Doodle: 'verbDoodle',
      Leave: 'verbLeave',
      Next: 'verbNext',
      Bye: 'verbBye',
      Interact: 'verbInteract'
    }
    var key = map[english]
    return key ? window.i18n.t(key) : english
  }

  /**
   * Overlay Traditional Chinese fields onto a campus entity (feature/animal/pickup/door).
   */
  window.i18n.localizeEntity = function (entity) {
    if (!entity) return entity
    if (!window.i18n.isZh()) return entity
    var pack =
      window.i18n.game &&
      window.i18n.game.entities &&
      window.i18n.game.entities[entity.id]
    if (!pack) return entity
    var out = {}
    for (var k in entity) {
      if (entity.hasOwnProperty(k)) out[k] = entity[k]
    }
    var fields = ['label', 'place', 'quote', 'photoCaption', 'blurb', 'verb', 'fact', 'restMessage']
    for (var i = 0; i < fields.length; i++) {
      var f = fields[i]
      if (pack[f]) out[f] = pack[f]
    }
    if (pack.study && entity.study) {
      out.study = {
        meaning: pack.study.meaning || entity.study.meaning,
        why: pack.study.why || entity.study.why,
        try: pack.study.try || entity.study.try,
        feeling: pack.study.feeling || entity.study.feeling
      }
    }
    if (pack.lines) out.lines = pack.lines
    if (pack.photos && entity.photos) {
      out.photos = []
      for (var p = 0; p < entity.photos.length; p++) {
        var src = entity.photos[p]
        var item = typeof src === 'string' ? { src: src, caption: '' } : {
          src: src.src,
          caption: src.caption || ''
        }
        if (pack.photos[p]) item.caption = pack.photos[p]
        out.photos.push(item)
      }
    }
    return out
  }

  window.i18n.localizeNpcName = function (npc) {
    if (!npc) return ''
    if (!window.i18n.isZh()) return npc.name
    var pack =
      window.i18n.game &&
      window.i18n.game.npcs &&
      window.i18n.game.npcs[npc.id]
    return (pack && pack.name) || npc.name
  }

  window.i18n.localizeNpcBeat = function (npcId, scriptId, index, fallback) {
    if (!window.i18n.isZh()) return fallback
    var pack =
      window.i18n.game &&
      window.i18n.game.npcs &&
      window.i18n.game.npcs[npcId]
    if (!pack) return fallback
    if (scriptId && pack.scripts && pack.scripts[scriptId] && pack.scripts[scriptId][index]) {
      return pack.scripts[scriptId][index]
    }
    if (pack.lines && pack.lines[index]) return pack.lines[index]
    return fallback
  }

  window.i18n.localizeChoiceLabel = function (npcId, choiceId, fallback) {
    if (!window.i18n.isZh()) return fallback
    var pack =
      window.i18n.game &&
      window.i18n.game.npcs &&
      window.i18n.game.npcs[npcId]
    if (pack && pack.choices && pack.choices[choiceId]) return pack.choices[choiceId]
    return fallback
  }

  window.i18n.localizeHeroLine = function (characterId, index, fallback) {
    if (!window.i18n.isZh()) return fallback
    var pack =
      window.i18n.game &&
      window.i18n.game.characters &&
      window.i18n.game.characters[characterId]
    if (pack && pack.heroLines && pack.heroLines[index]) return pack.heroLines[index]
    return fallback
  }

  window.i18n.localizeScenario = function (sc) {
    if (!sc || !window.i18n.isZh()) return sc
    var pack =
      window.i18n.game &&
      window.i18n.game.scenarios &&
      window.i18n.game.scenarios[sc.id]
    if (!pack) return sc
    var copy = JSON.parse(JSON.stringify(sc))
    if (pack.title) copy.title = pack.title
    if (pack.goal) copy.goal = pack.goal
    if (pack.summary) copy.summary = pack.summary
    if (pack.minutes) copy.minutes = pack.minutes
    if (pack.difficulty) copy.difficulty = pack.difficulty
    if (pack.nodes && copy.nodes) {
      for (var nid in pack.nodes) {
        if (!pack.nodes.hasOwnProperty(nid) || !copy.nodes[nid]) continue
        var pn = pack.nodes[nid]
        var cn = copy.nodes[nid]
        if (pn.sentences && cn.sentences) {
          for (var si = 0; si < cn.sentences.length; si++) {
            if (pn.sentences[si]) cn.sentences[si].text = pn.sentences[si]
          }
        }
        if (pn.choice && cn.choice) {
          if (pn.choice.prompt) cn.choice.prompt = pn.choice.prompt
          if (pn.choice.question) cn.choice.question = pn.choice.question
          if (pn.choice.options && cn.choice.options) {
            for (var oi = 0; oi < cn.choice.options.length; oi++) {
              var oid = cn.choice.options[oi].id
              if (pn.choice.options[oid]) cn.choice.options[oi].label = pn.choice.options[oid]
            }
          }
        }
      }
    }
    return copy
  }

  /**
   * setLocale(locale) — Switch locale, persist, and re-render the UI.
   */
  window.i18n.setLocale = function (locale) {
    if (window.i18n.LOCALES.indexOf(locale) < 0) return
    window.i18n.currentLocale = locale
    try {
      localStorage.setItem(LOCALE_KEY, locale)
    } catch (err) {}
    document.documentElement.lang = locale
    document.dispatchEvent(new CustomEvent('localechange', { detail: { locale: locale } }))
  }

  /**
   * applyAll() — Walk every element that has a [data-i18n] attribute
   * and update its textContent (or placeholder) using the current locale.
   */
  window.i18n.applyAll = function () {
    document.querySelectorAll('[data-i18n]').forEach(function (el) {
      var key = el.getAttribute('data-i18n')
      var prop = el.getAttribute('data-i18n-prop') || 'textContent'
      el[prop] = window.i18n.t(key)
    })
    document.querySelectorAll('[data-i18n-title]').forEach(function (el) {
      el.title = window.i18n.t(el.getAttribute('data-i18n-title'))
    })
  }
})()
