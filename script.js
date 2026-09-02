/* =========================================================
   STACKED — script.js
   Vanilla JS + GSAP. No frameworks.
========================================================= */

const WHATSAPP_NUMBER = '5493854753688';
const SHIPPING_COST = 1500;

/* ---------------------------------------------------------
   Reusable burger icon (SVG) — used across menu, cart,
   gallery, modal, instagram. Accent color is parameterized
   so every product feels distinct without needing photos.
--------------------------------------------------------- */
function burgerIcon(accent = '#C1352B') {
  return `
  <svg viewBox="0 0 200 160" xmlns="http://www.w3.org/2000/svg">
    <ellipse cx="100" cy="146" rx="78" ry="10" fill="rgba(0,0,0,.25)"/>
    <path d="M24 118c0-9 7-14 16-14h120c9 0 16 5 16 14s-9 16-20 16H44c-11 0-20-7-20-16Z" fill="#B9762F"/>
    <rect x="30" y="98" width="140" height="16" rx="8" fill="${accent}"/>
    <path d="M28 88c8-8 20-8 30-2 8-10 22-10 30-2 8-8 22-8 30 0 10-8 24-6 30 2 4 5 4 10-2 12H32c-6-2-8-7-4-10Z" fill="#7EA23B"/>
    <rect x="34" y="72" width="132" height="18" rx="9" fill="#3E2717"/>
    <rect x="34" y="72" width="132" height="18" rx="9" fill="url(#grill)" opacity=".4"/>
    <path d="M30 58c6 10 20 14 70 14s64-4 70-14c-4 10-14 16-70 16s-66-6-70-16Z" fill="#F0B429"/>
    <path d="M40 22c0-16 27-22 60-22s60 6 60 22c0 4-2 8-6 10-8-4-30-6-54-6s-46 2-54 6c-4-2-6-6-6-10Z" fill="#E8B168"/>
    <circle cx="72" cy="18" r="3" fill="#FBEFD8"/>
    <circle cx="92" cy="12" r="3" fill="#FBEFD8"/>
    <circle cx="112" cy="18" r="3" fill="#FBEFD8"/>
    <circle cx="130" cy="12" r="3" fill="#FBEFD8"/>
    <defs>
      <pattern id="grill" width="10" height="10" patternUnits="userSpaceOnUse">
        <line x1="0" y1="0" x2="0" y2="10" stroke="#000" stroke-width="1"/>
      </pattern>
    </defs>
  </svg>`;
}

/* ---------------------------------------------------------
   Menu data
--------------------------------------------------------- */
const MENU = [
  { id:'clasica', name:'Stacked Clásica', category:'clasicas', price:8900, accent:'#C1352B',
    desc:'Medallón simple, cheddar, lechuga, tomate y nuestra salsa de la casa en pan brioche.' },
  { id:'doble', name:'Doble Stack', category:'clasicas', price:12400, accent:'#8E241C',
    desc:'Dos medallones, doble cheddar, panceta crocante y cebolla morada.' },
  { id:'bacon-cheddar', name:'Bacon Cheddar', category:'clasicas', price:11200, accent:'#B9762F',
    desc:'Medallón simple, cheddar fundido, panceta ahumada y mayonesa de mostaza.' },
  { id:'smoke-house', name:'Smoke House', category:'premium', price:14800, accent:'#5B3A26',
    desc:'Doble medallón, cheddar, panceta, aros de cebolla crocante y salsa BBQ ahumada.' },
  { id:'blue-stack', name:'Blue Stack', category:'premium', price:15600, accent:'#7EA23B',
    desc:'Medallón premium, queso azul, rúcula, tomate confitado y cebolla caramelizada.' },
  { id:'truffle', name:'Trufa Stack', category:'premium', price:16900, accent:'#E7A431',
    desc:'Doble medallón, cheddar, panceta y mayonesa de trufa casera.' },
  { id:'papas', name:'Papas Stacked', category:'acompanamientos', price:4200, accent:'#C4813A',
    desc:'Papas fritas cortadas a cuchillo con nuestra sal de la casa.' },
  { id:'aros', name:'Aros de Cebolla', category:'acompanamientos', price:4600, accent:'#B98FC7',
    desc:'Crocantes por fuera, tiernos por dentro. Con salsa de mostaza y miel.' },
];

