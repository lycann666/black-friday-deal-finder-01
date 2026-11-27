// FridayProof — bootstrap and routing. The deals live in data.js; the page
// never fetches anything, so it works from static files with no network.
//
//   #/            the deal list, with search and filters
//   #/deal/<id>  one deal, with its evidence and cross-store compare
//   #/?q=...     a filtered list, shareable by link
//
// window.__shotReady is false while a page renders and true once it is on
// screen, so a screenshot script knows when to capture.

import { deals, CATEGORIES, STORES, VERDICTS, CHECKED_AT } from "./data.js";
import { applyFilters, defaultState, stateFromHash, stateToHash, totals } from "./filters.js";
import { card, listView, detailView, missingView, checkedLabel } from "./views.js";

const app = document.getElementById("app");
const statsEl = document.getElementById("stats");
const countEl = document.getElementById("count");
const qEl = document.getElementById("q");
const categoryEl = document.getElementById("category");
const storeEl = document.getElementById("store");
const verdictEl = document.getElementById("verdict");
const mindiscEl = document.getElementById("mindisc");
const sortEl = document.getElementById("sort");

function fillSelect(el, values, allLabel) {
  el.innerHTML = `<option value="All">${allLabel}</option>` + values.map((v) => `<option value="${v}">${v}</option>`).join("");
}
fillSelect(categoryEl, CATEGORIES, "All categories");
fillSelect(storeEl, STORES, "All stores");
fillSelect(verdictEl, Object.keys(VERDICTS), "All verdicts");

const t = totals(deals);
statsEl.textContent = `${t.count} deals · ${t.newLows} new lows · ${STORES.length} stores · $${t.saved.toLocaleString("en-US")} total savings if you bought one of each. Checked ${checkedLabel(CHECKED_AT)}.`;

let state = defaultState();
let syncing = false;

function readControls() {
  state = {
    q: qEl.value,
    category: categoryEl.value,
    store: storeEl.value,
    verdict: verdictEl.value,
    mindisc: Number(mindiscEl.value),
    sort: sortEl.value,
  };
}

function writeControls() {
  syncing = true;
  qEl.value = state.q;
  categoryEl.value = state.category;
  storeEl.value = state.store;
  verdictEl.value = state.verdict;
  mindiscEl.value = String(state.mindisc);
  sortEl.value = state.sort;
  syncing = false;
}

function renderList() {
  const shown = applyFilters(deals, state);
  app.innerHTML = listView(shown);
  countEl.textContent = `Showing ${shown.length} of ${deals.length} deals` +
    (state.q ? ` for “${state.q}”` : "") +
    (state.verdict !== "All" ? ` · verdict: ${VERDICTS[state.verdict].label}` : "") +
    (state.mindisc ? ` · ${state.mindisc}% off or more` : "") + ".";
  document.title = "FridayProof — Black Friday deals, checked";
}

function render() {
  window.__shotReady = false;
  const dealMatch = location.hash.match(/^#\/deal\/([^/?#]+)/);
  if (dealMatch) {
    const found = deals.find((d) => d.id === decodeURIComponent(dealMatch[1]));
    document.title = `${found ? found.title : "Not found"} | FridayProof`;
    app.innerHTML = found ? detailView(found) : missingView();
    countEl.textContent = found ? `${found.store} · ${found.category} · checked ${checkedLabel(found.checked)}.` : "";
  } else {
    if (!syncing) state = stateFromHash();
    writeControls();
    renderList();
  }
  window.scrollTo(0, 0);
  window.__shotReady = true;
}

function onControl() {
  if (syncing) return;
  readControls();
  history.replaceState(null, "", stateToHash(state));
  renderList();
}

qEl.addEventListener("input", onControl);
categoryEl.addEventListener("change", onControl);
storeEl.addEventListener("change", onControl);
verdictEl.addEventListener("change", onControl);
mindiscEl.addEventListener("change", onControl);
sortEl.addEventListener("change", onControl);

window.addEventListener("hashchange", render);
render();
