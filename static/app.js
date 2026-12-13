let allProducts = [], activeCategory = "All", compareIds = [];
const $ = id => document.getElementById(id);
const esc = (s = "") => String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const money = n => (n === null || n === undefined || n === "") ? "Check listing" : "₹" + Number(n).toLocaleString("en-IN");
const saved = () => JSON.parse(localStorage.getItem("trendora_saved") || "[]");
const save = ids => localStorage.setItem("trendora_saved", JSON.stringify(ids));
function toast(msg) { const t = $("toast"); t.textContent = msg; t.classList.add("show"); setTimeout(() => t.classList.remove("show"), 1900); }

function renderCategoryFilters() {
  const defaultCats = ["Tech & Gadgets", "Student Essentials", "Home & Living", "Lifestyle"];
  const foundCats = [...new Set(allProducts.map(p => p.category).filter(Boolean))];
  const cats = foundCats.length ? foundCats : defaultCats;
  $("categoryFilters").innerHTML =
    `<button class="filter ${activeCategory === "All" ? "active" : ""}" data-category="All">All</button>` +
    cats.map(c => `<button class="filter ${activeCategory === c ? "active" : ""}" data-category="${esc(c)}">${esc(c)}</button>`).join("");
}

function visibleProducts() {
  let list = [...allProducts], q = $("searchInput").value.toLowerCase().trim();
  if (activeCategory === "Saved") { list = list.filter(p => saved().includes(p.id)); }
  else if (activeCategory !== "All") list = list.filter(p => p.category === activeCategory);
  if (q) list = list.filter(p => (p.name + " " + p.category + " " + (p.tag || "")).toLowerCase().includes(q));
  const s = $("sortSelect").value;
  if (s === "price-low") list.sort((a, b) => (Number(a.price) || 0) - (Number(b.price) || 0));
  if (s === "price-high") list.sort((a, b) => (Number(b.price) || 0) - (Number(a.price) || 0));
  if (s === "rating") list.sort((a, b) => (Number(b.rating) || 0) - (Number(a.rating) || 0));
  return list;
}

function render() {
  const list = visibleProducts();
  $("resultCount").textContent = `${list.length} product${list.length === 1 ? "" : "s"}`;
  $("productGrid").innerHTML = list.length ? list.map(p => `<article class="product-card">
    <div class="product-image">
      ${p.image ? `<img src="${esc(p.image)}" alt="${esc(p.name)}" loading="lazy" onerror="this.style.display='none'">` : ""}
      <span class="badge">${esc(p.badge || "Featured")}</span>
      <button class="heart ${saved().includes(p.id) ? "saved" : ""}" data-save="${p.id}" aria-label="Save ${esc(p.name)}">${saved().includes(p.id) ? "♥" : "♡"}</button>
    </div>
    <div class="product-info">
      <div class="product-meta"><span>${esc(p.category)}</span><span>${esc(p.tag || "")}</span></div>
      <h3>${esc(p.name)}</h3>
      ${p.rating ? `<div class="rating">★ ${Number(p.rating).toFixed(1)} <span>rating</span></div>` : ""}
      <div class="price-row">
        <span class="price">${money(p.price)}</span>
        ${p.old_price && Number(p.old_price) > Number(p.price) ? `<span class="old-price">${money(p.old_price)}</span>` : ""}
      </div>
      <div class="card-actions">
        <button class="details" data-detail="${p.id}">View details ↗</button>
        <button data-compare="${p.id}">${compareIds.includes(p.id) ? "✓ Added" : "＋ Compare"}</button>
      </div>
      <label class="compare-check"><input type="checkbox" data-check="${p.id}" ${compareIds.includes(p.id) ? "checked" : ""}> Add to comparison</label>
    </div>
  </article>`).join("") : `<div class="empty">${allProducts.length ? "No products match your search. Try another keyword or category." : "No approved products available yet."}</div>`;
  $("savedCount").textContent = saved().length;
  $("compareBar").classList.toggle("hidden", compareIds.length === 0);
  $("compareCount").textContent = `${compareIds.length} product${compareIds.length === 1 ? "" : "s"} selected`;
}

