'use strict';
if (!location.hash) history.replaceState(null,'','#bau-cu');
try {
  const view = sessionStorage.getItem('inhaxio-election-view');
  if (['members','prepare','history','live'].includes(view)) electionAdminView=view;
} catch {}
refresh().catch(() => {route();notify('Chưa tải được thông tin tài khoản.');});
window.addEventListener('pagehide', () => {
  try { sessionStorage.setItem('inhaxio-election-view', electionAdminView); } catch {}
});
// Nút làm mới dùng trên tất cả các trang
if (!document.getElementById("refresh-page-button")) {
  const refreshButton = document.createElement("button");

  refreshButton.id = "refresh-page-button";
  refreshButton.type = "button";
  refreshButton.textContent = "↻ Làm mới";
  refreshButton.setAttribute("aria-label", "Tải lại trang");

  refreshButton.addEventListener("click", () => {
    window.location.reload();
  });

  const pageActions = document.createElement("div");
  pageActions.id = "floating-page-actions";
  const topButton = document.createElement("button");
  topButton.id = "scroll-top-button";
  topButton.type = "button";
  topButton.textContent = "↑";
  topButton.title = "Lên đầu trang";
  topButton.setAttribute("aria-label", "Lên đầu trang");
  topButton.addEventListener("click", () => {
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    window.scrollTo({ top: 0, behavior: reduceMotion ? "instant" : "smooth" });
  });
  pageActions.append(topButton, refreshButton);
  document.body.append(pageActions);
}

