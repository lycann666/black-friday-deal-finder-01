// FridayProof — rendering. HTML strings only; all data is local, no network.

import { VERDICTS, discountPct, savedUsd } from "./data.js";

export function esc(s) {
  return String(s)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

export function money(n) {
  return "$" + n.toLocaleString("en-US", { minimumFractionDigits: n % 1 ? 2 : 0, maximumFractionDigits: 2 });
}

export function checkedLabel(iso) {
  const d = new Date(iso);
  return d.toLocaleString("en-US", {
    month: "short", day: "numeric", year: "numeric",
    hour: "numeric", minute: "2-digit", timeZone: "UTC", timeZoneName: "short",
  });
}

export function badge(v) {
  return `<span class="badge v-${v}">${esc(VERDICTS[v].label)}</span>`;
}

export function card(d) {
  const pct = discountPct(d);
  return `<article class="card">
  ${badge(d.verdict)}
  <h2><a href="#/deal/${esc(d.id)}">${esc(d.title)}</a></h2>
  <p class="meta">${esc(d.store)} · ${esc(d.category)}</p>
  <p class="price-row"><span class="price">${money(d.price)}</span><span class="was">${money(d.was)}</span><span class="off">−${pct}%</span></p>
  <p class="save">Save ${money(savedUsd(d))}</p>
  <p class="evidence">${esc(d.evidence)}</p>
  <p class="source">Checked ${checkedLabel(d.checked)} · ${esc(d.source)}</p>
  <a class="store-link" href="${esc(d.url)}" target="_blank" rel="noopener">View at ${esc(d.store)} →</a>
</article>`;
}

export function listView(list) {
  if (!list.length) {
    return `<div class="empty"><h2>No deals match.</h2><p>Try a different search or clear a filter — every deal on this page was checked today.</p></div>`;
  }
  return `<div class="grid">${list.map(card).join("")}</div>`;
}

export function detailView(d) {
  const pct = discountPct(d);
  const compare = d.also
    ? `<h2>Same product, other stores</h2>
<table class="compare">
<thead><tr><th>Store</th><th>Price</th><th>vs this deal</th></tr></thead>
<tbody>
<tr><td><strong>${esc(d.store)}</strong></td><td>${money(d.price)}</td><td>Best price found</td></tr>
${d.also.map((a) => `<tr><td>${esc(a.store)}</td><td>${money(a.price)}</td><td>${a.price > d.price ? "+" + money(a.price - d.price) + " more" : a.price === d.price ? "Same price" : money(d.price - a.price) + " less"}</td></tr>`).join("")}
</tbody></table>`
    : "";
  return `<article class="detail">
  <a class="back" href="#/">← All deals</a>
  ${badge(d.verdict)}
  <h1>${esc(d.title)}</h1>
  <p class="meta">${esc(d.store)} · ${esc(d.category)}</p>
  <div class="kv">
    <div><dt>Sale price</dt><dd>${money(d.price)}</dd></div>
    <div><dt>Usual price</dt><dd>${money(d.was)}</dd></div>
    <div><dt>Discount</dt><dd>−${pct}%</dd></div>
    <div><dt>You save</dt><dd>${money(savedUsd(d))}</dd></div>
  </div>
  <p><strong>Is it really a deal?</strong> ${esc(VERDICTS[d.verdict].blurb)} ${esc(d.evidence)}</p>
  ${compare}
  <p class="source">Price checked ${checkedLabel(d.checked)}. Source: ${esc(d.source)} “Was” is the usual price the same source showed.</p>
  <p><a class="store-link" href="${esc(d.url)}" target="_blank" rel="noopener">View at ${esc(d.store)} →</a></p>
</article>`;
}

export function missingView() {
  return `<div class="empty"><h2>Deal not found.</h2><p><a href="#/">Back to all deals</a></p></div>`;
}