const GALLERY = [
  { name:'Doble Stack', accent:'#8E241C' },
  { name:'Smoke House', accent:'#5B3A26' },
  { name:'Blue Stack', accent:'#7EA23B' },
  { name:'Trufa Stack', accent:'#E7A431' },
  { name:'Bacon Cheddar', accent:'#B9762F' },
  { name:'Stacked Clásica', accent:'#C1352B' },
];

const REVIEWS = [
  { name:'Lucía R.', meta:'Google · Santiago del Estero', text:'La mejor hamburguesa que comí en la ciudad. El pan brioche marca la diferencia y la carne tiene un sabor increíble.' },
  { name:'Martín G.', meta:'Google · Santiago del Estero', text:'Pedí la Smoke House por delivery y llegó caliente, con el pan intacto. Se nota que cuidan cada detalle.' },
  { name:'Sofía A.', meta:'Google · Santiago del Estero', text:'Ambiente prolijo, atención rápida y una Blue Stack que repetiría todas las semanas.' },
];

/* ---------------------------------------------------------
   State
--------------------------------------------------------- */
const state = {
  cart: [],     // { key, id, name, price, qty, extras:[], removals:[], observations }
  deliveryMode: 'delivery',
  activeProduct: null,
  modalQty: 1,
};

/* ---------------------------------------------------------
   Helpers
--------------------------------------------------------- */
const $ = (sel, ctx=document) => ctx.querySelector(sel);
const $$ = (sel, ctx=document) => [...ctx.querySelectorAll(sel)];
const money = (n) => '$' + Math.round(n).toLocaleString('es-AR');

function showToast(msg){
  const toast = $('#toast');
  toast.textContent = msg;
  toast.classList.add('is-visible');
  clearTimeout(showToast._t);
  showToast._t = setTimeout(() => toast.classList.remove('is-visible'), 2400);
}

/* ---------------------------------------------------------
   Navbar behavior
--------------------------------------------------------- */
function initNavbar(){
  const navbar = $('#navbar');
  const onScroll = () => navbar.classList.toggle('is-scrolled', window.scrollY > 40);
  onScroll();
  window.addEventListener('scroll', onScroll, { passive:true });

  const burgerMenu = $('#burgerMenu');
  const mobileNav = $('#mobileNav');
  burgerMenu.addEventListener('click', () => mobileNav.classList.toggle('is-open'));
  $$('.mobile-nav__link').forEach(link =>
    link.addEventListener('click', () => mobileNav.classList.remove('is-open'))
  );
}

