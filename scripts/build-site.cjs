/* Local, dependency-free static build. No network access or publication. */
"use strict";
const fs = require("node:fs");
const path = require("node:path");
const crypto = require("node:crypto");
const root = path.resolve(__dirname, "..");
const output = path.join(root, "docs");
const config = JSON.parse(fs.readFileSync(path.join(root, "site.config.json"), "utf8"));
const expected = fs.readFileSync(path.join(root, "SHA256SUMS.txt"), "utf8").trim().split(/\s+/)[0];
if (!/^[a-f0-9]{64}$/i.test(config.sha256) || config.sha256.toLowerCase() !== expected.toLowerCase()) throw new Error("Checksum configuration mismatch");
if (config.betaPublished) {
  if (config.downloadUrl !== "downloads/" + config.apkName || path.basename(config.apkName) !== config.apkName) throw new Error("Download URL must reference the exact local APK");
  const apkFile = path.join(output, "downloads", config.apkName);
  const apkBytes = fs.readFileSync(apkFile);
  const actualHash = crypto.createHash("sha256").update(apkBytes).digest("hex");
  if (apkBytes.length !== config.apkBytes || actualHash !== config.sha256.toLowerCase()) throw new Error("Published APK size or SHA-256 mismatch");
  if (fs.readFileSync(path.join(root, "PRIVACY.md"), "utf8").includes("[待填写：")) throw new Error("Complete the privacy policy before enabling the release");
} else if (config.downloadUrl !== "") throw new Error("Keep downloadUrl empty until the release is confirmed");
fs.mkdirSync(output, { recursive: true });

