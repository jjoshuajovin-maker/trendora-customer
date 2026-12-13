let allProducts=[], activeCategory="All", compareIds=[];
const $=id=>document.getElementById(id);
const money=n=>"₹"+Number(n).toLocaleString("en-IN");
const saved=()=>JSON.parse(localStorage.getItem("trendora_saved")||"[]");
const save=(ids)=>localStorage.setItem("trendora_saved",JSON.stringify(ids));
function toast(msg){const t=$("toast");t.textContent=msg;t.classList.add("show");setTimeout(()=>t.classList.remove("show"),1900)}
function visibleProducts(){
 let list=[...allProducts], q=$("searchInput").value.toLowerCase().trim();
 if(activeCategory==="Saved"){list=list.filter(p=>saved().includes(p.id))}
 else if(activeCategory!=="All") list=list.filter(p=>p.category===activeCategory);
 if(q)list=list.filter(p=>(p.name+" "+p.category+" "+p.tag).toLowerCase().includes(q));
 const s=$("sortSelect").value;
 if(s==="price-low")list.sort((a,b)=>a.price-b.price);
 if(s==="price-high")list.sort((a,b)=>b.price-a.price);
 if(s==="rating")list.sort((a,b)=>b.rating-a.rating);
 return list;
}
function render(){
 const list=visibleProducts();$("resultCount").textContent=`${list.length} product${list.length===1?"":"s"}`;
 $("productGrid").innerHTML=list.length?list.map(p=>`<article class="product-card">
 <div class="product-image"><img src="${p.image}" alt="${p.name}" loading="lazy" onerror="this.style.display='none'"><span class="badge">${p.badge}</span><button class="heart ${saved().includes(p.id)?"saved":""}" data-save="${p.id}" aria-label="Save ${p.name}">${saved().includes(p.id)?"♥":"♡"}</button></div>
 <div class="product-info"><div class="product-meta"><span>${p.category}</span><span>${p.tag}</span></div><h3>${p.name}</h3><div class="rating">★ ${p.rating.toFixed(1)} <span>sample rating</span></div><div class="price-row"><span class="price">${money(p.price)}</span><span class="old-price">${money(p.old_price)}</span></div><div class="card-actions"><button class="details" data-detail="${p.id}">View details ↗</button><button data-compare="${p.id}">${compareIds.includes(p.id)?"✓ Added":"＋ Compare"}</button></div><label class="compare-check"><input type="checkbox" data-check="${p.id}" ${compareIds.includes(p.id)?"checked":""}> Add to comparison</label></div></article>`).join(""):`<div class="empty">${allProducts.length?"No products match your search. Try another keyword or category.":"No products available yet."}</div>`;
 $("savedCount").textContent=saved().length;
 $("compareBar").classList.toggle("hidden",compareIds.length===0);
 $("compareCount").textContent=`${compareIds.length} product${compareIds.length===1?"":"s"} selected`;
}
function openDetails(id){const p=allProducts.find(x=>x.id===id);if(!p)return;
 $("modalContent").innerHTML=`<div class="modal-layout"><img src="${p.image}" alt="${p.name}"><div><p class="eyebrow">${p.category}</p><h2 id="modalTitle">${p.name}</h2><div class="rating">★ ${p.rating.toFixed(1)} <span>illustrative sample rating</span></div><div class="price-row"><span class="price">${money(p.price)}</span><span class="old-price">${money(p.old_price)}</span></div><p>${p.description}</p><b style="font-size:12px">Things to check</b><ul>${p.features.map(x=>`<li>${x}</li>`).join("")}</ul><p><b>Demo only:</b> Prices and ratings are illustrative, not live or verified.</p></div></div>`;
 $("modalBackdrop").classList.remove("hidden");
}
function openCompare(){const chosen=allProducts.filter(p=>compareIds.includes(p.id));if(!chosen.length)return;
 $("modalContent").innerHTML=`<p class="eyebrow">SIDE-BY-SIDE VIEW</p><h2 id="modalTitle">Compare products</h2><p>Use this as a research starting point. Confirm details with the seller before making a decision.</p><table class="compare-table"><tr><th>Product</th>${chosen.map(p=>`<td><b>${p.name}</b></td>`).join("")}</tr><tr><th>Category</th>${chosen.map(p=>`<td>${p.category}</td>`).join("")}</tr><tr><th>Sample price</th>${chosen.map(p=>`<td>${money(p.price)}</td>`).join("")}</tr><tr><th>Sample rating</th>${chosen.map(p=>`<td>★ ${p.rating.toFixed(1)}</td>`).join("")}</tr><tr><th>Research note</th>${chosen.map(p=>`<td>${p.features[0]}</td>`).join("")}</tr></table><p><b>Note:</b> All displayed product data is sample/demo content.</p>`;
 $("modalBackdrop").classList.remove("hidden");
}
$("productGrid").addEventListener("click",e=>{
 const saveId=e.target.dataset.save, detailId=e.target.dataset.detail, compareId=e.target.dataset.compare;
 if(saveId){let ids=saved();const id=Number(saveId);ids=ids.includes(id)?ids.filter(x=>x!==id):[...ids,id];save(ids);render();toast(ids.includes(id)?"Saved to your list":"Removed from saved list")}
 if(detailId)openDetails(Number(detailId));
 if(compareId){const id=Number(compareId);if(compareIds.includes(id))compareIds=compareIds.filter(x=>x!==id);else if(compareIds.length<3)compareIds.push(id);else toast("You can compare up to 3 products.");render()}
});
$("productGrid").addEventListener("change",e=>{if(e.target.dataset.check){const id=Number(e.target.dataset.check);if(e.target.checked&&!compareIds.includes(id)){if(compareIds.length>=3){e.target.checked=false;toast("You can compare up to 3 products.");return}compareIds.push(id)}else compareIds=compareIds.filter(x=>x!==id);render()}});
$("categoryFilters").addEventListener("click",e=>{const b=e.target.closest("[data-category]");if(!b)return;activeCategory=b.dataset.category;document.querySelectorAll(".filter").forEach(x=>x.classList.toggle("active",x===b));render()});
$("searchInput").addEventListener("input",render);$("sortSelect").addEventListener("change",render);
$("savedToggle").addEventListener("click",()=>{activeCategory=activeCategory==="Saved"?"All":"Saved";document.querySelectorAll(".filter").forEach(x=>x.classList.toggle("active",x.dataset.category===activeCategory));render();$("discover").scrollIntoView()});
document.querySelectorAll("[data-jump]").forEach(a=>a.addEventListener("click",()=>{activeCategory=a.dataset.jump;document.querySelectorAll(".filter").forEach(x=>x.classList.toggle("active",x.dataset.category===activeCategory));render()}));
$("compareBtn").addEventListener("click",openCompare);$("clearCompare").addEventListener("click",()=>{compareIds=[];render()});
$("modalClose").addEventListener("click",()=>$("modalBackdrop").classList.add("hidden"));
$("modalBackdrop").addEventListener("click",e=>{if(e.target===$("modalBackdrop"))$("modalBackdrop").classList.add("hidden")});
document.addEventListener("keydown",e=>{if(e.key==="Escape")$("modalBackdrop").classList.add("hidden")});
fetch("/api/products").then(r=>r.json()).then(data=>{allProducts=data;render()}).catch(()=>{$("productGrid").innerHTML='<div class="empty">Could not load the product list. Restart the Flask app and refresh.</div>'});