/* ---------------------------------------------------------
   Smooth-scroll for in-page anchor links.
   Done manually (instead of CSS `scroll-behavior: smooth`)
   because that CSS property applies to every scroll the
   browser performs — including the ones GSAP ScrollTrigger
   uses internally to measure and pin the hero — and made the
   pinned animation drift and glitch when scrolling back up.
--------------------------------------------------------- */
function initSmoothAnchors(){
  $$('a[href^="#"]').forEach(link => {
    link.addEventListener('click', (e) => {
      const id = link.getAttribute('href');
      if (!id || id === '#') return;
      const target = document.querySelector(id);
      if (!target) return;
      e.preventDefault();
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
  });
}

/* ---------------------------------------------------------
   Hero burger-build animation (GSAP + ScrollTrigger)
--------------------------------------------------------- */
function initHeroAnimation() {
  if (!window.gsap || !window.ScrollTrigger) return;
  gsap.registerPlugin(ScrollTrigger);

  // Orden exacto desde el pan de abajo hasta la tapa
  const layersOrder = [
    'bun-bottom',
    'lettuce',
    'tomato',
    'onion',
    'patty-1',
    'patty-2',
    'bacon',
    'cheese',
    'bun-top'
  ];

  // 1. Estado inicial: Arriba en el aire, un poco más grandes y transparentes
  layersOrder.forEach(name => {
    const el = document.querySelector(`[data-layer="${name}"]`);
    if (!el) return;

    gsap.set(el, {
      yPercent: -100,  // Viene flotando desde arriba
      scale: 1.25,     // Efecto de cercanía a la cámara
      opacity: 0,
      rotation: Math.random() * 20 - 10 // Un toque suave de rotación
    });
  });

  gsap.set('[data-layer="shadow"]', { opacity: 0, scale: 0.5 });

  // 2. Timeline atada al scroll
  const tl = gsap.timeline({
    scrollTrigger: {
      trigger: '.hero',
      start: 'top top',
      end: '+=160%',
      scrub: 0.7,
      pin: true,
      anticipatePin: 1
    }
  });

  // Aparece la sombra en el piso
  tl.to('[data-layer="shadow"]', { opacity: 1, scale: 1, duration: 0.3 }, 0);

  // Caen los ingredientes uno a uno al centro exacto
  layersOrder.forEach((name, index) => {
    tl.to(`[data-layer="${name}"]`, {
      yPercent: 0,
      scale: 1,
      opacity: 1,
      rotation: 0,
      duration: 0.5,
      ease: 'power2.out'
    }, index * 0.3); // Desfase entre cada ingrediente
  });

  // Movimiento del texto de fondo
  gsap.to('.hero__bg-label', {
    y: -40,
    opacity: 0.2,
    scrollTrigger: {
      trigger: '.hero',
      start: 'top top',
      end: '+=160%',
      scrub: 0.7
    }
  });

  window.addEventListener('load', () => ScrollTrigger.refresh());
  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(() => ScrollTrigger.refresh());
  }
}
/* ---------------------------------------------------------
   Scroll reveal for sections (fade + rise)
--------------------------------------------------------- */
function initScrollReveals(){
  if (!window.gsap) return;
  const targets = $$('.why-card, .promo-card, .menu-card, .review-card, .gallery-item, .insta-item, .historia__copy, .historia__media, .contact__info, .contact__map');
  targets.forEach(el => {
    gsap.fromTo(el, { y: 36, opacity: 0 }, {
      y: 0, opacity: 1, duration: .8, ease: 'power3.out',
      scrollTrigger: { trigger: el, start: 'top 88%' }
    });
  });

  $$('.eyebrow, .section-title').forEach(el => {
    gsap.fromTo(el, { y: 20, opacity: 0 }, {
      y: 0, opacity: 1, duration: .7, ease: 'power3.out',
      scrollTrigger: { trigger: el, start: 'top 90%' }
    });
  });
}

/* ---------------------------------------------------------
   Render: Menu grid
--------------------------------------------------------- */
function renderMenu(filter = 'todas'){
  const grid = $('#menuGrid');
  const items = filter === 'todas' ? MENU : MENU.filter(m => m.category === filter);
  grid.innerHTML = items.map(item => `
    <article class="menu-card" data-id="${item.id}">
      <div class="menu-card__media" style="background:linear-gradient(155deg, ${item.accent}22, transparent)">
        ${burgerIcon(item.accent)}
      </div>
      <div class="menu-card__body">
        <h3>${item.name}</h3>
        <p>${item.desc}</p>
        <div class="menu-card__foot">
          <span class="menu-card__price">${money(item.price)}</span>
          <button class="menu-card__add" aria-label="Agregar ${item.name}" data-quick-add="${item.id}">+</button>
        </div>
      </div>
    </article>
  `).join('');

  $$('.menu-card').forEach(card => {
    card.addEventListener('click', (e) => {
      if (e.target.closest('[data-quick-add]')) return;
      openProductModal(card.dataset.id);
    });
  });
  $$('[data-quick-add]').forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      quickAdd(btn.dataset.quickAdd);
    });
  });

  if (window.gsap) initScrollReveals();
}

function initMenuFilters(){
  $$('.menu-filter').forEach(btn => {
    btn.addEventListener('click', () => {
      $$('.menu-filter').forEach(b => b.classList.remove('is-active'));
      btn.classList.add('is-active');
      renderMenu(btn.dataset.filter);
    });
  });
  $$('[data-open-menu]').forEach(btn => {
    btn.addEventListener('click', () => document.querySelector('#menu').scrollIntoView({ behavior:'smooth' }));
  });
}

/* ---------------------------------------------------------
   Render: Gallery / Reviews / Instagram
--------------------------------------------------------- */
function renderGallery(){
  $('#galleryRow').innerHTML = GALLERY.map(g => `
    <div class="gallery-item" style="background:linear-gradient(160deg, ${g.accent}, #1A1611)">
      ${burgerIcon('#FAF6EC')}
      <span>${g.name}</span>
    </div>
  `).join('');
}

