"use strict";
document.getElementById("share").addEventListener("click", async () => {
  const url = window.location.href;
  if (navigator.share) {
    try { await navigator.share({ title: "懂我挑战 KnowMe", text: "发现不一样的自己", url }); return; }
    catch (error) { if (error.name === "AbortError") return; }
  }
  if (navigator.clipboard && window.isSecureContext) {
    try { await navigator.clipboard.writeText(url); window.alert("下载页面链接已复制"); return; } catch (_) { /* show manual copy fallback */ }
  }
  window.prompt("复制下载页面链接", url);
});
