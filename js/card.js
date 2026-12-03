/**
 * 圣诞信纸卡片高清 Canvas 渲染与导出引擎
 * 包含：复古信纸底色肌理、雪花边框、“北极村 · 圣诞邮局”红色邮戳、避头尾中文排版、手写体签名
 * 支持款式：经典红 (classic-red)、雪夜蓝 (snow-blue)、复古牛皮纸 (vintage-kraft)
 */

const CARD_THEMES = {
  "classic-red": {
    name: "经典红",
    outerStart: "#8f1e22",
    outerEnd: "#5d1013",
    outerSnow: "rgba(255, 240, 215, 0.22)",
    paperStart: "#fffaf0",
    paperEnd: "#f6ead3",
    paperGrain: "rgba(175, 138, 90, 0.05)",
    ruleLine: "rgba(196, 164, 122, 0.26)",
    borderOuter: "#a62629",
    borderInner: "#c99b3b",
    cornerSnow: "#b02a2d",
    watermarkSnow: "rgba(196, 152, 92, 0.09)",
    headerTitle: "#8c1d20",
    headerSub: "#9e7b4f",
    inkColor: "#2f2219",
    stampColor: "#b82528",
    sigStroke: "#9e2124",
    sigCaption: "#4a2518",
    footerText: "rgba(252, 234, 197, 0.88)"
  },
  "snow-blue": {
    name: "雪夜蓝",
    outerStart: "#183354",
    outerEnd: "#0d1d33",
    outerSnow: "rgba(226, 241, 255, 0.26)",
    paperStart: "#f8fbff",
    paperEnd: "#e8f1fb",
    paperGrain: "rgba(90, 130, 175, 0.04)",
    ruleLine: "rgba(135, 168, 204, 0.26)",
    borderOuter: "#2c5282",
    borderInner: "#8fb2d9",
    cornerSnow: "#2b5486",
    watermarkSnow: "rgba(110, 152, 198, 0.1)",
    headerTitle: "#1d3e68",
    headerSub: "#5d7ba3",
    inkColor: "#1b2a3d",
    stampColor: "#b8292f",
    sigStroke: "#a8242b",
    sigCaption: "#1d385c",
    footerText: "rgba(224, 238, 255, 0.88)"
  },
  "vintage-kraft": {
    name: "复古牛皮纸",
    outerStart: "#5a3b22",
    outerEnd: "#3b2514",
    outerSnow: "rgba(245, 222, 184, 0.2)",
    paperStart: "#eedbc0",
    paperEnd: "#dfc39b",
    paperGrain: "rgba(104, 68, 34, 0.07)",
    ruleLine: "rgba(128, 90, 52, 0.24)",
    borderOuter: "#734b28",
    borderInner: "#9e7035",
    cornerSnow: "#6e4623",
    watermarkSnow: "rgba(115, 78, 42, 0.1)",
    headerTitle: "#5c3718",
    headerSub: "#7d5836",
    inkColor: "#2d1c0e",
    stampColor: "#9f231e",
    sigStroke: "#8f201b",
    sigCaption: "#472910",
    footerText: "rgba(243, 222, 188, 0.86)"
  }
};

// 行首禁则标点（避头尾，保证中文信纸排版专业美观）
const NO_START_PUNCT = /^[，。！？；：、”’）》〉】…—,.!?;:)\]]/;

/**
 * 将单段文本按最大像素宽度折行，处理中文标点避头
 */
function wrapParagraph(ctx, text, maxWidth) {
  const chars = Array.from(text);
  const lines = [];
  let currentLine = "";

  for (let i = 0; i < chars.length; i++) {
    const ch = chars[i];
    const testLine = currentLine + ch;
    const width = ctx.measureText(testLine).width;

    if (width > maxWidth && currentLine.length > 0) {
      // 如果下一个字符是禁放行首的标点，将其留在上一行末尾或把上一行末字推到下一行
      if (NO_START_PUNCT.test(ch)) {
        lines.push(testLine);
        currentLine = "";
      } else {
        lines.push(currentLine);
        currentLine = ch;
      }
    } else {
      currentLine = testLine;
    }
  }
  if (currentLine) {
    lines.push(currentLine);
  }
  return lines;
}