function renderReviews(){
  $('#reviewsTrack').innerHTML = REVIEWS.map(r => `
    <article class="review-card">
      <div class="review-card__stars">★★★★★</div>
      <p>"${r.text}"</p>
      <div class="review-card__author">
        <div class="review-card__avatar">${r.name.charAt(0)}</div>
        <div>
          <div class="review-card__name">${r.name}</div>
          <div class="review-card__meta">${r.meta}</div>
        </div>
      </div>
    </article>
  `).join('');
}

function renderInstagram(){
  const colors = ['#C1352B','#E7A431','#5B3A26','#7EA23B','#8E241C','#B9762F'];
  $('#instagramGrid').innerHTML = colors.map(c => `
    <div class="insta-item" style="background:linear-gradient(155deg, ${c}, #1A1611)">
      ${burgerIcon('#FAF6EC')}
    </div>
  `).join('');
}

/* ---------------------------------------------------------
   Product modal
--------------------------------------------------------- */
function openProductModal(id){
  const product = MENU.find(m => m.id === id);
  if (!product) return;
  state.activeProduct = product;
  state.modalQty = 1;

  $('#modalIcon').innerHTML = burgerIcon(product.accent);
  $('#modalName').textContent = product.name;
  $('#modalDesc').textContent = product.desc;
  $('#modalPrice').textContent = money(product.price);
  $('#modalQtyValue').textContent = '1';
  $$('#modalExtras input, #modalRemovals input').forEach(i => i.checked = false);
  $('#modalObservations').value = '';

  updateModalTotal();
  $('#modalOverlay').classList.add('is-open');
  document.body.style.overflow = 'hidden';
}

function closeProductModal(){
  $('#modalOverlay').classList.remove('is-open');
  document.body.style.overflow = '';
}

function updateModalTotal(){
  const product = state.activeProduct;
  if (!product) return;
  const extrasTotal = $$('#modalExtras input:checked').reduce((sum, i) => sum + Number(i.dataset.price), 0);
  const total = (product.price + extrasTotal) * state.modalQty;
  $('#modalTotal').textContent = money(total);
}

function initProductModal(){
  $('#modalClose').addEventListener('click', closeProductModal);
  $('#modalOverlay').addEventListener('click', (e) => { if (e.target === $('#modalOverlay')) closeProductModal(); });

  $('#modalQtyMinus').addEventListener('click', () => {
    state.modalQty = Math.max(1, state.modalQty - 1);
    $('#modalQtyValue').textContent = state.modalQty;
    updateModalTotal();
  });
  $('#modalQtyPlus').addEventListener('click', () => {
    state.modalQty = Math.min(20, state.modalQty + 1);
    $('#modalQtyValue').textContent = state.modalQty;
    updateModalTotal();
  });

  $$('#modalExtras input').forEach(i => i.addEventListener('change', updateModalTotal));

  $('#modalAddBtn').addEventListener('click', () => {
    const product = state.activeProduct;
    if (!product) return;
    const extras = $$('#modalExtras input:checked').map(i => ({ name: i.value, price: Number(i.dataset.price) }));
    const removals = $$('#modalRemovals input:checked').map(i => i.value);
    const observations = $('#modalObservations').value.trim();

    addToCart({
      id: product.id,
      name: product.name,
      basePrice: product.price,
      accent: product.accent,
      qty: state.modalQty,
      extras,
      removals,
      observations
    });

    closeProductModal();
    openCart();
    showToast(`${product.name} agregada al carrito`);
  });
}

function quickAdd(id){
  const product = MENU.find(m => m.id === id);
  if (!product) return;
  addToCart({ id: product.id, name: product.name, basePrice: product.price, accent: product.accent, qty: 1, extras: [], removals: [], observations: '' });
  showToast(`${product.name} agregada al carrito`);
  gsap && gsap.fromTo('#cartToggle', { scale: 1 }, { scale: 1.25, duration: .18, yoyo:true, repeat:1 });
}

/* ---------------------------------------------------------
   Cart logic
--------------------------------------------------------- */
function addToCart(entry){
  const key = [entry.id, ...entry.extras.map(e=>e.name), ...entry.removals, entry.observations].join('|');
  const existing = state.cart.find(c => c.key === key);
  if (existing) {
    existing.qty += entry.qty;
  } else {
    state.cart.push({ key, ...entry });
  }
  renderCart();
}

function updateCartQty(key, delta){
  const item = state.cart.find(c => c.key === key);
  if (!item) return;
  item.qty += delta;
  if (item.qty <= 0) state.cart = state.cart.filter(c => c.key !== key);
  renderCart();
}

