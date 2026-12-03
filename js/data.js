/**
 * 圣诞邮局离线数据包与内置模板回信引擎
 * 包含：20条圣诞冷知识、不当内容温和拦截检测、温情/幽默/搞笑三档多套插槽模板
 */

// 20 条离线圣诞冷知识（不依赖联网）
const CHRISTMAS_TRIVIA = [
  "圣诞老人的红白衣服形象，最初虽然在民间插画里出现过，但真正风靡全球是因为 1931 年的冬日饮料插画广告。",
  "帮圣诞老人拉雪橇的领头驯鹿叫鲁道夫（Rudolph），它那颗会发光的红鼻子最初是一本百货公司童话涂色书里的创意。",
  "在芬兰罗瓦涅米的北极圈线上，真的有一座官方认证的“圣诞老人村”，每年会收到来自全球上百个国家的数十万封信。",
  "加拿大邮政给圣诞老人设了一个专属真实邮编“H0H 0H0”，因为连起来读就像圣诞老人的笑声“Ho Ho Ho”！",
  "平安夜在床头挂圣诞袜的习俗，源自传说中圣尼古拉斯把金袋子悄悄从烟囱丢进穷人家，刚好落在了壁炉边烘烤的长袜里。",
  "名曲《Jingle Bells》（铃儿响叮当）最初其实是 1857 年为感恩节雪橇比赛写的歌，结果因为太有冬日气氛成了圣诞代表曲。",
  "根据动物学家的研究，雄性驯鹿在 12 月初就会脱落鹿角，而雌性驯鹿冬天仍保留鹿角——所以拉雪橇的驯鹿大概率都是女生！",
  "世界上第一张商业印刷的圣诞贺卡诞生于 1843 年的伦敦，当时一共印了 1000 张，用来帮忙碌的人传递冬日问候。",
  "常青的冷杉与云杉被选作圣诞树，是因为古人相信冬天依然翠绿的树枝代表着生命力，能唤回春天的阳光。",
  "圣诞树顶端的那颗星星叫“伯利恒之星”，象征着冬夜里指引方向、带来希望与温暖的光芒。",
  "红白相间的拐杖糖（Candy Cane）之所以做成弯钩状，最初是为了方便挂在圣诞树枝上，同时像牧羊人的手杖。",
  "在冰岛的民间传说里，并没有一位圣诞老人，而是有 13 个性格古灵精怪的“圣诞小精灵”，会在节日前 13 天轮流进城。",
  "在南半球的澳大利亚和新西兰，12 月 25 日正值盛夏，当地人常常戴着圣诞帽在海滩上冲浪、吃冰镇海鲜过圣诞。",
  "圣诞花环（Wreath）做成首尾相连的圆环形，象征着冬去春来的四季轮回与永不落幕的爱与陪伴。",
  "在冬青或槲寄生枝条下相遇要互相拥抱祝福的习俗，源自北欧古老传说，寓意放下过去一年的隔阂、重归于好。",
  "姜饼屋的流行受到了《格林童话》里糖果屋故事的启发，如今在北欧许多城市每年还会举办热闹的姜饼建筑大赛。",
  "缩写“Xmas”并不是现代网络流行语，字母“X”源自希腊字母 Chi，这种简写方式在英文文献里已经使用了好几百年。",
  "北美防空联合司令部每年平安夜都会开启一项温暖传统——在地图上实时播报“圣诞老人雪橇飞到了哪里”，至今已坚持近七十年。",
  "挪威奥斯陆每年冬天都会精心挑选一棵高大的云杉送给英国伦敦特拉法加广场，用来感谢二战期间彼此守望相助的情谊。",
  "芬兰北极村的“圣诞精灵”们真的需要经过礼仪、手作和讲故事培训，他们最擅长用好几种语言给世界各地的来信盖上北极邮戳。"
];

// 语气档位元数据
const TONE_META = {
  warm: {
    key: "warm",
    label: "温情",
    badge: "🕯️ 温情治愈",
    desc: "像壁炉旁的热可可，温柔接住你的心事"
  },
  humorous: {
    key: "humorous",
    label: "幽默",
    badge: "🦌 温暖幽默",
    desc: "带着北极村的俏皮笑声，轻松又有温度"
  },
  funny: {
    key: "funny",
    label: "搞笑",
    badge: "🤣 欢脱搞笑",
    desc: "圣诞老人冲浪十级，专治各种不开心"
  }
};

const TONE_ORDER = ["warm", "humorous", "funny"];