function openDetails(id) {
  const p = allProducts.find(x => x.id === id);
  if (!p) return;
  const feats = Array.isArray(p.features) ? p.features : [];
  $("modalContent").innerHTML = `<div class="modal-layout">
    ${p.image ? `<img src="${esc(p.image)}" alt="${esc(p.name)}">` : `<div></div>`}
    <div>
      <p class="eyebrow">${esc(p.category)}</p>
      <h2 id="modalTitle">${esc(p.name)}</h2>
      ${p.rating ? `<div class="rating">★ ${Number(p.rating).toFixed(1)}</div>` : ""}
      <div class="price-row">
        <span class="price">${money(p.price)}</span>
        ${p.old_price && Number(p.old_price) > Number(p.price) ? `<span class="old-price">${money(p.old_price)}</span>` : ""}
      </div>
      <p>${esc(p.description || "")}</p>
      ${feats.length ? `<b style="font-size:12px">Details</b><ul>${feats.map(x => `<li>${esc(x)}</li>`).join("")}</ul>` : ""}
      ${p.affiliate_url ? `<p style="margin-top:12px"><a class="hero-cta" href="${esc(p.affiliate_url)}" target="_blank" rel="noopener noreferrer">Visit Product <b>↗</b></a></p>` : ""}
      <p style="font-size:12px;color:#666">${esc(p.disclosure || "Verify current price and availability on the merchant page before purchasing.")}</p>
    </div>
  </div>`;
  $("modalBackdrop").classList.remove("hidden");
}

function openCompare() {
  const chosen = allProducts.filter(p => compareIds.includes(p.id));
  if (!chosen.length) return;
  $("modalContent").innerHTML = `<p class="eyebrow">SIDE-BY-SIDE VIEW</p><h2 id="modalTitle">Compare products</h2><p>Use this as a research starting point. Confirm details with the seller before making a decision.</p><table class="compare-table"><tr><th>Product</th>${chosen.map(p => `<td><b>${esc(p.name)}</b></td>`).join("")}</tr><tr><th>Category</th>${chosen.map(p => `<td>${esc(p.category)}</td>`).join("")}</tr><tr><th>Price</th>${chosen.map(p => `<td>${money(p.price)}</td>`).join("")}</tr><tr><th>Rating</th>${chosen.map(p => `<td>${p.rating ? "★ " + Number(p.rating).toFixed(1) : "—"}</td>`).join("")}</tr><tr><th>Note</th>${chosen.map(p => `<td>${esc((p.features || [])[0] || "—")}</td>`).join("")}</tr></table>`;
  $("modalBackdrop").classList.remove("hidden");
}

$("productGrid").addEventListener("click", e => {
  const saveId = e.target.dataset.save, detailId = e.target.dataset.detail, compareId = e.target.dataset.compare;
  if (saveId) { let ids = saved(); const id = Number(saveId); ids = ids.includes(id) ? ids.filter(x => x !== id) : [...ids, id]; save(ids); render(); toast(ids.includes(id) ? "Saved to your list" : "Removed from saved list"); }
  if (detailId) openDetails(Number(detailId));
  if (compareId) { const id = Number(compareId); if (compareIds.includes(id)) compareIds = compareIds.filter(x => x !== id); else if (compareIds.length < 3) compareIds.push(id); else toast("You can compare up to 3 products."); render(); }
});
$("productGrid").addEventListener("change", e => { if (e.target.dataset.check) { const id = Number(e.target.dataset.check); if (e.target.checked && !compareIds.includes(id)) { if (compareIds.length >= 3) { e.target.checked = false; toast("You can compare up to 3 products."); return; } compareIds.push(id); } else compareIds = compareIds.filter(x => x !== id); render(); } });
$("categoryFilters").addEventListener("click", e => { const b = e.target.closest("[data-category]"); if (!b) return; activeCategory = b.dataset.category; document.querySelectorAll(".filter").forEach(x => x.classList.toggle("active", x === b)); render(); });
$("searchInput").addEventListener("input", render);
$("sortSelect").addEventListener("change", render);
$("savedToggle").addEventListener("click", () => { activeCategory = activeCategory === "Saved" ? "All" : "Saved"; document.querySelectorAll(".filter").forEach(x => x.classList.toggle("active", x.dataset.category === activeCategory)); render(); $("discover").scrollIntoView(); });
document.querySelectorAll("[data-jump]").forEach(a => a.addEventListener("click", () => { activeCategory = a.dataset.jump; renderCategoryFilters(); render(); }));
$("compareBtn").addEventListener("click", openCompare);
$("clearCompare").addEventListener("click", () => { compareIds = []; render(); });
$("modalClose").addEventListener("click", () => $("modalBackdrop").classList.add("hidden"));
$("modalBackdrop").addEventListener("click", e => { if (e.target === $("modalBackdrop")) $("modalBackdrop").classList.add("hidden"); });
document.addEventListener("keydown", e => { if (e.key === "Escape") $("modalBackdrop").classList.add("hidden"); });

fetch("/api/products")
  .then(r => r.json())
  .then(data => { allProducts = data; renderCategoryFilters(); render(); })
  .catch(() => { $("productGrid").innerHTML = '<div class="empty">Could not load the product list. Restart the Flask app and refresh.</div>'; });
