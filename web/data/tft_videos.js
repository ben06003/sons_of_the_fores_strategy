// TFT 實況主影片整理（手寫）：版本大原則、前期過渡、陣容與轉法
// 文字中的 {{English}} 會顯示成英雄名片；src 為 [影片 id, 秒數]
window.TFT_VIDEOS = {
  note: "以下整理自 6 支台灣實況主的 S19（19.1／19.1B）影片，內容為實況主個人觀點與實戰經驗；影片多為語音轉文字後整理，可點時間標籤回到原片確認。實況主的陣容俗稱已換成正式名稱（例如貓咪＝{{Yuumi}}、狗頭＝{{Nasus}}、血鬼＝{{Vladimir}}、牛牛＝{{Alistar}}、兔兔＝{{Aurora}}、男槍＝{{Graves}}、佛爺＝{{Viego}}、死歌＝{{Karthus}}、酒桶＝{{Gragas}}、龍女＝{{Shyvana}}）。",
  sources: {
    "dEtqK_e68ls": { ch: "絕世拿鐵", date: "2026/12/04", title: "S19 第一支版本攻略：陣容評級、防兔牛擺位、神器適配角色" },
    "dBBszxhF3yg": { ch: "懷疑熊", date: "2026/12/04", title: "開服 29 把吃雞 17 把：強勢過渡＋9 等 FLEX" },
    "YU42SnV164Q": { ch: "Nye", date: "2026/12/06", title: "19.1B 版本平衡環境總結" },
    "i3kXoYa9Kpg": { ch: "啵緹Boty", date: "2026/12/06", title: "葛雷夫汎＋金幣收藏家，物攻 FLEX" },
    "M0HLOdOP-jY": { ch: "啵緹Boty", date: "2026/12/01", title: "S19 新手攻略 9 大技巧" },
    "LoiK5aFtKfU": { ch: "啵緹Boty", date: "2026/12/04", title: "高手在民間 EP.18：索娜 17 營運公式（一波不贏）" },
  },

  // 版本大原則
  rules: [
    { t: "階級森嚴", v: "<b>8 級 4 費（84）打不贏 9 級 5 費（95），95 打不贏 10 級 7 費（17）</b>。這版本沒有真正的 S 級陣容，各套都有吃雞的路，差別在能不能升到 9／10 級拿高費卡。", src: [["dEtqK_e68ls", 6], ["YU42SnV164Q", 18]] },
    { t: "84 的吃雞劇本", v: "所有 84 陣容的終點都一樣：<b>血量保持 80 以上 → 升 9 級 → 解鎖 {{Smeech}}</b>。7 費卡（{{Smeech}}、{{Sona}}）是運營終點；{{Sona}} 被削弱、10 級又太難，現在最穩的支撐點是 {{Smeech}}。", src: [["YU42SnV164Q", 56]] },
    { t: "能上 9 就衝，上不了就保分", v: "選強化符文時先想<b>這局能不能升到 9 級</b>：能就大膽拿經濟、衝 9 拿 {{Smeech}}；不能就在 8 級好好保分，不要硬賭。連勝過渡的局盡量在第 4 階段「滑水」直接升 9。", src: [["YU42SnV164Q", 222]] },
    { t: "上 9 不能太慢", v: "{{Smeech}} 是共用卡池，上 9 太慢、別人都解完 {{Smeech}}（例如三彩局大家經濟都很好）時，你的 {{Smeech}} 只能一星到底，硬上 9 反而會死。", src: [["YU42SnV164Q", 253]] },
    { t: "要玩 95 先要有優勢", v: "想玩到 95 必須滿足其一：<b>前期過渡打出連勝／血量優勢</b>，或<b>手上有超額經濟</b>（和諧場地、升級、向上流動等經濟強化，後面再補進階貸款之類）。兩者都沒有，就想 8 級怎麼組，不要想上 9。", src: [["dBBszxhF3yg", 75], ["dBBszxhF3yg", 734]] },
    { t: "上 9 前問自己三個問題", v: "① 用場上現有的牌<b>最快怎麼解鎖 {{Smeech}}</b>；② 這局<b>有沒有開出合作</b>（決定能不能玩 {{Sona}}）；③ <b>經濟夠不夠上 10</b>。能上 10 又有合作 → 中期往 AP 合（藍Buff 等給 {{Sona}}）；只能在 9 級 → 合精進之矛、無盡之刃這類 AD 裝給 {{Smeech}}。", src: [["dBBszxhF3yg", 784], ["dBBszxhF3yg", 852]] },
    { t: "重點是場地、符文、起手留牌", v: "版本最重要的判斷是場地（送錢、送抽的場地更適合衝 95／17）、強化符文（經濟類 vs 裝備類 vs 戰力類），以及起手留牌，這些決定平庸對局能不能找到吃分的路。", src: [["YU42SnV164Q", 289], ["LoiK5aFtKfU", 702]] },
  ],

  // 前期過渡
  openers: [
    {
      name: "殺戮者鬥士過渡", core: ["Katarina", "Kayn", "Nasus", "Lillia"], src: [["dBBszxhF3yg", 148]], by: "懷疑熊",
      how: "兩個殺戮者（{{Katarina}} 是主力，{{Kayn}} 或 {{Kennen}} 當夥伴）配兩個保鑣前排（{{Nasus}}、{{Lillia}}）。殺戮者有全能吸血、前期又近似坦克，前期裝備少、沒人合減療時非常強。沒得選也能用 {{Sett}} 加 {{Elise}} 拼。",
      to: "中後期往 {{Ezreal}}＋{{KSante}} 延伸開 3 心鋼之聲，牌轉成 2 星 {{Ezreal}}；有開到 {{Nasus}} 也可以疊古典樂，走 4 古典樂＋爵士樂這條比較不捲的路。",
      warn: "只有第 2 階段強，第 3 階段開始容易被 AOE 打死、前排倒了就被集火；而且第 3 階段沒有順的轉牌。",
    },
    {
      name: "殺五社死歌過渡", core: ["Karthus", "Olaf", "Gnar", "Viego", "Annie"], src: [["dBBszxhF3yg", 300], ["LoiK5aFtKfU", 427]], by: "懷疑熊・啵緹",
      how: "{{Karthus}} 單體傷害高、收頭後能連續放技能；{{Olaf}} 死後會再站起來、殺五社殺人後召喚食屍鬼，都能多吃對面一個技能。{{Karthus}}＋{{Olaf}}＋任一殺五社（{{Gnar}}，最理想是 {{Viego}}），再補 {{Annie}} 開奧術大師與重裝戰士；有 {{Taric}} 可再開 2 重裝戰士。",
      to: "{{Karthus}} 很常是合作成員，稍微變化就能開合作、也較容易拿到 2 星。很適合解鎖 {{Smeech}}，解完馬上有殺戮者可上，搭配合作有機會維持原版面直上 10 級（{{Sona}}）。",
      warn: "轉陣時基本牌幾乎都要賣（沒有成熟的殺五社體系），等於從 0 開始；第 4 階段大家坦克做滿後 {{Karthus}} 常常殺不動，所以第 2～3 階段要把血量攢到 90 左右才適合。",
    },
    {
      name: "超流行希格斯過渡", core: ["Ziggs", "Kobuko", "Galio", "Bard"], src: [["dBBszxhF3yg", 486], ["YU42SnV164Q", 302]], by: "懷疑熊・Nye",
      how: "<b>開局要有 2 星 {{Ziggs}}</b>，早點解鎖 {{Kobuko}}（2 星希格斯帶 1 件裝備），兩張都 2 星後圍繞它們過渡。{{Ziggs}} 什麼裝都吃得下（鬼索、法裝、功能裝），超流行還能補經濟；接爵士樂：{{Galio}} 開主唱、{{Bard}} 開迅捷先鋒（前期攻速很有用）。",
      to: "上 8／9 不太需要轉牌，爵士樂的牌加 {{Mel}} 就能輕鬆解鎖 {{Smeech}}；合作有 {{Bard}} 或 {{Galio}} 時也很好轉成合作。Nye：也可以直接玩賭狗或賭 {{Ashe}}＋{{Lulu}}，或吃完錢卸掉超流行、掛海灘流行樂去解鎖 {{Zac}}。",
      warn: "懷疑熊認為是強度最高、最穩定的過渡；唯一限制是開局一定要有 2 星 {{Ziggs}}。",
    },
    {
      name: "吶兒＋鬼索連勝", core: ["Gnar", "Olaf", "Samira"], src: [["dBBszxhF3yg", 621], ["M0HLOdOP-jY", 125], ["i3kXoYa9Kpg", 281]], by: "懷疑熊・啵緹",
      how: "{{Gnar}} 很容易在 2-1 就 2 星，可以直接拉等打連勝，但<b>一定要有攻速裝開局，尤其是鬼索的狂暴之刃</b>。中期開 3 炫技射手＋重裝戰士；把一件裝給 {{Gnar}} 等炫技射手帶 2 件裝備就能解鎖 {{Samira}}，開 2 炫技射手繼續過渡。{{Olaf}} 有 2 星時可開 3 殺五社＋2 重裝戰士。",
      to: "合出鬼索的那一刻，幾乎就決定要玩 {{Vayne}}（或 {{Kayle}}、{{Jinx}}）。{{Vayne}} 偏 8 級的陣容，除非 8 級拿到 {{Twisted Fate}}，否則節奏不容易上 9。",
      warn: "偏保下限的打法，不夠彈性：合出更多 {{Gnar}} 的裝備後，能玩的陣容基本只剩 {{Vayne}}。",
    },
    {
      name: "海灘流行樂柔依（法系過渡）", core: ["Zoe", "Taric"], src: [["M0HLOdOP-jY", 161]], by: "啵緹",
      how: "{{Zoe}} 技能打<b>最遠的敵人</b>，能越過前排直接打後排 C 位。第 2 階段讓 {{Zoe}} 跟敵方 C 位站同一側，或用「開門」站位把中間拉開，就能先手壓制對面輸出。妮可的 K/DA 體系也是不錯的法系過渡。",
      to: "前排撐得住、後排有輸出空間就能打優勢換血；合作組合裡有 {{Zoe}}＋{{KSante}} 時，可順勢過渡法系裝備，中期 {{KSante}} 是支撐點。",
      warn: "",
    },
    {
      name: "姬亞娜賭狗（連敗戰士裝）", core: ["Qiyana", "Kennen"], src: [["YU42SnV164Q", 362]], by: "Nye",
      how: "{{Qiyana}} 會偷錢，<b>一定要帶夜色緣界</b>，不帶暴斃機率太高。適合：開局爆 {{Qiyana}}、或連敗只有戰士裝又沒有 {{Katarina}}／{{Kayn}} 時，3-2 拿到賭狗符文直接玩；開局有 True Damage 也可以。",
      to: "靠勝負手判斷把 True Damage 開到 500 層多拿一件金裝是最能提高吃雞率的方式，那件金裝能直接毀掉沒大成的 7 費二星陣容。",
      warn: "拿鐵：True Damage 開到 500 層難度不低，沒開到就比不上上季同類經濟羈絆，系統性玩法還不明確。",
    },
    {
      name: "合作過渡（經濟羈絆）", core: ["Sona"], src: [["M0HLOdOP-jY", 228], ["LoiK5aFtKfU", 15]], by: "啵緹",
      how: "合作英雄受到或造成傷害後會累積「鼓舞」，<b>3 隻合作上場算 3 次、4 隻算 4 次</b>，累積 7 次給一個合作英雄複製體，可以當前期經濟羈絆用；最後一回合差幾次時直接多上幾隻合作英雄就能吃到獎勵。每局合作組合不同（共約 40 種）。",
      to: "合作過渡既保經濟又能開出 {{Sona}} 的上限（10 級＋鼓舞 20 次解鎖）。合作英雄裡也有 4 費卡，例如這局合作有 {{Vayne}} 又是鬼索開局，就更偏向往 {{Vayne}} 走。",
      warn: "",
    },
  ],

  // 實況主陣容（拿鐵的評級為基礎，補充其他實況主的細節）
  comps: [
    {
      tier: "S", name: "婕莉 95（爵士樂）", carry: ["Zeri", "Smeech"], tank: ["Leona", "Rell", "Dr Mundo"], src: [["dEtqK_e68ls", 247], ["dBBszxhF3yg", 1000]],
      team: ["Zeri", "Smeech", "Bard", "Vi", "Gragas", "Jax", "Leona", "Rell", "Galio", "Nunu"],
      points: [
        "先想辦法在 9 級開出 9 條羈絆解鎖 {{Smeech}}；{{Zeri}} 不太適合嗜血者，<b>兩件啟動裝</b>就好（第一個大招會偷整個對面版面的物攻）。功能裝給 {{Bard}}，覆蓋率高。",
        "左邊兩種組合：{{Galio}}＋{{Nunu}}（{{Nunu}} 的迪斯可給全隊回血，沒額外資源時很好）；或 {{Leona}}＋{{Jax}} 配 {{Gragas}}＋{{Vi}}（{{Smeech}} 沒 2 星時 2 星 {{Vi}} 可以先拿鬥士裝）。",
        "主坦位 {{Rell}} 和 {{Dr Mundo}} 選一：{{Rell}} 是目前最好的 5 費坦，{{Dr Mundo}} 要疊到五六百血才超越，優勢很大才放；經紀人格子固定在右下角，容易被兔牛對位。",
        "懷疑熊的 FLEX：{{Lucian}}＋{{Miss Fortune}} 可換成 {{Bard}}＋{{Zeri}}；{{Viego}}＋{{Nidalee}}（有法裝時，{{Nidalee}} 是完全的 FLEX 位，不在場就把 {{Viego}} 換成心鋼之聲的 {{Yone}} 或 {{Kayn}}）；{{Nunu}} 和 {{Swain}} 依有沒有法系 C 決定，2 星 {{Swain}} 換 1 星 {{Nunu}} 常常是負提升。",
        "抽到就丟上去的單卡：2 星 {{Rell}} 永遠是主坦好選擇；{{Twisted Fate}} 有減療、9 級還常幫你回錢；{{Dr Mundo}} 需要回合數發唱片，血量少時不適合。",
      ],
    },
    {
      tier: "S", name: "婕莉 95 法系版（多解血鬼）", carry: ["Zeri", "Vladimir"], tank: ["Leona", "Rell", "Dr Mundo"], src: [["dEtqK_e68ls", 360], ["dBBszxhF3yg", 1084]],
      team: ["Zeri", "Smeech", "Vladimir", "Nasus", "Swain", "Leona", "Rell"],
      points: [
        "用法系打工上來也能玩 95：多解一個 {{Vladimir}}（8 級時戰場前兩排只放 1 名英雄）。缺點是 {{Vladimir}} 和 {{Zeri}} 都想要雙啟動裝，會搶裝。",
        "保鑣位換成 {{Nasus}}，主唱位用 {{Swain}}；主坦由 {{Leona}} 過渡到 {{Rell}} 或 {{Dr Mundo}}。{{Dr Mundo}} 前期不要當坦（死了吃不到疊血），先放後排蹭血。",
        "懷疑熊：{{Nasus}}＋{{Vladimir}}（古典樂）不太跟別人衝突，很好當解鎖 {{Smeech}} 的支點；但 {{Vladimir}} 會讓卡池 5 費卡變多更難抽，優勢夠大、沒有他的裝備時可以不解。",
      ],
    },
    {
      tier: "A", name: "AP FLEX（84）", carry: ["Ahri", "Yuumi", "Mel"], tank: ["Swain", "Illaoi", "Garen"], src: [["dEtqK_e68ls", 421]],
      team: ["Ahri", "Yuumi", "Mel", "Garen", "Swain", "Illaoi", "Rell", "Nidalee"],
      points: [
        "拿鐵最推薦開季練的陣容：後排 C 位 3 選 2（強度 {{Ahri}} ＞ {{Yuumi}} ＞ {{Mel}}），前排也有兩隻可以選，比較不綁牌。",
        "C 位是 {{Mel}} 就帶 {{Swain}} 當主坦，C 位是 {{Yuumi}} 就帶 {{Illaoi}}；最理想 {{Ahri}}＋{{Yuumi}}。{{Mel}} 看起來 30 發但只打三隻，當主 C 不優秀，多半是拿來開羈絆。",
        "上限在 5 費二星：上 9 後 {{Garen}} 可以直接換 {{Rell}}，2 星 {{Nidalee}} 比這三張 4 費二星 C 還強；{{Dr Mundo}} 8 級沒養起來，9 級就不考慮。",
        "啵緹：這是目前第二強的法系陣（僅次於 {{Sona}}），合作玩不成時可以把給 {{Sona}} 的裝備轉給 {{Ahri}}、泰坦血手等鬥士裝給 {{Garen}} 當坦裝。",
      ],
    },
    {
      tier: "A", name: "賭 K/DA（瑟菈紛）", carry: ["Seraphine", "Neeko"], tank: ["Lillia", "Leona", "Gragas"], src: [["dEtqK_e68ls", 518]],
      team: ["Seraphine", "Neeko", "Lillia", "Leona", "Gragas", "Evelynn", "Akali KDA"],
      points: [
        "很吃經濟：要嘛拿 K/DA 專屬符文（2 星送 K/DA 卡），要嘛拿黃金門票；銀色等級的經濟符文不太夠。",
        "{{Seraphine}} 要在第 2 階段選秀前刷新商店 4 次解鎖；每有一隻三星她會變身一次，比三星 {{Neeko}} 強，就直接讓 {{Seraphine}} 當 C，{{Neeko}} 拿功能裝。",
        "前排 {{Lillia}} 3 星先拿裝，中間有 2 星 {{Leona}} 就給她，後面再過給 3 星 {{Gragas}}；繼續開 K/DA 中間就能解鎖 {{Akali KDA}}，單掛 3 星 {{Evelynn}} 會比 {{Kaisa}} 好。",
      ],
    },
    {
      tier: "A", name: "84 葛雷夫汎（4 重裝戰士）", carry: ["Vayne", "Graves"], tank: ["Zac", "Yorick"], src: [["dEtqK_e68ls", 595], ["i3kXoYa9Kpg", 28], ["YU42SnV164Q", 122]],
      team: ["Vayne", "Graves", "Zac", "Yorick", "Pyke", "Twisted Fate"],
      points: [
        "核心 {{Vayne}}（主 C）、{{Graves}}（副 C）、{{Zac}}（主坦）、{{Pyke}}；前排 {{Zac}}、{{Yorick}} 誰 2 星誰當坦（{{Zac}} 較強），後排誰抽到誰先帶好裝，8 級死 D 也比較不怕卡牌。",
        "{{Vayne}} 幾乎必備鬼索，再加最後耳語，第三件隨意（死神之刃、巨人殺手、叛徒紋章等物攻裝）；{{Graves}} 是叛徒會暴擊，給爆擊裝（嗜血者、正義手套、打手連枷、夜色緣界）或鬥士裝；{{Zac}} 拿石像鬼、振奮、好戰者等坦裝。",
        "{{Graves}} 拿到泰坦九頭蛇這類神器會質變（散彈五發子彈都吃得到效果），這時可以讓他當主 C；增幅優先拿會給神器的，神器首選金幣收藏家（啵緹實測一回合多賺 10 塊）。",
        "{{Pyke}} 要 7 級時戰鬥結束持有 85 金解鎖，可以在打野怪回合解；所以這套適合<b>順風</b>、有拿經濟符文的局，連敗玩會存錢存到節奏跟不上。{{Twisted Fate}} 有減療又是發育卡，拿到就掛上去。",
        "Nye：拿到裝備類符文、要 8 級死 D 時一定玩 {{Graves}}＋{{Zac}} 這套，8 級能 D 的 4 費卡和其他陣容一樣有 4 張；玩 4 炫技射手或爵士汎在 8 級只能 D {{Vayne}} 和 {{Yorick}}，卡池太窄。",
      ],
    },
    {
      tier: "A", name: "滑 9 的 95 爵士葛雷夫", carry: ["Graves", "Smeech", "Taliyah"], tank: ["Zac"], src: [["dEtqK_e68ls", 644]],
      team: ["Graves", "Zac", "Taliyah", "Pyke", "Mel", "Smeech"],
      points: [
        "前期優勢、中間飄到一張 {{Graves}} 時走這條：{{Graves}}＋海灘流行樂，7 級先解 {{Zac}}，再存 85 金解 {{Pyke}}；8 級的打工 C 基本都是解鎖卡，可以不太 D 牌。",
        "{{Taliyah}} 解鎖：每種費用（1～5 費）各一名英雄站在迪斯可球（海灘流行樂樂器格）周圍。",
        "上 9 先放 {{Mel}} 解鎖 {{Smeech}}，之後看 {{Pyke}} 或 {{Smeech}} 誰先 2 星；上限比 84 版高，但 8 級要大 D 的話 84 版比較好（這版只能 D {{Zac}} 和 {{Graves}}）。",
      ],
    },
    {
      tier: "A", name: "兔牛刺客（亞歷斯塔＋歐羅拉）", carry: ["Aurora", "Pyke"], tank: ["Alistar"], src: [["dEtqK_e68ls", 718], ["YU42SnV164Q", 471]],
      team: ["Alistar", "Aurora", "Pyke", "Locke", "Bard"],
      points: [
        "{{Alistar}} 的擊飛範圍是<b>被他頂到的那個人</b>周圍三格；{{Aurora}} 大招會打敵人最多的路徑、能打到後排，再加 {{Locke}} 一點傷害，對面後排很快掉到 10% 斬殺線，{{Pyke}} 負責斬殺。",
        "先做 {{Aurora}} 三件法裝，再給 {{Pyke}} 夜色緣界等保命裝（要活著完成斬殺），{{Locke}} 空裝即可、2 星不重要；功能裝給 {{Bard}}。",
        "對到位時是 8 級陣裡最強，沒對到位最爛；剋星是鬥士和 {{Vayne}}（翻滾有減傷）。Nye：<b>場上汎越多越不要玩兔牛</b>，一場 3 家汎就別玩；通常是連敗沒得選、想苟分時才玩。",
        "<b>防兔牛擺位</b>（拿鐵）：攻勢站右下角，右一、右二不放人；不關鍵的角色聚在一起給 {{Aurora}} 打，{{Ahri}} 這類 C 位旁邊不要放人。",
      ],
    },
    {
      tier: "A", name: "7 海灘流行樂（海灘紋章）", carry: ["Yuumi", "Taliyah"], tank: ["Zac"], src: [["dEtqK_e68ls", 934]],
      team: ["Yuumi", "Taliyah", "Graves"],
      points: [
        "開局拿到海灘紋章（或莫名有鏟子）時玩：7 海灘流行樂給非常高的回魔，<b>最好的啟動裝是頭盔類</b>。",
        "{{Yuumi}} 直接拿海灘紋章＋頭盔＋法裝，{{Taliyah}} 先拿功能、2 星後交換；這裡 {{Graves}} 拿偏鬥士的裝幫忙扛，8 級可以不開叛徒。",
      ],
    },
    {
      tier: "B", name: "古典樂燼＋瑟雷西", carry: ["Jhin"], tank: ["Thresh"], src: [["dEtqK_e68ls", 981]],
      team: ["Jhin", "Thresh", "Vladimir", "Smeech"],
      points: [
        "要用古典樂打工上來：{{Thresh}} 要讓敵人累計被古典樂迷倒一定秒數，<b>打野怪回合多上古典樂角色</b>（沒裝備的上場、有裝備的放板凳拖久一點）能更快解，最快 3-2 就能解出來。",
        "缺點是前後排綁很死（前排定 {{Thresh}}、後排定 {{Jhin}}），同行多會很痛；9 級放一隻金曲製造機解 {{Smeech}}，上限是 2 星 {{Smeech}}＋2 星 {{Vladimir}}。",
      ],
    },
    {
      tier: "B", name: "金絲貓（吉茵珂絲＋悠咪）", carry: ["Jinx", "Yuumi"], tank: ["Shyvana"], src: [["dEtqK_e68ls", 1031]],
      team: ["Jinx", "Yuumi", "Mel", "Shyvana", "Smeech"],
      points: [
        "前排單 D {{Shyvana}}、後排單 D {{Jinx}}，4 張 4 費又要一前兩後，又要裝備又要錢又要同行少，比較尷尬；好處是自帶 9 條羈絆，一上 9 就有 {{Smeech}}。",
        "適合前期飄到 {{Shyvana}} 的 Ionic Spark 過渡、順順玩上來；連敗硬玩容易死（{{Jinx}} 要 Ionic Spark／金曲製造機英雄帶 3 件裝才解鎖）。",
      ],
    },
    {
      tier: "B", name: "6 重裝戰士貓咪", carry: ["Yuumi"], tank: [], src: [["dEtqK_e68ls", 1102]],
      team: ["Yuumi", "Taliyah", "Rell"],
      points: ["類似上季的 6 重裝陣，需要<b>大天使相關強化</b>才玩；解 {{Taliyah}} 會卡一回合節奏，上 9 頂多補個 {{Rell}}，上限不如其他 95。"],
    },
    {
      tier: "C", name: "賭賈克斯（保鑣＋瑟菈紛／睿娜妲）", carry: ["Jax", "Seraphine", "Renata Glasc"], tank: ["Nasus"], src: [["dEtqK_e68ls", 1133], ["YU42SnV164Q", 424], ["i3kXoYa9Kpg", 608]],
      team: ["Jax", "Seraphine", "Nasus", "Kennen", "Lillia", "Annie", "Tibbers"],
      points: [
        "6 級最強的版面是 6 保鑣，記得用 2 星 {{Annie}} 解 {{Tibbers}}；6 級先不上 {{Renata Glasc}}。",
        "主坦是 {{Nasus}}，但 6 級<b>先不要給他裝</b>（給 2 件會解鎖 {{Samira}}，之後一直看到 {{Samira}} 拖慢賭三），先給 2 星 {{KSante}}／{{Kennen}}／{{Lillia}}。",
        "Nye、啵緹：正式服 {{Seraphine}} 版本比 {{Renata Glasc}} 更平滑、更強，可以出功能裝不用當主 C；拿到裝備類專屬或有潘朵拉時才考慮 {{Renata Glasc}}。記得順便賭 {{Lillia}}，不然 {{Seraphine}} 變不成超級巨星。",
        "很吃神器，賈克斯專屬神器能直接定陣；真的很順就上 9 解 {{Zeri}}＋{{Vi}}＋{{Nidalee}}。",
      ],
    },
    {
      tier: "C", name: "賭達瑞文（逆命）", carry: ["Draven", "Viego", "Kaisa"], tank: [], src: [["dEtqK_e68ls", 1230], ["YU42SnV164Q", 512]],
      team: ["Draven", "Viego", "Kaisa", "Twisted Fate"],
      points: [
        "<b>7 級要有一張 {{Twisted Fate}}</b>：他會依商店的四條、五條（四、五張同費卡）給獎勵，7 級 3 費機率高，很容易一直補錢補裝。",
        "兩種版本：{{Viego}} 來得早就玩 4 炫技射手＋{{Viego}}（{{Viego}} 有成長屬性打上限、{{Draven}} 打錢）；沒疊 {{Viego}} 就賭 {{Kaisa}}。拿到雙胞胎強化時可以考慮。",
      ],
    },
    {
      tier: "17", name: "索娜 17（合作）", carry: ["Sona", "Smeech"], tank: ["Leona", "Dr Mundo"], src: [["LoiK5aFtKfU", 15], ["dBBszxhF3yg", 1190]],
      team: ["Sona", "Smeech", "Galio", "Leona", "Dr Mundo", "Rakan", "Viego", "Yone"],
      points: [
        "{{Sona}} 要 <b>10 級＋合作英雄被鼓舞 20 次</b>才解鎖；不變的三隻是 {{Smeech}}、{{Galio}}、{{Sona}}，其他依合作組合調整。主坦 2 星 {{Leona}} 或 2 星 {{Dr Mundo}}，副 C 是 {{Smeech}}。",
        "{{Rakan}} 要 8 級以上連勝 4、連敗 3 才解鎖，沒解到就把 {{Viego}} 換成 {{Yone}}；有 {{Rakan}} 時竊賊手套優先給他（合作複製體會複製他的裝備，但不複製神器）。",
        "{{Sona}} 魔力加長到 240，最好給<b>兩件啟動裝（藍Buff＋頭盔類）</b>，輸出裝給大天使、死亡之帽、寶石手套；她會把額外物攻、攻速轉成魔攻，沒法裝時鬼索也堪用，不適合精進之矛。奧術大師紋章也很搭（擊殺回魔）。",
        "合作選星：{{Sona}} 通常選 K/DA（3 K/DA 有減傷），沒有 2 星 {{Leona}} 開不出 3 K/DA 時，可以放一張 {{Ahri}} 補上，或先開心鋼之聲。上 10 後<b>合作先不要拆</b>（沒錢），把 {{Sona}} 趕快拿出來帶最強的裝。",
        "「有什麼裝就合什麼裝」：嗜血者、泰坦、史特拉克等鬥士裝前期也能給坦克用；盡量避免前期合巨人殺手、海妖之怒、龍爪、水銀（太綁陣容）。",
        "好用的合作組合：前期有兩張 1 費卡、3 費有 {{Galio}} 或 {{KSante}}（中期支撐點）、{{Karthus}}＋{{Taric}}（3 殺五社＋2 重裝）、{{Zoe}}＋{{KSante}}、{{Ahri}}＋{{Karthus}}。經濟符文「額外禮物」和 {{Twisted Fate}}、合作有連動，越早拿越賺。",
        "玩不成合作就轉中期支撐點 {{Ahri}}，裝備直接給 {{Ahri}}／{{Garen}}，有機會後期再開 {{Sona}}。",
      ],
    },
  ],

  // 過渡 → 終局對照
  map: [
    { from: "殺戮者鬥士（{{Katarina}}＋{{Kayn}}）", to: "心鋼之聲 {{Ezreal}}＋{{KSante}}；或疊古典樂走 4 古典樂＋爵士樂", src: [["dBBszxhF3yg", 285]] },
    { from: "殺五社死歌（{{Karthus}}＋{{Olaf}}）", to: "合作 → 解 {{Smeech}} → 原版面上 10 玩 {{Sona}} 17；不成就全賣重組", src: [["dBBszxhF3yg", 420]] },
    { from: "超流行（2 星 {{Ziggs}}＋{{Kobuko}}）", to: "爵士樂 95（{{Galio}}、{{Bard}}、{{Mel}} 解 {{Smeech}}）；或賭狗、{{Ashe}}＋{{Lulu}}；或卸超流行掛海灘解 {{Zac}}", src: [["dBBszxhF3yg", 530], ["YU42SnV164Q", 302]] },
    { from: "{{Gnar}}＋鬼索", to: "{{Vayne}}（重裝汎／葛雷夫汎／爵士汎），或 {{Kayle}}、{{Jinx}}", src: [["dBBszxhF3yg", 660], ["i3kXoYa9Kpg", 422]] },
    { from: "海灘流行樂 {{Zoe}}", to: "{{Graves}} 海灘、7 海灘流行樂、{{Zac}} 系列", src: [["M0HLOdOP-jY", 161]] },
    { from: "古典樂打工（{{Katarina}}、{{Samira}}、{{Nasus}}）", to: "古典樂 {{Jhin}}＋{{Thresh}}，或 {{Zeri}} 95 法系版（{{Nasus}}＋{{Vladimir}}）", src: [["dEtqK_e68ls", 981]] },
    { from: "Ionic Spark 過渡（{{Shyvana}}）", to: "金絲貓 {{Jinx}}＋{{Yuumi}}", src: [["dEtqK_e68ls", 1060]] },
    { from: "{{Neeko}} K/DA", to: "賭 K/DA {{Seraphine}}，或 {{Ahri}} 系", src: [["M0HLOdOP-jY", 166]] },
    { from: "連敗只有戰士裝", to: "賭狗 {{Qiyana}}（True Damage）；或兔牛苟分", src: [["YU42SnV164Q", 362], ["YU42SnV164Q", 471]] },
    { from: "合作玩不成", to: "中期支撐點 {{Ahri}}（AP FLEX），後期有機會再開 {{Sona}}", src: [["LoiK5aFtKfU", 397]] },
  ],

  // 實況主提醒
  tips: [
    { t: "上 9 後的牌效", v: "上 9 後照陣容圖大 D 常變成「全一星大陣」。這季主唱有 10 張、爵士樂相關卡也多，可以在同羈絆的卡之間 FLEX，商店給你的牌盡量用上，比只找特定幾張更有效率。", src: [["dBBszxhF3yg", 924]] },
    { t: "皇冠改動", v: "治療與護盾效果提升 25%，最大受益者是 {{Dr Mundo}}，4 費坦以 {{Thresh}} 最適合；{{Shyvana}}、{{Amumu}}、{{Gragas}}、{{Ekko}}、{{Zac}} 也受益。", src: [["M0HLOdOP-jY", 421]] },
    { t: "自帶減益的英雄", v: "虛弱：{{Lillia}}、{{Garen}}；緩速：{{Varus}}、{{Yorick}}；燃燒＋重創：{{Annie}}、{{Twisted Fate}}；{{Malzahar}} 自帶削弱效果，玩他時不用特別出對應的削弱裝；易傷只有 {{Akali KDA}}。", src: [["M0HLOdOP-jY", 297]] },
    { t: "斯米奇快速解鎖公式", v: "K/DA 依<b>總星級</b>開，2 隻角色就能開 3 K/DA；心鋼之聲、R&B 一人就能開羈絆（{{KSante}}、{{Nasus}}、{{Vladimir}}、{{Mel}}）。{{Neeko}}＋{{Leona}} 開 3 K/DA，再加 {{Jax}}（電子舞曲＋迅捷先鋒），4 人口就能開 5 條。3 羈絆角色好用的有 {{Jax}}、{{Lucian}}、{{Swain}}、{{Alune}}、{{Leona}}。", src: [["M0HLOdOP-jY", 549]] },
    { t: "稜彩羈絆怎麼開", v: "都要特殊強化：Ionic Spark 7 時持續 10 回合收集簽名＋10 級；K/DA 總星級 21（3 費以下全 3 星、4／5 費全 2 星）；殺五社 7 時讓一名英雄五殺成為光明使者，再擊殺 65 個敵人＋10 級；True Damage 5 名成員時打出正確勝負順序；心鋼之聲 7 時累積大量物理／魔法傷害、格擋與回復。啵緹在測試服沒看到有人開出殺五社和 True Damage 的稜彩。", src: [["M0HLOdOP-jY", 321]] },
    { t: "金幣收藏家", v: "葛雷夫系拿到金幣收藏家，處決 12% 以下敵人有機率掉錢，啵緹實戰一回合多賺 10 塊（對方 9 人口每隻都掉）；是否為機制或 bug 尚不確定。", src: [["i3kXoYa9Kpg", 396], ["i3kXoYa9Kpg", 701]] },
    { t: "莉莉亞專屬", v: "Nye：沒想像中爛，後期把重傷裝給 {{Akali KDA}}，配合 {{Lillia}} 的斬殺更容易切到後排。", src: [["YU42SnV164Q", 572]] },
    { t: "神器適配", v: "拿鐵、啵緹：{{Graves}} 技能把普攻換成五發散彈，每發都吃得到神器效果，泰坦九頭蛇、手斧類神器能多次觸發，拿到就可以讓他當主 C。神器名稱與其他適配角色以影片畫面為準。", src: [["dEtqK_e68ls", 1292], ["i3kXoYa9Kpg", 45]] },
  ],
};
