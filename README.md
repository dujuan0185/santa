# 写信给圣诞老人（网页版 MVP）

> “给圣诞老人写封信，他会回信给你。”

一款纯前端、零成本优先、重情感体验与社交分享的圣诞主题单页网页应用。所有信件仅保存在用户本地浏览器（`localStorage`），无需后端与登录即可直接上线。

---

## 功能概览（第一步 MVP）

1. **写信与寄出动画**：6 项引导式心事与愿望输入，点击“寄出”触发火漆信封飞往北极村与风雪飘落动画。
2. **双引擎圣诞老人回信**：
   - **默认零成本模板引擎**：内置温情、幽默、搞笑 3 档多套精细插槽模板（200–300 字），自动融入来信人的名字、愿望、礼物与年度故事细节，内置不当内容温和拦截与重写引导。
   - **可选 DeepSeek AI 引擎**：支持用户自行填入 DeepSeek API Key 实时生成回信，未填或清空时无缝使用本地模板。
3. **精美信纸卡片导出**：内置原生高清 Canvas 排版引擎，提供 **经典红、雪夜蓝、复古牛皮纸** 3 款切换，含复古底色、“北极村 · 圣诞邮局”红邮戳、雪花边框与手写签名，一键下载高清 PNG 发朋友圈。
4. **我的信件**：`localStorage` 本地按时间倒序最多保留 20 封历史信件，支持重新查看回信、生成卡片与单条删除。
5. **圣诞倒计时与每日冷知识**：顶部实时计算距离 12 月 25 日天数（当天显示“圣诞快乐！”），内置 20 条离线圣诞冷知识。

---

## 目录结构

```text
圣诞/
├── index.html      # 单页主入口结构
├── css/
│   └── style.css   # 移动端优先响应式与圣诞红绿金主题样式
├── js/
│   ├── data.js     # 20条圣诞冷知识、温和审核词库、三档插槽回信模板引擎
│   ├── card.js     # 原生高清 Canvas 信纸卡片排版与 PNG 下载引擎
│   └── app.js      # 倒计时、表单交互、模板/DeepSeek 双引擎调度、本地历史管理
└── README.md       # 本地运行与上线部署说明
```

---

## 本地运行方式

本项目为纯静态前端（无构建依赖），任选以下一种方式即可运行：

### 方式一：直接双击打开（最简单）
直接在文件夹中双击打开 `index.html`，即可在默认浏览器中完整体验写信、回信、历史保存与 PNG 卡片下载。

### 方式二：使用本地 HTTP 服务（推荐，方便手机局域网扫码预览）
在项目根目录打开终端（PowerShell / CMD），运行：

```powershell
python -m http.server 8080
```

- 电脑浏览器访问：`http://localhost:8080`
- 同一 Wi-Fi 下手机预览：查看电脑局域网 IP（如 `ipconfig` 获取 `192.168.x.x`），手机浏览器访问 `http://192.168.x.x:8080` 即可真机体验。

---

## 上线部署指南（部署后手机 4G/5G 流量与微信均可直接打开）

### 方式一：免安装 Git，纯浏览器拖拽部署到 GitHub Pages（最省心、永久免费）

如果电脑未安装 `git` 命令行，直接用浏览器点几下鼠标即可上线：

1. 打开 [github.com/new](https://github.com/new) 登录 GitHub，`Repository name` 填 `santa-letter`，勾选 **Public**，点击 **Create repository**。
2. 在新页面点击蓝字 **`uploading an existing file`**。
3. 打开本项目的 `圣诞` 文件夹，选中里面的 **`index.html`、`css` 文件夹、`js` 文件夹、`README.md`** 一起拖入网页上传框（确保 `index.html` 在仓库第一层目录），点击底部 **Commit changes**。
4. 点击仓库顶部 **Settings** -> 左侧菜单 **Pages** -> 在 **Branch** 下拉框将 `None` 改为 **`main`**（目录 `/ (root)`），点击 **Save**。
5. 等待约 1 分钟刷新页面，即可获得正式公网网址：`https://<你的用户名>.github.io/santa-letter/`。

---

### 方式二：部署到 Vercel（支持国内自定义域名，自动持续部署）

1. 先按上方“方式一”第 1～3 步将文件上传到你的 GitHub 仓库（若已安装 Git，也可使用下方命令行推送）：
   ```powershell
   git init
   git add .
   git commit -m "feat: 写信给圣诞老人 MVP 上线"
   git branch -M main
   git remote add origin https://github.com/<你的用户名>/<仓库名>.git
   git push -u origin main
   ```
2. 登录 [Vercel 官网](https://vercel.com/)，点击 **Add New... -> Project**。
3. 导入刚才创建的 GitHub 仓库：
   - **Framework Preset**：选择 `Other`（纯静态站点，无需构建命令）
   - **Build Command**：留空
   - **Output Directory**：留空（默认根目录 `.`）
4. 点击 **Deploy**，等待约 10 秒即可获得在线访问链接。

---

## 安全与隐私说明

- 本站纯前端运行，不收集手机号、微信号、真实地址等个人敏感信息。
- 用户信件历史与选填的 DeepSeek API Key 均仅存储在用户自身浏览器的 `localStorage` 中，不会上传至任何第三方业务服务器。