/**
 * 绘制圆角矩形路径
 */
function roundRectPath(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r);
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}

/**
 * 绘制精致六角分形雪花
 */
function drawSnowflake(ctx, cx, cy, radius, color, lineWidth = 2) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.strokeStyle = color;
  ctx.lineWidth = lineWidth;
  ctx.lineCap = "round";

  for (let i = 0; i < 6; i++) {
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(0, -radius);

    // 第一组分叉
    const b1 = radius * 0.58;
    const s1 = radius * 0.26;
    ctx.moveTo(0, -b1);
    ctx.lineTo(-s1, -b1 - s1 * 0.8);
    ctx.moveTo(0, -b1);
    ctx.lineTo(s1, -b1 - s1 * 0.8);

    // 第二组分叉
    const b2 = radius * 0.32;
    const s2 = radius * 0.18;
    ctx.moveTo(0, -b2);
    ctx.lineTo(-s2, -b2 - s2 * 0.8);
    ctx.moveTo(0, -b2);
    ctx.lineTo(s2, -b2 - s2 * 0.8);

    ctx.stroke();
    ctx.rotate(Math.PI / 3);
  }

  // 中心小圆点
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.arc(0, 0, lineWidth * 1.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

/**
 * 绘制复古纸张细微颗粒纹理（确定性伪随机，保证重绘不闪烁）
 */
function drawPaperTexture(ctx, x, y, w, h, grainColor) {
  ctx.save();
  ctx.fillStyle = grainColor;
  let seed = 20261225;
  const rand = () => {
    seed = (seed * 1664525 + 1013904223) % 4294967296;
    return seed / 4294967296;
  };

  for (let i = 0; i < 420; i++) {
    const px = x + rand() * w;
    const py = y + rand() * h;
    const sz = 1 + rand() * 2.2;
    ctx.fillRect(px, py, sz, sz);
  }
  ctx.restore();
}

/**
 * 绘制右上角红色圆形邮戳：“北极村 · 圣诞邮局” + 邮资波浪线
 */
function drawPostmarkStamp(ctx, cx, cy, stampColor, dateLabel) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate((-11 * Math.PI) / 180);
  ctx.strokeStyle = stampColor;
  ctx.fillStyle = stampColor;
  ctx.globalAlpha = 0.88;

  // 左侧经典邮政销票波浪线
  ctx.lineWidth = 2.2;
  for (let row = -18; row <= 18; row += 12) {
    ctx.beginPath();
    const startX = -158;
    ctx.moveTo(startX, row);
    for (let x = startX; x < -74; x += 21) {
      ctx.quadraticCurveTo(x + 5.2, row - 5, x + 10.5, row);
      ctx.quadraticCurveTo(x + 15.7, row + 5, x + 21, row);
    }
    ctx.stroke();
  }

  const outerR = 72;
  const innerR = 63;

  // 外粗环与内细环
  ctx.lineWidth = 3.5;
  ctx.beginPath();
  ctx.arc(0, 0, outerR, 0, Math.PI * 2);
  ctx.stroke();

  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.arc(0, 0, innerR, 0, Math.PI * 2);
  ctx.stroke();

  // 中间横幅双横线
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.moveTo(-58, -15);
  ctx.lineTo(58, -15);
  ctx.moveTo(-58, 17);
  ctx.lineTo(58, 17);
  ctx.stroke();

  // 邮戳核心文字：“北极村 · 圣诞邮局”
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.font = 'bold 13.5px "PingFang SC", "Microsoft YaHei", sans-serif';
  ctx.fillText("北极村 · 圣诞邮局", 0, 1);

  // 上方英文与星标
  ctx.font = "bold 11px Georgia, serif";
  ctx.fillText("★ NORTH POLE ★", 0, -34);

  // 下方日期与邮戳编号
  ctx.font = 'bold 12px "Courier New", Georgia, monospace';
  ctx.fillText(dateLabel, 0, 34);

  ctx.font = "10px Georgia, serif";
  ctx.fillText("SANTA POST", 0, 48);

  ctx.restore();
}

