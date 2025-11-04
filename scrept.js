// ---------- Basic interactions (minimal JS) ----------
// Clean single copy: safer DOM access, no duplicate declarations
let cart = [];
const cartCountEl = document.getElementById('cartCount');
const cartBtn = document.getElementById('cartBtn');

// Load cart from localStorage
const savedCart = localStorage.getItem('amritsip_cart');
if (savedCart) {
    cart = JSON.parse(savedCart);
    updateCartCount();
}

function addToCart(e){
  const card = e.target && e.target.closest ? e.target.closest('.card') : null;
  if(!card) return;
  const id = card.dataset.id; const name = card.dataset.name; const price = Number(card.dataset.price || 0);
  // capture product image from the card (if present) so cart shows the real image
  const imgEl = card.querySelector('img');
  const img = imgEl ? imgEl.src : null;
  const existing = cart.find(i=>i.id===id);
  if(existing){ existing.qty += 1 } else { cart.push({id,name,price,qty:1, img}) }
  updateCartUI();
  if(e.target) {
    e.target.innerText = 'Added';
    setTimeout(()=> e.target.innerText = 'Add to Cart',900);
  }
}

function updateCartCount() {
    if (!cartCountEl) return;
    cartCountEl.innerText = cart.reduce((s,i)=>s+i.qty,0);
}

function updateCartUI(){
    updateCartCount();
    // Save to localStorage
    localStorage.setItem('amritsip_cart', JSON.stringify(cart));
}

function changeQty(id,delta){
  const item = cart.find(i=>i.id===id);
  if(!item) return;
  item.qty += delta;
  if(item.qty <= 0){ const idx = cart.indexOf(item); if(idx >= 0) cart.splice(idx,1); }
  updateCartUI();
}

function buyNow(e) {
    const card = e.target && e.target.closest ? e.target.closest('.card') : null;
    if(!card) return;
    const id = card.dataset.id;
    const name = card.dataset.name;
    const price = Number(card.dataset.price || 0);
    const imgEl = card.querySelector('img');
    const img = imgEl ? imgEl.src : null;

    // Clear existing cart and add only this item
    cart = [{id, name, price, qty: 1, img}];
    localStorage.setItem('amritsip_cart', JSON.stringify(cart));
    
    // Go directly to checkout
    window.location.href = 'checkout.html';
}

if(cartBtn){
    cartBtn.addEventListener('click', ()=>{ window.location.href = 'cart.html'; });
}

// ---------- Hero slider ----------
let slideIdx = 0;
const slides = document.querySelectorAll('.slide') || [];
const dotsEl = document.getElementById('dots');
function renderDots(){
  if(!dotsEl) return;
  dotsEl.innerHTML = '';
  slides.forEach((s,i)=>{
    const d = document.createElement('span');
    d.className = 'dot' + (i===slideIdx ? ' active' : '');
    d.onclick = ()=>{ slideIdx = i; showSlide(); };
    dotsEl.appendChild(d);
  });
}

function showSlide(){
  // Toggle .active on slides so only the current slide is visible (CSS handles opacity)
  slides.forEach((s,i)=> s.classList.toggle('active', i === slideIdx));
  renderDots();
}

function nextSlide(){ if(slides.length === 0) return; slideIdx = (slideIdx + 1) % slides.length; showSlide(); }
function prevSlide(){ if(slides.length === 0) return; slideIdx = (slideIdx - 1 + slides.length) % slides.length; showSlide(); }

// auto rotate
let sliderTimer = setInterval(()=>{ try{ nextSlide(); }catch(e){} }, 4500);
const sliderEl = document.getElementById('slider');
if(sliderEl){
  sliderEl.addEventListener('mouseenter', ()=> clearInterval(sliderTimer));
  sliderEl.addEventListener('mouseleave', ()=> sliderTimer = setInterval(nextSlide, 4500));
}
showSlide();

// small helpers
function scrollToSection(id){ const el = document.getElementById(id); if(el) el.scrollIntoView({behavior:'smooth'}); }
const yearEl = document.getElementById('year'); if(yearEl) yearEl.innerText = new Date().getFullYear();

// mobile menu (toggle CSS class to control display; keep JS minimal)
const menuBtn = document.getElementById('menuBtn');
if(menuBtn){
  menuBtn.addEventListener('click', ()=>{
    const nav = document.getElementById('mainNav');
    if(!nav) return;
    const opened = document.body.classList.toggle('nav-open');
    menuBtn.setAttribute('aria-expanded', opened ? 'true' : 'false');
  });
}

// Close mobile nav when clicking outside, pressing Escape, or selecting a link
document.addEventListener('click', (e) => {
  const bodyOpen = document.body.classList.contains('nav-open');
  if(!bodyOpen) return;
  const nav = document.getElementById('mainNav');
  const menuBtnEl = document.getElementById('menuBtn');
  if(!nav) return;

  // If click is inside nav or on the menu button, ignore
  if (nav.contains(e.target) || (menuBtnEl && menuBtnEl.contains(e.target))) return;

  // Otherwise close the nav
  document.body.classList.remove('nav-open');
  if(menuBtnEl) menuBtnEl.setAttribute('aria-expanded', 'false');
});