// 明显不当内容（辱骂、低俗、赌博诈骗、硬广引流）词库
const INAPPROPRIATE_PATTERNS = [
  // 辱骂攻击
  /傻[逼屄bB比叉]/i,
  /煞笔|沙雕骂人|脑残|智障|蠢货|贱人|狗娘养|王八蛋|滚蛋|去死吧|死全家|操你|草泥马|妈的逼|他妈的|日你妈|cnm|nmsl|fuck\s*you|bitch/i,
  // 色情低俗
  /色情|裸聊|约炮|嫖娼|成人视频|黄色网站|买春|援交/,
  // 赌博诈骗与垃圾微商广告
  /加微[信vV]|加我[vV][xX]|薇信同号|免费领钱|刷单兼职|日赚[百千万]|博彩|网络赌博|六合彩|代开发票|办假证|点击链接领|招代理加盟|威信[:：]/i
];

/**
 * 检测来信是否包含辱骂、广告或明显不当内容
 * @param {Object} formData 用户输入的信件字段
 * @returns {boolean} true 表示存在不当内容
 */
function hasInappropriateContent(formData) {
  const combined = [
    formData.name,
    formData.message,
    formData.happiest,
    formData.hardest,
    formData.gift,
    formData.wish
  ]
    .filter(Boolean)
    .join(" ");

  return INAPPROPRIATE_PATTERNS.some((regex) => regex.test(combined));
}

/**
 * 当检测到不当内容时，生成温和拒绝并引导重写的回信（200-260字）
 * @param {string} rawName 名字
 * @returns {string}
 */
function buildGentleRejectReply(rawName) {
  const safeName =
    rawName && !INAPPROPRIATE_PATTERNS.some((r) => r.test(rawName))
      ? clipSlot(rawName, 10)
      : "远方的朋友";

  return [
    `亲爱的${safeName}：`,
    `北极村的小精灵刚刚把你的信递到壁炉边时，轻轻皱了皱小眉头。圣诞邮局是一座收集真诚心愿、温暖回忆与冬日期盼的小木屋，信封里如果混进了刺耳的字眼、广告或是让人难过的话语，驯鹿鲁道夫的红鼻子都会暗淡下来呢。`,
    `或许你今天只是刚好遇到了一点烦心事，或者随手试探了一下邮筒？没关系，圣诞老人从来不会怪罪任何一个敲门的人。去喝口热乎乎的水，深呼吸一下，把那些不合适的词擦掉吧。`,
    `重新写一封信寄给我好吗？认认真真聊聊你今年最开心的瞬间、咬牙扛过的难关，还有你真正期待的圣诞愿望。我的壁炉一直亮着，随时等你重新寄信来！`
  ].join("\n\n");
}

/**
 * 裁剪并清理插槽文本，去除首尾标点与换行，防止超长输入破坏 200-300 字结构
 */