/**
 * 绘制手写体签名 Santa Claus（与网页 SVG 同源连笔轨迹）
 */
function drawHandwrittenSignature(ctx, x, y, strokeColor) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(1.12, 1.12);
  ctx.strokeStyle = strokeColor;
  ctx.lineWidth = 2.6;
  ctx.lineCap = "round";
  ctx.lineJoin = "round";

  const pathStr =
    "M16 42 C22 18, 42 12, 48 24 C53 34, 30 47, 22 44 C36 46, 58 34, 65 27 C69 23, 62 39, 71 39 C78 39, 83 28, 88 28 C92 28, 91 39, 98 39 C106 39, 112 20, 116 15 C113 26, 111 39, 119 39 C126 39, 132 29, 138 30 C143 31, 139 40, 148 39 M106 25 L126 23 M162 20 C150 18, 144 38, 158 41 C170 43, 180 28, 185 16 C181 28, 179 40, 187 40 C194 40, 199 31, 204 31 C208 31, 207 40, 214 40 C221 40, 226 32, 232 34";

  if (typeof Path2D !== "undefined") {
    const p = new Path2D(pathStr);
    ctx.stroke(p);
  } else {
    ctx.font = "italic 30px Georgia, serif";
    ctx.fillStyle = strokeColor;
    ctx.fillText("Santa Claus", 20, 38);
  }
  ctx.restore();
}

/**
 * 渲染完整圣诞信纸卡片到指定 Canvas
 * @param {HTMLCanvasElement} canvas 目标画布
 * @param {Object} options 渲染参数 { replyText, themeKey, dateStr }
 */
