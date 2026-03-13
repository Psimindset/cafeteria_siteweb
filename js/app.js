
const $ = (sel) => document.querySelector(sel);


const y = $("#year"); if (y) y.textContent = new Date().getFullYear();


const ITEMS = [
  {id:'CNOIR',  name:'Café noir',     price:2.10, img:'img/americano.jpg'},
  {id:'CAULAIT',name:'Latté',         price:2.75, img:'img/latte.jpg'},
  {id:'CAPPU',  name:'Cappuccino',    price:2.90, img:'img/cappuccino.jpg'},
  {id:'ESPRE',  name:'Espresso',         price:2.00, img:'img/espresso.jpg'},
  {id:'CROISS', name:'Croissant',     price:2.10, img:'img/croissant.jpg'},
  {id:'CHOCOL', name:'Chocolatine',   price:2.20, img:'img/chocolatine.jpg'}
];


const CART_KEY = "tp2_cart";
const loadCart = () => { try{ return JSON.parse(localStorage.getItem(CART_KEY)) || {}; } catch{ return {}; } };
const saveCart = (c) => localStorage.setItem(CART_KEY, JSON.stringify(c));
const count = (c) => Object.values(c).reduce((n,l)=>n+(l.qty||0),0);
const total = (c) => Object.values(c).reduce((s,l)=>s+(l.qty||0)*(l.price||0),0);


function updateBadge(){ const b = $("#cartCountBadge"); if(b) b.textContent = count(loadCart()); }


function renderMenu(){
  const grid = document.getElementById("menuGrid"); if(!grid) return;
  grid.innerHTML = "";
  ITEMS.forEach(it => {
    const col = document.createElement("div");
    col.className = "col-12 col-sm-6 col-lg-4";
    col.innerHTML = `
      <div class="card h-100 shadow-sm">
        <img src="${it.img}" class="card-img-top menu-img" alt="${it.name}">
        <div class="card-body d-flex flex-column">
          <h5 class="card-title">${it.name}</h5>
          <div class="mb-2 text-secondary"><span class="price">${it.price.toFixed(2)} $</span></div>
          <div class="mt-auto d-grid gap-2">
            <button class="btn btn-dark" data-add="${it.id}"><i class="bi bi-plus-circle me-1"></i> Commander</button>
          </div>
        </div>
      </div>`;
    grid.appendChild(col);
  });
  grid.addEventListener("click", (e) => {
    const btn = e.target.closest("[data-add]");
    if(!btn) return;
    add(btn.getAttribute("data-add"));
  });
}


function add(id){
  const c = loadCart();
  const base = ITEMS.find(i=>i.id===id); if(!base) return;
  if(!c[id]) c[id] = {...base, qty:0};
  c[id].qty++;
  saveCart(c); updateBadge(); renderCart(); renderCheckout();
}
function change(id, d){
  const c = loadCart(); if(!c[id]) return;
  c[id].qty += d; if(c[id].qty<=0) delete c[id];
  saveCart(c); updateBadge(); renderCart(); renderCheckout();
}
function removeLine(id){
  const c = loadCart(); delete c[id];
  saveCart(c); updateBadge(); renderCart(); renderCheckout();
}
function clearCart(){ saveCart({}); updateBadge(); renderCart(); renderCheckout(); }


function renderCart(){
  const body = document.getElementById("cartBody");
  const tot  = document.getElementById("cartTotal");
  if(!body || !tot) return;
  const c = loadCart(); const lines = Object.values(c);
  if(lines.length===0){ body.innerHTML = '<p class="text-muted mb-0">Votre panier est vide.</p>'; tot.textContent = '0,00 $'; return; }
  body.innerHTML = '';
  lines.forEach(l => {
    const row = document.createElement("div");
    row.className = "d-flex align-items-center justify-content-between border-bottom py-2";
    row.innerHTML = `
      <div class="me-2">
        <div class="fw-semibold">${l.name}</div>
        <div class="text-muted">${l.price.toFixed(2)} $</div>
      </div>
      <div class="d-flex align-items-center gap-2">
        <button class="btn btn-outline-secondary btn-sm qty-btn" data-delta="${l.id}:-1"><i class="bi bi-dash"></i></button>
        <span class="fw-semibold">${l.qty}</span>
        <button class="btn btn-outline-secondary btn-sm qty-btn" data-delta="${l.id}:1"><i class="bi bi-plus"></i></button>
        <button class="btn btn-outline-danger btn-sm" data-remove="${l.id}"><i class="bi bi-trash"></i></button>
      </div>`;
    body.appendChild(row);
  });
  tot.textContent = total(c).toFixed(2) + ' $';
}