function clipSlot(text, maxLen) {
  if (!text) return "";
  const cleaned = String(text)
    .replace(/\s+/g, " ")
    .trim()
    .replace(/^[，。！？、；：“”‘’"',.!?;:]+|[，。！？、；：“”‘’"',.!?;:]+$/g, "");
  if (cleaned.length <= maxLen) return cleaned;
  return cleaned.slice(0, maxLen) + "……";
}

/**
 * 获取今日圣诞冷知识（按本地日期确定性随机，每天固定一条，也支持偏移切换）
 */
function getDailyTrivia(offset = 0) {
  const now = new Date();
  const seedStr = `${now.getFullYear()}-${now.getMonth() + 1}-${now.getDate()}`;
  let hash = 0;
  for (let i = 0; i < seedStr.length; i++) {
    hash = (hash * 31 + seedStr.charCodeAt(i)) >>> 0;
  }
  const index = (hash + offset) % CHRISTMAS_TRIVIA.length;
  return {
    index: index + 1,
    total: CHRISTMAS_TRIVIA.length,
    text: CHRISTMAS_TRIVIA[index]
  };
}

/**
 * 内置零成本模板回信生成器
 * 严格保证：
 * 1. 必引用名字、愿望、礼物及信中经历细节（至少3处以上）
 * 2. 长度稳定在 200 - 300 字区间
 * 3. 绝不出现“我是 AI”等出戏字眼，不承诺寄送实物礼物
 *
 * @param {Object} formData 用户来信对象
 * @param {'warm'|'humorous'|'funny'} tone 语气档位
 * @param {number} variantSeed 模板变体索引（支持重复切换刷新措辞）
 * @returns {string} 回信正文
 */
function generateTemplateReply(formData, tone = "warm", variantSeed = 0) {
  if (hasInappropriateContent(formData)) {
    return buildGentleRejectReply(formData.name);
  }

  const name = clipSlot(formData.name, 10) || "亲爱的朋友";
  const wish = clipSlot(formData.wish, 22) || "新的一年平安顺遂";
  const gift = clipSlot(formData.gift, 18) || "一份冬日的小惊喜";
  const msg = clipSlot(formData.message, 24);
  const happiest = clipSlot(formData.happiest, 22);
  const hardest = clipSlot(formData.hardest, 22);

  // 动态拼装用户的经历细节子句（无论选填项是否留空，都自然通顺）
  const msgWarm = msg
    ? `读到你在信里对我说“${msg}”，我的白胡子都跟着暖了起来。`
    : `捧着热可可读完你的来信，字里行间的认真让壁炉的火光都更亮了几分。`;

  const storyWarm =
    hardest && happiest
      ? `我知道今年“${hardest}”的日子一定很熬人，但你也把“${happiest}”这样闪亮的瞬间好好珍藏了起来，这就是生活最甜的糖果呀。`
      : hardest
      ? `我知道今年经历“${hardest}”的时候你一定咬紧了牙关，能一步步走到十二月，你已经比自己想象中勇敢太多啦。`
      : happiest
      ? `看到你今年收获了“${happiest}”这样温暖的时刻，连窗外路过的小精灵都忍不住跟着拍手开心呢。`
      : `这一年里那些默默努力的日夜，北极村的星光其实全都替你悄悄记在账本上啦。`;

  const msgHumor = msg
    ? `鲁道夫凑过来偷瞄了一眼你写的“${msg}”，感动得红鼻子连闪三下，差点把北极村的路灯比下去！`
    : `鲁道夫凑过来闻了闻你的信封，红鼻子一亮，认证这是一封含金量超高的冬日来信！`;

  const storyHumor =
    hardest && happiest
      ? `不得不夸夸你的抗压本领——既扛住了“${hardest}”的考验，还能抓紧机会解锁“${happiest}”，这份苦中寻甜的手艺连小精灵工头都竖大拇指。`
      : hardest
      ? `听说你今年硬生生闯过了“${hardest}”这道难关，小精灵工头听完当场决定把“年度坚韧勋章”颁给你。`
      : happiest
      ? `你在信里炫耀的“${happiest}”实在太让人羡慕啦，小精灵们听完差点把手里的姜饼干都鼓掌拍碎。`
      : `过去十几个月的奔忙和成长，你都稳稳当当地走了过来，这份定力连我的雪橇都追不上。`;

  const msgFunny = msg
    ? `看到你开口那句“${msg}”，我拍着圆滚滚的肚皮当场宣布：今年北极村“最实在人类奖”非你莫属！`
    : `你的信刚从烟囱飘进来，就被贪吃的小精灵当成藏宝图围观，我拍着圆肚皮一口气读了两遍！`;

  const storyFunny =
    hardest && happiest
      ? `想想看，“${hardest}”这种高难度副本你都硬刚下来了，顺手还打出了“${happiest}”的高光战绩，这波操作稳得像我装了防滑链的雪橇！`
      : hardest
      ? `“${hardest}”这种让人头秃的高难度副本你居然一路通关到了年底，连北极熊听了都要站起来给你敬个礼！`
      : happiest
      ? `看到你提到“${happiest}”，快乐浓度高得差点把北极屋顶的冰溜子都笑化了两根！`
      : `这一年你升级打怪攒下的经验值，已经快把北极邮局的星光信箱塞得满满当当啦！`;

  const templates = {
    warm: [
      `亲爱的${name}：\n\n展信佳！北极村今晚正飘着细碎的雪花，${msgWarm}\n\n这一年你真的辛苦啦。${storyWarm}\n\n你在信末郑重许下“${wish}”的心愿，还悄悄写下了想要的“${gift}”。虽然驯鹿雪橇没办法穿过屏幕把实物礼物塞进你的圣诞袜，但小精灵已经在北极星愿簿上为你盖下了好运金章！等忙完这阵子，记得替我好好犒劳自己，愿你今冬好眠，所愿皆成真！`,
      `亲爱的${name}：\n\n你好呀！壁炉里的松木噼啪作响，我戴上老花镜读完了你的来信。${msgWarm}\n\n回望这一整年，${storyWarm}\n\n关于你期待的“${gift}”，虽然我的雪橇没法跨越次元投递包裹，但这份对生活的热爱值得你找机会送自己一份小欢喜。至于“${wish}”这个美好的圣诞愿望，我已经把它挂在门前最高的那棵冷杉树尖上啦，带着北极的祝福稳稳向前走吧！`,
      `亲爱的${name}：\n\n冬安！刚刚收好雪橇缰绳，就收到了你从远方寄来的心意。${msgWarm}\n\n时间过得真快呀，${storyWarm}\n\n你心心念念的“${gift}”，我已经记在北极备忘录里替你加油打气——虽不能亲手寄送礼物，但生活总会在转角给你温柔回响。而你许下的“${wish}”，此刻正被极光轻轻守护着，相信明年的你一定会笑着感谢今天坚持的自己！`
    ],
    humorous: [
      `嘿，亲爱的${name}：\n\n收到来信时，我正端着热牛奶给驯鹿顺毛呢，${msgHumor}\n\n盘点一下你的年度表现：${storyHumor}\n\n至于你点名想要的“${gift}”，雪橇后备箱暂时没开通跨屏幕包邮业务，没法真塞进你床头袜子里，不过你可以理直气壮替我奖励自己呀！而“${wish}”这个重磅愿望，我已经用北极特制红墨水圈了重点，好运正在快马加鞭赶往你身边，圣诞快乐！`,
      `你好呀，${name}：\n\n你的信精准降落在我的橡木书桌上，连一片雪花都没抖落！${msgHumor}\n\n翻看你今年的经历，${storyHumor}\n\n看到你写下想要“${gift}”，我摸了摸白胡子深表理解——虽然童话邮局不负责派发实物包裹，但这份快乐期待已经被批准立项啦！还有你许下的“${wish}”，我特意拜托北极星每晚多朝你眨三次眼，准备好迎接明年的好消息吧！`,
      `亲爱的${name}，Ho Ho Ho！\n\n刚咬了一口姜饼人，你的信就乘着北风敲响了窗户。${msgHumor}\n\n细数这一年的故事，${storyHumor}\n\n你在清单上写的“${gift}”品味相当不错！虽然我的烟囱通道连不上现实快递网点，但记得找个好日子替我宠爱一下自己。至于“${wish}”这桩大心愿，小精灵已经敲锣打鼓登记入册，愿你揣着满兜开心，一路顺风顺水！`
    ],
    funny: [
      `哈喽哇${name}！\n\n你的信刚飞进北极邮局，全村小精灵都围过来给你鼓掌啦！${msgFunny}\n\n认真复盘一下你的今年：${storyFunny}\n\n看到你馋了好久的“${gift}”，鲁道夫刚才差点要把自己的宝贝家当打包寄给你，被我一把按住了——毕竟咱们隔着屏幕不搞实物派送哈哈！不过你“${wish}”的大愿望，我已经拿大喇叭对着北极冰原喊了三遍，好运正在全速冲刺找你，冲鸭！`,
      `呼叫${name}，北极村收到请回答！\n\n我刚做完一套热身广播体操，就接住了你飞过来的信封！${msgFunny}\n\n瞧瞧你这一年的精彩履历：${storyFunny}\n\n关于你点单的“${gift}”，雪橇物流受限于物理法则没法空投到家，但本老人精神上双手赞成你找机会犒劳自己！至于“${wish}”这个超棒愿望，我已经让全体小精灵排成整齐队列给你发射好运电波，坐等你的好消息刷屏啦，耶！`,
      `哇塞，是${name}寄来的信耶！\n\n我扶稳差点滑下来的红帽子，一口气拜读完毕！${msgFunny}\n\n不得不说你今年太有戏了：${storyFunny}\n\n你心心念念的“${gift}”，我已经画成简笔画贴在冰箱门上替你默念了——虽然咱不包实物配送，但快乐气氛绝对给你拉满！而“${wish}”这个旗舰级愿望，北极好运发射塔已经满格锁定你，新的一年尽管昂首挺胸往前冲吧，奥利给！`
    ]
  };

  const pool = templates[tone] || templates.warm;
  const idx = Math.abs(variantSeed) % pool.length;
  return pool[idx];
}

// 导出到全局命名空间（兼容原生浏览器加载）
window.SantaData = {
  CHRISTMAS_TRIVIA,
  TONE_META,
  TONE_ORDER,
  hasInappropriateContent,
  buildGentleRejectReply,
  getDailyTrivia,
  generateTemplateReply,
  clipSlot
};