const esc = value => String(value).replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
function inline(value) {
  return esc(value)
    .replace(/\[([^\]]+)\]\((https?:\/\/[^)\s]+|mailto:[^)\s]+)\)/g, '<a href="$2">$1</a>')
    .replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>")
    .replace(/\x60([^\x60]+)\x60/g, "<code>$1</code>");
}
function markdown(filename) {
  let text = fs.readFileSync(path.join(root, filename), "utf8").replace(/^\uFEFF/, "");
  text = text.replace(/^---\r?\n[\s\S]*?\r?\n---\r?\n/, "");
  if (config.betaPublished && filename === "INSTALL.md") {
    text = text.replace("尚未公开发布的 ", "").replace("目前该下载入口尚未公开。", "");
  }
  if (config.betaPublished && filename === "CHANGELOG.md") text = text.replace(" — 待发布", "");
  const lines = text.split(/\r?\n/), out = [];
  let list = null, para = [], fence = false, code = [];
  function flush() {
    if (para.length) { out.push("<p>" + inline(para.join(" ")) + "</p>"); para = []; }
    if (list) { out.push("</" + list + ">"); list = null; }
  }
  for (const line of lines) {
    if (/^\x60{3}/.test(line)) { if (fence) { out.push("<pre><code>" + esc(code.join("\n")) + "</code></pre>"); code = []; fence = false; } else { flush(); fence = true; } continue; }
    if (fence) { code.push(line); continue; }
    if (!line.trim()) { flush(); continue; }
    const heading = /^(#{1,3})\s+(.+)$/.exec(line);
    if (heading) { flush(); const level = heading[1].length; out.push("<h" + level + ">" + inline(heading[2]) + "</h" + level + ">"); continue; }
    const item = /^\s*(?:([-*])|\d+\.)\s+(.+)$/.exec(line);
    if (item) {
      const type = item[1] ? "ul" : "ol";
      if (para.length) { out.push("<p>" + inline(para.join(" ")) + "</p>"); para = []; }
      if (list !== type) { if (list) out.push("</" + list + ">"); out.push("<" + type + ">"); list = type; }
      out.push("<li>" + inline(item[2]) + "</li>"); continue;
    }
    if (list) { out.push("</" + list + ">"); list = null; }
    if (/^>\s?/.test(line)) { flush(); out.push("<blockquote>" + inline(line.replace(/^>\s?/, "")) + "</blockquote>"); continue; }
    para.push(line.trim());
  }
  if (fence) throw new Error("Unclosed code fence in " + filename);
  flush();
  return out.join("\n");
}
const nav = [["index.html","首页"],["download.html","下载"],["install.html","安装说明"],["privacy.html","隐私政策"],["changelog.html","更新日志"],["contact.html","联系"]];
function layout(filename, title, description, content) {
  const links = nav.map(([url,label]) => '<a href="' + url + '"' + (url === filename ? ' aria-current="page"' : "") + (url === "download.html" ? ' class="nav-download"' : "") + ">" + label + "</a>").join("");
  const robots = config.betaPublished ? "index,follow" : "noindex,nofollow";
  return '<!doctype html><html lang="zh-CN"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>' + esc(title) + ' · 懂我挑战 KnowMe</title><meta name="description" content="' + esc(description) + '"><meta name="robots" content="' + robots + '"><meta property="og:title" content="' + esc(title) + ' · 懂我挑战 KnowMe"><meta property="og:description" content="' + esc(description) + '"><link rel="icon" href="assets/logo.svg" type="image/svg+xml"><link rel="stylesheet" href="assets/style.css"></head><body><header class="topbar"><div class="wrap topbar-inner"><a class="brand" href="index.html"><img src="assets/logo.svg" width="44" height="44" alt=""><span><strong>懂我挑战</strong><small>KNOW ME</small></span></a><nav class="nav" aria-label="网站导航">' + links + '</nav></div></header><main id="main">' + content + '</main><footer class="site-footer"><div class="wrap footer-inner"><span>懂我挑战 · 趣味测试，仅供娱乐<br>Android Beta 1.0 · 个人开发者</span><div class="footer-links"><a href="privacy.html">隐私政策</a><a href="install.html">安装说明</a><a href="mailto:1525515160@qq.com">联系开发者</a></div></div></footer></body></html>';
}
const heroSvg = '<svg viewBox="0 0 400 330" aria-hidden="true" xmlns="http://www.w3.org/2000/svg"><circle cx="202" cy="165" r="132" fill="#fff6e7"/><rect x="103" y="52" width="194" height="235" rx="31" fill="#fff" transform="rotate(-7 200 170)"/><rect x="131" y="83" width="145" height="150" rx="22" fill="#ffdabf" transform="rotate(-7 200 170)"/><path d="M143 196c-10-31 10-66 42-67 5-20 17-24 28-6 14-12 25-5 23 14 27 9 31 43 16 63-24 26-85 31-109-4Z" fill="#ffb1a9"/><circle cx="176" cy="168" r="5" fill="#573f39"/><circle cx="222" cy="168" r="5" fill="#573f39"/><path d="M187 183q12 12 24 0" fill="none" stroke="#573f39" stroke-width="4" stroke-linecap="round"/><circle cx="156" cy="180" r="7" fill="#ff8f89" opacity=".55"/><circle cx="241" cy="180" r="7" fill="#ff8f89" opacity=".55"/><rect x="155" y="248" width="87" height="10" rx="5" fill="#f4c6a8" transform="rotate(-7 198 253)"/><path d="m312 81 5 10 10 5-10 5-5 10-5-10-10-5 10-5zM76 197l4 8 8 4-8 4-4 8-4-8-8-4 8-4z" fill="#f4b94a"/><circle cx="83" cy="108" r="7" fill="#ff9b83"/><circle cx="321" cy="236" r="8" fill="#bde8d3"/></svg>';
const tests = [["🐈","peach","可爱小动物","看看你的内心住着谁"],["🔋","yellow","社交电量","找到你的相处节奏"],["🌿","mint","周末灵魂","把时间留给喜欢的事"],["💼","lav","打工人","探索你的职场日常"],["💌","pink","恋爱脑几级","解锁你的心动模式"],["🌙","lav","深夜人格","看看夜晚的你"]];
const cards = tests.map(([icon,color,title,desc]) => '<article class="test-card"><span class="test-icon ' + color + '" aria-hidden="true">' + icon + '</span><h3>' + title + '</h3><p>' + desc + '</p></article>').join("");
const home = [
 '<section class="hero"><div class="wrap hero-grid"><div><span class="eyebrow"><i></i> 一起发现有趣的自己</span><h1>你真的<br><em>了解自己吗？</em></h1><p class="lead">测测你的隐藏人格，发现不一样的自己。</p><p class="intro">几个有趣的问题，一点意想不到的小发现。和朋友一起，把日常的默契变成快乐的回忆。</p><div class="actions"><a class="btn btn-primary" href="download.html">了解 Beta 版本 <span aria-hidden="true">↗</span></a><a class="btn btn-secondary" href="install.html">查看安装指南</a></div><p class="tiny-note">Android 8.0 及以上 · 个人开发者 · 测试结果仅供娱乐</p></div><div class="hero-art">' + heroSvg + '<span class="float-label one">✦ 多一点了解</span><span class="float-label two">♥ 多一点快乐</span></div></div></section>',
 '<section class="section alt"><div class="wrap"><div class="section-heading"><div><span class="section-kicker">A LITTLE ABOUT YOU</span><h2>从一个小问题开始</h2><p>每种答案，都有它可爱的一面。</p></div><p>共 9 套人格测试 · 以下展示 6 套</p></div><div class="test-grid">' + cards + '</div><p class="tiny-note">还有金钱人格、旅行人格和手机人格等你发现。</p></div></section>',
 '<section class="section"><div class="wrap"><div class="section-heading"><div><span class="section-kicker">BETTER TOGETHER</span><h2>你们的默契有几分？</h2><p>邀请对方答同一套题，看看你们的答案有多同频。</p></div></div><div class="challenge-grid"><article class="challenge-card mint"><span class="symbol">✦</span><h3>朋友默契</h3><p>从日常小事里，发现你们有多懂彼此。</p></article><article class="challenge-card lav"><span class="symbol">♡</span><h3>情侣默契</h3><p>把约会、生活和相处里的小偏好聊一聊。</p></article><article class="challenge-card pink"><span class="symbol">❋</span><h3>闺蜜默契</h3><p>认识这么久，还有多少小惊喜等着揭晓？</p></article></div><div class="note">双真机扫码与回传闭环尚未验证；已有流程检查来自模拟器。挑战码包含答题信息，请只分享给信任的人。</div></div></section>',
 '<section class="section alt screens-section"><div class="wrap screens-grid"><div class="screens-copy"><span class="section-kicker">A PEEK INSIDE</span><h2>每一份结果，<br>都值得好好收藏。</h2><p>查看你们的同频瞬间，再把有趣的结果分享出去。新挑战还能从历史记录中重新打开逐题对比。</p><p class="tiny-note">下方为 App 在模拟器中的实际页面，数据为测试示例。</p></div><div><div class="screens"><div class="phone"><img src="assets/friend-result.png" alt="朋友默契结果和逐题对比的模拟器截图" loading="lazy"></div><div class="phone"><img src="assets/couple-result.png" alt="情侣默契结果和逐题对比的模拟器截图" loading="lazy"></div></div><div class="caption">朋友默契 &nbsp; · &nbsp; 情侣默契</div></div></div></section>',
 '<section class="section"><div class="wrap"><div class="bottom-callout"><div><h2>准备好认识不一样的自己了吗？</h2><p>' + (config.betaPublished ? '看看版本信息，开始发现不一样的自己。' : 'Beta 下载尚未开放，先来看看版本信息与安装方式。') + '</p></div><a class="btn btn-primary" href="download.html">查看版本信息 ↗</a></div></div></section>'
].join("");
const pending = config.betaPublished ? '<a class="btn btn-primary" href="' + esc(config.downloadUrl) + '" download>下载 Android APK ↓</a><p class="tiny-note">这是非应用商店分发的 Beta 安装包。</p>' : '<span class="pending" role="status">Beta 版本即将开放下载</span>';
const download = '<section class="page-wrap"><div class="wrap"><header class="page-header"><span class="eyebrow"><i></i> ANDROID BETA</span><h1 class="page-title">把小小的发现，<br>装进口袋。</h1><p class="subtext">懂我挑战 Android Beta 1.0 · 个人开发者</p></header><div class="panel"><h2>懂我挑战 KnowMe</h2><p>' + (config.betaPublished ? 'Beta 测试版可能存在问题，请先阅读安装说明。' : 'Beta 测试版可能存在问题。正式开放前，下载入口会保持关闭。') + '</p>' + pending + '<p class="tiny-note">' + (config.betaPublished ? '使用手机即可下载安装。' : '发布后，无需电脑即可通过手机下载安装。') + '</p></div><div class="panel"><h2>版本信息</h2><div class="info-grid"><div class="info-item"><span>版本号</span><strong>' + esc(config.version) + ' · versionCode ' + esc(config.versionCode) + '</strong></div><div class="info-item"><span>安装包大小</span><strong>' + (config.apkBytes / 1048576).toFixed(2) + ' MiB</strong></div><div class="info-item"><span>最低系统</span><strong>Android 8.0</strong></div><div class="info-item"><span>候选包构建日期</span><strong>' + esc(config.buildDate) + (config.betaPublished ? '' : ' · 发布日期待定') + '</strong></div></div><p>安装文件：<strong>' + esc(config.apkName) + '</strong></p><p>SHA-256</p><p class="digest">' + esc(config.sha256) + '</p><p class="tiny-note">文件哈希用于核对安装包是否与公布版本一致，请同时确认下载来源可信。</p></div><div class="note">此版本采用本地测试证书签名，备份私钥可恢复性尚未验证。不同签名的旧版无法直接覆盖；请勿为安装新版本而直接卸载或清除旧版数据。</div><div class="actions"><a class="btn btn-secondary" href="install.html">查看安装步骤 →</a><a class="btn btn-secondary" href="changelog.html">查看更新日志 →</a></div></div></section>';
function icon(kind) {
  const shapes = { down:'<path d="M29 10v25m-9-8 9 9 9-9M15 41v6h28v-6"/>', file:'<path d="M16 9h18l9 9v29H16zM34 9v10h9M22 29h15M22 35h15"/>', check:'<path d="M29 8 44 14v12c0 11-7 19-15 23-8-4-15-12-15-23V14zM22 28l5 5 10-11"/>' };
  return '<svg viewBox="0 0 58 58" aria-hidden="true"><rect width="58" height="58" rx="18" fill="#fff0dc"/><g fill="none" stroke="#d86649" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round">' + shapes[kind] + '</g></svg>';
}
const install = '<section class="page-wrap"><div class="wrap"><header class="page-header"><span class="eyebrow"><i></i> EASY STEPS</span><h1 class="page-title">第一次安装？<br>跟着做就好。</h1><p class="subtext">图示为安装步骤示意，不代表具体手机界面。</p></header><div class="install-steps"><div class="step-art">' + icon("down") + '<div><b>01 下载文件</b><span>从确认可信的发布页面获取</span></div></div><div class="step-art">' + icon("file") + '<div><b>02 打开安装包</b><span>在下载记录或文件管理中找到它</span></div></div><div class="step-art">' + icon("check") + '<div><b>03 阅读提示</b><span>按手机系统指引完成安装</span></div></div></div><article class="panel prose">' + markdown("INSTALL.md") + '</article></div></section>';
const privacy = '<section class="page-wrap"><div class="wrap"><header class="page-header"><span class="eyebrow"><i></i> YOUR PRIVACY</span><p class="subtext">我们希望你清楚知道，信息在哪里、如何使用。</p></header><article class="panel prose">' + markdown("PRIVACY.md") + '</article></div></section>';
const changelog = '<section class="page-wrap"><div class="wrap"><header class="page-header"><span class="eyebrow"><i></i> WHAT\'S NEW</span><h1 class="page-title">每一次小小的更新</h1><p class="subtext">在这里记录 Beta 版本的功能和已知限制。</p></header><article class="panel prose">' + markdown("CHANGELOG.md") + '</article></div></section>';
const contact = '<section class="page-wrap"><div class="wrap"><header class="page-header"><span class="eyebrow"><i></i> SAY HELLO</span><h1 class="page-title">有什么想说的？<br>欢迎来信。</h1><p class="subtext">不论是使用问题、反馈，还是一个新的点子，都可以告诉我。</p></header><div class="panel"><h2>联系个人开发者</h2><p>如果遇到问题，可以简单说明手机型号、Android 版本和操作步骤。请不要在邮件中发送密码、签名密钥或其他敏感信息。</p><div class="email-card"><span>公开联系邮箱</span><h2><a href="mailto:1525515160@qq.com">1525515160@qq.com</a></h2><p>点击邮箱将尝试打开你设备上的邮件应用。</p></div></div></div></section>';
const pages = [
 ["index.html","你真的了解自己吗？","懂我挑战：用趣味人格测试和朋友、情侣、闺蜜挑战，发现不一样的自己。",require("./home-content.cjs")()],
 ["download.html","下载 Android Beta","查看懂我挑战 Android Beta 的版本、安装条件与下载状态。",download],
 ["install.html","安装说明","为 Android 手机准备的懂我挑战 APK 安装步骤和常见系统提示说明。",install],
 ["privacy.html","隐私政策","了解懂我挑战的本地存储、二维码、分享与隐私处理方式。",privacy],
 ["changelog.html","更新日志","查看懂我挑战 Beta 1.0 的功能与已知限制。",changelog],
 ["contact.html","联系开发者","联系懂我挑战个人开发者并反馈 Android Beta 使用问题。",contact]
];
function downloadPage() {
  const apk = esc(config.downloadUrl);
  const size = (config.apkBytes / 1048576).toFixed(2) + ' MiB';
  const action = config.betaPublished
    ? `<a class="download-action" href="${apk}" download="${esc(config.apkName)}">立即下载 Android APK</a><div class="download-meta">${esc(config.version)} · Android 8.0+ · ${size}<br>适用于符合系统要求的 Android 手机。</div><a class="release-link" href="https://github.com/anarcaspi9-design/KnowMe-Android-Downloads/releases/tag/v1.0.0-beta.2">GitHub Release 备用下载</a>`
    : '<p>Beta 版本即将开放下载</p>';
  return `<!doctype html><html lang="zh-CN"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover"><title>下载懂我挑战 · KnowMe</title><meta name="description" content="下载懂我挑战 Android Beta，体验人格测试与朋友、情侣、闺蜜默契挑战。"><link rel="icon" href="assets/logo.svg" type="image/svg+xml"><link rel="stylesheet" href="assets/download.css"></head><body>
  <main class="store"><header class="store-nav"><a href="index.html" aria-label="返回官网首页" class="icon-button"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M19 12H5m7-7-7 7 7 7"/></svg></a><span>懂我挑战</span><button class="icon-button" id="share" type="button" aria-label="分享下载页面"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="18" cy="5" r="2.5"/><circle cx="6" cy="12" r="2.5"/><circle cx="18" cy="19" r="2.5"/><path d="m8.3 10.8 7.4-4.5M8.3 13.2l7.4 4.5"/></svg></button></header>
  <section class="app-intro"><img class="app-icon" src="assets/app-icon-beta2.png" width="112" height="112" alt="懂我挑战应用图标"><div><p class="app-kicker">KNOWME · ANDROID BETA</p><h1>懂我挑战</h1><p class="app-en">KnowMe</p><p class="app-tagline">发现不一样的自己。</p><a class="official-link" href="index.html">访问懂我挑战官网 <span aria-hidden="true">→</span></a></div></section>
  <div class="content-card"><section class="stats" aria-label="应用信息"><div><strong class="version-stat">${esc(config.version)}</strong><span>当前版本</span></div><div><strong>${size}</strong><span>安装包大小</span></div><div><strong>8.0+</strong><span>Android 系统</span></div><div><strong class="type-stat">趣味人格测试</strong><span>应用类型</span></div></section>
  <section class="showcase"><div class="section-head"><div><p class="eyebrow">A LITTLE ABOUT YOU</p><h2>认识自己，也发现彼此</h2></div><span class="sparkle" aria-hidden="true">✦</span></div><p class="intro-copy">从有趣的问题开始，遇见不一样的自己。选一套喜欢的测试，或者邀请朋友一起探索你们的默契。</p><div class="tags"><span>动物人格</span><span>社交人格</span><span>周末人格</span><span>打工人人格</span><span>恋爱脑测试</span><span>深夜人格</span><span>好友挑战</span><span>情侣挑战</span><span>闺蜜挑战</span></div></section>
  <section class="gallery-section"><div class="section-head"><div><p class="eyebrow">TAKE A PEEK</p><h2>先来看看</h2></div><span class="gallery-hint">左右滑动查看</span></div><div class="gallery" tabindex="0" aria-label="应用页面截图，横向滑动查看"><figure><img src="assets/download-discover.png" alt="发现页面的测试列表" loading="lazy"><figcaption>发现好玩的测试</figcaption></figure><figure><img src="assets/download-question.png" alt="人格测试答题页面" loading="lazy"><figcaption>跟着直觉答题</figcaption></figure><figure><img src="assets/download-personality.png" alt="动物人格测试结果页面" loading="lazy"><figcaption>遇见隐藏的自己</figcaption></figure><figure><img src="assets/friend-result.png" alt="好友默契挑战结果页面" loading="lazy"><figcaption>看看彼此的默契</figcaption></figure></div><p class="gallery-note">实际测试截图，部分来自早期版本和模拟器，画面仅供参考。</p></section>
  <section class="details"><details><summary>如何安装？<span aria-hidden="true">＋</span></summary><ol><li>点击下方按钮，下载 APK。</li><li>根据手机提示，允许当前浏览器安装未知来源应用。</li><li>打开下载的 APK，点击安装。</li><li>安装完成后，打开懂我挑战。</li></ol><p>如浏览器提示风险，请先阅读提示；安装后可撤销安装权限。</p></details><details><summary>下载遇到问题？<span aria-hidden="true">＋</span></summary><p>安装包托管在 GitHub。如果无法访问或下载失败，可尝试更换网络、使用系统浏览器重试，或打开下方 GitHub Release 页面。该备用入口同样依赖 GitHub 网络。</p><p>如果手机已安装不同签名的旧版，系统可能拒绝覆盖；请勿直接卸载旧版，以免丢失历史记录。</p></details><details><summary>版本与文件校验<span aria-hidden="true">＋</span></summary><p>版本 ${esc(config.version)}（versionCode ${esc(config.versionCode)}） · ${size}<br>非应用商店分发的 Beta 测试版，测试结果仅供娱乐。</p><p>SHA-256</p><code class="hash">${esc(config.sha256)}</code></details></section>
  <footer class="page-footer"><span>懂我挑战 · 个人开发者</span><div><a href="privacy.html">隐私政策</a><a href="mailto:1525515160@qq.com">联系开发者</a></div></footer></div></main><div class="download-dock"><div class="dock-inner">${action}</div></div><script src="assets/download.js" defer></script></body></html>`;
}
for (const [file,title,description,content] of pages) {
  let html = file === "download.html" ? downloadPage() : layout(file,title,description,content);
  html = html.replace('<body>', `<body class="${file === 'index.html' ? 'home-page' : file === 'download.html' ? 'download-page' : 'inner-page'}">`)
    .replace('</head>', '<link rel="stylesheet" href="assets/revamp.css"></head>')
    .replace('</body>', '<script src="assets/site.js" defer></script></body>');
  if (file !== "download.html") html = html.replace('<nav class="nav"', '<button class="mobile-menu" type="button" aria-expanded="false" aria-controls="site-nav" aria-label="打开导航菜单"><span></span><span></span><span></span></button><nav id="site-nav" class="nav"');
  if (html.includes("{{") || html.includes("{%")) throw new Error("Unrendered template syntax in " + file);
  fs.writeFileSync(path.join(output,file),html,"utf8");
  console.log("BUILT " + file);
}
fs.writeFileSync(path.join(output, ".nojekyll"), "", "utf8");
console.log("BUILD SUCCESS: 6 static pages; download " + (config.betaPublished ? "enabled" : "not published"));
