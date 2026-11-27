// FridayProof — search, filter and sort. Pure functions over the deals list.

import { deals, discountPct, savedUsd } from "./data.js";

export const VERDICT_ORDER = { "new-low": 0, strong: 1, routine: 2, inflated: 3 };

export function defaultState() {
  return { q: "", category: "All", store: "All", verdict: "All", mindisc: 0, sort: "discount" };
}

// Read the current filter state from a URL hash query, e.g. #/?q=airpods&store=Amazon
export function stateFromHash() {
  const state = defaultState();
  const raw = location.hash.replace(/^#\/\?/, "");
  if (!raw) return state;
  for (const pair of raw.split("&")) {
    const [k, v] = pair.split("=");
    if (!k || v === undefined) continue;
    const value = decodeURIComponent(v.replace(/\+/g, " "));
    if (k === "q") state.q = value;
    if (k === "category") state.category = value;
    if (k === "store") state.store = value;
    if (k === "verdict") state.verdict = value;
    if (k === "mindisc") state.mindisc = Number(value) || 0;
    if (k === "sort") state.sort = value;
  }
  return state;
}

export function stateToHash(state) {
  const parts = [];
  if (state.q) parts.push(`q=${encodeURIComponent(state.q)}`);
  if (state.category !== "All") parts.push(`category=${encodeURIComponent(state.category)}`);
  if (state.store !== "All") parts.push(`store=${encodeURIComponent(state.store)}`);
  if (state.verdict !== "All") parts.push(`verdict=${encodeURIComponent(state.verdict)}`);
  if (state.mindisc) parts.push(`mindisc=${state.mindisc}`);
  if (state.sort !== "discount") parts.push(`sort=${encodeURIComponent(state.sort)}`);
  return parts.length ? `#/?${parts.join("&")}` : "#/";
}

export function applyFilters(list, state) {
  const q = state.q.trim().toLowerCase();
  let out = list.filter((d) => {
    if (q && !(d.title + " " + d.store + " " + d.category).toLowerCase().includes(q)) return false;
    if (state.category !== "All" && d.category !== state.category) return false;
    if (state.store !== "All" && d.store !== state.store) return false;
    if (state.verdict !== "All" && d.verdict !== state.verdict) return false;
    if (discountPct(d) < state.mindisc) return false;
    return true;
  });
  const by = {
    discount: (a, b) => discountPct(b) - discountPct(a) || savedUsd(b) - savedUsd(a),
    saved: (a, b) => savedUsd(b) - savedUsd(a),
    "newlow": (a, b) => VERDICT_ORDER[a.verdict] - VERDICT_ORDER[b.verdict] || discountPct(b) - discountPct(a),
    "price-asc": (a, b) => a.price - b.price,
    "price-desc": (a, b) => b.price - a.price,
  }[state.sort] || ((a, b) => discountPct(b) - discountPct(a));
  return [...out].sort(by);
}

export function totals(list) {
  const newLows = list.filter((d) => d.verdict === "new-low").length;
  const saved = list.reduce((s, d) => s + savedUsd(d), 0);
  return { count: list.length, newLows, saved: Math.round(saved) };
}

export { deals };
