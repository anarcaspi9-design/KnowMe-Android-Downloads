"use strict";
document.documentElement.classList.add("js");
const menu = document.querySelector(".mobile-menu");
if (menu) {
  menu.addEventListener("click", () => {
    const open = menu.getAttribute("aria-expanded") !== "true";
    menu.setAttribute("aria-expanded", String(open));
    menu.setAttribute("aria-label", open ? "关闭导航菜单" : "打开导航菜单");
    document.querySelector(".nav")?.classList.toggle("is-open", open);
  });
  document.querySelectorAll(".nav a").forEach(link => link.addEventListener("click", () => {
    menu.setAttribute("aria-expanded", "false");
    document.querySelector(".nav")?.classList.remove("is-open");
  }));
}
const reveals = document.querySelectorAll(".reveal");
if ("IntersectionObserver" in window && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
  const observer = new IntersectionObserver(entries => entries.forEach(entry => {
    if (entry.isIntersecting) { entry.target.classList.add("is-visible"); observer.unobserve(entry.target); }
  }), {threshold: 0.1});
  reveals.forEach(element => { element.classList.add("will-reveal"); observer.observe(element); });
}
