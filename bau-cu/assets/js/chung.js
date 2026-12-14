"use strict";
"use strict";

const $ = (selector) => document.querySelector(selector);
document.querySelectorAll("[data-close-dialog]").forEach((button) => button.addEventListener("click", () => button.closest("dialog").close()));
const state = { initialized: true, user: null, links: {}, events: [] };
let authMode = "login";
let toastTimer;
let electionData = { election: null, candidates: [] };
let pendingVote = null;
let electionAdminView = "home";
let electionHistoryBack = null;
let electionPoll = null;
let memberData = [];

async function request(path, method = "GET", body) {
  const options = { method, headers: { "X-Inhaxio-Request": "1" } };
  if (body !== undefined) {
    options.headers["Content-Type"] = "application/json";
    options.body = JSON.stringify(body);
  }
  const response = await fetch(path, options);
  const result = await response.json();
  if (!response.ok) throw new Error(result.error || "Không thể kết nối. Vui lòng thử lại.");
  return result;
}

function notify(message) {
  const toast = $("#toast");
  toast.textContent = message;
  toast.hidden = false;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => { toast.hidden = true; }, 4400);
}

function toggleMenu(open) {
  const drawer = $("#drawer");
  drawer.hidden = !open;
  drawer.inert = !open;
  $("#drawer-backdrop").hidden = !open;
  $("#menu-button").setAttribute("aria-expanded", String(open));

  if (open) $("#close-menu").focus();
  else $("#menu-button").focus();
}

function route() {
  const key=GioiThieu.detailKey(location.hash.slice(1));
  stopElectionPoll();
  const qr = location.hash === '#ma-qr' && state.user?.role === 'admin';
  $('#page-election-qr').hidden = !qr;
  $('#page-bau-cu').hidden = !!key || qr;
  $('#election-admin').hidden = true;
  GioiThieu.show('bau-cu',key);
  if(!key && !qr) {
    if(!['#bau-cu','#bo-phieu'].includes(location.hash)) history.replaceState(null,'','#bau-cu');
    if(state.user?.role!=='admin') electionAdminView='home';
    loadElection().catch(showElectionError);
  }
  if (!$('#drawer').inert) toggleMenu(false);
  scrollTo(0,0);
}

function textElement(tag, className, value) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  node.textContent = value;
  return node;
}