function removeCartItem(key){
  state.cart = state.cart.filter(c => c.key !== key);
  renderCart();
}

function clearCart(){
  state.cart = [];
  renderCart();
}

function cartItemPrice(item){
  const extrasTotal = item.extras.reduce((s,e) => s + e.price, 0);
  return (item.basePrice + extrasTotal) * item.qty;
}

function cartSubtotal(){
  return state.cart.reduce((sum, item) => sum + cartItemPrice(item), 0);
}

function renderCart(){
  const itemsWrap = $('#cartItems');
  const footer = $('#cartFooter');
  const empty = $('#cartEmpty');
  const count = state.cart.reduce((s,i) => s + i.qty, 0);
  $('#cartCount').textContent = count;

  if (state.cart.length === 0) {
    footer.hidden = true;
    itemsWrap.innerHTML = '';
    itemsWrap.appendChild(empty);
    return;
  }

  footer.hidden = false;
  itemsWrap.innerHTML = state.cart.map(item => `
    <div class="cart-item" data-key="${item.key}">
      <div class="cart-item__icon">${burgerIcon(item.accent || '#C1352B')}</div>
      <div class="cart-item__body">
        <div class="cart-item__top">
          <span class="cart-item__name">${item.name}</span>
          <button class="cart-item__remove" data-remove="${item.key}">Quitar</button>
        </div>
        ${(item.extras.length || item.removals.length || item.observations) ? `
        <div class="cart-item__extras">
          ${item.extras.map(e => `+ ${e.name}`).join(' · ')}
          ${item.extras.length && item.removals.length ? ' · ' : ''}
          ${item.removals.join(' · ')}
          ${item.observations ? `<br>"${item.observations}"` : ''}
        </div>` : ''}
        <div class="cart-item__bottom">
          <div class="cart-item__qty">
            <button data-qty-minus="${item.key}">−</button>
            <span>${item.qty}</span>
            <button data-qty-plus="${item.key}">+</button>
          </div>
          <span class="cart-item__price">${money(cartItemPrice(item))}</span>
        </div>
      </div>
    </div>
  `).join('');

  $$('[data-remove]').forEach(b => b.addEventListener('click', () => removeCartItem(b.dataset.remove)));
  $$('[data-qty-minus]').forEach(b => b.addEventListener('click', () => updateCartQty(b.dataset.qtyMinus, -1)));
  $$('[data-qty-plus]').forEach(b => b.addEventListener('click', () => updateCartQty(b.dataset.qtyPlus, 1)));

  updateCartTotals();
}

function updateCartTotals(){
  const subtotal = cartSubtotal();
  const shipping = state.cart.length && state.deliveryMode === 'delivery' ? SHIPPING_COST : 0;
  const total = subtotal + shipping;

  $('#cartSubtotal').textContent = money(subtotal);
  $('#cartShipping').textContent = shipping ? money(shipping) : 'Gratis';
  $('#cartTotal').textContent = money(total);

  $('#ckSubtotal').textContent = money(subtotal);
  $('#ckShipping').textContent = shipping ? money(shipping) : 'Gratis';
  $('#ckTotal').textContent = money(total);
}

/* ---------------------------------------------------------
   Cart drawer open/close + view switching
--------------------------------------------------------- */
function openCart(){
  $('#cartDrawer').classList.add('is-open');
  $('#cartOverlay').classList.add('is-open');
  document.body.style.overflow = 'hidden';
  showCartView();
}
function closeCart(){
  $('#cartDrawer').classList.remove('is-open');
  $('#cartOverlay').classList.remove('is-open');
  document.body.style.overflow = '';
}
function showCartView(){
  $('#cartView').hidden = false;
  $('#checkoutView').hidden = true;
}
function showCheckoutView(){
  if (state.cart.length === 0) { showToast('Tu carrito está vacío'); return; }
  $('#cartView').hidden = true;
  $('#checkoutView').hidden = false;
  updateCartTotals();
}