function renderCheckout(){
  const tbody = document.getElementById("checkoutTableBody");
  const totalEl = document.getElementById("checkoutTotal");
  const empty = document.getElementById("emptyAlert");
  const row = document.getElementById("checkoutRow");
  if(!tbody || !totalEl) return;

  const c = loadCart();
  const lines = Object.values(c);

  if(lines.length === 0){
    tbody.innerHTML = "";
    totalEl.textContent = "0,00 $";
    if(empty) empty.classList.remove("d-none");
    if(row) row.classList.add("d-none");
    return;
  }
  if(empty) empty.classList.add("d-none");
  if(row) row.classList.remove("d-none");

  tbody.innerHTML = "";
  lines.forEach(l => {
    const tr = document.createElement("tr");
    tr.innerHTML = `
      <td>
        <div class="d-flex align-items-center gap-2">
          <img src="${l.img}" alt="${l.name}" class="rounded" style="width:56px;height:56px;object-fit:cover">
          <div>
            <div class="fw-semibold">${l.name}</div>
            <div class="text-muted small">ID: ${l.id}</div>
          </div>
        </div>
      </td>
      <td class="text-center">${l.price.toFixed(2)} $</td>
      <td class="text-center">
        <div class="btn-group" role="group" aria-label="Quantité">
          <button class="btn btn-outline-secondary btn-sm" data-delta="${l.id}:-1"><i class="bi bi-dash"></i></button>
          <button class="btn btn-light btn-sm disabled" tabindex="-1">${l.qty}</button>
          <button class="btn btn-outline-secondary btn-sm" data-delta="${l.id}:1"><i class="bi bi-plus"></i></button>
        </div>
      </td>
      <td class="text-end">${(l.price * l.qty).toFixed(2)} $</td>
      <td class="text-center">
        <button class="btn btn-outline-danger btn-sm" data-remove="${l.id}"><i class="bi bi-trash"></i></button>
      </td>`;
    tbody.appendChild(tr);
  });

  totalEl.textContent = total(c).toFixed(2) + " $";


  tbody.onclick = (e) => {
    const d = e.target.closest("[data-delta]");
    const rm = e.target.closest("[data-remove]");
    if(d){ const [id, delta] = d.getAttribute("data-delta").split(":"); change(id, parseInt(delta,10)); }
    if(rm){ removeLine(rm.getAttribute("data-remove")); }
  };
}


function toggleCart(force){
  const p = document.getElementById("cartPanel"); if(!p) return;
  const isOpen = p.classList.contains("open");
  const shouldOpen = (typeof force==='boolean') ? force : !isOpen;
  p.classList.toggle("open", shouldOpen);
}


function handleCheckout(){
  const c = loadCart();
  if(count(c)===0) return;
  clearCart();
  const s = document.getElementById("checkoutSuccess"); if(s){ s.classList.remove("d-none"); setTimeout(()=>s.classList.add("d-none"), 2000); }
}


function initContactValidation(){
  const form = document.getElementById("contactForm"); if(!form) return;
  form.addEventListener("submit",(e)=>{
    e.preventDefault();
    if(!form.checkValidity()){ e.stopPropagation(); form.classList.add("was-validated"); return; }
    form.classList.remove("was-validated"); form.reset();
    const msg = document.getElementById("contactSuccess"); if(msg){ msg.classList.remove("d-none"); setTimeout(()=>msg.classList.add("d-none"),2000); }
  });
}


document.addEventListener("DOMContentLoaded", ()=>{
  updateBadge();
  renderMenu();     
  renderCart();     
  renderCheckout(); 
  initContactValidation();

  const open = document.getElementById("btnOpenCart");
  const close = document.getElementById("btnCloseCart");
  const pay   = document.getElementById("btnPay");
  if(open && document.getElementById("cartPanel")) open.addEventListener("click",(e)=>{ e.preventDefault(); toggleCart(true); });
  if(close) close.addEventListener("click", ()=>toggleCart(false));
  if(pay)   pay.addEventListener("click", ()=>location.href='panier.html');

  document.addEventListener("keydown", (e)=>{ if(e.key==="Escape") toggleCart(false); });

  const body = document.getElementById("cartBody");
  if(body){
    body.addEventListener("click",(e)=>{
      const d  = e.target.closest("[data-delta]");
      const rm = e.target.closest("[data-remove]");
      if(d){ const [id, delta] = d.getAttribute("data-delta").split(":"); change(id, parseInt(delta,10)); }
      if(rm){ removeLine(rm.getAttribute("data-remove")); }
    });
  }

  const checkoutBtn = document.getElementById("btnCheckout");
  if(checkoutBtn){ checkoutBtn.addEventListener("click", handleCheckout); }
});
