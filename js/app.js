/**
 * 写信给圣诞老人 · 主应用交互与状态管理
 * 功能涵盖：圣诞倒计时、每日冷知识、写信与寄出动画、模板/DeepSeek双引擎回信、语气与信纸切换、本地历史信件(上限20封)
 */

(function () {
  "use strict";

  const STORAGE_KEYS = {
    HISTORY: "santa_letters_history_v1",
    API_KEY: "santa_deepseek_api_key_v1"
  };
  const MAX_HISTORY_COUNT = 20;

  // 应用运行时状态
  const state = {
    triviaOffset: 0,
    snowBoost: false,
    currentRecord: null, // 当前正在查看/编辑的信件对象
    variantCounter: 0,
    isGenerating: false,
    lastCardDataUrl: ""
  };

  // DOM 引用缓存
  const els = {};

  function cacheDom() {
    els.snowCanvas = document.getElementById("snowCanvas");
    els.countdownText = document.getElementById("countdownText");
    els.countdownBanner = document.getElementById("countdownBanner");
    els.jumpHistoryBtn = document.getElementById("jumpHistoryBtn");
    els.historyCountBadge = document.getElementById("historyCountBadge");

    els.triviaIndex = document.getElementById("triviaIndex");
    els.triviaText = document.getElementById("triviaText");
    els.nextTriviaBtn = document.getElementById("nextTriviaBtn");

    els.writeSection = document.getElementById("writeSection");
    els.letterForm = document.getElementById("letterForm");
    els.fillDemoBtn = document.getElementById("fillDemoBtn");
    els.resetFormBtn = document.getElementById("resetFormBtn");
    els.fieldName = document.getElementById("fieldName");
    els.fieldMessage = document.getElementById("fieldMessage");
    els.fieldHappiest = document.getElementById("fieldHappiest");
    els.fieldHardest = document.getElementById("fieldHardest");
    els.fieldGift = document.getElementById("fieldGift");
    els.fieldWish = document.getElementById("fieldWish");

    els.apiStatusTag = document.getElementById("apiStatusTag");
    els.deepseekKeyInput = document.getElementById("deepseekKeyInput");
    els.toggleKeyVisBtn = document.getElementById("toggleKeyVisBtn");
    els.clearKeyBtn = document.getElementById("clearKeyBtn");

    els.formErrorMsg = document.getElementById("formErrorMsg");
    els.sendLetterBtn = document.getElementById("sendLetterBtn");

    els.replySection = document.getElementById("replySection");
    els.replyBadge = document.getElementById("replyBadge");
    els.engineSourceTag = document.getElementById("engineSourceTag");
    els.replyTextContent = document.getElementById("replyTextContent");
    els.sigStroke = document.querySelector(".sig-stroke");

    els.rewriteGuideBox = document.getElementById("rewriteGuideBox");
    els.backToRewriteBtn = document.getElementById("backToRewriteBtn");
    els.toneSwitchBox = document.getElementById("toneSwitchBox");
    els.cycleToneBtn = document.getElementById("cycleToneBtn");
    els.tonePills = Array.from(document.querySelectorAll(".tone-pill"));

    els.cardStudioBox = document.getElementById("cardStudioBox");
    els.themeBtns = Array.from(document.querySelectorAll(".theme-btn"));
    els.stationeryCanvas = document.getElementById("stationeryCanvas");
    els.downloadCardBtn = document.getElementById("downloadCardBtn");
    els.writeAnotherBtn = document.getElementById("writeAnotherBtn");
    els.saveFeedbackTip = document.getElementById("saveFeedbackTip");

    els.historySection = document.getElementById("historySection");
    els.historyEmptyState = document.getElementById("historyEmptyState");
    els.historyList = document.getElementById("historyList");

    els.sendingOverlay = document.getElementById("sendingOverlay");
    els.flyingEnvelope = document.getElementById("flyingEnvelope");
    els.sendingStatusText = document.getElementById("sendingStatusText");

    els.imgPreviewModal = document.getElementById("imgPreviewModal");
    els.modalPreviewImg = document.getElementById("modalPreviewImg");
    els.closeModalBtn = document.getElementById("closeModalBtn");
    els.toastMsg = document.getElementById("toastMsg");
  }

  /* ========================================================================
     5. 圣诞倒计时 & 每日冷知识
     ======================================================================== */
  function initCountdown() {
    const now = new Date();
    const todayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const month = todayStart.getMonth(); // 0-11, 11 为 12月
    const date = todayStart.getDate();

    const iconEl = els.countdownBanner.querySelector(".countdown-icon");

    if (month === 11 && date === 25) {
      if (iconEl) iconEl.textContent = "🎅";
      els.countdownText.textContent = "圣诞快乐！";
      return;
    }

    let targetYear = todayStart.getFullYear();
    if (month === 11 && date > 25) {
      targetYear += 1;
    }
    const xmasDate = new Date(targetYear, 11, 25);
    const diffDays = Math.round((xmasDate.getTime() - todayStart.getTime()) / 86400000);
    els.countdownText.textContent = `距离圣诞节还有 ${diffDays} 天`;
  }

  function renderTrivia() {
    const item = window.SantaData.getDailyTrivia(state.triviaOffset);
    els.triviaIndex.textContent = `(${item.index}/${item.total})`;
    els.triviaText.textContent = item.text;
  }

  /* ========================================================================
     背景轻量雪花飘落动画
     ======================================================================== */
  function initSnowfall() {
    const canvas = els.snowCanvas;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    let width = (canvas.width = window.innerWidth);
    let height = (canvas.height = window.innerHeight);

    const count = width < 600 ? 38 : 65;
    const flakes = Array.from({ length: count }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      r: 1.4 + Math.random() * 2.8,
      vy: 0.45 + Math.random() * 1.1,
      vx: -0.35 + Math.random() * 0.7,
      alpha: 0.3 + Math.random() * 0.55,
      swing: Math.random() * Math.PI * 2
    }));

    window.addEventListener("resize", () => {
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
    });

    function tick() {
      ctx.clearRect(0, 0, width, height);
      const speedMul = state.snowBoost ? 3.2 : 1;

      for (let i = 0; i < flakes.length; i++) {
        const f = flakes[i];
        f.swing += 0.018;
        f.y += f.vy * speedMul;
        f.x += (f.vx + Math.sin(f.swing) * 0.35) * speedMul;

        if (f.y > height + 8) {
          f.y = -8;
          f.x = Math.random() * width;
        }
        if (f.x > width + 8) f.x = -8;
        if (f.x < -8) f.x = width + 8;

        ctx.beginPath();
        ctx.fillStyle = `rgba(255, 250, 240, ${f.alpha})`;
        ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
        ctx.fill();
      }
      requestAnimationFrame(tick);
    }

    requestAnimationFrame(tick);
  }

  /* ========================================================================
     本地存储管理：API Key 与 历史信件（最多保留 20 封，时间倒序）
     ======================================================================== */
  function loadSavedApiKey() {
    try {
      return (localStorage.getItem(STORAGE_KEYS.API_KEY) || "").trim();
    } catch (_) {
      return "";
    }
  }

  function saveApiKey(val) {
    const trimmed = String(val || "").trim();
    try {
      if (trimmed) {
        localStorage.setItem(STORAGE_KEYS.API_KEY, trimmed);
      } else {
        localStorage.removeItem(STORAGE_KEYS.API_KEY);
      }
    } catch (_) {
      // 忽略隐私无痕模式配额限制
    }
    refreshApiKeyBadge(trimmed);
  }

  function refreshApiKeyBadge(keyVal) {
    if (keyVal) {
      els.apiStatusTag.textContent = "当前：DeepSeek AI";
      els.apiStatusTag.classList.add("ai-ready");
    } else {
      els.apiStatusTag.textContent = "当前：内置回信";
      els.apiStatusTag.classList.remove("ai-ready");
    }
  }

  function loadHistoryList() {
    try {
      const raw = localStorage.getItem(STORAGE_KEYS.HISTORY);
      if (!raw) return [];
      const parsed = JSON.parse(raw);
      if (!Array.isArray(parsed)) return [];
      return parsed
        .filter((item) => item && item.id && item.formData && item.replyText)
        .sort((a, b) => b.createdAt - a.createdAt)
        .slice(0, MAX_HISTORY_COUNT);
    } catch (_) {
      return [];
    }
  }

  function saveHistoryList(list) {
    const normalized = list
      .slice()
      .sort((a, b) => b.createdAt - a.createdAt)
      .slice(0, MAX_HISTORY_COUNT);
    try {
      localStorage.setItem(STORAGE_KEYS.HISTORY, JSON.stringify(normalized));
    } catch (_) {
      showToast("浏览器本地存储空间已满，请清理部分旧记录");
    }
    return normalized;
  }

  function upsertLetterRecord(record) {
    const list = loadHistoryList();
    const idx = list.findIndex((item) => item.id === record.id);
    if (idx >= 0) {
      list[idx] = { ...list[idx], ...record };
    } else {
      list.unshift(record);
    }
    const saved = saveHistoryList(list);
    renderHistoryUI(saved);
  }

  function deleteLetterRecord(id) {
    const list = loadHistoryList().filter((item) => item.id !== id);
    const saved = saveHistoryList(list);
    if (state.currentRecord && state.currentRecord.id === id) {
      state.currentRecord = null;
      els.replySection.hidden = true;
    }
    renderHistoryUI(saved);
    showToast("已删除该封信件记录");
  }

  /* ========================================================================
     双回信引擎：内置零成本模板 + 可选 DeepSeek API
     ======================================================================== */
  async function requestDeepSeekReply(apiKey, formData, tone) {
    const toneGuideMap = {
      warm: "温情治愈：像冬夜壁炉旁捧着热可可的长辈与挚友，温柔细腻、充满鼓励与共情。",
      humorous: "温暖幽默：带着北极村圣诞老人的俏皮风趣，穿插驯鹿鲁道夫或小精灵的可爱日常细节，让人会心一笑。",
      funny: "欢脱搞笑：像冲浪十级又慈祥可爱的快乐圣诞老人，活泼接地气、包袱自然，专治各种不开心，但依然保有圣诞老人身份。"
    };

    const systemPrompt = [
      "你是住在北极村木屋里的圣诞老人本人，正在壁炉旁给写信来的朋友亲笔写一封中文回信。",
      `当前语气要求：【${toneGuideMap[tone] || toneGuideMap.warm}】`,
      "请严格遵守以下全部规则：",
      "1. 只输出回信正文（第一行以称呼开头，例如“亲爱的小明：”），绝对不要在结尾写落款签名或日期（信纸底部已印有签名）。",
      "2. 全文字数严格控制在 200 到 300 个汉字之间，分为 3 到 4 个短段落。",
      "3. 必须在信中自然嵌入并提及来信人的【名字】、【圣诞愿望】、【最想要的圣诞礼物】，并回应信中写到的开心事、难事或想说的话（至少引用 3 处具体细节），不能写放谁身上都成立的空泛套话。",
      "4. 绝对禁止出现“我是AI”、“人工智能”、“语言模型”、“程序”等任何破坏童话沉浸感的出戏词汇。",
      "5. 态度积极正面；提到礼物时，不要承诺真的寄送实物包裹，也不要涉及任何金钱交易（可幽默说明雪橇无法穿过屏幕寄快递，鼓励对方在合适时替圣诞老人好好奖励自己）。",
      "6. 若来信包含辱骂、色情、广告或明显不当内容，请温和地拒绝并引导对方擦掉不合适的词、重写一封真诚的信。"
    ].join("\n");

    const userPrompt = [
      `来信人名字：${formData.name}`,
      `今年最想对圣诞老人说的话：${formData.message || "（未填写）"}`,
      `今年最开心的事：${formData.happiest || "（未填写）"}`,
      `今年最难的事：${formData.hardest || "（未填写）"}`,
      `最想要的圣诞礼物：${formData.gift}`,
      `一个圣诞愿望：${formData.wish}`
    ].join("\n");

    const tempMap = { warm: 0.78, humorous: 0.88, funny: 0.95 };

    const response = await fetch("https://api.deepseek.com/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${apiKey}`
      },
      body: JSON.stringify({
        model: "deepseek-chat",
        temperature: tempMap[tone] || 0.82,
        max_tokens: 600,
        messages: [
          { role: "system", content: systemPrompt },
          { role: "user", content: userPrompt }
        ]
      })
    });

    if (!response.ok) {
      throw new Error(`HTTP_${response.status}`);
    }

    const data = await response.json();
    let content =
      data &&
      data.choices &&
      data.choices[0] &&
      data.choices[0].message &&
      data.choices[0].message.content
        ? String(data.choices[0].message.content).trim()
        : "";

    if (!content) {
      throw new Error("EMPTY_AI_RESPONSE");
    }

    // 清理可能多余的末尾签名与出戏词
    content = content
      .replace(/\n+\s*(你的朋友|爱你的)?\s*圣诞老人[\s·・北极村\d年月日.-]*$/g, "")
      .replace(/作为(一个|一名)?(AI|人工智能|大语言模型)[，,]?/gi, "")
      .replace(/我是(AI|人工智能)/gi, "我是圣诞老人")
      .trim();

    return content;
  }

  /**
   * 统一回信生成调度器（本地不当词拦截 -> 有Key调DeepSeek / 无Key走模板 -> 失败平滑保底）
   */
  async function generateSantaReply(formData, tone, variantSeed) {
    // 1. 本地不当内容温和拦截
    if (window.SantaData.hasInappropriateContent(formData)) {
      return {
        replyText: window.SantaData.buildGentleRejectReply(formData.name),
        source: "moderation",
        rejected: true
      };
    }

    // 2. 判断是否填写了 DeepSeek API Key
    const apiKey = loadSavedApiKey();
    if (apiKey) {
      try {
        const aiText = await requestDeepSeekReply(apiKey, formData, tone);
        return {
          replyText: aiText,
          source: "deepseek",
          rejected: false
        };
      } catch (err) {
        // Key 无效或网络不通时温和提示，并无缝使用内置模板保底，绝不白屏报错
        const fallbackText = window.SantaData.generateTemplateReply(
          formData,
          tone,
          variantSeed
        );
        showToast("DeepSeek 接口未连通（请检查 Key 或余额），已为你切换北极村内置回信");
        return {
          replyText: fallbackText,
          source: "template-fallback",
          rejected: false
        };
      }
    }

    // 3. 默认零成本内置模板引擎
    const tplText = window.SantaData.generateTemplateReply(formData, tone, variantSeed);
    return {
      replyText: tplText,
      source: "template",
      rejected: false
    };
  }

  /* ========================================================================
     表单读取、校验与寄信动画流程
     ======================================================================== */
  function getFormValues() {
    return {
      name: els.fieldName.value.trim(),
      message: els.fieldMessage.value.trim(),
      happiest: els.fieldHappiest.value.trim(),
      hardest: els.fieldHardest.value.trim(),
      gift: els.fieldGift.value.trim(),
      wish: els.fieldWish.value.trim()
    };
  }

  function setFormValues(data = {}) {
    els.fieldName.value = data.name || "";
    els.fieldMessage.value = data.message || "";
    els.fieldHappiest.value = data.happiest || "";
    els.fieldHardest.value = data.hardest || "";
    els.fieldGift.value = data.gift || "";
    els.fieldWish.value = data.wish || "";
  }

  function validateForm(data) {
    if (!data.name) {
      return { valid: false, msg: "请先写下你的名字，好让圣诞老人称呼你哦～", focusEl: els.fieldName };
    }
    if (!data.gift) {
      return { valid: false, msg: "告诉圣诞老人你最想要的圣诞礼物是什么吧～", focusEl: els.fieldGift };
    }
    if (!data.wish) {
      return { valid: false, msg: "别忘了许下一个今年的圣诞愿望呀～", focusEl: els.fieldWish };
    }
    return { valid: true };
  }

  function showFormError(msg, focusEl) {
    els.formErrorMsg.textContent = msg;
    els.formErrorMsg.hidden = false;
    if (focusEl && typeof focusEl.focus === "function") {
      focusEl.focus();
    }
  }

  function clearFormError() {
    els.formErrorMsg.hidden = true;
    els.formErrorMsg.textContent = "";
  }

  function playSendAnimation(minDurationMs = 1650) {
    els.sendingOverlay.hidden = false;
    els.sendingStatusText.textContent = "信封已盖上火漆印，正乘着风雪飞往北极村……";
    state.snowBoost = true;

    // 重置并触发信封飞走 CSS 动画
    els.flyingEnvelope.classList.remove("animate-fly");
    void els.flyingEnvelope.offsetWidth;
    els.flyingEnvelope.classList.add("animate-fly");

    const slowTimer = setTimeout(() => {
      if (!els.sendingOverlay.hidden) {
        els.sendingStatusText.textContent = "圣诞老人正戴着老花镜，在壁炉边为你亲笔写回信……";
      }
    }, 1500);

    return new Promise((resolve) => {
      setTimeout(() => {
        resolve(() => {
          clearTimeout(slowTimer);
          state.snowBoost = false;
          els.sendingOverlay.hidden = true;
          els.flyingEnvelope.classList.remove("animate-fly");
        });
      }, minDurationMs);
    });
  }

  async function handleFormSubmit(event) {
    event.preventDefault();
    if (state.isGenerating) return;

    clearFormError();
    const formData = getFormValues();
    const check = validateForm(formData);
    if (!check.valid) {
      showFormError(check.msg, check.focusEl);
      return;
    }

    // 同步保存当前输入框中的 API Key（如有）
    saveApiKey(els.deepseekKeyInput.value);

    state.isGenerating = true;
    els.sendLetterBtn.disabled = true;

    const initialTone = "warm";
    const initialTheme =
      (state.currentRecord && state.currentRecord.themeKey) || "classic-red";
    state.variantCounter += 1;

    let closeOverlay = null;
    try {
      const [result, stopAnim] = await Promise.all([
        generateSantaReply(formData, initialTone, state.variantCounter),
        playSendAnimation(1650)
      ]);
      closeOverlay = stopAnim;
      closeOverlay();

      if (result.rejected) {
        // 温和拒绝并引导重写，不计入正式历史信件
        state.currentRecord = {
          id: null,
          createdAt: Date.now(),
          formData,
          replyText: result.replyText,
          tone: initialTone,
          themeKey: initialTheme,
          source: result.source,
          rejected: true
        };
        renderReplyAndCardUI(state.currentRecord);
      } else {
        const newRecord = {
          id: `letter_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
          createdAt: Date.now(),
          formData,
          replyText: result.replyText,
          tone: initialTone,
          themeKey: initialTheme,
          source: result.source,
          rejected: false
        };
        state.currentRecord = newRecord;
        upsertLetterRecord(newRecord);
        renderReplyAndCardUI(newRecord);
      }

      els.replySection.scrollIntoView({ behavior: "smooth", block: "start" });
    } finally {
      if (closeOverlay) closeOverlay();
      state.isGenerating = false;
      els.sendLetterBtn.disabled = false;
    }
  }

  /* ========================================================================
     回信展示、语气切换与信纸渲染
     ======================================================================== */
  function replaySignatureStroke() {
    if (!els.sigStroke) return;
    els.sigStroke.style.animation = "none";
    void els.sigStroke.getBoundingClientRect();
    els.sigStroke.style.animation = "drawSignature 1.3s ease forwards";
  }

  function renderReplyAndCardUI(record) {
    if (!record) return;
    els.replySection.hidden = false;
    els.replyTextContent.textContent = record.replyText;
    replaySignatureStroke();

    if (record.rejected) {
      els.replyBadge.textContent = "🎅 北极村温馨提醒";
      els.engineSourceTag.textContent = "圣诞邮局守则";
      els.rewriteGuideBox.hidden = false;
      els.toneSwitchBox.hidden = true;
      els.cardStudioBox.hidden = true;
      return;
    }

    els.rewriteGuideBox.hidden = true;
    els.toneSwitchBox.hidden = false;
    els.cardStudioBox.hidden = false;

    const toneInfo =
      window.SantaData.TONE_META[record.tone] || window.SantaData.TONE_META.warm;
    els.replyBadge.textContent = `${toneInfo.badge} · 北极村回信`;

    if (record.source === "deepseek") {
      els.engineSourceTag.textContent = "✨ DeepSeek AI 回信";
    } else if (record.source === "template-fallback") {
      els.engineSourceTag.textContent = "北极邮局保底回信";
    } else {
      els.engineSourceTag.textContent = "北极邮局盖章回信";
    }

    // 同步语气按钮高亮
    els.tonePills.forEach((btn) => {
      btn.classList.toggle("active", btn.dataset.tone === record.tone);
    });

    // 同步信纸款式按钮高亮
    const activeTheme = record.themeKey || "classic-red";
    els.themeBtns.forEach((btn) => {
      btn.classList.toggle("active", btn.dataset.theme === activeTheme);
    });

    // 渲染高清信纸卡片
    window.SantaCard.renderStationeryCard(els.stationeryCanvas, {
      replyText: record.replyText,
      themeKey: activeTheme,
      createdAt: record.createdAt
    });

    els.saveFeedbackTip.textContent = "点击“保存图片”即可下载高清 PNG 信纸卡片";
  }

  async function switchReplyTone(targetTone) {
    if (!state.currentRecord || state.currentRecord.rejected || state.isGenerating) {
      return;
    }

    state.isGenerating = true;
    state.variantCounter += 1;
    els.cycleToneBtn.disabled = true;
    els.tonePills.forEach((b) => (b.disabled = true));

    const prevLabel = els.cycleToneBtn.textContent;
    els.cycleToneBtn.textContent = "✨ 正在重写……";

    try {
      const result = await generateSantaReply(
        state.currentRecord.formData,
        targetTone,
        state.variantCounter
      );

      state.currentRecord = {
        ...state.currentRecord,
        tone: targetTone,
        replyText: result.replyText,
        source: result.source
      };

      if (state.currentRecord.id) {
        upsertLetterRecord(state.currentRecord);
      }
      renderReplyAndCardUI(state.currentRecord);

      const toneLabel =
        (window.SantaData.TONE_META[targetTone] &&
          window.SantaData.TONE_META[targetTone].label) ||
        "新";
      showToast(`已切换为「${toneLabel}」语气回信`);
    } finally {
      state.isGenerating = false;
      els.cycleToneBtn.disabled = false;
      els.cycleToneBtn.textContent = prevLabel;
      els.tonePills.forEach((b) => (b.disabled = false));
    }
  }

  function switchCardTheme(themeKey) {
    if (!state.currentRecord || state.currentRecord.rejected) return;
    state.currentRecord.themeKey = themeKey;

    els.themeBtns.forEach((btn) => {
      btn.classList.toggle("active", btn.dataset.theme === themeKey);
    });

    window.SantaCard.renderStationeryCard(els.stationeryCanvas, {
      replyText: state.currentRecord.replyText,
      themeKey,
      createdAt: state.currentRecord.createdAt
    });

    if (state.currentRecord.id) {
      upsertLetterRecord(state.currentRecord);
    }
  }

  async function handleDownloadCard() {
    if (!state.currentRecord || state.currentRecord.rejected) return;
    const recipientName = state.currentRecord.formData.name || "朋友";

    const res = await window.SantaCard.downloadStationeryPNG(
      els.stationeryCanvas,
      recipientName
    );
    state.lastCardDataUrl = res.dataUrl;

    showToast("高清信纸卡片 PNG 已开始下载！");
    els.saveFeedbackTip.innerHTML =
      '✅ 已触发 PNG 下载！若在微信等内置浏览器未自动弹出，可 <button type="button" class="text-link-btn" id="openLongPressModalBtn">点此长按保存图片</button>';

    const openModalBtn = document.getElementById("openLongPressModalBtn");
    if (openModalBtn) {
      openModalBtn.addEventListener("click", () => {
        if (state.lastCardDataUrl) {
          els.modalPreviewImg.src = state.lastCardDataUrl;
          els.imgPreviewModal.hidden = false;
        }
      });
    }
  }

  /* ========================================================================
     4. 我的信件（历史记录 UI 渲染）
     ======================================================================== */
  function formatTime(ts) {
    const d = new Date(ts);
    const m = String(d.getMonth() + 1).padStart(2, "0");
    const day = String(d.getDate()).padStart(2, "0");
    const hh = String(d.getHours()).padStart(2, "0");
    const mm = String(d.getMinutes()).padStart(2, "0");
    return `${m}-${day} ${hh}:${mm}`;
  }

  function escapeHtml(str) {
    return String(str || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function renderHistoryUI(records) {
    const list = records || loadHistoryList();
    els.historyCountBadge.textContent = String(list.length);

    if (list.length === 0) {
      els.historyEmptyState.hidden = false;
      els.historyList.hidden = true;
      els.historyList.innerHTML = "";
      return;
    }

    els.historyEmptyState.hidden = true;
    els.historyList.hidden = false;

    els.historyList.innerHTML = list
      .map((item) => {
        const toneMeta =
          window.SantaData.TONE_META[item.tone] || window.SantaData.TONE_META.warm;
        const name = escapeHtml(item.formData.name || "朋友");
        const wish = escapeHtml(item.formData.wish || "");
        const gift = escapeHtml(item.formData.gift || "");
        return `
          <li class="history-item" data-id="${escapeHtml(item.id)}">
            <div class="history-item-top">
              <span class="history-who">To ${name} · ${toneMeta.label}回信</span>
              <span class="history-time">${formatTime(item.createdAt)}</span>
            </div>
            <p class="history-summary">愿望：${wish} ｜ 期待礼物：${gift}</p>
            <div class="history-actions">
              <button type="button" class="hist-btn primary" data-action="view" data-id="${escapeHtml(item.id)}">查看回信</button>
              <button type="button" class="hist-btn" data-action="card" data-id="${escapeHtml(item.id)}">生成卡片</button>
              <button type="button" class="hist-btn danger" data-action="delete" data-id="${escapeHtml(item.id)}">删除</button>
            </div>
          </li>
        `;
      })
      .join("");
  }

  function handleHistoryClick(event) {
    const btn = event.target.closest("button[data-action]");
    if (!btn) return;

    const action = btn.dataset.action;
    const id = btn.dataset.id;
    const list = loadHistoryList();
    const found = list.find((item) => item.id === id);

    if (action === "delete") {
      deleteLetterRecord(id);
      return;
    }

    if (!found) return;

    state.currentRecord = { ...found };
    setFormValues(found.formData);
    renderReplyAndCardUI(state.currentRecord);

    if (action === "card") {
      els.cardStudioBox.scrollIntoView({ behavior: "smooth", block: "start" });
      showToast("已为你重新展开信纸卡片");
    } else {
      els.replySection.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  }

  /* ========================================================================
     辅助提示与事件绑定
     ======================================================================== */
  let toastTimer = null;
  function showToast(message) {
    if (!els.toastMsg) return;
    els.toastMsg.textContent = message;
    els.toastMsg.hidden = false;
    if (toastTimer) clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      els.toastMsg.hidden = true;
    }, 2800);
  }

  function bindEvents() {
    // 顶部跳往历史记录
    els.jumpHistoryBtn.addEventListener("click", () => {
      els.historySection.scrollIntoView({ behavior: "smooth", block: "start" });
    });

    // 换一条圣诞冷知识
    els.nextTriviaBtn.addEventListener("click", () => {
      state.triviaOffset += 1;
      renderTrivia();
    });

    // 填入示例与清空表单
    els.fillDemoBtn.addEventListener("click", () => {
      clearFormError();
      setFormValues({
        name: "小明",
        message: "今年虽然备考很辛苦，但我一直咬牙坚持没有放弃！",
        happiest: "秋天傍晚和室友在操场看了一场橘子味的晚霞",
        hardest: "每天天没亮就早起背书，偶尔也会焦虑失眠",
        gift: "一副耳机",
        wish: "考研上岸"
      });
      showToast("已填入示例心愿，可直接寄出或按你的故事修改～");
    });

    els.resetFormBtn.addEventListener("click", () => {
      clearFormError();
      els.letterForm.reset();
      showToast("信纸已清空");
    });

    // DeepSeek API Key 存取与显隐切换
    els.deepseekKeyInput.addEventListener("input", () => {
      saveApiKey(els.deepseekKeyInput.value);
    });

    els.toggleKeyVisBtn.addEventListener("click", () => {
      const isPwd = els.deepseekKeyInput.type === "password";
      els.deepseekKeyInput.type = isPwd ? "text" : "password";
      els.toggleKeyVisBtn.textContent = isPwd ? "隐藏" : "显示";
    });

    els.clearKeyBtn.addEventListener("click", () => {
      els.deepseekKeyInput.value = "";
      saveApiKey("");
      showToast("已清除 API Key，恢复默认内置回信");
    });

    // 提交寄信
    els.letterForm.addEventListener("submit", handleFormSubmit);

    // 不当内容引导返回重写
    els.backToRewriteBtn.addEventListener("click", () => {
      els.replySection.hidden = true;
      els.writeSection.scrollIntoView({ behavior: "smooth", block: "start" });
      els.fieldMessage.focus();
    });

    // 换一种语气（循环切换按钮 + 三档胶囊直选）
    els.cycleToneBtn.addEventListener("click", () => {
      if (!state.currentRecord) return;
      const order = window.SantaData.TONE_ORDER;
      const curIdx = order.indexOf(state.currentRecord.tone);
      const nextTone = order[(curIdx + 1) % order.length];
      switchReplyTone(nextTone);
    });

    els.tonePills.forEach((btn) => {
      btn.addEventListener("click", () => {
        switchReplyTone(btn.dataset.tone);
      });
    });

    // 切换 3 款信纸主题
    els.themeBtns.forEach((btn) => {
      btn.addEventListener("click", () => {
        switchCardTheme(btn.dataset.theme);
      });
    });

    // 保存信纸图片 PNG
    els.downloadCardBtn.addEventListener("click", handleDownloadCard);

    // 再写一封
    els.writeAnotherBtn.addEventListener("click", () => {
      els.writeSection.scrollIntoView({ behavior: "smooth", block: "start" });
      els.fieldName.focus();
    });

    // 历史列表事件委托
    els.historyList.addEventListener("click", handleHistoryClick);

    // 关闭长按存图模态框
    els.closeModalBtn.addEventListener("click", () => {
      els.imgPreviewModal.hidden = true;
    });
    els.imgPreviewModal.addEventListener("click", (e) => {
      if (e.target === els.imgPreviewModal) {
        els.imgPreviewModal.hidden = true;
      }
    });
  }

  function initApp() {
    cacheDom();
    initCountdown();
    renderTrivia();
    initSnowfall();

    // 恢复本地保存的 API Key 状态（若有）
    const savedKey = loadSavedApiKey();
    els.deepseekKeyInput.value = savedKey;
    refreshApiKeyBadge(savedKey);

    // 加载本地历史信件列表
    const history = loadHistoryList();
    renderHistoryUI(history);

    bindEvents();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initApp);
  } else {
    initApp();
  }
})();