function initCart(){
  $('#cartToggle').addEventListener('click', openCart);
  $('#cartClose').addEventListener('click', closeCart);
  $('#cartOverlay').addEventListener('click', closeCart);
  $('#cartClearBtn').addEventListener('click', clearCart);
  $('#cartEmptyCta').addEventListener('click', closeCart);
  $('#goToCheckout').addEventListener('click', showCheckoutView);
  $('#checkoutBack').addEventListener('click', showCartView);
  $('#checkoutClose').addEventListener('click', closeCart);

  $$('.delivery-toggle__btn').forEach(btn => {
    btn.addEventListener('click', () => {
      $$('.delivery-toggle__btn').forEach(b => b.classList.remove('is-active'));
      btn.classList.add('is-active');
      state.deliveryMode = btn.dataset.delivery;
      $('#deliveryFields').style.display = state.deliveryMode === 'delivery' ? 'block' : 'none';
      $('#ck-address').required = state.deliveryMode === 'delivery';
      updateCartTotals();
    });
  });

  $('#checkoutForm').addEventListener('submit', onSubmitCheckout);
}

/* ---------------------------------------------------------
   WhatsApp order message
--------------------------------------------------------- */
function buildWhatsAppMessage(data){
  const lines = [];
  lines.push('🍔 *Nuevo Pedido — Stacked*');
  lines.push('');
  lines.push(`*Cliente:* ${data.name}`);
  lines.push(`*Teléfono:* ${data.phone}`);
  lines.push(`*Entrega:* ${data.deliveryMode === 'delivery' ? 'Delivery' : 'Retiro en local'}`);
  if (data.deliveryMode === 'delivery') {
    lines.push(`*Dirección:* ${data.address}`);
    if (data.reference) lines.push(`*Referencia:* ${data.reference}`);
  }
  lines.push(`*Pago:* ${data.payment}`);
  lines.push('');
  lines.push('*Pedido:*');
  state.cart.forEach(item => {
    lines.push(`— ${item.qty}x ${item.name} (${money(cartItemPrice(item))})`);
    item.extras.forEach(e => lines.push(`    + ${e.name}`));
    item.removals.forEach(r => lines.push(`    - ${r}`));
    if (item.observations) lines.push(`    obs: ${item.observations}`);
  });
  lines.push('');
  if (data.comments) { lines.push(`*Comentarios:* ${data.comments}`); lines.push(''); }
  lines.push(`Subtotal: ${money(data.subtotal)}`);
  lines.push(`Envío: ${data.shipping ? money(data.shipping) : 'Gratis'}`);
  lines.push(`*Total: ${money(data.total)}*`);
  return lines.join('\n');
}

function onSubmitCheckout(e){
  e.preventDefault();
  if (state.cart.length === 0) { showToast('Tu carrito está vacío'); return; }

  const subtotal = cartSubtotal();
  const shipping = state.deliveryMode === 'delivery' ? SHIPPING_COST : 0;

  const data = {
    name: $('#ck-name').value.trim(),
    phone: $('#ck-phone').value.trim(),
    deliveryMode: state.deliveryMode,
    address: $('#ck-address').value.trim(),
    reference: $('#ck-reference').value.trim(),
    payment: $('#ck-payment').value,
    comments: $('#ck-comments').value.trim(),
    subtotal, shipping, total: subtotal + shipping
  };

  const message = buildWhatsAppMessage(data);
  const url = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;
  window.open(url, '_blank', 'noopener');

  showToast('¡Pedido enviado! Te esperamos.');
  clearCart();
  e.target.reset();
  closeCart();
}

/* ---------------------------------------------------------
   Contact section: direct WhatsApp link + form
--------------------------------------------------------- */
function initContact(){
  $('#whatsappDirect').href = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent('¡Hola Stacked! Quiero hacer una consulta.')}`;

  $('#contactForm').addEventListener('submit', (e) => {
    e.preventDefault();
    const name = $('#cf-name').value.trim();
    const phone = $('#cf-phone').value.trim();
    const message = $('#cf-message').value.trim();
    const text = `Hola Stacked, soy ${name} (${phone}). ${message}`;
    window.open(`https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(text)}`, '_blank', 'noopener');
    e.target.reset();
  });
}

/* ---------------------------------------------------------
   Init
--------------------------------------------------------- */
document.addEventListener('DOMContentLoaded', () => {
  initNavbar();
  initSmoothAnchors();
  initHeroAnimation();
  renderMenu();
  initMenuFilters();
  renderGallery();
  renderReviews();
  renderInstagram();
  initProductModal();
  initCart();
  initContact();
  renderCart();
  if (window.gsap) initScrollReveals();

  // Close modals with Escape
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      closeProductModal();
      closeCart();
    }
  });
});