// Close on Escape key
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && document.body.classList.contains('nav-open')) {
    document.body.classList.remove('nav-open');
    const menuBtnEl = document.getElementById('menuBtn');
    if(menuBtnEl) menuBtnEl.setAttribute('aria-expanded', 'false');
  }
});

// Close nav when a navigation link is clicked (mobile)
const mainNav = document.getElementById('mainNav');
if (mainNav) {
  mainNav.querySelectorAll('a').forEach(a => {
    a.addEventListener('click', () => {
      if (document.body.classList.contains('nav-open')) {
        document.body.classList.remove('nav-open');
        const menuBtnEl = document.getElementById('menuBtn');
        if(menuBtnEl) menuBtnEl.setAttribute('aria-expanded', 'false');
      }
    });
  });
}

// Contact button behavior: scroll to contact section
const contactBtn = document.getElementById('contactBtn');
if (contactBtn) {
  contactBtn.addEventListener('click', (e) => {
    e.preventDefault();
    scrollToSection('contact');
    // close mobile nav if open
    if (document.body.classList.contains('nav-open')) {
      document.body.classList.remove('nav-open');
      const menuBtnEl = document.getElementById('menuBtn');
      if(menuBtnEl) menuBtnEl.setAttribute('aria-expanded', 'false');
    }
  });
}

// Accessibility: close cart on outside click
document.addEventListener('click', (e)=>{
  const cartPanel = document.getElementById('cartPanel');
  const cartBtnEl = document.getElementById('cartBtn');
  if(!cartPanel || !cartBtnEl) return;
  if(!cartPanel.contains(e.target) && !cartBtnEl.contains(e.target)){
    cartPanel.style.display = 'none';
  }
});

// ---------- Search modal & filtering ----------
const searchBtn = document.getElementById('searchBtn');
const searchModal = document.getElementById('searchModal');
const searchInput = document.getElementById('searchInput');
const searchResultsEl = document.getElementById('searchResults');

function openSearch(){
  if(!searchModal) return;
  searchModal.style.display = 'block';
  if(searchInput) { searchInput.value = ''; searchInput.focus(); }
  // show all products initially
  document.querySelectorAll('.card').forEach(c=> c.style.display = '');
  if(searchResultsEl) searchResultsEl.innerHTML = '';
}

function closeSearch(){
  if(!searchModal) return;
  searchModal.style.display = 'none';
  // restore all products
  document.querySelectorAll('.card').forEach(c=> c.style.display = '');
}

function performSearch(){
  if(!searchInput) return;
  const q = searchInput.value.trim().toLowerCase();
  const cards = Array.from(document.querySelectorAll('.card'));
  if(!q){
    // if empty, show all
    cards.forEach(c=> c.style.display = '');
    if(searchResultsEl) searchResultsEl.innerHTML = '';
    return;
  }

  const matches = cards.filter(c=>{
    const name = (c.dataset.name || '').toLowerCase();
    const pname = (c.querySelector('.pname') && c.querySelector('.pname').textContent || '').toLowerCase();
    return name.includes(q) || pname.includes(q);
  });

  // hide non-matches
  cards.forEach(c=> c.style.display = matches.includes(c) ? '' : 'none');

  if(searchResultsEl){
    if(matches.length === 0){
      searchResultsEl.innerHTML = '<div class="small muted">No products found</div>';
    } else {
      searchResultsEl.innerHTML = `<div class="small muted">Showing ${matches.length} result(s)</div>`;
    }
  }
}

if(searchBtn){ searchBtn.addEventListener('click', openSearch); }
const closeSearchBtn = document.getElementById('closeSearch');
if(closeSearchBtn){ closeSearchBtn.addEventListener('click', closeSearch); }
if(searchInput){ searchInput.addEventListener('input', performSearch); searchInput.addEventListener('keydown', (e)=>{ if(e.key === 'Escape') closeSearch(); }); }

// close search modal when clicking outside content
document.addEventListener('click', (e)=>{
  if(!searchModal) return;
  if(searchModal.style.display !== 'block') return;
  const content = searchModal.querySelector('.modal-content');
  if(content && !content.contains(e.target) && e.target.id !== 'searchBtn'){
    closeSearch();
  }
});

// Contact Form Handling
function handleContactSubmit() {
    const form = document.getElementById('contactForm');
    const name = document.getElementById('name').value;
    const email = document.getElementById('email').value;
    const phone = document.getElementById('phone').value;
    const subject = document.getElementById('subject').value;
    const message = document.getElementById('message').value;

    // Here you would typically send this data to your server
    // For now, we'll just show a success message
    alert(`Thank you ${name}! Your message has been received.\nWe'll get back to you at ${email} soon!`);
    
    // Clear the form
    form.reset();
}