function renderStationeryCard(canvas, options = {}) {
  if (!canvas) return;
  const theme = CARD_THEMES[options.themeKey] || CARD_THEMES["classic-red"];
  const replyText = String(options.replyText || "").trim();
  const dateObj = options.createdAt ? new Date(options.createdAt) : new Date();
  const yyyy = dateObj.getFullYear();
  const mm = String(dateObj.getMonth() + 1).padStart(2, "0");
  const dd = String(dateObj.getDate()).padStart(2, "0");
  const stampDate = `${yyyy}.${mm}.${dd}`;

  const W = 900;
  const outerPad = 46;
  const paperX = outerPad;
  const paperY = 52;
  const paperW = W - outerPad * 2;
  const textPadX = 68;
  const textMaxW = paperW - textPadX * 2;

  const ctx = canvas.getContext("2d");
  const bodyFont = '29px "PingFang SC", "Hiragino Sans GB", "Microsoft YaHei", serif';
  const greetingFont = 'bold 31px "PingFang SC", "Hiragino Sans GB", "Microsoft YaHei", serif';
  const lineHeight = 52;

  // 1. 预先测量段落折行，计算动态画布高度（确保任何长度都不截断、不空旷）
  ctx.font = bodyFont;
  const rawParagraphs = replyText
    .split(/\n+/)
    .map((p) => p.trim())
    .filter(Boolean);

  const layoutBlocks = rawParagraphs.map((para, index) => {
    // 第一段通常是称呼（如“亲爱的小明：”），不缩进；正文段落首行缩进两格全角空格
    const isGreeting = index === 0 && para.length <= 22 && /[：:!！]$/.test(para);
    ctx.font = isGreeting ? greetingFont : bodyFont;
    const textToWrap = isGreeting ? para : "　　" + para;
    const lines = wrapParagraph(ctx, textToWrap, textMaxW);
    return {
      isGreeting,
      lines
    };
  });

  let totalTextHeight = 0;
  layoutBlocks.forEach((blk, idx) => {
    totalTextHeight += blk.lines.length * lineHeight;
    if (idx < layoutBlocks.length - 1) {
      totalTextHeight += blk.isGreeting ? 18 : 22;
    }
  });

  const headerAreaH = 178;
  const signatureAreaH = 190;
  const paperH = Math.max(960, headerAreaH + totalTextHeight + signatureAreaH);
  const H = paperY + paperH + 74;

  canvas.width = W;
  canvas.height = H;

  // 2. 绘制外层圣诞主题衬底与雪花星点
  const outerGrad = ctx.createLinearGradient(0, 0, W, H);
  outerGrad.addColorStop(0, theme.outerStart);
  outerGrad.addColorStop(1, theme.outerEnd);
  ctx.fillStyle = outerGrad;
  ctx.fillRect(0, 0, W, H);

  // 外衬装饰雪花边框点缀
  const edgeSnowCoords = [
    [24, 26, 13],
    [W - 24, 26, 13],
    [24, H - 28, 13],
    [W - 24, H - 28, 13],
    [W * 0.25, 24, 9],
    [W * 0.5, 22, 11],
    [W * 0.75, 24, 9],
    [22, H * 0.33, 9],
    [W - 22, H * 0.33, 9],
    [22, H * 0.66, 9],
    [W - 22, H * 0.66, 9]
  ];
  edgeSnowCoords.forEach(([sx, sy, sr]) => {
    drawSnowflake(ctx, sx, sy, sr, theme.outerSnow, 1.6);
  });

  // 3. 绘制内部复古信纸投影与主体
  ctx.save();
  ctx.shadowColor = "rgba(0, 0, 0, 0.32)";
  ctx.shadowBlur = 28;
  ctx.shadowOffsetY = 10;
  roundRectPath(ctx, paperX, paperY, paperW, paperH, 16);
  const paperGrad = ctx.createLinearGradient(paperX, paperY, paperX, paperY + paperH);
  paperGrad.addColorStop(0, theme.paperStart);
  paperGrad.addColorStop(1, theme.paperEnd);
  ctx.fillStyle = paperGrad;
  ctx.fill();
  ctx.restore();

  // 复古纸张颗粒纹理
  drawPaperTexture(ctx, paperX, paperY, paperW, paperH, theme.paperGrain);

  // 4. 绘制双层精致雪花边框
  const b1Pad = 18;
  ctx.strokeStyle = theme.borderOuter;
  ctx.lineWidth = 2.6;
  roundRectPath(
    ctx,
    paperX + b1Pad,
    paperY + b1Pad,
    paperW - b1Pad * 2,
    paperH - b1Pad * 2,
    10
  );
  ctx.stroke();

  const b2Pad = 27;
  ctx.save();
  ctx.strokeStyle = theme.borderInner;
  ctx.lineWidth = 1.5;
  ctx.setLineDash([8, 6]);
  roundRectPath(
    ctx,
    paperX + b2Pad,
    paperY + b2Pad,
    paperW - b2Pad * 2,
    paperH - b2Pad * 2,
    7
  );
  ctx.stroke();
  ctx.restore();

  // 信纸四角对称大雪花徽章（先擦除角落背景圆，再画精细雪花）
  const corners = [
    [paperX + 34, paperY + 34],
    [paperX + paperW - 34, paperY + 34],
    [paperX + 34, paperY + paperH - 34],
    [paperX + paperW - 34, paperY + paperH - 34]
  ];
  corners.forEach(([cx, cy]) => {
    ctx.save();
    ctx.fillStyle = theme.paperStart;
    ctx.beginPath();
    ctx.arc(cx, cy, 22, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
    drawSnowflake(ctx, cx, cy, 17, theme.cornerSnow, 2.1);
  });

  // 信纸中央偏下淡淡的大雪花水印
  drawSnowflake(
    ctx,
    paperX + paperW * 0.5,
    paperY + paperH * 0.54,
    130,
    theme.watermarkSnow,
    3.2
  );

  // 5. 绘制信纸抬头（左上角复古信笺眉标）
  const contentLeft = paperX + textPadX;
  const headerTop = paperY + 76;

  ctx.fillStyle = theme.headerTitle;
  ctx.textAlign = "left";
  ctx.textBaseline = "alphabetic";
  ctx.font = 'bold 26px "Songti SC", "STSong", Georgia, serif';
  ctx.fillText("✦ 北极村圣诞来信 · WINTER LETTER", contentLeft, headerTop);

  ctx.fillStyle = theme.headerSub;
  ctx.font = '18px Georgia, "PingFang SC", serif';
  ctx.fillText("From Santa's Cabin, Arctic Circle", contentLeft, headerTop + 30);

  // 抬头分割装饰线
  ctx.strokeStyle = theme.borderInner;
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(contentLeft, headerTop + 50);
  ctx.lineTo(paperX + paperW - textPadX, headerTop + 50);
  ctx.stroke();

  // 6. 绘制右上角红色邮戳“北极村 · 圣诞邮局”
  drawPostmarkStamp(
    ctx,
    paperX + paperW - 128,
    paperY + 114,
    theme.stampColor,
    stampDate
  );

  // 7. 绘制复古信笺横线与回信正文
  let cursorY = paperY + headerAreaH + 34;

  layoutBlocks.forEach((blk, idx) => {
    ctx.font = blk.isGreeting ? greetingFont : bodyFont;
    ctx.fillStyle = theme.inkColor;

    blk.lines.forEach((line) => {
      // 信笺浅横线垫底
      ctx.save();
      ctx.strokeStyle = theme.ruleLine;
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(contentLeft, cursorY + 11);
      ctx.lineTo(paperX + paperW - textPadX, cursorY + 11);
      ctx.stroke();
      ctx.restore();

      // 绘制文字
      ctx.fillText(line, contentLeft, cursorY);
      cursorY += lineHeight;
    });

    if (idx < layoutBlocks.length - 1) {
      cursorY += blk.isGreeting ? 18 : 22;
    }
  });

  // 8. 绘制右下角圣诞老人手写签名与落款“圣诞老人 · 北极村”
  const sigBaseY = paperY + paperH - 150;
  const sigRightX = paperX + paperW - textPadX;

  drawHandwrittenSignature(ctx, sigRightX - 270, sigBaseY - 12, theme.sigStroke);

  ctx.textAlign = "right";
  ctx.fillStyle = theme.sigCaption;
  ctx.font = 'bold 26px "KaiTi", "STKaiti", "Songti SC", Georgia, serif';
  ctx.fillText("圣诞老人 · 北极村", sigRightX, sigBaseY + 68);

  ctx.fillStyle = theme.headerSub;
  ctx.font = '18px Georgia, "Courier New", serif';
  ctx.fillText(`${yyyy} 年 ${mm} 月 ${dd} 日`, sigRightX, sigBaseY + 96);

  // 9. 外框底部温情标语
  ctx.textAlign = "center";
  ctx.fillStyle = theme.footerText;
  ctx.font = '20px "PingFang SC", "Microsoft YaHei", sans-serif';
  ctx.fillText(
    "✦ 写信给圣诞老人 · 给今年认真生活的你一份冬日回响 ✦",
    W / 2,
    H - 28
  );
}

/**
 * 导出并下载高清 PNG 信纸图片
 * @param {HTMLCanvasElement} canvas 已绘制好的信纸画布
 * @param {string} userName 收信人名字
 * @returns {Promise<{dataUrl: string, triggered: boolean}>}
 */
function downloadStationeryPNG(canvas, userName = "朋友") {
  return new Promise((resolve) => {
    const safeName = String(userName || "朋友")
      .replace(/[\\/:*?"<>|\s]+/g, "")
      .slice(0, 12) || "朋友";
    const fileName = `圣诞老人回信_${safeName}.png`;
    const dataUrl = canvas.toDataURL("image/png");

    const triggerAnchorDownload = (href, revokeAfter = false) => {
      const link = document.createElement("a");
      link.href = href;
      link.download = fileName;
      link.style.display = "none";
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      if (revokeAfter) {
        setTimeout(() => URL.revokeObjectURL(href), 3000);
      }
    };

    if (typeof canvas.toBlob === "function") {
      canvas.toBlob((blob) => {
        if (blob) {
          const blobUrl = URL.createObjectURL(blob);
          triggerAnchorDownload(blobUrl, true);
          resolve({ dataUrl, triggered: true });
        } else {
          triggerAnchorDownload(dataUrl, false);
          resolve({ dataUrl, triggered: true });
        }
      }, "image/png");
    } else {
      triggerAnchorDownload(dataUrl, false);
      resolve({ dataUrl, triggered: true });
    }
  });
}

window.SantaCard = {
  CARD_THEMES,
  renderStationeryCard,
  downloadStationeryPNG
};
