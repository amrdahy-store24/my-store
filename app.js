const $ = s => document.querySelector(s);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
let me = null, offer = null, cat = '', products = [], cart = JSON.parse(localStorage.getItem('cart') || '[]'), flash = '';
const PRE = {};
function admPrefetch() { PRE.t = Date.now(); for (const u of ['/api/orders', '/api/users', '/api/chat', '/api/visits/stats', '/api/favs/stats', '/api/passkeys', '/api/ticker']) { const p = fetch(u).then(r => r.json().then(j => { if (!r.ok) throw new Error(j.error || 'x'); return j; })); p.catch(() => {}); PRE[u] = { p, n: u === '/api/chat' ? 2 : 1 }; } }
let ownAt = 0, ownPending = 0;
async function api(url, method = 'GET', data) {
  if (method === 'GET' && PRE[url] && Date.now() - PRE.t < 15000) { const e = PRE[url]; if (--e.n <= 0) delete PRE[url]; return e.p; }
  const r = await fetch(url, { method, headers: data ? { 'Content-Type': 'application/json' } : {}, body: data ? JSON.stringify(data) : undefined });
  const j = await r.json().catch(() => ({})); if (!r.ok) { const e = new Error(j.error || 'حصل خطأ'); e.capReq = !!j.captchaRequired; e.pkOnly = !!j.passkeyOnly; e.pkTicket = j.ticket || ''; throw e; } const BGWRITE = /^\/api\/(hit|view|chat\/ask|products\/\d+\/thumb|rev|orders-summary)([?#]|$)/; if (method !== 'GET' && !BGWRITE.test(url)) { clearDrafts(); ownAt = Date.now(); ownPending++; } return j;
}
const saveCart = () => localStorage.setItem('cart', JSON.stringify(cart));
const cartCount = () => cart.reduce((s, i) => s + i.qty, 0);
const msg = (t, c = 'err') => `<div class="msg ${c}">${esc(t)}</div>`;
const P = { heart: '<path d="M12 21s-7.5-4.6-9.6-9.2C.9 8.4 2.7 4.8 6.2 4.5c2-.2 3.7.8 5.8 3 2.1-2.2 3.8-3.2 5.8-3 3.5.3 5.3 3.9 3.8 7.3C19.5 16.4 12 21 12 21z"/>', home: '<path d="M3 11l9-8 9 8"/><path d="M5 10v10h14V10"/><path d="M10 20v-6h4v6"/>', cart: '<circle cx="9" cy="20" r="1.6"/><circle cx="18" cy="20" r="1.6"/><path d="M2 3h3l2.6 12.2a1 1 0 001 .8h9.2a1 1 0 001-.8L21 7H6"/>', user: '<circle cx="12" cy="8" r="4"/><path d="M4 21c0-4 3.6-6.5 8-6.5s8 2.5 8 6.5"/>', plus: '<circle cx="10" cy="8" r="4"/><path d="M2 21c0-4 3.4-6.5 8-6.5"/><path d="M18 14v6M15 17h6"/>', box: '<path d="M21 8l-9-5-9 5 9 5 9-5z"/><path d="M3 8v8l9 5 9-5V8"/><path d="M12 13v8"/>', gear: '<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 00.3 1.8l.1.1a2 2 0 11-2.8 2.8l-.1-.1a1.7 1.7 0 00-1.8-.3 1.7 1.7 0 00-1 1.5V21a2 2 0 11-4 0v-.1a1.7 1.7 0 00-1.1-1.5 1.7 1.7 0 00-1.8.3l-.1.1a2 2 0 11-2.8-2.8l.1-.1a1.7 1.7 0 00.3-1.8 1.7 1.7 0 00-1.5-1H3a2 2 0 110-4h.1a1.7 1.7 0 001.5-1.1 1.7 1.7 0 00-.3-1.8l-.1-.1a2 2 0 112.8-2.8l.1.1a1.7 1.7 0 001.8.3H9a1.7 1.7 0 001-1.5V3a2 2 0 114 0v.1a1.7 1.7 0 001 1.5 1.7 1.7 0 001.8-.3l.1-.1a2 2 0 112.8 2.8l-.1.1a1.7 1.7 0 00-.3 1.8V9a1.7 1.7 0 001.5 1H21a2 2 0 110 4h-.1a1.7 1.7 0 00-1.5 1z"/>', out: '<path d="M9 21H5a2 2 0 01-2-2V5a2 2 0 012-2h4"/><path d="M16 17l5-5-5-5M21 12H9"/>', truck: '<path d="M1 4h13v12H1zM14 8h4l3 3v5h-7"/><circle cx="6" cy="18" r="2"/><circle cx="17" cy="18" r="2"/>', cash: '<rect x="2" y="6" width="20" height="12" rx="2"/><circle cx="12" cy="12" r="2.6"/><path d="M6 10v4M18 10v4"/>', shield: '<path d="M12 3l8 3v6c0 5-3.4 8.4-8 9-4.6-.6-8-4-8-9V6z"/><path d="M8.5 12l2.5 2.5L16 9.5"/>', trash: '<path d="M3 6h18M8 6V4h8v2M6 6l1 14h10l1-14"/>', bag: '<path d="M5 8h14l-1 12H6L5 8z"/><path d="M9 8V6a3 3 0 016 0v2"/>', spark: '<path d="M12 3l2 5 5 2-5 2-2 5-2-5-5-2 5-2z"/>', lock: '<rect x="4" y="11" width="16" height="10" rx="2"/><path d="M8 11V7a4 4 0 018 0v4"/>' };
const ic = (n, z = 20) => `<svg width="${z}" height="${z}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${P[n]}</svg>`;
const SYMC = { 'ج.م': 'EG', 'ر.س': 'SA', 'د.إ': 'AE', 'د.ع': 'IQ', 'ر.ع': 'OM' };
const money = (n, c) => { let cur = c; if (!cur) { try { cur = COUNTRY; } catch (e) { cur = 'EG'; } } return Number(n).toLocaleString('en-US', cur === 'OM' ? { minimumFractionDigits: 3, maximumFractionDigits: 3 } : {}); };
const grads = ['#6d5efc,#8b7bff', '#0ea5a4,#34d399', '#f59e0b,#fb7185', '#2563eb,#38bdf8', '#db2777,#f472b6', '#7c3aed,#c084fc'];
const ph = id => `background:linear-gradient(135deg,${grads[id % grads.length]})`;
const imgStyle = p => p.image ? `background-image:url('${esc(p.image)}')` : ph(p.id);
const imgIn = p => p.image ? '' : ic('bag', 46);
let view = 'shop'; let admSec = '';
const SUN = '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg>', MOON = '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12.8A9 9 0 1111.2 3a7 7 0 009.8 9.8z"/></svg>';
function paintTheme() { const d = document.documentElement.getAttribute('data-theme') === 'dark'; const b = $('#tg'); if (b) { b.innerHTML = d ? SUN : MOON; b.title = d ? 'الوضع الفاتح' : 'الوضع الداكن'; } }
function toggleTheme() { const d = document.documentElement.getAttribute('data-theme') === 'dark'; if (d) document.documentElement.removeAttribute('data-theme'); else document.documentElement.setAttribute('data-theme', 'dark'); try { localStorage.setItem('theme', d ? 'light' : 'dark'); } catch {} paintTheme(); }
paintTheme();
let cfg = { ownerWhatsapp: '' };
const cfgP = fetch('/api/config').then(r => r.json()).then(c => { cfg = c; }).catch(() => {});
const GON = () => !!(cfg && cfg.google);
const GSVG = '<svg width="18" height="18" viewBox="0 0 18 18" aria-hidden="true"><path fill="#4285F4" d="M17.64 9.2045c0-.6381-.0573-1.2518-.1636-1.8409H9v3.4814h4.8436c-.2086 1.125-.8427 2.0782-1.7959 2.7164v2.2581h2.9087c1.7018-1.5668 2.6836-3.874 2.6836-6.615z"/><path fill="#34A853" d="M9 18c2.43 0 4.4673-.806 5.9564-2.1805l-2.9087-2.2581c-.8059.54-1.8368.859-3.0477.859-2.344 0-4.3282-1.5831-5.036-3.7104H.9574v2.3318C2.4382 15.9832 5.4818 18 9 18z"/><path fill="#FBBC05" d="M3.964 10.71c-.18-.54-.2822-1.1168-.2822-1.71s.1023-1.17.2823-1.71V4.9582H.9573A8.9965 8.9965 0 000 9c0 1.4523.3477 2.8268.9573 4.0418L3.964 10.71z"/><path fill="#EA4335" d="M9 3.5795c1.3214 0 2.5077.4541 3.4405 1.346l2.5813-2.5814C13.4632.8918 11.4259 0 9 0 5.4818 0 2.4382 2.0168.9573 4.9582L3.964 7.29C4.6718 5.1627 6.656 3.5795 9 3.5795z"/></svg>';
const GERR = { off: 'الدخول بجوجل مش متفعّل دلوقتي', denied: 'لغيت الدخول بجوجل', state: 'انتهت صلاحية المحاولة، جرّب تاني', google: 'جوجل مرجّعش بيانات الحساب، جرّب تاني', taken: 'حساب جوجل ده مربوط بحساب تاني عندنا', admin: 'الدخول بجوجل للحسابات العادية بس', passkey: 'حسابك فيه بصمة مفعّلة، سجّل دخول بالباسورد عشان نطلب البصمة', login: 'سجّل دخولك الأول' };
const WM = (cls = '') => `<span class="wm ${cls}" dir="ltr">tekm<svg viewBox="0 0 150 90" aria-hidden="true"><circle cx="45" cy="45" r="30" fill="none" stroke="url(#tkg)" stroke-width="12"/><circle cx="105" cy="45" r="30" fill="none" stroke="url(#tkg)" stroke-width="12"/></svg></span>`;
function nav() {
  const b = (v, ic, t, x = '') => `<button class="${view === v ? 'on' : ''}" onclick="go('${v}')"><span class="ic">${ic}</span><span class="t">${t}</span>${x}</button>`;
  $('#nav').innerHTML = b('shop', ic('home'), 'الرئيسية') + b('cart', ic('cart'), 'السلة', cartCount() ? `<span class="badge">${cartCount()}</span>` : '') +
    (me ? (me.role === 'admin' ? b('admin', ic('gear'), 'لوحة التحكم') : b('orders', ic('box'), 'طلباتي')) : b('login', ic('user'), 'دخول')) +
    `<button class="${menuOpen ? 'on' : ''}" onclick="toggleMenu()" aria-label="القائمة" aria-expanded="${menuOpen}"><span class="ic"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M4 7h16M4 12h16M4 17h16"/></svg></span><span class="t">القائمة</span></button>`;
  const fw = $('#fwm'); if (fw && !fw.innerHTML) fw.innerHTML = WM('big');
}
let menuOpen = false;
function closeMenu() { menuOpen = false; const m = $('#menu'); if (m) m.remove(); nav(); }
function toggleMenu() { if (menuOpen) return closeMenu(); menuOpen = true; renderMenu(); nav(); }
function menuGo(v, arg) { closeMenu(); go(v, arg); }
function menuCat(c) { closeMenu(); go('shop').then(() => { setCat(c); const el = document.getElementById('prods'); if (el) el.scrollIntoView({ behavior: 'smooth' }); }); }
function renderMenu() {
  const old = $('#menu'); if (old) old.remove();
  const dark = document.documentElement.getAttribute('data-theme') === 'dark', wa = String(cfg.ownerWhatsapp || '').replace(/\D/g, '');
  const row = (ico, t, oc, sub = '') => `<button class="mi" onclick="${oc}"><span class="mic">${ic(ico, 20)}</span><span class="mt">${t}${sub ? `<small>${sub}</small>` : ''}</span></button>`;
  const link = (ico, t, href, sub = '') => `<a class="mi" href="${href}" target="_blank" rel="noopener"><span class="mic">${ic(ico, 20)}</span><span class="mt">${t}${sub ? `<small dir="ltr">${sub}</small>` : ''}</span></a>`;
  const cl = cats();
  const acc = me ? `<div class="mu"><b>${esc(me.username)}</b></div>${row('box', 'طلباتي', "menuGo('orders')")}${row('heart', 'المفضلة', "menuGo('favs')", me.favs && me.favs.length ? me.favs.length + ' منتج' : '')}${row('gear', me.role === 'admin' ? 'الإعدادات (تغيير الباسورد)' : 'حسابي وإعدادات الحماية', "menuGo('settings')")}${me.role === 'admin' ? row('gear', 'لوحة التحكم', "menuGo('admin')") : ''}${row('out', 'تسجيل الخروج', 'closeMenu();logout()')}`
    : `<p class="mhint">سجّل الدخول أو أنشئ حساب</p>${row('user', 'دخول', "menuGo('login')")}${row('plus', 'حساب جديد', "menuGo('register')")}`;
  const el = document.createElement('div'); el.id = 'menu';
  el.innerHTML = `<div class="mov" onclick="closeMenu()"></div><aside class="msh" role="dialog" aria-label="القائمة"><div class="mh">${WM()}<button class="mx" onclick="closeMenu()" aria-label="إغلاق">✕</button></div>
  <div class="ms"><h4>حسابي</h4>${acc}</div>
  <div class="ms"><h4>الأقسام</h4>${cl.length ? `<div class="mch"><button onclick="menuCat('')">الكل</button>${cl.map(c => `<button onclick="menuCat(this.dataset.c)" data-c="${esc(c.id)}">${esc(c.name)}</button>`).join('')}</div>` : '<p class="mhint">مفيش أقسام لسه</p>'}</div>
  ${installCard('menu')}<div class="ms"><h4>الدعم الفني</h4>${wa ? link('spark', 'محتاج مساعدة؟ كلّمنا واتساب', `https://wa.me/${wa}?text=${encodeURIComponent('محتاج مساعدة في المتجر')}`) : ''}</div>
  <div class="ms"><h4>تواصل معنا</h4>${wa ? link('user', 'واتساب', `https://wa.me/${wa}`, '+' + wa) + link('truck', 'اتصال', `tel:+${wa}`, '+' + wa) : ''}</div>
  <div class="ms"><h4>عندك مشكلة؟</h4>${row('spark', 'ابعتلنا شكوى', 'openComplaint()', 'هنرجعلك على نفس الرقم')}</div>
  <div class="ms"><h4>الإعدادات</h4><div class="mset"><span>اللغة</span><div class="seg"><button class="${LANG === 'ar' ? 'on' : ''}" onclick="setLang('ar')">العربية</button><button class="${LANG === 'en' ? 'on' : ''}" onclick="setLang('en')">English</button></div></div>
  <div class="mset"><span>الدولة</span><select class="csel" onchange="setCountry(this.value)">${cOpts(COUNTRY)}</select></div>
  <div class="mset"><span>المظهر</span><div class="seg"><button class="${dark ? '' : 'on'}" onclick="setTheme(false)">فاتح</button><button class="${dark ? 'on' : ''}" onclick="setTheme(true)">داكن</button></div></div></div></aside>`;
  document.body.appendChild(el);
}
function setTheme(d) { if (d === (document.documentElement.getAttribute('data-theme') === 'dark')) return; toggleTheme(); if (menuOpen) renderMenu(); }
document.addEventListener('keydown', e => { if (e.key !== 'Escape') return; const cs = document.getElementById('catsheet'); if (cs) return cs.remove(); if (menuOpen) closeMenu(); });
let dataAt = 0, dataSig = '';
async function loadData() {
  const [p, o] = await Promise.all([api('/api/products?c=' + COUNTRY + (me && me.role === 'admin' ? '&all=1' : '')).catch(() => null), api('/api/offer').catch(() => null)]);
  if (p) products = p.products; if (o) offer = o.offer; if (p) pruneCart(); dataAt = Date.now(); if (p && me && me.role === 'admin') setTimeout(ensureThumbs, 1500); if (p && !(me && me.role === 'admin')) { try { localStorage.setItem('cd', JSON.stringify({ t: Date.now(), c: COUNTRY, p: products, o: offer })); } catch {} }
  const sig = JSON.stringify([products, offer]); const ch = dataSig && sig !== dataSig; dataSig = sig; return ch;
}
function refreshBg() { dataAt = Date.now(); loadData().then(ch => { if (ch && ['shop', 'prod', 'cart'].includes(view) && !document.activeElement?.matches?.('input,textarea') && !document.getElementById('menu')) go(view, curArg, true); }).catch(() => {}); }
let curArg;
let exitArm = 0, histOn = false;
function exitToast() { let t = document.getElementById('xt'); if (t) t.remove(); t = document.createElement('div'); t.id = 'xt'; t.textContent = 'دوس رجوع تاني للخروج'; t.style.cssText = 'position:fixed;left:50%;bottom:90px;transform:translateX(-50%);background:#1b1f3a;color:#fff;padding:10px 18px;border-radius:999px;font-weight:700;font-size:14px;z-index:99999;box-shadow:0 6px 20px rgba(0,0,0,.3)'; document.body.appendChild(t); setTimeout(() => t.remove(), 2300); }
let ovPushed = false, ovSkip = 0;
const OV_SEL = '#menu,#catsheet,#ordm,#cxm,#vism';
function ovCloseAll() { try { closeMenu(); } catch {} try { closeCat(); } catch {} try { ordClose(); } catch {} try { cxClose(); } catch {} try { visClose(); } catch {} }
function ovSync() { const open = !!document.querySelector(OV_SEL); if (open && !ovPushed && histOn) { ovPushed = true; try { history.replaceState({ ...(history.state || {}), y: Math.round(scrollY) }, ''); history.pushState({ ...(history.state || {}), ov: 1 }, ''); } catch {} } else if (!open && ovPushed) { ovPushed = false; if (history.state && history.state.ov) { ovSkip++; history.back(); } } }
new MutationObserver(() => setTimeout(ovSync, 0)).observe(document.body, { childList: true });
const saveY = () => { try { if (histOn && history.state && history.state.v) history.replaceState({ ...history.state, y: Math.round(scrollY) }, ''); } catch {} };
window.addEventListener('popstate', async e => {
  if (ovSkip > 0) { ovSkip--; return; }
  const s = e.state; if (!s) return;
  if (ovPushed || document.querySelector(OV_SEL)) { ovPushed = false; ovCloseAll(); if (s.v) return; }
  if (s.g) { if (Date.now() < exitArm) { exitArm = 0; return history.back(); } exitArm = Date.now() + 2500; history.pushState({ v: 'shop' }, ''); exitToast(); return go('shop', undefined, true, true); }
  if (s.v) { ovCloseAll(); if (s.v === 'admin') { admSec = s.sec || ''; if (admSec !== 'add') editing = null; } if (s.v === 'shop' && typeof s.c === 'string') cat = s.c; await go(s.v, s.arg, false, true); const y = s.y || 0; scrollTo(0, y); setTimeout(() => scrollTo(0, y), 120); setTimeout(() => scrollTo(0, y), 450); }
});

// ---- keep the place and typed text across refresh, and show changes live ----
const SS = { get(k) { try { return JSON.parse(sessionStorage.getItem(k) || 'null'); } catch { return null; } }, set(k, v) { try { sessionStorage.setItem(k, JSON.stringify(v)); } catch {} } };
try { history.scrollRestoration = 'manual'; } catch {}
let drafts = SS.get('tk_dr') || {};
function clearDrafts() { for (const k of Object.keys(drafts)) if (!/:q$/.test(k)) delete drafts[k]; SS.set('tk_dr', drafts); }
function saveState() { SS.set('tk_st', { v: view, a: curArg, y: Math.round(scrollY), c: cat, e: editing ? editing.id : null }); }
function goodField(el) { return el && el.id && /^(INPUT|TEXTAREA|SELECT)$/.test(el.tagName) && !/^(password|file|hidden)$/.test(el.type) && el.id !== 'cp' && !el.closest('.odm,.lb'); }
function recDraft(e) { const el = e.target; if (!goodField(el)) return; drafts[view + ':' + el.id] = el.type === 'checkbox' || el.type === 'radio' ? { c: el.checked } : { v: el.value }; SS.set('tk_dr', drafts); }
document.addEventListener('input', recDraft, true); document.addEventListener('change', recDraft, true);
function applyDrafts() {
  const ks = Object.keys(drafts).filter(k => k.startsWith(view + ':')); const els = ks.map(k => [k, document.getElementById(k.slice(view.length + 1))]).filter(x => goodField(x[1]));
  els.sort((a, b) => (/^(checkbox|radio)$/.test(b[1].type) || b[1].tagName === 'SELECT' ? 1 : 0) - (/^(checkbox|radio)$/.test(a[1].type) || a[1].tagName === 'SELECT' ? 1 : 0));
  for (const [k, el] of els) { const d = drafts[k]; if ('c' in d) { if (el.checked !== d.c) { el.checked = d.c; el.dispatchEvent(new Event('change', { bubbles: true })); } } else if (el.value !== d.v) { el.value = d.v; el.dispatchEvent(new Event('input', { bubbles: true })); } }
}
async function go(v, arg, quiet, pop) { if (v !== 'admin') admSec = ''; const r = await go0(v, arg, quiet, pop); try { applyDrafts(); saveState(); } catch {} try { cardsStart(); clearInterval(glT); } catch {} return r; }
let scT; addEventListener('scroll', () => { clearTimeout(scT); scT = setTimeout(saveState, 250); }, { passive: true }); addEventListener('pagehide', saveState);
const OVL = '#menu,#catsheet,.odm,.lb,#pksh,#pkpromo,#ordm,#cxm,#vism,.pksh';
let liveRev = null, liveBusy = false, livePend = false, sigs = {};
async function liveSigs() {
  await loadData().catch(() => {});
  const o = { d: JSON.stringify([products, offer]) };
  if (me) { const r = await api('/api/orders').catch(() => null); o.o = JSON.stringify(r); if (me.role === 'admin') { const u = await api('/api/users').catch(() => null); o.u = JSON.stringify(u); } }
  return o;
}
function livePill(show) { let p = document.getElementById('livepill'); if (!show) { if (p) p.remove(); return; } if (p) return; p = document.createElement('button'); p.id = 'livepill'; p.textContent = 'في تحديث جديد، اضغط هنا'; p.style.cssText = 'position:fixed;left:50%;bottom:86px;transform:translateX(-50%);background:#7c6cff;color:#fff;border:0;padding:10px 18px;border-radius:999px;font-weight:800;font-size:14px;white-space:nowrap;z-index:9998;box-shadow:0 6px 20px rgba(0,0,0,.25)'; p.onclick = async () => { p.disabled = true; p.textContent = 'جاري التحديث...'; try { saveState(); } catch {} try { if (window.caches) { const ks = await caches.keys(); await Promise.all(ks.map(k => caches.delete(k))); } } catch {} location.reload(); }; document.body.appendChild(p); }
function admTyped() { const a = document.querySelector('.adm'); if (!a) return false; return [...a.querySelectorAll('input,textarea')].some(el => !/^(checkbox|radio|file|hidden|submit|button)$/.test(el.type) && String(el.value || '').trim() !== ''); }
async function liveRender() { const y = scrollY; const ae = document.activeElement, fid = ae && ae.id, ss = ae && ae.selectionStart, se = ae && ae.selectionEnd;
  if (view === 'prod' && !products.some(p => p.id === curArg && vis(p))) await go('shop', undefined, true); else await go(view, curArg, true);
  if (fid) { const el = document.getElementById(fid); if (el && el.focus) { try { el.focus({ preventScroll: true }); if (ss != null && se != null && el.setSelectionRange) el.setSelectionRange(ss, se); } catch {} } }
  scrollTo(0, y); }
async function liveApply(force) {
  const n = await liveSigs(); const dch = n.d !== sigs.d, och = n.o !== sigs.o || n.u !== sigs.u; sigs = n;
  const aff = view === 'admin' ? (dch || och) : ['shop', 'prod', 'cart', 'favs'].includes(view) ? dch : view === 'orders' ? och || dch : false;
  if (!aff && !livePend) return; livePend = true;
  const busy = document.querySelector(OVL) || document.activeElement?.matches?.('input,textarea,select');
  const dirty = view === 'admin' && (editing || admTyped() || Object.keys(drafts).some(k => k.startsWith('admin:')));
  if (busy) return;
  const own = ownPending > 0 && Date.now() - ownAt < 20000; if (own) ownPending = 0;
  if (own) { livePill(false); livePend = false; if (view === 'admin' && dirty) return; await liveRender(); return; }
  if (view === 'admin') { livePill(true); livePend = false; return; }
  if (dirty) { livePill(true); livePend = false; return; }
  livePend = false; await liveRender();
}
async function liveTick() {
  if (document.hidden || liveBusy || !dataAt) return; liveBusy = true;
  try { const r = await (await fetch('/api/rev', { cache: 'no-store' })).json();
    if (liveRev === null) { liveRev = r.rev; sigs = await liveSigs(); } else if (r.rev !== liveRev || livePend) { liveRev = r.rev; await liveApply(); } } catch {} finally { liveBusy = false; }
}
setInterval(nwCheck, 6000); setInterval(liveTick, 5000); setTimeout(liveTick, 1200); document.addEventListener('visibilitychange', () => { if (!document.hidden) liveTick(); });

// ---- auto-rotate through all product images (cards + product page) ----
function cardSlides(p) { const im = p.images || []; if (im.length < 2) return ''; return im.map((u, i) => `<i class="cs${i ? '' : ' on'}" data-u="${esc(u)}"></i>`).join('') + (im.length <= 8 ? `<span class="cd">${im.map((u, i) => `<i class="${i ? '' : 'on'}"></i>`).join('')}</span>` : `<span class="cd cn" dir="ltr">1/${im.length}</span>`); }
let cardT = null, cardIO = null, glT = null, glPause = 0;
const reduceMo = () => matchMedia('(prefers-reduced-motion:reduce)').matches;
function cardAdv(el) {
  const s = el.querySelectorAll('.cs'); if (s.length < 2) return; const nx = ((el._i || 0) + 1) % s.length, a = s[nx];
  const done = () => { s.forEach((x, k) => x.classList.toggle('on', k === nx)); el._i = nx; el.querySelectorAll('.cd i').forEach((d, k) => d.classList.toggle('on', k === nx)); const c = el.querySelector('.cd.cn'); if (c) c.textContent = (nx + 1) + '/' + s.length; };
  if (a.style.backgroundImage) return done();
  const im = new Image(); im.onload = () => { a.style.backgroundImage = `url('${a.dataset.u}')`; done(); }; im.onerror = () => { el._i = nx; }; im.src = a.dataset.u;
}
function cardsStart() {
  clearInterval(cardT); if (cardIO) { cardIO.disconnect(); cardIO = null; }
  const els = [...document.querySelectorAll('.card .img[data-n]')]; if (!els.length || reduceMo()) return;
  cardIO = new IntersectionObserver(es => es.forEach(e => { e.target._v = e.isIntersecting; }), { threshold: .3 });
  els.forEach((el, i) => { el._i = 0; el._t = Date.now() + (i % 4) * 700; cardIO.observe(el); });
  cardT = setInterval(() => { if (document.hidden) return; const l = document.querySelectorAll('.card .img[data-n]'); if (!l.length) { clearInterval(cardT); return; } const n = Date.now(); l.forEach(el => { if (!el._v || n - el._t < 3200) return; cardAdv(el); el._t = n; }); }, 600);
}
function glStart() {
  clearInterval(glT); const t = $('#gltr'); if (!t || t.children.length < 2 || reduceMo()) return;
  const g = $('#gl'); const pz = () => { glPause = Date.now() + 10000; }; ['pointerdown', 'touchstart', 'wheel', 'click'].forEach(ev => g.addEventListener(ev, pz, { passive: true }));
  glT = setInterval(() => { const tr = $('#gltr'); if (!tr) { clearInterval(glT); return; } if (document.hidden || document.querySelector('.lb') || Date.now() < glPause) return; const i = glIdx(), n = tr.children.length; glTo(i + 1 >= n ? 0 : i + 1); }, 4000);
}
let repNext = false;
const goR = (v, a) => { repNext = true; return go(v, a); };
async function go0(v, arg, quiet, pop) {
  const rp = repNext; repNext = false;
  if (rp && histOn && !pop) { try { history.replaceState({ v }, '', '/'); } catch (e) {} }
  else if (!quiet && !pop && histOn && (v !== view || arg !== curArg)) { saveY(); try { history.pushState({ v, arg: (typeof arg === 'string' || typeof arg === 'number') ? arg : undefined }, '', v === 'prod' && /^\d+$/.test(String(arg)) ? '/p/' + arg : '/'); } catch (e) {} }
  curArg = arg;
  if (v === 'admin' && me && me.role === 'admin') admPrefetch();
  if (!dataAt || v === 'admin') await loadData(); else if (!quiet && Date.now() - dataAt > 15000 && v !== 'login' && v !== 'register' && v !== 'forgot') refreshBg();
  const ch = v !== view; view = v; nav(); const f = flash; flash = '';
  if (v === 'shop') return shop(f);
  if (v === 'prod') return prodView(f, arg);
  if (v === 'favs') return favsView(f);
  if (v === 'cart') return cartView(f);
  if (v === 'login' || v === 'register') return authView(v, f);
  if (v === 'forgot') return forgotView(f);
  if (v === 'gnew') return gnewView(f);
  if (v === 'orders') return ordersView(f);
  if (v === 'settings') return settingsView(f).then(() => (me && !me.hasPass) ? null : pkPanel());
  if (v === 'admin') return adminView(f, arg).then(admTiles).then(chAdminPanel).then(admTiles).then(visAdminPanel).then(favAdminPanel).then(admTiles).then(pkPanel).then(admTiles).then(extraPanels).then(admTiles);
}
const CATS = (typeof window !== 'undefined' && window.CATEGORIES) || [];
const CATN = {}; CATS.forEach(c => { CATN[c.id] = { id: c.id, name: c.name, parent: '' }; c.children.forEach(s => { CATN[s.id] = { id: s.id, name: s.name, parent: c.id }; }); });
const catName = id => (CATN[id] ? CATN[id].name : '');
const catPath = id => { const n = CATN[id]; if (!n) return ''; return n.parent ? CATN[n.parent].name + ' › ' + n.name : n.name; };
const catIds = id => { const s = new Set([id]); for (const k of Object.keys(CATN)) if (CATN[k].parent === id) s.add(k); return s; };
const catHas = (p, id) => !id || p.cat === id || (CATN[id] && !CATN[id].parent && p.cat && CATN[p.cat] && CATN[p.cat].parent === id);
const catTree = () => CATS.map(c => ({ id: c.id, name: c.name, n: pv().filter(p => catHas(p, c.id)).length, kids: c.children.map(s => ({ id: s.id, name: s.name, n: pv().filter(p => p.cat === s.id).length })).filter(k => k.n) })).filter(c => c.n);
function chipHtml() {
  const tops = catTree(), top = cat ? (CATN[cat] && CATN[cat].parent ? CATN[cat].parent : cat) : '', tn = top ? CATS.find(c => c.id === top) : null;
  const kids = tn ? tn.children.map(s => ({ id: s.id, name: s.name, n: pv().filter(p => p.cat === s.id).length })).filter(k => k.n) : [];
  return `<div class="chips"><button class="chip${cat ? '' : ' on'}" data-c="" onclick="setCat('')">الكل</button>${tops.map(c => `<button class="chip${cat === c.id ? ' on' : ''}" data-c="${c.id}" onclick="setCat(this.dataset.c)">${esc(c.name)}</button>`).join('')}</div>` +
    (kids.length ? `<div class="chips sub"><button class="chip2${cat === top ? ' on' : ''}" data-c="${top}" onclick="setCat(this.dataset.c)">كل ${esc(tn.name)}</button>${kids.map(k => `<button class="chip2${cat === k.id ? ' on' : ''}" data-c="${k.id}" onclick="setCat(this.dataset.c)">${esc(k.name)}</button>`).join('')}</div>` : '');
}
function filt() { const q = ($('#q') ? $('#q').value : '').trim().toLowerCase(); const ids = cat ? catIds(cat) : null; const mn = parseFloat(ad(($('#pmin') || {}).value || '')), mx = parseFloat(ad(($('#pmax') || {}).value || ''));
  document.querySelectorAll('#app > .grid .card').forEach(c => { const pr = +c.dataset.p; c.style.display = c.dataset.s.includes(q) && (!ids || ids.has(c.dataset.c)) && !(mn >= 0 && pr < mn) && !(mx >= 0 && pr > mx) ? '' : 'none'; }); sortGrid(); }
function sortGrid() { const g = document.querySelector('#app > .grid'), v = ($('#srt') || {}).value || ''; if (!g) return; const cs = [...g.children]; const k = c => v === 'lo' ? +c.dataset.p : v === 'hi' ? -c.dataset.p : v === 'off' ? -c.dataset.o : -c.dataset.id; cs.sort((a, b) => k(a) - k(b) || b.dataset.id - a.dataset.id).forEach(c => g.appendChild(c)); }
function setCat(c) { const nc = c || ''; if (histOn && view === 'shop' && nc !== cat) { try { history.replaceState({ ...(history.state || { v: 'shop' }), c: cat, y: Math.round(scrollY) }, ''); history.pushState({ v: 'shop', c: nc }, '', '/'); } catch {} } cat = nc; const el = $('#chips'); if (el) el.innerHTML = chipHtml(); filt(); }
const vis = p => cPrice(p) != null, pv = () => (view === 'admin' ? products : products.filter(vis));
function pruneCart() {
  if (!products.length) return;
  const before = cart.length;
  cart = cart.filter(i => { const p = products.find(x => x.id === i.id && !x.hidden && vis(x)); return p && (!(p.colors || []).length || (p.colors || []).some(x => x.n === i.c)) && (!(p.sizes || []).length || (p.sizes || []).includes(i.s)); });
  if (cart.length !== before) { saveCart(); nav(); }
}
const cats = () => catTree();
let slI = 0, slT = null;
function slGo(n) { const s = document.querySelectorAll('.slider .slide'); if (!s.length) return; slI = (n + s.length) % s.length; s.forEach((e, i) => e.classList.toggle('on', i === slI)); document.querySelectorAll('.slider .dot').forEach((e, i) => { e.classList.toggle('on', i === slI); e.setAttribute('aria-current', i === slI); }); }
function slStart() { clearInterval(slT); const el = document.querySelector('.slider'); if (!el || el.querySelectorAll('.slide').length < 2 || matchMedia('(prefers-reduced-motion:reduce)').matches) return; slT = setInterval(() => { const e = document.querySelector('.slider'); if (!e) { clearInterval(slT); return; } if (e.classList.contains('pz')) return; slGo(slI + 1); }, 5000); }
let slX = 0;
function sliderHtml() {
  const items = offer && offer.on ? (offer.slides || String(offer.text || '').split('\n').map(s => s.trim()).filter(Boolean).map(t => ({ text: t, image: '' }))).filter(x => x.text || x.image) : [];
  const go = "document.getElementById('prods').scrollIntoView({behavior:'smooth'})";
  const hero = `<section class="slide hero on"><span class="pill">● تشكيلة جديدة وصلت</span><h2>تسوّق <em>أحلى المنتجات</em><br>بسعر وجودة تستاهلها</h2><p>اختار اللي يعجبك، اطلب في دقيقة، والدفع عند الاستلام لحد باب بيتك.</p><button class="cta" onclick="${go}">تصفّح المنتجات ←</button></section>`;
  const offs = items.map(t => `<section class="slide offer${t.image ? ' has-img' : ''}"${t.image ? ` style="background-image:linear-gradient(270deg,rgba(10,12,30,.88),rgba(10,12,30,.6)),url('${esc(t.image)}')"` : ''}><span class="pill">${ic('spark', 14)} ${esc(offer.title || 'عرض')}</span>${t.text ? `<h3>${esc(t.text)}</h3>` : ''}<button class="cta" onclick="${go}">تسوّق العرض ←</button></section>`).join('');
  if (!items.length) return `<div class="slider">${hero}</div>`;
  const n = items.length + 1;
  return `<div class="slider" role="region" aria-roledescription="carousel" aria-label="العروض" onmouseenter="this.classList.add('pz')" onmouseleave="this.classList.remove('pz')" onfocusin="this.classList.add('pz')" onfocusout="this.classList.remove('pz')" ontouchstart="slX=event.touches[0].clientX;this.classList.add('pz')" ontouchend="const d=event.changedTouches[0].clientX-slX;if(Math.abs(d)>40)slGo(slI+(d<0?1:-1));setTimeout(()=>this.classList.remove('pz'),3000)"><div class="sl">${hero}${offs}</div><button class="arr nx" aria-label="السابق" onclick="slGo(slI-1)">${'›'}</button><button class="arr pv" aria-label="التالي" onclick="slGo(slI+1)">${'‹'}</button><div class="dots">${Array.from({ length: n }, (_, j) => `<button class="dot${j ? '' : ' on'}" aria-label="شريحة ${j + 1}" onclick="slGo(${j})"></button>`).join('')}</div></div>`;
}
let inst = null;
addEventListener('beforeinstallprompt', e => { e.preventDefault(); inst = e; repaintInstall(); });
const VID = (() => { try { let v = localStorage.getItem('vid'); if (!/^[a-f0-9]{32}$/.test(v || '')) { v = Array.from(crypto.getRandomValues(new Uint8Array(16)), x => x.toString(16).padStart(2, '0')).join(''); localStorage.setItem('vid', v); } return v; } catch { return ''; } })();
function hit(x) { if (!VID) return; try { fetch('/api/hit', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(Object.assign({ vid: VID }, x || {})), keepalive: true }).catch(() => {}); } catch {} }
try { if (!sessionStorage.getItem('hit')) { sessionStorage.setItem('hit', '1'); setTimeout(() => hit(matchMedia('(display-mode: standalone)').matches || navigator.standalone ? { standalone: 1 } : {}), 1500); } } catch {}
addEventListener('appinstalled', () => { hit({ installed: 1 }); inst = null; try { localStorage.setItem('pwaHide', '1'); } catch {} repaintInstall(); });
const isIOS = () => /iphone|ipad|ipod/i.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
const standalone = () => matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
const pwaHidden = () => { try { return localStorage.getItem('pwaHide') === '1'; } catch { return false; } };
function repaintInstall() { const el = document.getElementById('pwa'); if (el) el.outerHTML = installCard(); const mi = document.getElementById('pwaMenu'); if (mi) mi.outerHTML = installCard('menu'); }
function installCard(where) {
  if (standalone() || pwaHidden()) return '';
  const ios = isIOS();
  if (where === 'menu') return `<div class="ms" id="pwaMenu"><h4>التطبيق</h4><button class="mi" onclick="closeMenu();pwaInstall()"><span class="mic">${ic('plus', 20)}</span><span class="mt">ثبّت تِكمو على شاشتك<small>${ios ? 'أيقونة على الشاشة الرئيسية' : 'يفتح بضغطة واحدة وأسرع'}</small></span></button></div>`;
  return `<div class="pwa" id="pwa"><span class="pwi"><img src="icon-192.png?v=34" alt="" width="44" height="44"></span><div class="pwt"><b>ثبّت تِكمو على شاشتك</b><small>${ios ? 'اضغط تثبيت وورينا الخطوات' : 'يفتح بضغطة واحدة من غير متصفح'}</small></div><button class="btn pwb" onclick="pwaInstall()">تثبيت</button><button class="pwx" onclick="pwaHide()" aria-label="إخفاء">✕</button></div>`;
}
async function pwaInstall() {
  if (inst) { try { inst.prompt(); await inst.userChoice; } catch {} inst = null; repaintInstall(); return; }
  showInstallHelp();
}
function pwaHide() { try { localStorage.setItem('pwaHide', '1'); } catch {} const el = document.getElementById('pwa'); if (el) el.remove(); }
function showInstallHelp() {
  const old = document.getElementById('pwahint'); if (old) old.remove();
  const steps = isIOS()
    ? ['اضغط زر المشاركة ⬆️ تحت في المتصفح', 'اختار «إضافة إلى الشاشة الرئيسية»', 'اضغط «إضافة» — أيقونة تِكمو هتظهر على شاشتك']
    : ['افتح قائمة المتصفح ⋮ فوق على اليمين', 'اختار «تثبيت التطبيق» أو «إضافة إلى الشاشة الرئيسية»', 'اضغط «تثبيت» — أيقونة تِكمو هتظهر على شاشتك'];
  const el = document.createElement('div'); el.id = 'pwahint';
  el.innerHTML = `<div class="mov" onclick="document.getElementById('pwahint').remove()"></div><div class="cpanel" role="dialog" aria-label="تثبيت التطبيق"><div class="ctop"><b>ثبّت تِكمو على شاشتك</b><button class="mx" onclick="document.getElementById('pwahint').remove()" aria-label="إغلاق">✕</button></div><div class="clist">${steps.map((t, i) => `<div class="ci"><span>${i + 1}. ${esc(t)}</span></div>`).join('')}</div></div>`;
  document.body.appendChild(el);
}
const isFav = id => !!(me && Array.isArray(me.favs) && me.favs.includes(id));
const heartBtn = (id, cls = '') => `<button type="button" class="hb${cls ? ' ' + cls : ''}${isFav(id) ? ' on' : ''}" data-id="${id}" aria-pressed="${isFav(id)}" aria-label="المفضلة" onclick="toggleFav(event,${id})"><svg width="20" height="20" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${P.heart}</svg>${cls === 'pdh' ? `<span class="hl">${isFav(id) ? 'اتضاف للمفضلة' : 'أضف للمفضلة'}</span>` : ''}</button>`;
function paintHearts() { document.querySelectorAll('.hb').forEach(b => { const on = isFav(+b.dataset.id); b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); const t = b.querySelector('.hl'); if (t) t.textContent = on ? 'اتضاف للمفضلة' : 'أضف للمفضلة'; }); }
async function toggleFav(e, id) {
  e.stopPropagation(); e.preventDefault();
  if (!me) { flash = msg('سجّل دخولك الأول عشان تحفظ المفضلة'); return goR('login'); }
  const old = (me.favs || []).slice(), on = !old.includes(id); me.favs = on ? old.concat(id) : old.filter(x => x !== id); paintHearts();
  const b = e.currentTarget; if (b && on) { b.classList.remove('pop2'); void b.offsetWidth; b.classList.add('pop2'); }
  if (view === 'favs' && !on) { const c = document.querySelector('.card[data-id="' + id + '"]'); if (c) { c.classList.add('fadeout'); setTimeout(() => { c.remove(); if (!document.querySelector('.grid .card')) favsView(''); else { const n = $('#fvn'); if (n) n.textContent = me.favs.length; } }, 250); } }
  try { const r = await api('/api/favs', 'POST', { id, on }); me.favs = r.favs; } catch (er) { me.favs = old; paintHearts(); }
}
function favsView(f) {
  if (!me) { flash = msg('سجّل دخولك الأول'); return goR('login'); }
  const l = products.filter(p => vis(p) && isFav(p.id));
  $('#app').innerHTML = f + `<h2 style="margin:6px 0 14px;font-weight:800">${ic('heart', 22)} المفضلة <small class="small">(<span id="fvn">${l.length}</span>)</small></h2>` + (l.length ? `<div class="grid">${l.map(cardHtml).join('')}</div>` : `<div class="panel empty"><div class="e">${ic('heart', 56)}</div>لسه مضفتش حاجة للمفضلة. دوس على القلب في أي منتج يعجبك.<div class="row" style="justify-content:center;margin-top:12px"><button class="btn" onclick="go('shop')">تصفّح المنتجات</button></div></div>`);
}
function visClose() { const m = $('#vism'); if (m) m.remove(); document.body.style.overflow = ''; }
function visOpen() {
  const r = window.VIS; if (!r) return; visClose();
  const mx = Math.max(1, ...r.week.map(x => x.n)), dn = ['أحد', 'اثنين', 'ثلاثاء', 'أربعاء', 'خميس', 'جمعة', 'سبت'];
  const box = (n, l, c) => `<div style="flex:1;min-width:92px;background:var(--bg);border:1px solid var(--line);border-radius:14px;padding:10px 6px;text-align:center"><div style="font-size:24px;font-weight:800;color:${c || 'var(--ink)'}">${n}</div><div class="small">${l}</div></div>`;
  const m = document.createElement('div'); m.id = 'vism'; m.className = 'odm'; m.onclick = e => { if (e.target === m) visClose(); };
  m.innerHTML = `<div class="odc" role="dialog" aria-modal="true"><div class="odh"><h3>زوّار المتجر</h3><button class="odx" onclick="visClose()" aria-label="إغلاق">✕</button></div><div class="odb" style="padding-top:16px">
  <div class="row" style="gap:8px;margin-bottom:10px;flex-wrap:nowrap">${box(r.today, 'زوّار النهاردة', 'var(--brand)')}${box(r.yesterday, 'امبارح')}${box(r.total, 'إجمالي الزوّار')}</div>
  <div class="row" style="gap:8px;margin-bottom:16px;flex-wrap:nowrap">${box(r.installed, 'نزّلوا المتجر على الموبايل', 'var(--ok)')}${box(r.standalone, 'بيفتحوه من الشاشة الرئيسية')}</div>
  <div class="od-s" style="margin-top:0">آخر 7 أيام</div><div style="display:flex;gap:6px;align-items:flex-end;height:96px">${r.week.map(x => `<div style="flex:1;text-align:center"><div class="small" style="font-size:11px">${x.n}</div><div style="height:${Math.max(4, Math.round(x.n / mx * 60))}px;background:linear-gradient(180deg,#7c6cff,#ff9a5a);border-radius:6px"></div><div class="small" style="font-size:11px">${dn[new Date(x.day + 'T12:00:00').getDay()]}</div></div>`).join('')}</div>
  <div class="small" style="margin-top:12px">كل زائر بيتحسب مرة واحدة بكود مجهول، من غير أي بيانات شخصية.</div></div></div>`;
  document.body.appendChild(m); document.body.style.overflow = 'hidden';
}
async function visAdminPanel() {
  const app = $('#app'); if (!app || view !== 'admin') return; let r; try { r = await api('/api/visits/stats'); } catch { return; }
  window.VIS = r; const st = app.querySelector(':scope > .stats'); if (!st || st.querySelector('.vt')) return;
  const t = document.createElement('div'); t.className = 'stat vt'; t.setAttribute('role', 'button'); t.tabIndex = 0; t.onclick = visOpen; t.onkeydown = e => { if (e.key === 'Enter') visOpen(); };
  t.innerHTML = `<span>زوّار النهاردة</span><b>${r.today}</b><em>الإجمالي ${r.total} • اضغط للتفاصيل</em>`; st.appendChild(t);
}
async function favAdminPanel() {
  const app = $('#app'); if (!app || view !== 'admin') return; let r; try { r = await api('/api/favs/stats'); } catch { return; }
  const d = document.createElement('div'); d.className = 'panel'; d.innerHTML = `<h2>${ic('heart', 18)} المنتجات المفضّلة عند العملاء (${r.total})</h2>` + (r.stats.length ? r.stats.map(x => `<div class="pr" style="grid-template-columns:1fr auto"><div><b>${esc(x.name)}</b><div class="sm">${x.users.map(u => esc(u.username)).join('، ')}</div></div><span class="st s2">${x.count} ❤</span></div>`).join('') : '<div class="empty">لسه مفيش حد ضاف منتج للمفضلة.</div>'); app.appendChild(d);
}
const stars = n => '★'.repeat(Math.round(n)) + '☆'.repeat(5 - Math.round(n));
const rateTag = p => p.rating && p.rating.n ? `<div class="rtg"><span>${stars(p.rating.avg)}</span> ${p.rating.avg} <small>(${p.rating.n})</small></div>` : '';
const waNum = () => String(cfg.ownerWhatsapp || '').replace(/\D/g, '');
const waBtn = p => waNum() ? `<a class="btn wide ghost wab" target="_blank" rel="noopener" href="https://wa.me/${waNum()}?text=${encodeURIComponent('أهلاً، عايز أسأل عن: ' + p.name + '\n' + location.origin)}">${ic('spark', 16)} اسأل عن المنتج على واتساب</a>` : '';
async function rvLoad(pid) {
  const box = $('#rvs'); if (!box) return; let r; try { r = await api('/api/reviews?pid=' + pid); } catch { return; }
  const adm = me && me.role === 'admin';
  box.innerHTML = `<h4>تقييمات العملاء ${r.n ? `<span class="rtg"><span>${stars(r.avg)}</span> ${r.avg} <small>(${r.n})</small></span>` : ''}</h4>` +
    (r.reviews.length ? r.reviews.map(v => `<div class="rv"><div class="rvh"><b>${esc(v.name)}</b><span class="rtg"><span>${stars(v.rating)}</span></span><small>${new Date(v.date).toLocaleDateString('ar-EG')}</small>${adm || v.mine ? `<button class="rm" onclick="rvDel(${v.id},${pid})">حذف</button>` : ''}</div>${v.text ? `<p>${esc(v.text)}</p>` : ''}</div>`).join('') : '<p class="small">لسه مفيش تقييمات للمنتج ده.</p>') +
    (r.canReview ? `<div class="rvf"><b>${r.mine ? 'عدّل تقييمك' : 'قيّم المنتج'}</b><div class="rvs5" id="rvst">${[1, 2, 3, 4, 5].map(n => `<button type="button" data-n="${n}" onclick="rvPick(${n})" class="${r.mine && r.mine.rating >= n ? 'on' : ''}">★</button>`).join('')}</div><input type="hidden" id="rvn" value="${r.mine ? r.mine.rating : 0}"><textarea id="rvt" rows="3" maxlength="500" placeholder="اكتب رأيك (اختياري)">${esc(r.mine ? r.mine.text : '')}</textarea><div id="rvm"></div><button class="btn" onclick="rvSend(${pid})">إرسال التقييم</button></div>` : (me && me.role === 'customer' ? '<p class="small">التقييم بيتفتح بعد ما تستلم المنتج.</p>' : ''));
}
function rvPick(n) { $('#rvn').value = n; document.querySelectorAll('#rvst button').forEach(b => b.classList.toggle('on', +b.dataset.n <= n)); }
async function rvSend(pid) { try { await api('/api/reviews', 'POST', { pid, rating: $('#rvn').value, text: $('#rvt').value }); await loadData().catch(() => {}); rvLoad(pid); } catch (e) { $('#rvm').innerHTML = msg(e.message); } }
async function rvDel(id, pid) { if (!confirm('تحذف التقييم؟')) return; try { await api('/api/reviews/' + id, 'DELETE'); await loadData().catch(() => {}); rvLoad(pid); } catch (e) { alert(e.message); } }
const TSTEPS = [['جديد', 'استلمنا طلبك'], ['تم الشحن', 'اتشحن'], ['تم التسليم', 'اتسلّم']];
function trk(o) {
  if (o.status === 'ملغي') return '<div class="trk x">الطلب اتلغى</div>';
  const idx = TSTEPS.findIndex(x => x[0] === o.status), at = s => { const h = (o.hist || []).find(x => x.s === s), t = h ? h.at : (s === 'جديد' ? o.date : ''); return t ? new Date(t).toLocaleDateString('ar-EG', { day: 'numeric', month: 'short' }) : ''; };
  return `<div class="trk">${TSTEPS.map((x, i) => `<div class="ts ${i < idx ? 'done' : i === idx ? 'cur' : ''}"><i>${i <= idx ? '✓' : i + 1}</i><b>${x[1]}</b><small>${i <= idx ? at(x[0]) : ''}</small></div>`).join('')}</div>`;
}
const ordWa = o => waNum() ? `<a class="small" style="display:inline-block;margin-top:6px;font-weight:700" target="_blank" rel="noopener" href="https://wa.me/${waNum()}?text=${encodeURIComponent('أهلاً، بخصوص طلبي رقم #' + o.id)}">كلّم المتجر عن الطلب ده على واتساب</a>` : '';
let nwMax = null;
async function nwCheck() {
  if (!me || me.role !== 'admin') return; let r; try { r = await api('/api/orders-summary'); } catch { return; }
  document.title = (r.n ? '(' + r.n + ') ' : '') + document.title.replace(/^\(\d+\)\s*/, '');
  if (nwMax === null) { nwMax = r.max; return; } if (r.max <= nwMax) return; nwMax = r.max; nwAlert(r.last);
}
function nwAlert(l) {
  try { const c = new (window.AudioContext || window.webkitAudioContext)(), o = c.createOscillator(), g = c.createGain(); o.connect(g); g.connect(c.destination); o.frequency.value = 880; g.gain.value = .15; o.start(); setTimeout(() => { o.frequency.value = 1175; }, 180); setTimeout(() => { o.stop(); c.close(); }, 420); } catch {}
  try { navigator.vibrate && navigator.vibrate([200, 100, 200]); } catch {}
  const t = l ? `طلب جديد #${l.id} من ${l.name} • ${money(l.total)} ${l.sym || 'ج.م'}` : 'طلب جديد';
  try { if (window.Notification && Notification.permission === 'granted') new Notification('تِكمو', { body: t }); } catch {}
  document.querySelector('.nwt') && document.querySelector('.nwt').remove(); const d = document.createElement('div'); d.className = 'nwt'; d.setAttribute('role', 'alert'); d.innerHTML = '🛒 ' + esc(t); d.onclick = () => { d.remove(); go('admin'); }; document.body.appendChild(d); setTimeout(() => d.remove(), 15000);
}
async function extraPanels() {
  const app = $('#app'); if (!app || view !== 'admin') return; let tk = { items: [], keepDefault: true };
  try { tk = await api('/api/ticker'); } catch {}
  const ios = /iPhone|iPad|iPod/.test(navigator.userAgent), standalone = matchMedia('(display-mode: standalone)').matches || navigator.standalone, can = 'serviceWorker' in navigator && 'PushManager' in window && 'Notification' in window;
  let mine = false, cnt = 0; try { const reg = await navigator.serviceWorker.ready, sub = can ? await reg.pushManager.getSubscription() : null; const r = await api('/api/push' + (sub ? '?e=' + encodeURIComponent(sub.endpoint) : '')); mine = r.mine; cnt = r.count; } catch {}
  const d = document.createElement('div'); d.className = 'panel'; d.innerHTML = `<h2>إشعارات الطلبات على الموبايل</h2><div id="ntm"></div><p class="small">أول ما عميل يعمل طلب يجيلك إشعار على الموبايل نفسه حتى لو المتصفح والأدمن مقفولين. لازم تفعّلها مرة على كل جهاز.</p>` +
    (ios && !standalone ? `<div class="msg">على الآيفون: دوس زرار المشاركة في سفاري، اختار «إضافة إلى الشاشة الرئيسية»، افتح المتجر من الأيقونة اللي اتضافت، ادخل الأدمن وفعّل الإشعارات من هنا.</div>` : !can ? `<div class="msg">المتصفح ده مش بيدعم الإشعارات. جرّب كروم على الأندرويد أو أضف المتجر للشاشة الرئيسية على الآيفون.</div>` : mine ? `<div class="msg ok">الإشعارات شغالة على الجهاز ده ✓ (${cnt} جهاز)</div><div class="row"><button class="btn" onclick="pushTest()">ابعت إشعار تجريبي</button><button class="btn ghost" onclick="pushOff()">أوقفها على الجهاز ده</button></div>` : `<div class="row"><button class="btn" onclick="pushOn()">فعّل الإشعارات على الجهاز ده</button></div>`) +
    `<p class="small">بعد التفعيل دوس «ابعت إشعار تجريبي» وتأكد إنه وصل.</p>`; app.appendChild(d);
  const e = document.createElement('div'); e.className = 'panel'; e.innerHTML = `<h2>شريط الأخبار (فوق)</h2><div id="tkm"></div><p class="small">اكتب كل جملة في سطر. بتظهر في الشريط اللي فوق الموقع.</p><textarea id="tkx" rows="5" placeholder="مثال: شحن مجاني لكل الطلبات النهاردة">${esc(tk.items.join('\n'))}</textarea><label class="chk"><input type="checkbox" id="tkd" ${tk.keepDefault ? 'checked' : ''}> كمّل بالأذكار اللي موجودة بعد جملي</label><div class="row"><button class="btn" onclick="tkSave()">حفظ</button></div>`; app.appendChild(e);
}
const u8 = b => { const p = '='.repeat((4 - b.length % 4) % 4), r = atob((b + p).replace(/-/g, '+').replace(/_/g, '/')); return Uint8Array.from([...r].map(c => c.charCodeAt(0))); };
async function pushOn() {
  const m = $('#ntm'); try {
    const perm = await Notification.requestPermission(); if (perm !== 'granted') { m.innerHTML = msg('لازم تدوس «سماح» للإشعارات. لو رفضت قبل كده افتح إعدادات الموقع في المتصفح وفعّلها.'); return; }
    const reg = await navigator.serviceWorker.ready, { key } = await api('/api/push/key'); let sub = await reg.pushManager.getSubscription();
    if (!sub) sub = await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: u8(key) });
    await api('/api/push/subscribe', 'POST', { endpoint: sub.endpoint }); go('admin');
  } catch (e) { m.innerHTML = msg('معرفتش أفعّل الإشعارات: ' + (e.message || 'المتصفح رفض')); }
}
async function pushTest() { try { const r = await api('/api/push/test', 'POST'); $('#ntm').innerHTML = r.sent ? msg('اتبعت لـ ' + r.sent + ' جهاز، لو مجاش بعد دقيقة قولي', 'ok') : msg('معرفتش أبعت'); } catch (e) { $('#ntm').innerHTML = msg(e.message); } }
async function pushOff() { try { const reg = await navigator.serviceWorker.ready, sub = await reg.pushManager.getSubscription(); if (sub) { await api('/api/push/unsubscribe', 'POST', { endpoint: sub.endpoint }); await sub.unsubscribe(); } go('admin'); } catch (e) { alert(e.message); } }
async function tkSave() { try { const r = await api('/api/ticker', 'PUT', { items: $('#tkx').value.split('\n'), keepDefault: $('#tkd').checked }); tkBuild(r.items, r.keepDefault); $('#tkm').innerHTML = msg('اتحفظ ✓', 'ok'); } catch (e) { $('#tkm').innerHTML = msg(e.message); } }
const SRC_N = { t: 'Taager', s: 'Safka' }, srcOf = p => p && p.src === 's' ? 's' : 't', srcChip = (p, cls = '') => `<span class="srcmk src-${srcOf(p)}${cls ? ' ' + cls : ''}" title="${SRC_N[srcOf(p)]}" aria-label="${SRC_N[srcOf(p)]}">${srcOf(p)}</span>`;
function gridImg(p) { const u = p.thumb || p.image || ''; if (!u || /^data:/.test(u)) return u; return u + (u.includes('?') ? '&' : '?') + 'w=360'; }
function cardHtml(p) { return `<div class="card" data-id="${p.id}" onclick="cardTap(event,this,${p.id})" data-c="${esc(p.cat || '')}" data-p="${cPrice(p) == null ? 0 : cPrice(p)}" data-o="${cHasOff(p) ? cPct(p) : 0}" data-s="${esc((p.name + ' ' + p.description).toLowerCase())}"><div class="img ${p.image ? '' : 'ph'}" ${p.image ? 'data-bg="' + esc(gridImg(p)) + '"' : 'style="' + ph(p.id) + '"'}${(p.images || []).length > 1 ? ' data-n="' + p.images.length + '"' : ''}>${cardSlides(p)}${imgIn(p)}${heartBtn(p.id)}${cHasOff(p) ? `<span class="tag off">-${cPct(p)}%</span>` : ''}${p.stock < 1 ? '<span class="tag out">نفذت الكمية</span>' : p.stock <= 3 ? `<span class="tag low">باقي ${p.stock} فقط</span>` : ''}</div>
  <div class="b"><div class="nm">${esc(p.name)}</div>${rateTag(p)}<div class="small">${esc(p.description)}</div><div class="price${cHasOff(p) ? ' hasoff' : ''}">${priceHtml(p)}</div>${dealTag(p)}
  <button class="btn" ${p.stock < 1 ? 'disabled' : ''} onclick="event.stopPropagation();addCart(${p.id})">${p.stock < 1 ? 'غير متاح' : ic('cart', 16) + ' أضف للسلة'}</button></div></div>`; }
function shop(f) {
  if (cat && !pv().some(p => catIds(cat).has(p.cat))) cat = ''; // never strand a customer on an empty category
  slI = 0; setTimeout(slStart, 0); $('#app').innerHTML = f + sliderHtml() + `<div class="perks">${['truck', 'cash', 'shield'].map(k => `<button class="perk" onclick="perkOpen('${k}',this)" aria-haspopup="dialog"><i>${ic(PK[k].i, 26)}</i><b>${chL(PK[k].a, PK[k].e)}</b></button>`).join('')}</div>
  ${installCard()}<div class="sh" id="prods"><h3>المنتجات<span>${pv().length} منتج</span></h3><div class="search"><input id="q" placeholder="ابحث عن منتج..." oninput="filt()"></div></div><div class="srt"><select id="srt" onchange="filt()" aria-label="ترتيب"><option value="">الترتيب: الأحدث</option><option value="lo">الأرخص أولًا</option><option value="hi">الأغلى أولًا</option><option value="off">الأكثر خصمًا</option></select><input id="pmin" type="number" inputmode="numeric" min="0" placeholder="من سعر" oninput="filt()"><input id="pmax" type="number" inputmode="numeric" min="0" placeholder="لحد سعر" oninput="filt()"></div><div id="chips">${chipHtml()}</div>` +
  (pv().length ? `<div class="grid">${pv().map(cardHtml).join('')}</div>` : `<div class="panel empty"><div class="e">${ic('bag', 56)}</div>مفيش منتجات حاليًا، ارجع قريب.</div>`);
  if (cat) filt(); else if (typeof sortGrid === 'function') sortGrid();
}
let after = null;
function needLogin(next, text) { after = next; flash = msg(text); go('login'); }
function openProd(id) { go('prod', id); }
let SEL = { c: '', s: '' };
const CLR = { 'أسود': '#111', 'اسود': '#111', 'أبيض': '#fff', 'ابيض': '#fff', 'أحمر': '#e11d2e', 'احمر': '#e11d2e', 'أزرق': '#2563eb', 'ازرق': '#2563eb', 'كحلي': '#14213d', 'سماوي': '#38bdf8', 'أخضر': '#16a34a', 'اخضر': '#16a34a', 'زيتي': '#556b2f', 'أصفر': '#facc15', 'اصفر': '#facc15', 'برتقالي': '#f97316', 'بنفسجي': '#8b5cf6', 'موف': '#a855f7', 'وردي': '#f472b6', 'بينك': '#f472b6', 'رمادي': '#9ca3af', 'جراي': '#9ca3af', 'بني': '#7c4a21', 'بيج': '#d9c3a0', 'كريمي': '#f5ecd7', 'ذهبي': '#d4a017', 'فضي': '#c0c0c8', 'عنابي': '#7a1f3d', 'تركواز': '#14b8a6', 'خمري': '#6d1a36', 'كاكي': '#a89f6a', 'جملي': '#c19a6b' };
const clrHex = c => c.h || CLR[c.n] || '';
const vkey = i => i.id + '|' + (i.c || '') + '|' + (i.s || '');
const vtxt = (i, p) => [(p.colors || []).length && i.c ? 'اللون: ' + i.c : '', (p.sizes || []).length && i.s ? 'المقاس: ' + i.s : ''].filter(Boolean).join(' • ');
const prodQty = (id, skip) => cart.reduce((s, i, ix) => s + (i.id === id && ix !== skip ? i.qty : 0), 0);
function selPick(k, v) { SEL[k] = SEL[k] === v ? '' : v; document.querySelectorAll('[data-vk="' + k + '"]').forEach(b => b.classList.toggle('on', b.dataset.v === SEL[k])); const l = $('#vl_' + k); if (l) l.textContent = SEL[k]; const m = $('#vm'); if (m) m.innerHTML = ''; }
function variantBox(p) {
  const cs = p.colors || [], ss = p.sizes || []; if (!cs.length && !ss.length) return '';
  return `<div class="vbox">${cs.length ? `<div class="vh">اللون <b id="vl_c">${esc(SEL.c)}</b></div><div class="vr">${cs.map(c => { const h = clrHex(c); return h ? `<button type="button" class="sw${SEL.c === c.n ? ' on' : ''}" data-vk="c" data-v="${esc(c.n)}" title="${esc(c.n)}" aria-label="${esc(c.n)}" onclick="selPick('c',this.dataset.v)"><i style="background:${esc(h)}"></i></button>` : `<button type="button" class="sz${SEL.c === c.n ? ' on' : ''}" data-vk="c" data-v="${esc(c.n)}" onclick="selPick('c',this.dataset.v)">${esc(c.n)}</button>`; }).join('')}</div>` : ''}${ss.length ? `<div class="vh">المقاس <b id="vl_s">${esc(SEL.s)}</b></div><div class="vr">${ss.map(x => `<button type="button" class="sz${SEL.s === x ? ' on' : ''}" data-vk="s" data-v="${esc(x)}" onclick="selPick('s',this.dataset.v)">${esc(x)}</button>`).join('')}</div>` : ''}<div id="vm"></div></div>`;
}
function addCart(id, back) {
  const p = products.find(x => x.id === id && vis(x)); if (!p) { flash = msg('المنتج مش موجود'); return go('shop'); }
  const hv = (p.colors || []).length || (p.sizes || []).length;
  if (hv && !back) { flash = msg('اختار اللون والمقاس الأول من صفحة المنتج'); return go('prod', id); }
  const c = (p.colors || []).length ? SEL.c : '', s = (p.sizes || []).length ? SEL.s : '';
  if ((p.colors || []).length && !c) { const m = $('#vm'); if (m) m.innerHTML = msg('اختار اللون الأول'); return; }
  if ((p.sizes || []).length && !s) { const m = $('#vm'); if (m) m.innerHTML = msg('اختار المقاس الأول'); return; }
  const it = cart.find(x => x.id === id && (x.c || '') === c && (x.s || '') === s), q = (it ? it.qty : 0) + 1;
  if (prodQty(id) + 1 > p.stock) { flash = msg('وصلت للحد الأقصى المتاح من المنتج ده'); return back ? go('prod', id) : go('shop'); }
  if (it) it.qty = q; else cart.push({ id, qty: 1, ...(c ? { c } : {}), ...(s ? { s } : {}) }); saveCart(); flash = msg('اتضاف للسلة ✓', 'ok'); back ? go('prod', id) : go('shop');
}
function prodView(f, id) {
  const p = products.find(x => x.id === id && vis(x));
  if (!p) { flash = msg('المنتج مش موجود'); return go('shop'); }
  trackView(id); if (SEL.id !== id) SEL = { id, c: '', s: '' };
  const lines = String(p.description || '').split(/\r?\n/).map(x => x.trim()).filter(Boolean);
  const specs = lines.filter(l => /^[^:：]{1,30}[:：]\s*\S/.test(l)).map(l => l.split(/[:：]/)), desc = lines.filter(l => !/^[^:：]{1,30}[:：]\s*\S/.test(l));
  const st = p.stock < 1 ? '<span class="stk o">نفذت الكمية</span>' : p.stock <= 3 ? `<span class="stk l">باقي ${p.stock} فقط</span>` : '<span class="stk g">متوفر</span>';
  $('#app').innerHTML = f + `<a class="back" onclick="go('shop')">→ رجوع للمنتجات</a><div class="pd">${slider(p)}
  <div class="pdb">${p.cat ? `<button class="catpill" onclick="menuCat('${esc(p.cat)}')">${esc(catPath(p.cat))}</button>` : ''}<h1>${esc(p.name)}</h1><div id="pvw" data-id="${p.id}"></div><div class="pdp">${cPrice(p) == null ? '<small>غير متاح في ' + cnm(COUNTRY) + ' حاليًا</small>' : priceHtml(p) + (cHasOff(p) ? `<span class="pdoff">-${cPct(p)}%</span>` : '')}</div>${st}${variantBox(p)}${dealBox(p)}<div style="margin:10px 0">${heartBtn(p.id, 'pdh')}</div>
  ${desc.length ? `<h4>الوصف</h4><p class="pdd">${desc.map(esc).join('<br>')}</p>` : ''}
  ${specs.length ? `<h4>المواصفات</h4><table class="spec">${specs.map(r => `<tr><th>${esc(r[0].trim())}</th><td>${esc(r.slice(1).join(':').trim())}</td></tr>`).join('')}</table>` : ''}
  ${cmpProdLine(p)}
  <div class="cod" style="margin:14px 0">${ic('cash', 18)} الدفع عند الاستلام</div>
  <button class="btn wide" ${p.stock < 1 || cPrice(p) == null ? 'disabled' : ''} onclick="addCart(${p.id}, true)">${p.stock < 1 ? 'غير متاح' : ic('cart', 16) + ' أضف للسلة'}</button>
  <button class="btn wide ghost" style="margin-top:8px" onclick="go('cart')">عرض السلة</button>${waBtn(p)}${shareHtml(p)}<div id="rvs" class="rvsb"></div></div></div>${relHtml(p)}`;
  setTimeout(() => rvLoad(p.id), 0);
}
const ov = (e, c) => { const o = e.offer || {}; const v = c === 'EG' ? o.price : (o.prices || {})[c]; return v != null && v !== '' ? v : ''; };
const dv = (e, c) => { const o = e.deal || {}; const v = c === 'EG' ? o.price : (o.prices || {})[c]; return v != null && v !== '' ? v : ''; };
const CNT = { EG: { ar: 'مصر', en: 'Egypt', sym: 'ج.م' }, SA: { ar: 'السعودية', en: 'Saudi Arabia', sym: 'ر.س' }, AE: { ar: 'الإمارات', en: 'UAE', sym: 'د.إ' }, IQ: { ar: 'العراق', en: 'Iraq', sym: 'د.ع' }, OM: { ar: 'عُمان', en: 'Oman', sym: 'ر.ع' } };
let COUNTRY = (() => { try { const c = localStorage.getItem('country'); return CNT[c] ? c : 'EG'; } catch { return 'EG'; } })();
const sym = () => CNT[COUNTRY].sym, cnm = c => LANG === 'en' ? CNT[c].en : CNT[c].ar;
const cReg = p => COUNTRY === 'EG' ? p.price : (p.prices && +p.prices[COUNTRY] > 0 ? +p.prices[COUNTRY] : null);
const cOffP = p => { const o = p.offer; if (!o || !o.on) return 0; return COUNTRY === 'EG' ? +o.price : +((o.prices || {})[COUNTRY]); };
const cPrice = p => { const r = cReg(p), o = cOffP(p); return r != null && o > 0 && o < r ? o : r; };
const cHasOff = p => { const r = cReg(p), o = cOffP(p); return r != null && o > 0 && o < r; };
const cPct = p => Math.round((1 - cPrice(p) / cReg(p)) * 100);
const priceHtml = p => cHasOff(p) ? `<s class="was"><span class="n">${money(cReg(p))} ${sym()}</span></s><span class="nowrow"><span class="nowp">${money(cPrice(p))}</span><small>${sym()}</small></span><span class="sv">وفّر ${money(cReg(p) - cPrice(p))} ${sym()}</span>` : `${money(cPrice(p))}<small>${sym()}</small>`;
const cm = n => money(n) + ' ' + sym();
const cDealP = p => { const d = p.deal; if (!d || !d.on || !(d.qty >= 2)) return null; const v = COUNTRY === 'EG' ? +d.price : +((d.prices || {})[COUNTRY]), u = cPrice(p); return v > 0 && u != null && v < u ? { qty: d.qty, price: v } : null; };
const lineTot = (p, q) => { const u = cPrice(p) || 0, d = cDealP(p); return d && q === d.qty ? d.price * q : u * q; };
const dealTag = p => { const d = cDealP(p); return d ? `<div class="dlt">${d.qty} قطع بـ ${money(d.price)} ${sym()} للقطعة</div>` : ''; };
const dealBox = p => { const d = cDealP(p); if (!d) return ''; return `<div class="dlb"><b>عرض ${d.qty} قطع</b><span>لو طلبت ${d.qty} قطع بالظبط، القطعة بـ ${money(d.price)} ${sym()} (يعني ${money(d.price * d.qty)} ${sym()} على الـ${d.qty}). أي عدد تاني بالسعر العادي. بيتفعل لوحده في السلة.</span></div>`; };

const cOpts = sel => Object.keys(CNT).map(c => `<option value="${c}"${c === sel ? ' selected' : ''}>${esc(cnm(c))}</option>`).join('');
function regCountry(c) { if (!CNT[c]) return; COUNTRY = c; paintFlags(); try { localStorage.setItem('country', c); } catch {} const ph = $('#ph'); if (ph) ph.placeholder = c === 'EG' ? '01xxxxxxxxx' : '+9665xxxxxxxx'; CH.hist = []; loadData().catch(() => {}); }
function setCountry(c) { if (!CNT[c]) return; COUNTRY = c; paintFlags(); try { localStorage.setItem('country', c); } catch {} CH.hist = []; closeMenu(); loadData().catch(() => {}).then(() => go(view === 'prod' && !products.some(p => p.id === curArg && vis(p)) ? 'shop' : view, curArg, true)); }
let SHIPC = null;
const flagSvg = c => `<img class="fl" src="flag-${c.toLowerCase()}.svg?v=1" alt="${esc(CNT[c].ar)}" width="42" height="28">`;
const HEART = '<svg class="fh" viewBox="0 0 24 24" aria-hidden="true"><path fill="#ff3b4f" d="M12 21s-7.500-4.600-9.600-9.200C.900 8.300 2.800 4.500 6.500 4.500c2 0 3.800 1.100 5.500 3.200 1.700-2.100 3.500-3.200 5.500-3.200 3.700 0 5.600 3.800 4.100 7.300C19.500 16.400 12 21 12 21z"/></svg>';
function paintFlags() { const el = document.getElementById('flg'); if (!el) return; el.innerHTML = COUNTRY === 'EG' ? flagSvg('EG') : flagSvg('EG') + HEART + flagSvg(COUNTRY); el.title = cnm(COUNTRY); }
const regList = () => COUNTRY === 'EG' ? shipAreas().map(o => ({ n: o.n, fee: o.fee })) : ((SHIPC && SHIPC[COUNTRY] && SHIPC[COUNTRY].regions) || []);
const uniNote = () => { if (COUNTRY === 'EG') return ''; const l = regList(); return l.length > 1 && l.every(o => +o.fee === +l[0].fee) ? `<p class="small" style="margin:6px 0;color:var(--ok)">سعر الشحن موحد لجميع المناطق في ${esc(cnm(COUNTRY))}: ${cm(l[0].fee)}</p>` : ''; };
const areaSel = () => `<label>${COUNTRY === 'EG' ? 'المحافظة / المنطقة' : 'المنطقة'}</label><select id="area" onchange="shipPick(this.value)"><option value="">اختار...</option>${regList().map(o => `<option value="${esc(o.n)}"${o.n === shipSel() ? ' selected' : ''}>${esc(o.n)}${uniNote() ? '' : ' - ' + cm(o.fee)}</option>`).join('')}</select>${uniNote()}`;
let SHIP = null; const shipLoad = () => api('/api/shipping').then(r => { SHIP = r.tiers; SHIPC = r.countries; FREE = r.freeShip; if (view === 'cart') go('cart'); }).catch(() => {});
const shipAreas = () => (SHIP || []).flatMap(t => t.areas.map(n => ({ n, fee: t.fee }))).sort((x, y) => x.n.localeCompare(y.n, 'ar'));
const shipSel = () => { try { return localStorage.getItem('area') || ''; } catch { return ''; } };
let CPN = null;
const cpDisc = () => CPN && CPN.country === COUNTRY ? CPN.discount : 0;
const fsCfg = () => (SHIPC && SHIPC.freeShip) || (SHIP && SHIP.freeShip) || null;
function shipPick(v) { try { if (v) localStorage.setItem('area', v); } catch {} const t = +($('#subt') || {}).dataset.v || 0; const x = regList().find(o => o.n === v), fee = x ? x.fee : null;
  const net = Math.max(0, t - cpDisc()), fc = (FREE && FREE[COUNTRY]) || { on: false }, free = fc.on && net >= fc.min, fl = $('#cpl'); if (fl) { fl.style.display = cpDisc() ? '' : 'none'; const cv = $('#cpv'); if (cv) cv.textContent = '- ' + cm(cpDisc()); }
  const hint = $('#fsh'); if (hint) hint.innerHTML = fc.on ? (free ? '<span class="fsok">الشحن عليك مجاني ✓</span>' : 'فاضل ' + cm(fc.min - net) + ' ويبقى الشحن مجاني') : '';
  $('#shipv').innerHTML = fee != null ? (free ? '<s class="was">' + cm(fee) + '</s> مجاني' : cm(fee)) : (regList().length ? ($('#area') ? 'اختار المنطقة' : 'يتحدد عند التأكيد') : (COUNTRY === 'EG' ? 'يتحدد عند التأكيد' : 'هيتحدد قريب')); $('#totv').textContent = cm(net + (free ? 0 : (fee || 0))); }
async function cpApply() { const code = ($('#cpin') || {}).value || ''; if (!code.trim()) return; const m = $('#cpm'); try { const r = await api('/api/coupon/check', 'POST', { code, country: COUNTRY, items: cart }); CPN = { code: r.code, discount: r.discount, country: COUNTRY }; m.innerHTML = msg('اتطبّق الكود ' + r.code + ' ✓', 'ok'); const b = $('#cpin'); if (b) b.value = r.code; shipPick(($('#area') || {}).value || ''); } catch (e) { CPN = null; m.innerHTML = msg(e.message); shipPick(($('#area') || {}).value || ''); } }
let FREE = null;
function cartView(f) {
  if (!SHIP) { shipLoad(); }
  pruneCart();
  if (!cart.length) return $('#app').innerHTML = f + `<div class="panel empty"><div class="e">${ic('cart', 56)}</div><h2>السلة فاضية</h2><button class="btn" onclick="go(\'shop\')">ابدأ التسوّق</button></div>`;
  const rows = cart.map((i, ix) => { const p = products.find(x => x.id === i.id), d = cDealP(p), on = d && i.qty === d.qty, u = cPrice(p), sv = on ? (u || 0) * i.qty - lineTot(p, i.qty) : 0; return `<div class="ci"><div class="im" style="${imgStyle(p)}">${imgIn(p)}</div>
  <div><b>${esc(p.name)}</b>${vtxt(i, p) ? `<div class="vt">${esc(vtxt(i, p))}</div>` : ''}<div class="p">${u == null ? 'غير متاح في ' + cnm(COUNTRY) : on ? '<s class="was">' + cm(u) + '</s> ' + cm(d.price) : cm(u)} للقطعة</div>${on ? `<div class="dla">اتفعّل عرض ${d.qty} قطع، وفّرت ${cm(sv)}</div>` : d ? `<div class="dlh">لو طلبت ${d.qty} قطع بالظبط القطعة تبقى بـ ${cm(d.price)} <a onclick="setQty(${ix},${d.qty})">خليها ${d.qty}</a></div>` : ''}<div class="stp" style="margin-top:6px"><button onclick="setQty(${ix},${i.qty + 1})">+</button><span>${i.qty}</span><button onclick="setQty(${ix},${i.qty - 1})">−</button></div></div>
  <div><div class="tot">${cm(lineTot(p, i.qty))}</div><button class="rm" onclick="setQty(${ix},0)">${ic('trash', 14)} حذف</button></div></div>`; }).join('');
  const total = cart.reduce((s, i) => s + lineTot(products.find(x => x.id === i.id), i.qty), 0); const bad = cart.some(i => cPrice(products.find(x => x.id === i.id)) == null);
  $('#app').innerHTML = f + `<h2 style="margin:6px 0 14px;font-weight:800">سلة المشتريات</h2><div class="cartwrap"><div class="panel">${rows}</div><div class="panel sum"><h2>ملخص الطلب</h2>
  <div class="ln"><span>عدد القطع</span><span>${cartCount()}</span></div><div class="ln"><span>المنتجات</span><span id="subt" data-v="${total}">${cm(total)}</span></div><div class="ln" id="cpl" style="display:none"><span>كوبون خصم</span><span id="cpv"></span></div><div class="ln"><span>التوصيل</span><span id="shipv">اختار المحافظة</span></div><div class="small" id="fsh" style="margin:-4px 0 8px"></div><div class="ln big"><span>الإجمالي</span><span id="totv">${cm(total)}</span></div>
  ${me ? `${COUNTRY !== 'EG' && !regList().length ? '<p class="small" style="color:var(--bad,#c33)">الطلب لـ' + cnm(COUNTRY) + ' لسه مش متاح، كلّم حد على واتساب.</p>' : ''}${areaSel()}<label>كود خصم (لو عندك)</label><div style="display:flex;gap:8px"><input id="cpin" dir="ltr" autocapitalize="characters" autocomplete="off" placeholder="CODE" value="${CPN && CPN.country === COUNTRY ? esc(CPN.code) : ''}" style="margin:0;flex:1"><button type="button" class="btn ghost" style="width:auto;margin:0" onclick="cpApply()">تطبيق</button></div><div id="cpm"></div><label>الاسم بالكامل</label><input id="nm" autocomplete="name" placeholder="الاسم الأول واسم العيلة" value="${esc(lsg('o_nm'))}"><label>العنوان بالتفصيل</label><textarea id="addr" rows="2" autocomplete="street-address" placeholder="المدينة، الحي، الشارع، رقم العمارة والدور والشقة، وأقرب علامة مميزة" style="min-height:72px">${esc(lsg('o_ad'))}</textarea><label>رقم التليفون</label><input id="ph" type="tel" inputmode="tel" autocomplete="tel" dir="ltr" style="text-align:right" placeholder="${COUNTRY === 'EG' ? '01xxxxxxxxx' : '+9665xxxxxxxx'}" value="${esc(lsg('o_ph'))}"><label>رقم تليفون تاني <span class="small">(اختياري، عشان نوصلك لو الأول مردش)</span></label><input id="ph2" type="tel" inputmode="tel" autocomplete="tel" dir="ltr" style="text-align:right" placeholder="${COUNTRY === 'EG' ? '01xxxxxxxxx' : '+9665xxxxxxxx'}" value="${esc(lsg('o_ph2'))}"><div id="m"></div><div class="cod">${ic('cash', 18)} الدفع عند الاستلام</div>${bad ? `<p class="small" style="color:var(--bad,#c33)">فيه منتج في السلة مش متاح في ${cnm(COUNTRY)} حاليًا، احذفه عشان تكمل.</p>` : ''}<button class="btn wide" ${bad || (COUNTRY !== 'EG' && !regList().length) ? 'disabled' : ''} onclick="checkout()">تأكيد الطلب</button>`
       : '<p class="small">سجّل دخولك عشان تكمّل الطلب، والسلة بتاعتك محفوظة.</p><button class="btn wide" onclick="needLogin({ v: \'cart\' }, \'سجّل دخولك عشان تكمّل الطلب\')">دخول / حساب جديد</button>'}</div></div>`;
  shipPick(($('#area') || {}).value || '');
}
function setQty(ix, q) { CPN = null; q = parseInt(q, 10) || 0; const ln = cart[ix]; if (!ln) return go('cart'); const p = products.find(x => x.id === ln.id), mx = p.stock - prodQty(ln.id, ix);
  if (q > mx) { q = Math.max(0, mx); flash = msg('الكمية المتاحة ' + p.stock + ' فقط'); }
  cart = q > 0 ? cart.map((i, k) => k === ix ? { ...i, qty: q } : i) : cart.filter((i, k) => k !== ix); saveCart(); go('cart'); }
const lsg = k => { try { return localStorage.getItem(k) || ''; } catch { return ''; } };
const ad = s => String(s || '').replace(/[٠-٩]/g, d => '٠١٢٣٤٥٦٧٨٩'.indexOf(d)).replace(/[۰-۹]/g, d => '۰۱۲۳۴۵۶۷۸۹'.indexOf(d));
function phOk(v) { let x = ad(v).replace(/[\s\-().]/g, ''); if (COUNTRY === 'EG') { if (x.startsWith('+20')) x = '0' + x.slice(3); else if (x.startsWith('0020')) x = '0' + x.slice(4); else if (/^20\d{10}$/.test(x)) x = '0' + x.slice(2); else if (/^1[0125]\d{8}$/.test(x)) x = '0' + x; return /^01[0125]\d{8}$/.test(x) ? x : ''; } return /^\+?\d{8,15}$/.test(x) ? x : ''; }
function fErr(id, t) { const el = $('#' + id); if (el) { el.style.borderColor = t ? 'var(--bad)' : ''; if (t) { el.focus(); el.scrollIntoView({ block: 'center', behavior: 'smooth' }); } } $('#m').innerHTML = t ? msg(t) : ''; return !t; }
async function checkout() {
  const nm = $('#nm').value.trim().replace(/\s+/g, ' '), ad1 = $('#addr').value.trim(), p1 = phOk($('#ph').value), r2 = $('#ph2').value.trim(), p2 = r2 ? phOk(r2) : '';
  ['nm', 'addr', 'ph', 'ph2'].forEach(k => { const e = $('#' + k); if (e) e.style.borderColor = ''; });
  if (nm.split(' ').filter(w => w.length > 1).length < 2) return fErr('nm', 'اكتب اسمك بالكامل (الاسم الأول واسم العيلة)');
  if (ad1.length < 10) return fErr('addr', 'اكتب العنوان بالتفصيل (الشارع، رقم العمارة، الدور والشقة)');
  if (!p1) return fErr('ph', COUNTRY === 'EG' ? 'رقم التليفون لازم يكون رقم موبايل مصري صحيح، زي 01012345678' : 'رقم التليفون غير صحيح');
  if (r2 && !p2) return fErr('ph2', 'رقم التليفون التاني مش صحيح، اتركه فاضي لو مش عايز تضيفه');
  if (p2 && p2 === p1) return fErr('ph2', 'الرقم التاني نفس الرقم الأول، اكتب رقم مختلف أو سيبه فاضي');
  const btn = document.querySelector('.sum .btn.wide'); if (btn) { if (btn.disabled) return; btn.disabled = true; }
  try { await api('/api/orders', 'POST', { items: cart, country: COUNTRY, area: ($('#area') || {}).value, name: nm, address: ad1, phone: p1, phone2: p2, coupon: CPN && CPN.country === COUNTRY ? CPN.code : '' }); CPN = null;
    try { localStorage.setItem('o_nm', nm); localStorage.setItem('o_ad', ad1); localStorage.setItem('o_ph', p1); localStorage.setItem('o_ph2', p2); } catch {}
    cart = []; saveCart(); flash = msg('تم تسجيل طلبك بنجاح ✓ هنتواصل معاك قريب', 'ok'); go('orders'); } catch (e) {
    const net = !navigator.onLine || e instanceof TypeError || /failed to fetch|networkerror|load failed|fetch/i.test(String(e && e.message || ''));
    $('#m').innerHTML = msg(net ? 'محتاج نت عشان نبعت الطلب. جرّب تاني أول ما النت يرجع.' : e.message);
    if (btn) btn.disabled = false;
  }
}
async function loadCap() { const el = document.getElementById('cap'); if (!el) return; try { const c = await api('/api/captcha'); window.capTok = c.token; el.innerHTML = c.svg + '<button type="button" class="caprf" onclick="loadCap()" aria-label="تحديث">↻</button>'; const i = document.getElementById('cp'); if (i) i.value = ''; } catch (e) { el.textContent = 'تعذّر تحميل الكود، اضغط تحديث'; } }
function authView(v, f) {
  const reg = v === 'register';
  const gb = GON() ? `<a class="gbtn" href="/api/auth/google${after && after.v === 'cart' ? '?next=cart' : ''}">${GSVG}<span>${reg ? 'سجّل بحساب جوجل' : 'كمّل بحساب جوجل'}</span></a><div class="orsep"><span>أو</span></div>` : '';
  $('#app').innerHTML = `<div class="panel narrow"><div class="ai">${WM('big')}</div><h2>${reg ? 'إنشاء حساب جديد' : 'أهلاً بيك تاني'}</h2><p class="small" style="margin-top:-8px">${reg ? 'سجّل في ثواني وابدأ اطلب' : 'سجّل دخولك عشان تكمل طلباتك'}</p>${gb}${f}<div id="m"></div><label>${reg ? 'اسم المستخدم' : 'اسم المستخدم أو رقم الموبايل'}</label><input id="u" autocomplete="username" autocapitalize="none">
  ${reg ? `<label>الدولة</label><select id="cn" onchange="regCountry(this.value)">${cOpts(COUNTRY)}</select><label>رقم الموبايل</label><input id="ph" inputmode="tel" autocomplete="tel" dir="ltr" style="text-align:right" placeholder="${COUNTRY === 'EG' ? '01xxxxxxxxx' : '+9665xxxxxxxx'}">` : ''}<label>الباسورد</label><input id="p" type="password" autocomplete="${reg ? 'new-password' : 'current-password'}"><div id="capw" ${reg ? '' : 'style="display:none"'}><label>كود التحقق (عشان نتأكد إنك مش روبوت)</label><div class="cap" id="cap"></div><input id="cp" onkeydown="if(event.key==='Enter')auth(\'${v}\')" autocomplete="off" autocapitalize="characters" maxlength="8" placeholder="اكتب الحروف اللي في الصورة" dir="ltr" style="text-align:center;letter-spacing:3px"></div>
  ${reg ? '' : '<label class="rmb"><input type="checkbox" id="rm"><span>تذكرني</span></label>'}
  ${reg ? '' : '<div class="alt" id="enw" style="display:none;margin-bottom:8px"><a onclick="pkEnroll()" style="font-weight:800">تسجيل الجهاز ده كجهاز الأدمن (PIN الكمبيوتر أو بصمة أو موبايلك بـ QR)</a></div>'}
  <button class="btn wide" onclick="auth('${v}')">${reg ? 'إنشاء الحساب' : 'دخول'}</button>
  ${reg ? '' : '<div class="alt" style="margin-top:10px"><a onclick="go(\'forgot\')">نسيت الباسورد؟</a></div>'}
  <div class="alt">${reg ? 'عندك حساب؟ <a onclick="go(\'login\')">سجّل دخول</a>' : 'مش عندك حساب؟ <a onclick="go(\'register\')">أنشئ حساب</a>'}</div></div>`;
  if (reg) loadCap(); else { try { const ru = localStorage.getItem('ru'); if (ru) { $('#u').value = ru; $('#rm').checked = true; setTimeout(() => $('#p') && $('#p').focus(), 50); } } catch {} }
}
const pkB = b => btoa(String.fromCharCode(...new Uint8Array(b))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''), pkU = s => { s = s.replace(/-/g, '+').replace(/_/g, '/'); s += '==='.slice((s.length + 3) % 4); return Uint8Array.from(atob(s), c => c.charCodeAt(0)).buffer; };
const pkAvail = async () => { try { return !!(window.PublicKeyCredential && navigator.credentials && navigator.credentials.create); } catch { return false; } };
let promoPk = false;
async function afterLogin(user) {
  me = user; if (me.country && CNT[me.country]) { COUNTRY = me.country; try { localStorage.setItem('country', me.country); } catch {} } CH.hist = []; await loadData().catch(() => {}); flash = msg('أهلاً ' + me.username, 'ok'); const a = after; after = null; if (a && me.role !== 'admin') go(a.v, a.a); else go(me.role === 'admin' ? 'admin' : 'shop');
  if (me.role === 'customer') { if (promoPk) { promoPk = false; setTimeout(pkPromo, 600); } else setTimeout(showAnn, 900); }
}
async function pk2fa(pt) {
  const m = $('#m');
  try {
    if (m) m.innerHTML = msg('كمّل التحقق: اختار بصمة أو PIN الجهاز من نافذة المتصفح', 'ok');
    const o = await api('/api/passkey/2fa/options', 'POST', { pt }), pk = o.publicKey; pk.challenge = pkU(pk.challenge); pk.allowCredentials = (pk.allowCredentials || []).map(x => ({ ...x, id: pkU(x.id) }));
    const c = await navigator.credentials.get({ publicKey: pk });
    const r = await api('/api/passkey/2fa/verify', 'POST', { pt, cid: o.cid, credential: { id: c.id, response: { clientDataJSON: pkB(c.response.clientDataJSON), authenticatorData: pkB(c.response.authenticatorData), signature: pkB(c.response.signature) } } });
    window.pkPending = null; await afterLogin(r.user);
  } catch (e) {
    const w = $('#pkretry'); if (w) w.style.display = '';
    if (m) m.innerHTML = msg(e && e.name === 'NotAllowedError' ? 'اتلغت خطوة البصمة أو الجهاز ده مش متسجل. دوس «جرّب تاني» أو اختار جهاز تاني.' : (e.message || 'حصل خطأ'));
  }
}
async function pkAdd() {
  try {
    const o = await api('/api/passkey/register/options', 'POST', {}), pk = o.publicKey; pk.challenge = pkU(pk.challenge); pk.user.id = pkU(pk.user.id); pk.excludeCredentials = (pk.excludeCredentials || []).map(x => ({ ...x, id: pkU(x.id) }));
    const c = await navigator.credentials.create({ publicKey: pk });
    await api('/api/passkey/register/verify', 'POST', { cid: o.cid, name: ($('#pkn') || {}).value || '', credential: { id: c.id, response: { clientDataJSON: pkB(c.response.clientDataJSON), attestationObject: pkB(c.response.attestationObject) } } });
    flash = msg('اتفعّلت البصمة ✓', 'ok'); go(view);
  } catch (e) { const m = $('#pkm'); if (m) m.innerHTML = msg(e && e.name === 'NotAllowedError' ? 'اتلغت العملية' : (e.message || 'حصل خطأ')); }
}
async function pkEnroll() {
  const m = $('#m'), en = $('#enw');
  try {
    const tk = window.pkTicket || '';
    if (!tk) throw new Error('سجّل دخولك بكلمة السر وكود التحقق الأول، وبعدها اضغط الزرار ده.');
    if (m) m.innerHTML = msg('بنجهّز الجهاز... اختار من نافذة المتصفح: PIN الجهاز، بصمة، أو موبايلك', 'ok');
    const o = await api('/api/passkey/register/options', 'POST', { ticket: tk });
    const pk = o.publicKey; pk.challenge = pkU(pk.challenge); pk.user.id = pkU(pk.user.id); pk.excludeCredentials = (pk.excludeCredentials || []).map(x => ({ ...x, id: pkU(x.id) }));
    const c = await navigator.credentials.create({ publicKey: pk });
    const devName = isIOS() ? 'آيفون' : /android/i.test(navigator.userAgent) ? 'أندرويد' : 'كمبيوتر';
    const r = await api('/api/passkey/register/verify', 'POST', { ticket: tk, cid: o.cid, name: devName, credential: { id: c.id, response: { clientDataJSON: pkB(c.response.clientDataJSON), attestationObject: pkB(c.response.attestationObject) } } });
    window.pkTicket = ''; if (en) en.style.display = 'none';
    await afterLogin(r.user);
  } catch (e) {
    const txt = e && e.name === 'NotAllowedError' ? 'اتلغت عملية البصمة. جرّب تاني واضغط «سماح» لما المتصفح يسأل.' : (e.message || 'حصل خطأ');
    if (m) m.innerHTML = msg(txt);
  }
}
async function pkDel(id) { if (!confirm('تحذف البصمة دي؟')) return; try { await api('/api/passkey/delete', 'POST', { id }); go(view); } catch (e) { const m = $('#pkm'); if (m) m.innerHTML = msg(e.message); } }
async function pkPanel() {
  if (!me || !(await pkAvail())) return; const app = $('#app'); if (!app || !['settings', 'admin'].includes(view)) return;
  let r; try { r = await api('/api/passkeys'); } catch { return; }
  const d = document.createElement('div'); d.className = 'panel'; d.id = 'pkpanel';
  d.innerHTML = `<h2>${me.role === 'admin' ? 'حماية الأدمن بالـ Passkey' : 'التحقق بخطوة واحدة (Passkey)'}</h2><div id="pkm"></div><p class="small">${me.role === 'admin' ? 'كل جهاز بيسجّل بصمته لوحده، وتقدر تسجّل لحد ١٠ أجهزة (موبايلك، موبايل أخوك، الكمبيوتر). عشان تضيف جهاز جديد: افتح المتجر على الجهاز ده، اضغط «دخول»، اكتب يوزر وباسورد الأدمن وكود التحقق، وبعدها اضغط «تسجيل الجهاز ده» واختار PIN الجهاز أو البصمة أو موبايلك. أول ما فيه بصمة متسجلة، دخول الأدمن بيبقى بالبصمة بس.' : 'فعّل التحقق بخطوة واحدة: بعد ما تكتب الباسورد هيطلب منك بصمتك أو PIN الجهاز. كده محدش يقدر يدخل حسابك حتى لو عرف الباسورد.'}</p><p class="small">الأجهزة المسجلة: <b>${r.keys.length}</b>${r.keys.length >= 10 ? ' (وصلت للحد الأقصى، امسح جهاز مش مستخدم)' : ''}</p>` +
    r.keys.map(k => `<div class="pkr"><div><b>${esc(k.name)}</b><div class="sm">${new Date(k.createdAt).toLocaleDateString('ar-EG')}</div></div><button class="rm" onclick="pkDel('${esc(k.id)}')">حذف</button></div>`).join('') +
    `<label>اسم الجهاز</label><input id="pkn" maxlength="40" placeholder="مثلاً: موبايلي"><div class="row"><button class="btn" onclick="pkAdd()">تفعيل Passkey على الجهاز ده</button></div>`;
  app.appendChild(d);
}
async function auth(v) {
  try { const r = await api('/api/' + v, 'POST', { username: $('#u').value, password: $('#p').value, phone: v === 'register' ? $('#ph').value : undefined, country: v === 'register' ? $('#cn').value : undefined, captcha: $('#cp').value, captchaToken: window.capTok }); try { if (v === 'login') { const rm = $('#rm'); if (rm && rm.checked) localStorage.setItem('ru', $('#u').value.trim()); else localStorage.removeItem('ru'); } } catch {} if (r.step === 'passkey') { window.pkPending = r.pt; window.pkTicket = r.ticket || ''; const en = $('#enw'); if (en && r.admin && r.ticket) en.style.display = ''; const rt = $('#pkretry'); if (!rt) { const d = document.createElement('div'); d.className = 'alt'; d.id = 'pkretry'; d.style.display = 'none'; d.innerHTML = '<a onclick="pk2fa(window.pkPending)" style="font-weight:800">جرّب خطوة البصمة تاني</a>'; $('#m').after(d); } if (v === 'register') promoPk = true; return pk2fa(r.pt); } if (v === 'register') { promoPk = true; } await afterLogin(r.user); }
  catch (e) { $('#m').innerHTML = msg(e.message); const w = $('#capw'); if (e.capReq && w) w.style.display = ''; const en = $('#enw'); if (e.pkOnly && en) { window.pkTicket = e.pkTicket || ''; en.style.display = ''; } if (v === 'register' || (w && w.style.display !== 'none')) loadCap(); }
}
function forgotView(f) {
  $('#app').innerHTML = `<div class="panel narrow"><div class="ai">${ic('lock', 30)}</div><h2>نسيت الباسورد؟</h2><p class="small" style="margin-top:-8px">اكتب اسم المستخدم ورقم الموبايل اللي سجلت بيه، وهنبعتلك باسورد مؤقت على الواتساب.</p>${f}<div id="m"></div>
  <label>اسم المستخدم</label><input id="u" autocapitalize="none"><label>رقم الموبايل</label><input id="ph" inputmode="tel" placeholder="01xxxxxxxxx" onkeydown="if(event.key==='Enter')forgot()"><label>كود التحقق (عشان نتأكد إنك مش روبوت)</label><div class="cap" id="cap"></div><input id="cp" onkeydown="if(event.key==='Enter')forgot()" autocomplete="off" autocapitalize="characters" maxlength="8" placeholder="اكتب الحروف اللي في الصورة" dir="ltr" style="text-align:center;letter-spacing:3px">
  <button class="btn wide" onclick="forgot()">إرسال الطلب</button><div class="alt"><a onclick="go('login')">رجوع لتسجيل الدخول</a></div></div>`;
  loadCap();
}
async function forgot() {
  try { await api('/api/forgot', 'POST', { username: $('#u').value, phone: $('#ph').value, captcha: $('#cp').value, captchaToken: window.capTok });
    $('#m').innerHTML = msg('لو البيانات مظبوطة، طلبك وصل للإدارة وهيتواصلوا معاك على رقم الموبايل بباسورد مؤقت خلال وقت قصير.', 'ok'); loadCap(); } catch (e) { $('#m').innerHTML = msg(e.message); loadCap(); }
}
async function chPw() {
  const had = !!(me && me.hasPass);
  try { await api('/api/password', 'POST', { oldPassword: $('#op') ? $('#op').value : '', newPassword: $('#np').value }); if (me) me.hasPass = true; flash = msg(had ? 'اتغير الباسورد ✓' : 'تم حفظ الباسورد ✓ هتقدر تدخل بيه من صفحة الدخول', 'ok'); go('settings'); } catch (e) { $('#pm').innerHTML = msg(e.message); }
}
async function delUser(id, name) { if (!confirm('متأكد إنك عايز تحذف العميل ' + name + '؟ (طلباته القديمة هتفضل)')) return; try { await api('/api/users/' + id, 'DELETE'); flash = msg('اتحذف العميل ✓', 'ok'); } catch (e) { flash = msg(e.message); } go('admin'); }
async function resetUser(id, name, phone) {
  if (!confirm('تعمل باسورد مؤقت جديد للعميل ' + name + '؟')) return;
  try { const r = await api('/api/users/' + id + '/reset', 'POST'); const t = r.tempPassword, ph = phone ? '2' + phone : '';
    const txt = encodeURIComponent('أهلاً ' + name + '، الباسورد المؤقت بتاعك للمتجر: ' + t + ' . ادخل بيه وغيّره من صفحة طلباتي.');
    $('#rs' + id).innerHTML = `<div class="msg ok">الباسورد المؤقت: <b dir="ltr">${t}</b>${ph ? ` <a href="https://wa.me/${ph}?text=${txt}" target="_blank" rel="noopener" style="font-weight:800">ابعته واتساب</a>` : ''}</div>`; } catch (e) { alert(e.message); }
}
async function logout() { await api('/api/logout', 'POST'); me = null; go('shop'); }
const stc = s => ({ 'جديد': '', 'تم الشحن': 's2', 'تم التسليم': 's3', 'ملغي': 's4' }[s] || '');
async function ordersView(f) {
  if (!me) return goR('login');
  const { orders } = await api('/api/orders');
  $('#app').innerHTML = f + (me.role === 'customer' ? pushCard() : '') + `<div class="panel"><h2>${me.role === 'admin' ? 'كل الطلبات' : 'طلباتي'}</h2>` + (orders.length ? orders.map(o => `<div class="ord"><div class="h"><b>طلب #${o.id}</b><span class="st ${stc(o.status)}">${esc(o.status)}</span></div>${trk(o)}
  <div class="small">${esc(o.username)} • ${new Date(o.date).toLocaleString('ar-EG')}</div>
  <div style="margin:6px 0">${o.items.map(i => esc(i.name) + ' × ' + i.qty).join('، ')}</div><div><b>${money(o.total)} ${o.sym || 'ج.م'}</b>${o.shipping ? ` <span class="small">(شحن ${money(o.shipping)})</span>` : ''} <span class="small">• ${esc(o.address)} • ${esc(o.phone)}</span></div>${o.coupon ? `<div class="dsc">كود ${esc(o.coupon.code)}: وفّرت ${money(o.coupon.discount)} ${o.sym || 'ج.م'}</div>` : ''}${o.freeShip ? '<div class="dsc">الشحن مجاني</div>' : ''}${o.discountPct ? `<div class="dsc">اتطبّق خصم ${o.discountPct}% على طلبك (وفّرت ${money(o.discount || 0)} ${o.sym || 'ج.م'})</div>` : ''}${me.role === 'customer' && o.status === 'جديد' ? `<button class="btn ghost cxb" onclick="cxAsk(${o.id})">إلغاء الطلب</button>` : ''}${o.status === 'ملغي' && o.cancelledBy === 'customer' ? '<div class="small" style="margin-top:6px">اتلغى بناءً على طلبك</div>' : ''}${me.role === 'customer' ? ordWa(o) + (o.status === 'جديد' ? ordConf(o) : '') : ''}</div>`).join('') : `<div class="empty"><div class="e">${ic('box', 56)}</div>مفيش طلبات لحد دلوقتي.</div>`) + cmpBox(orders) + `</div>`;
}

const nrm = t => String(t || '').toLowerCase().replace(/[\u064B-\u065F\u0640]/g, '').replace(/[أإآ]/g, 'ا').replace(/ة/g, 'ه').replace(/ى/g, 'ي').trim();
function userFilt() {
  const inp = document.getElementById('uq'); if (!inp) return; const q = nrm(inp.value), dq = inp.value.replace(/\D/g, '').replace(/^(00)?20/, '').replace(/^0+/, '');
  const rows = [...document.querySelectorAll('.urow')]; let n = 0;
  rows.forEach(r => { const ok = !q || r.dataset.n.includes(q) || (dq.length >= 2 && r.dataset.p.includes(dq)); r.style.display = ok ? '' : 'none'; if (ok) n++; });
  const c = document.getElementById('ucnt'), none = document.getElementById('unone');
  if (c) { c.style.display = q ? '' : 'none'; c.textContent = 'ظاهر ' + n + ' من ' + rows.length; }
  if (none) none.style.display = q && !n ? '' : 'none';
}
function prodFilt() {
  const inp = document.getElementById('pq'); if (!inp) return; const q = nrm(inp.value), rows = [...document.querySelectorAll('.prow')]; let n = 0;
  rows.forEach(r => { const ok = !q || q.split(/\s+/).every(w => r.dataset.n.includes(w)); r.style.display = ok ? '' : 'none'; if (ok) n++; });
  const c = document.getElementById('pcnt'), none = document.getElementById('pnone');
  if (c) { c.style.display = q ? '' : 'none'; c.textContent = 'ظاهر ' + n + ' من ' + rows.length; }
  if (none) none.style.display = q && !n ? '' : 'none';
}
let editing = null, catSel = '';
async function adminView(f, tab) {
  if (!me || me.role !== 'admin') return goR('login');
  const { orders } = await api('/api/orders'); window.ORD = orders; const { users } = await api('/api/users'); const cmpRes = await api('/api/complaints').catch(() => ({ complaints: [], unread: 0 })); window.CMP = cmpRes.complaints || []; window.CMPU = cmpRes.unread || 0; const e = editing || {}; ADM = { c: (e.colors || []).map(c => ({ ...c })), s: (e.sizes || []).slice(), g: {} }; { const sj = ADM.s.some(x => ['28', '29', '30', '31', '32', '33', '34'].includes(x)); for (const x of ['36', '38', '40', '42', '44']) ADM.g[x] = sj ? 'j' : 'h'; for (const x of ADM.s) if (!ADM.g[x]) ADM.g[x] = 'h'; } catSel = editing ? (editing.cat || '') : ''; osl = ((offer && offer.slides) || String((offer && offer.text) || '').split('\n').map(x => x.trim()).filter(Boolean).map(t => ({ text: t, image: '' }))).map(x => ({ text: x.text, image: x.image })); gal = editing ? (editing.images || (editing.image ? [editing.image] : [])).slice() : [];
  const revText = Object.entries(orders.filter(o => o.status !== 'ملغي').reduce((m, o) => { const k = o.sym || 'ج.م'; m[k] = (m[k] || 0) + Number(o.total); return m; }, {})).map(([k, v]) => money(v) + ' ' + k).join(' + ') || '0';
  const rev = orders.filter(o => o.status !== 'ملغي').reduce((s, o) => s + Number(o.total), 0);
  $('#app').innerHTML = f + `<h2 style="margin:6px 0 14px;font-weight:800">لوحة التحكم</h2><div class="stats"><div class="stat"><span>المنتجات</span><b>${products.length}</b></div><div class="stat"><span>الطلبات</span><b>${orders.length}</b></div>
  <div class="stat"><span>طلبات جديدة</span><b>${orders.filter(o => o.status === 'جديد').length}</b></div><div class="stat"><span>إجمالي المبيعات</span><b>${revText}</b></div><div class="stat"><span>العملاء</span><b>${users.length}</b></div></div>
  <div class="adm"><div class="panel"><h2>${editing ? 'تعديل منتج' : 'إضافة منتج'}</h2><div id="m"></div>
  <label>الاسم</label><input id="n" value="${esc(e.name)}"><label>المصدر</label><select id="src"><option value="t"${srcOf(e) === 't' ? ' selected' : ''}>Taager (t)</option><option value="s"${srcOf(e) === 's' ? ' selected' : ''}>Safka (s)</option></select><p class="small">اختار الدول اللي هتبيع فيها المنتج واكتب السعر بعملة كل دولة. المنتج مش هيظهر في أي دولة مش متعلّم عليها.</p>${['EG', 'SA', 'AE', 'IQ', 'OM'].map(c => { const v = c === 'EG' ? e.price : (e.prices || {})[c], on = v != null && v !== ''; return `<div class="cnr" style="margin:8px 0"><label style="display:flex;gap:8px;align-items:center;margin:0"><input type="checkbox" id="on_${c}" ${on ? 'checked' : ''} onchange="$('#${c === 'EG' ? 'pr' : 'pr_' + c}').style.display=this.checked?'':'none';$('#of_${c}').style.display=this.checked?'':'none';$('#dl_${c}').style.display=this.checked?'':'none'" style="width:auto"> ${CNT[c].ar} (${CNT[c].sym})</label><input id="${c === 'EG' ? 'pr' : 'pr_' + c}" type="number" min="0" step="0.01" placeholder="السعر الأصلي (قبل العرض) بـ${CNT[c].sym}" value="${on ? v : ''}" style="${on ? '' : 'display:none'}"><input id="of_${c}" class="ofin" type="number" min="0" step="0.01" placeholder="السعر بعد العرض بـ${CNT[c].sym} (اختياري)" value="${ov(e, c)}" style="${on ? '' : 'display:none'}"><input id="dl_${c}" class="ofin" type="number" min="0" step="0.01" placeholder="سعر القطعة في عرض الكمية بـ${CNT[c].sym} (اختياري)" value="${dv(e, c)}" style="${on ? '' : 'display:none'}"></div>`; }).join('')}<label class="chk ofsw"><input type="checkbox" id="ofon" ${e.offer && e.offer.on ? 'checked' : ''}> تفعيل العرض على المنتج (يظهر السعر القديم مشطوب والسعر الجديد وخصم %)</label><p class="small">اكتب السعر الأصلي قبل العرض في الخانة الأولى، والسعر بعد العرض في الخانة التانية. لو قفلت المفتاح يرجع المنتج للسعر الأصلي من غير ما تمسح السعر بعد العرض.</p><label class="chk ofsw"><input type="checkbox" id="dlon" ${e.deal && e.deal.on ? 'checked' : ''}> تفعيل عرض الكمية (لما العميل يطلب نفس عدد القطع ده بالظبط، سعر القطعة ينزل لوحده)</label><label>عدد القطع في العرض (مثلاً 3)</label><input id="dlq" type="number" min="2" step="1" placeholder="مثلاً 3" value="${e.deal && e.deal.qty ? e.deal.qty : ''}"><p class="small">اكتب سعر القطعة في العرض في الخانة التالتة تحت كل دولة (مثلاً 690). لو قفلت المفتاح العرض بيقف من غير ما تمسح الأرقام.</p>
  <label>القسم</label><button type="button" class="catfield${catSel ? ' has' : ''}" id="cgbtn" onclick="openCat()"><span>${catSel ? esc(catPath(catSel)) : 'اختار القسم من القائمة'}</span></button><input type="hidden" id="cg" value="${esc(catSel)}"><p class="small">اختار القسم عشان المنتج يظهر تحت القسم الصح في المتجر.</p><label>الكمية المتاحة</label><input id="st" type="number" min="0" value="${e.stock ?? ''}"><label class="chk ofsw" style="margin:10px 0"><input type="checkbox" id="hid" ${e.hidden ? 'checked' : ''}> إخفاء المنتج من المتجر (مش هيظهر للعملاء ولا في قسمه، وتقدر ترجعه في أي وقت)</label><label>الألوان (اختياري، دوس على الألوان اللي المنتج فيها)</label><div id="vcol" class="vch"></div><div class="vadd"><input id="vcn" placeholder="لون تاني؟ اكتب اسمه" maxlength="30"><input id="vch" type="color" value="#7c6cff" title="اختار درجة اللون"><button type="button" class="btn gray" onclick="admAddC()">إضافة</button></div><label>المقاسات (اختياري، دوس على المقاسات المتاحة)</label><div class="small" style="margin:0 0 6px">ملابس</div><div id="vsz" class="vch"></div><div class="small" style="margin:8px 0 6px">بناطيل وجينز (مقاس الوسط)</div><div id="vsj" class="vch"></div><div class="small" style="margin:8px 0 6px">أحذية</div><div id="vsh" class="vch"></div><div class="vadd"><input id="vsn" placeholder="مقاس تاني؟ اكتبه" maxlength="12"><button type="button" class="btn gray" onclick="admAddS()">إضافة</button></div><p class="small">سيب كل حاجة من غير تحديد للمنتجات اللي مالهاش ألوان أو مقاسات. العميل لازم يختار قبل ما يضيف للسلة.</p><label>الوصف</label><textarea id="d" rows="3">${esc(e.description)}</textarea>
  <label>صور المنتج (ضيف عدد ما تحب من الصور، الأولى هي الغلاف)</label><div class="gal" id="gal"></div><input type="file" id="file" accept="image/*" multiple onchange="addFiles(this)" style="display:none"><div class="row" style="margin:8px 0"><button type="button" class="btn gray" onclick="$('#file').click()">＋ إضافة صور من الجهاز</button></div><div class="row"><input id="img" placeholder="أو الصق رابط صورة https://..." style="flex:1"><button type="button" class="btn gray" onclick="addUrl()">إضافة الرابط</button></div>
  <div class="row"><button class="btn" onclick="saveProd()">${editing ? 'حفظ التعديل' : '＋ إضافة المنتج'}</button>${editing ? '<button class="btn gray" onclick="editing=null;go(\'admin\')">إلغاء</button>' : ''}</div></div>
  <div><div class="panel"><h2>شرائح العروض (السلايدر أعلى الصفحة الرئيسية)</h2><div id="om"></div>
  <label class="chk"><input type="checkbox" id="on" ${offer && offer.on ? 'checked' : ''}> ظاهر في الصفحة الرئيسية</label>
  <label>عنوان صغير فوق كل عرض (اختياري، مثلاً: عرض)</label><input id="ot" value="${esc(offer && offer.title)}"><label>شرائح العروض (كل شريحة: نص + صورة اختيارية)</label><div id="osl"></div><div class="row" style="margin:8px 0"><button type="button" class="btn gray" onclick="slAdd()">＋ إضافة شريحة</button></div>
  
  <button class="btn" onclick="saveOffer()">حفظ العرض</button></div>
  <div class="panel"><h2>المنتجات (${products.length})${products.some(p => p.hidden) ? ` <span style="color:#e8523f;font-size:14px">• مخفي: ${products.filter(p => p.hidden).length}</span>` : ''}</h2>${products.length ? '<input id="pq" type="search" placeholder="ابحث باسم المنتج أو القسم..." oninput="prodFilt()" autocomplete="off" style="margin:0 0 10px"><div class="small" id="pcnt" style="margin:-4px 0 8px;display:none"></div>' : ''}${products.map(p => `<div class="pr prow${p.hidden ? ' hid' : ''}" style="${p.hidden ? 'opacity:.55;border-right:4px solid #e8523f' : ''}" data-n="${esc(nrm(p.name + ' ' + (p.cat ? catPath(p.cat) : '') + ' ' + p.id))}"><div class="im" style="${imgStyle(p)}">${imgIn(p)}</div><div><b>${esc(p.name)}</b>${srcChip(p, 'onadm')}${p.hidden ? ' <span style="display:inline-block;background:#e8523f;color:#fff;border-radius:999px;padding:2px 9px;font-size:11px;font-weight:700;vertical-align:middle">مخفي من المتجر</span>' : ''}<div class="sm">${p.cat ? esc(catPath(p.cat)) + ' • ' : ''}${['EG', ...Object.keys(p.prices || {})].filter(c => c !== 'EG' || p.price != null).map(c => CNT[c].ar).join('، ')} • الكمية ${p.stock}${p.hidden ? ' • <b style="color:#e8523f">مخفي</b>' : ''}${p.offer && p.offer.on ? ' • <b style="color:#e8523f">عرض شغال</b>' : ''}${p.deal && p.deal.on ? ' • <b style="color:#18b894">عرض ' + p.deal.qty + ' قطع</b>' : ''}</div></div>
  <div class="row"><button class="btn gray" onclick="editProd(${p.id})">تعديل</button><button class="btn red" onclick="delProd(${p.id})">حذف</button></div></div>`).join('') || '<div class="empty">لسه مفيش منتجات.</div>'}<div class="empty" id="pnone" style="display:none">مفيش منتج بالاسم ده.</div></div>
  <div class="panel"><h2>العملاء المسجلين (${users.length})</h2>${users.length ? '<input id="uq" type="search" placeholder="ابحث بالاسم أو رقم الهاتف..." oninput="userFilt()" autocomplete="off" style="margin:0 0 10px"><div class="small" id="ucnt" style="margin:-4px 0 8px;display:none"></div>' : ''}<div id="ulist">${users.map(x => `<div class="pr urow" data-n="${esc(nrm(x.username))}" data-p="${esc(String(x.phone || '').replace(/\D/g, ''))}" style="grid-template-columns:1fr auto"><div><b>${esc(x.username)}</b>${x.resetAt ? ' <span class="st s2">طلب نسيان باسورد</span>' : ''}<div class="sm" dir="ltr" style="text-align:right">${esc(x.phone) || 'بدون رقم'} • ${x.createdAt ? new Date(x.createdAt).toLocaleDateString('en-GB') : '-'}</div><div id="rs${x.id}"></div></div>
  <div class="row"><button class="btn red" onclick="delUser(${x.id},'${esc(x.username)}')">حذف</button><button class="btn gray" onclick="resetUser(${x.id},'${esc(x.username)}','${esc(x.phone)}')">باسورد مؤقت</button></div></div>`).join('') || '<div class="empty">لسه مفيش عملاء.</div>'}<div class="empty" id="unone" style="display:none">مفيش عميل بالاسم أو الرقم ده.</div></div></div>
  <div class="panel"><h2>إعلانات للعملاء (نافذة منبثقة للعملاء المسجلين فقط)</h2><div id="anm"></div><label>العنوان</label><input id="at" maxlength="80"><label>النص</label><textarea id="ax" rows="3" maxlength="600"></textarea><label>صورة (اختياري)</label><input type="file" id="anf" accept="image/*" onchange="annFile(this)"><div class="row" style="margin:8px 0"><button class="btn" onclick="annAdd()">＋ إضافة إعلان</button></div><div id="annl"></div></div>
  <div class="panel"><h2>الطلبات (${orders.length})</h2>${orders.map(o => `<div class="ord tap" onclick="ordOpen(${o.id})"><div class="h"><b>#${o.id} • ${esc(o.name || o.username)}</b><span class="st ${stc(o.status)}">${esc(o.status)}${o.cancelledBy === 'customer' ? ' (من العميل)' : ''}</span></div><div class="small"><span id="ot${o.id}">${money(o.total)}</span> ج.م${o.discountPct ? ' (خصم ' + o.discountPct + '%)' : ''} • ${esc(o.phone)}${o.phone2 ? ' / ' + esc(o.phone2) : ''} • ${esc(o.address)}</div><div>${o.items.map(i => esc(i.name) + ' × ' + i.qty).join('، ')}</div>
  <select onclick="event.stopPropagation()" onchange="setStatus(${o.id},this.value)">${['جديد', 'تم الشحن', 'تم التسليم', 'ملغي'].map(s => `<option ${s === o.status ? 'selected' : ''}>${s}</option>`).join('')}</select> <button class="btn red" id="do${o.id}" style="${o.status === 'ملغي' ? '' : 'display:none'}" onclick="event.stopPropagation();delOrder(${o.id})">مسح الطلب</button></div>`).join('') || '<div class="empty">مفيش طلبات.</div>'}</div></div></div>`;
  drawGal(); drawSl(); annList(); admVar();
  const appEl = document.getElementById('app'); if (appEl) appEl.insertAdjacentHTML('beforeend', cmpPanel());
}
let osl = [];
function drawSl() { const g = document.getElementById('osl'); if (!g) return; g.innerHTML = osl.length ? osl.map((x, i) => `<div class="osr"><div class="osn">شريحة ${i + 1}</div><textarea rows="2" placeholder="نص العرض" oninput="osl[${i}].text=this.value">${esc(x.text)}</textarea><div class="osi">${x.image ? `<div class="gt cv"><img src="${esc(x.image)}" alt=""></div>` : ''}<input type="file" id="osf${i}" accept="image/*" style="display:none" onchange="slImg(${i},this)"><button type="button" class="btn gray" onclick="$('#osf${i}').click()">${x.image ? 'تغيير الصورة' : '＋ صورة'}</button>${x.image ? `<button type="button" class="btn gray" onclick="osl[${i}].image='';drawSl()">شيل الصورة</button>` : ''}<button type="button" class="btn red" onclick="osl.splice(${i},1);drawSl()">حذف الشريحة</button></div></div>`).join('') : '<p class="small">مفيش شرائح عروض. اضغط إضافة شريحة.</p>'; }
function slAdd() { if (osl.length >= 30) return alert('أقصى عدد 30 شريحة'); osl.push({ text: '', image: '' }); drawSl(); }
async function slImg(i, inp) { const f = inp.files[0]; inp.value = ''; if (!f) return; try { osl[i].image = await readFile(f, 1400); drawSl(); } catch (e) { alert('صورة غير صالحة'); } }
async function saveOffer() {
  try {
    await api('/api/offer', 'PUT', { on: $('#on').checked, title: $('#ot').value, slides: osl.map(x => ({ text: x.text, image: x.image })) }); flash = msg('اتحفظ العرض ✓', 'ok'); go('admin');
  } catch (e) { $('#om').innerHTML = msg(e.message); }
}
function editProd(id) { editing = products.find(p => p.id === id); go('admin'); scrollTo(0, 0); }
async function delProd(id) { if (!confirm('متأكد إنك عايز تحذف المنتج؟')) return; try { await api('/api/products/' + id, 'DELETE'); flash = msg('اتحذف ✓', 'ok'); } catch (e) { flash = msg(e.message); } go('admin'); }
function ordClose() { const m = $('#ordm'); if (m) m.remove(); document.body.style.overflow = ''; }
function ordOpen(id) {
  const o = (window.ORD || []).find(x => x.id === id); if (!o) return; ordClose(); const sy = o.sym || 'ج.م', wa = p => '2' + String(p).replace(/^0/, '');
  const ph = p => `<div class="od-ph"><b dir="ltr">${esc(p)}</b><span><a class="od-b" href="tel:${esc(p)}">اتصال</a>${/^01[0125]\d{8}$/.test(p) ? `<a class="od-b" target="_blank" rel="noopener" href="https://wa.me/${wa(p)}">واتساب</a>` : ''}</span></div>`;
  const sub = o.items.reduce((s, i) => s + i.price * i.qty, 0), row = (k, v) => `<div class="od-r"><span>${k}</span><div>${v}</div></div>`;
  const m = document.createElement('div'); m.id = 'ordm'; m.className = 'odm'; m.onclick = e => { if (e.target === m) ordClose(); };
  m.innerHTML = `<div class="odc" role="dialog" aria-modal="true"><div class="odh"><h3>طلب #${o.id}</h3><span class="st ${stc(o.status)}">${esc(o.status)}${o.cancelledBy === 'customer' ? ' (من العميل)' : ''}</span><button class="odx" onclick="ordClose()" aria-label="إغلاق">✕</button></div>
  <div class="odb"><div class="od-s">بيانات العميل</div>${row('الاسم', esc(o.name || o.username))}${row('التليفون', ph(o.phone))}${o.phone2 ? row('التليفون التاني', ph(o.phone2)) : ''}${row('العنوان', esc(o.address))}${row('حساب العميل', esc(o.username))}
  <div class="od-s">الطلب</div>${o.items.map(i => `<div class="od-i"><span>${esc(i.name)} <small>× ${i.qty}</small></span><b>${money(i.price * i.qty)} ${sy}</b></div>`).join('')}
  <div class="od-i"><span>المنتجات</span><b>${money(sub)} ${sy}</b></div>${o.coupon ? `<div class="od-i" style="color:var(--ok)"><span>كود ${esc(o.coupon.code)}</span><b>- ${money(o.coupon.discount)} ${sy}</b></div>` : ''}${o.discountPct ? `<div class="od-i" style="color:var(--ok)"><span>خصم ${o.discountPct}%</span><b>- ${money(o.discount || 0)} ${sy}</b></div>` : ''}<div class="od-i"><span>الشحن${o.area ? ' (' + esc(o.area) + ')' : ''}</span><b>${money(o.shipping || 0)} ${sy}</b></div><div class="od-i od-t"><span>الإجمالي (كاش عند الاستلام)</span><b>${money(o.total)} ${sy}</b></div>
  ${o.status === 'ملغي' || o.status === 'تم التسليم' ? '' : `<div class="od-s">خصم على الطلب (انت بس اللي بتشوفه)</div><div class="od-dc"><div class="od-q">${[5, 10, 15].map(v => `<button type="button" class="od-b" onclick="dcSet(${v})">${v}%</button>`).join('')}</div><div class="row" style="flex-wrap:nowrap;gap:8px"><input id="dcp" type="number" inputmode="decimal" min="0" max="100" step="0.5" placeholder="اكتب النسبة %" value="" style="margin:0"><button class="btn" onclick="dcApply(${o.id})">تطبيق</button></div>${o.discountPct ? `<button class="btn ghost wide" style="margin-top:8px" onclick="dcClear(${o.id})">إزالة الخصم (${o.discountPct}%)</button>` : ''}<div id="dcm"></div></div>`}<div class="od-s">التفاصيل</div>${row('التاريخ', new Date(o.date).toLocaleString('ar-EG'))}${o.cancelledBy === 'customer' ? row('الإلغاء', 'العميل لغى الطلب بنفسه ' + (o.cancelledAt ? '• ' + new Date(o.cancelledAt).toLocaleString('ar-EG') : '')) : ''}${row('الحالة', `<select onchange="setStatus(${o.id},this.value);ordStat(${o.id},this.value)">${['جديد', 'تم الشحن', 'تم التسليم', 'ملغي'].map(s => `<option ${s === o.status ? 'selected' : ''}>${s}</option>`).join('')}</select>`)}</div></div>`;
  document.body.appendChild(m); document.body.style.overflow = 'hidden';
}
function dcSet(v) { const i = $('#dcp'); if (i) { i.value = v; i.focus(); } }
async function dcApply(id, clear) {
  const v = clear ? 0 : ($('#dcp') || {}).value; if (!clear && (v === '' || v == null)) { $('#dcm').innerHTML = msg('اكتب نسبة الخصم أو اختار 5% / 10%'); return; }
  try { const r = await api('/api/orders/' + id + '/discount', 'PUT', { pct: v }); const i = (window.ORD || []).findIndex(x => x.id === id); if (i >= 0) window.ORD[i] = r.order;
    const t = $('#ot' + id); if (t) t.textContent = money(r.order.total); ordOpen(id); const st = document.querySelector('#ordm .odb'); const c = [...document.querySelectorAll('.ord.tap')].find(x => x.getAttribute('onclick') === `ordOpen(${id})`); if (c) { const sm = c.querySelector('.small'); if (sm) sm.innerHTML = `<span id="ot${id}">${money(r.order.total)}</span> ج.م${r.order.discountPct ? ' (خصم ' + r.order.discountPct + '%)' : ''} • ${esc(r.order.phone)} • ${esc(r.order.address)}`; }
    const m = $('#dcm'); if (m) m.innerHTML = msg(clear ? 'اتشال الخصم ✓' : 'اتطبّق الخصم ✓ الإجمالي الجديد ' + money(r.order.total), 'ok'); } catch (e) { const m = $('#dcm'); if (m) m.innerHTML = msg(e.message); }
}
function dcClear(id) { dcApply(id, true); }
function ordStat(id, s) { const o = (window.ORD || []).find(x => x.id === id); if (o) o.status = s; const m = $('#ordm .odh .st'); if (m) { m.textContent = s; m.className = 'st ' + stc(s); } ordUpd(id, s); }
function ordUpd(id, s) { const c = [...document.querySelectorAll('.ord.tap')].find(x => x.getAttribute('onclick') === `ordOpen(${id})`); if (c) { const st = c.querySelector('.st'); if (st) { st.textContent = s; st.className = 'st ' + stc(s); } const sel = c.querySelector('select'); if (sel) sel.value = s; } }
document.addEventListener('keydown', e => { if (e.key === 'Escape') { ordClose(); visClose(); cxClose(); } });
function cxAsk(id) {
  const m = document.createElement('div'); m.id = 'cxm'; m.className = 'odm'; m.style.alignItems = 'center'; m.onclick = e => { if (e.target === m) cxClose(); };
  m.innerHTML = `<div class="odc" style="border-radius:24px;margin:16px;max-height:none" role="alertdialog" aria-modal="true"><div class="odb" style="padding:22px 20px 20px;text-align:center"><div style="font-size:40px">⚠️</div><h3 style="margin:6px 0 6px;font-size:20px">تلغي الطلب #${id}؟</h3><p class="small" style="margin:0 0 16px">الطلب هيتلغي ومش هيتشحن. الإلغاء متاح بس طول ما الطلب لسه جديد.</p><div id="cxe"></div><button class="btn wide red" id="cxy" onclick="cxDo(${id})">أيوه، إلغي الطلب</button><button class="btn wide ghost" style="margin-top:8px" onclick="cxClose()">لأ، سيبه زي ما هو</button></div></div>`;
  document.body.appendChild(m); document.body.style.overflow = 'hidden';
}
function cxClose() { const m = $('#cxm'); if (m) m.remove(); document.body.style.overflow = ''; }
async function cxDo(id) {
  const b = $('#cxy'); if (b) { if (b.disabled) return; b.disabled = true; }
  try { await api('/api/orders/' + id + '/cancel', 'POST'); cxClose(); flash = msg('اتلغى الطلب #' + id + ' ✓', 'ok'); loadData().catch(() => {}); go('orders', undefined, true); }
  catch (e) { const x = $('#cxe'); if (x) x.innerHTML = msg(e.message); if (b) b.disabled = false; setTimeout(() => { cxClose(); flash = msg(e.message); go('orders', undefined, true); }, 2500); }
}
async function setStatus(id, s) { try { await api(`/api/orders/${id}/status`, 'PUT', { status: s }); const b = $('#do' + id); if (b) b.style.display = s === 'ملغي' ? '' : 'none'; } catch (e) { alert(e.message); } }
function readFile(f, mx) { return new Promise((ok, no) => { const r = new FileReader(); r.onload = () => { const im = new Image(); im.onload = () => { const cap = mx || 1000, big = Math.max(im.width, im.height); if (f.type === 'image/jpeg' && f.size <= 600000 && big <= cap) return ok(r.result); const k = Math.min(1, cap / big), c = document.createElement('canvas'); c.width = Math.round(im.width * k); c.height = Math.round(im.height * k); c.getContext('2d').drawImage(im, 0, 0, c.width, c.height); ok(c.toDataURL('image/jpeg', cap <= 900 ? .76 : .9)); }; im.onerror = () => no(new Error('صورة غير صالحة')); im.src = r.result; }; r.onerror = no; r.readAsDataURL(f); }); }
function openCat(top) {
  const old = document.getElementById('catsheet'); if (old) old.remove();
  const c = top ? CATS.find(x => x.id === top) : null;
  const body = c ? `<div class="csh"><button class="cback" onclick="openCat()">→ كل الأقسام</button><h4>${esc(c.name)}</h4><div class="clist"><button class="ci on" onclick="pickCat('${c.id}')"><span>كل ${esc(c.name)}</span><span class="cnt">القسم الرئيسي</span></button>${c.children.map(s => `<button class="ci" onclick="pickCat('${s.id}')"><span>${esc(s.name)}</span></button>`).join('')}</div></div>`
    : `<div class="csh"><h4>اختار القسم الرئيسي</h4><div class="clist">${CATS.map(x => `<button class="ci" onclick="openCat('${x.id}')"><span>${esc(x.name)}</span><span class="cnt">${x.children.length} فرعي</span></button>`).join('')}</div></div>`;
  const el = document.createElement('div'); el.id = 'catsheet';
  el.innerHTML = `<div class="mov" onclick="closeCat()"></div><div class="cpanel" role="dialog" aria-label="اختار القسم"><div class="ctop"><b>الأقسام</b><button class="mx" onclick="closeCat()" aria-label="إغلاق">✕</button></div>${body}</div>`;
  document.body.appendChild(el);
}
function closeCat() { const e = document.getElementById('catsheet'); if (e) e.remove(); }
function pickCat(id) { catSel = id; closeCat(); const b = document.getElementById('cgbtn'), h = document.getElementById('cg'); if (h) h.value = id; if (b) { b.innerHTML = `<span>${esc(catPath(id))}</span>`; b.classList.add('has'); } }
let gal = [];
function slider(p) {
  const im = p.images && p.images.length ? p.images : (p.image ? [p.image] : []);
  if (!im.length) return `<div class="pdi ph" style="${imgStyle(p)}">${imgIn(p)}</div>`;
  const multi = im.length > 1;
  return `<div class="gl" id="gl"><div class="gl-main"><div class="gl-track" id="gltr" onscroll="glSync()">${im.map((u, i) => `<div class="gl-s" onclick="glZoom(${i})"><img src="${esc(u)}" alt="${esc(p.name)}" ${i ? 'loading="lazy"' : ''}></div>`).join('')}</div>${multi ? `<button class="gl-n gl-p" onclick="glGo(1)" aria-label="التالية">›</button><button class="gl-n gl-x" onclick="glGo(-1)" aria-label="السابقة">‹</button><span class="gl-c" dir="ltr" id="glc">1 / ${im.length}</span>` : ''}</div>${multi ? `<div class="gl-th" id="glth">${im.map((u, i) => `<button class="${i ? '' : 'on'}" onclick="glTo(${i})"><img src="${esc(u)}" alt=""></button>`).join('')}</div>` : ''}</div>`;
}
window.GL_IM = [];
function glIdx() { const t = $('#gltr'); if (!t) return 0; const w = t.clientWidth; return Math.round(Math.abs(t.scrollLeft) / w); }
function glTo(i) { const t = $('#gltr'); if (!t) return; const n = t.children.length; i = Math.max(0, Math.min(n - 1, i)); t.scrollTo({ left: (document.dir === 'rtl' || getComputedStyle(t).direction === 'rtl' ? -1 : 1) * i * t.clientWidth, behavior: 'smooth' }); }
function glGo(d) { glTo(glIdx() + d); }
function glSync() { const i = glIdx(), c = $('#glc'), n = $('#gltr').children.length; if (c) c.textContent = (i + 1) + ' / ' + n; document.querySelectorAll('#glth button').forEach((b, k) => b.classList.toggle('on', k === i)); const a = document.querySelector('#glth button.on'); if (a) a.scrollIntoView({ block: 'nearest', inline: 'nearest' }); }
function glZoom(i) {
  const t = $('#gltr'); const urls = [...t.querySelectorAll('img')].map(x => x.src); let k = i;
  const o = document.createElement('div'); o.className = 'lb'; const draw = () => { o.innerHTML = `<button class="lbx" aria-label="إغلاق">✕</button>${urls.length > 1 ? '<button class="lbn lbp">›</button><button class="lbn lbq">‹</button>' : ''}<img src="${urls[k]}" alt=""><span class="gl-c" dir="ltr">${k + 1} / ${urls.length}</span>`; o.querySelector('.lbx').onclick = e => { e.stopPropagation(); o.remove(); }; const p = o.querySelector('.lbp'), q = o.querySelector('.lbq'); if (p) { p.onclick = e => { e.stopPropagation(); k = (k + 1) % urls.length; draw(); }; q.onclick = e => { e.stopPropagation(); k = (k - 1 + urls.length) % urls.length; draw(); }; } };
  o.onclick = e => { if (e.target === o) o.remove(); }; draw(); document.body.appendChild(o);
}
function drawGal() { const g = document.getElementById('gal'); if (!g) return; g.innerHTML = gal.length ? gal.map((u, i) => `<div class="gt${i ? '' : ' cv'}"><img src="${esc(u)}" alt=""><button type="button" class="gx" onclick="galDel(${i})" aria-label="حذف">✕</button>${i ? `<button type="button" class="gc" onclick="galCover(${i})">غلاف</button>` : '<span class="gc">الغلاف</span>'}</div>`).join('') : '<p class="small">لسه مفيش صور.</p>'; }
function galDel(i) { gal.splice(i, 1); drawGal(); }
function galCover(i) { gal.unshift(gal.splice(i, 1)[0]); drawGal(); }
function addUrl() { const v = $('#img').value.trim(); if (!v) return; if (!/^https?:\/\//.test(v)) return alert('الرابط لازم يبدأ بـ https://'); if (gal.length >= 50) return alert('أقصى عدد 50 صورة'); gal.push(v); $('#img').value = ''; drawGal(); }
async function addFiles(inp) { const fs = [...inp.files]; inp.value = ''; for (const f of fs) { if (gal.length >= 50) { alert('أقصى عدد 50 صورة'); break; } try { gal.push(await readFile(f, 1200)); } catch (e) { alert('صورة غير صالحة'); } } drawGal(); }
async function saveProd() {
  try {
    const pend = $('#img').value.trim(); if (pend) addUrl();
    for (const c of ['EG', 'SA', 'AE', 'IQ', 'OM']) if ($('#on_' + c).checked && !(+$('#' + (c === 'EG' ? 'pr' : 'pr_' + c)).value > 0)) throw new Error('اكتب سعر المنتج في ' + CNT[c].ar);
    if (!$('#cg').value) throw new Error('اختار القسم من القائمة');
    const data = { name: $('#n').value, price: $('#on_EG').checked ? $('#pr').value : '', prices: Object.fromEntries(['SA', 'AE', 'IQ', 'OM'].map(c => [c, $('#on_' + c).checked ? ($('#pr_' + c).value || '') : ''])), offer: { on: $('#ofon').checked, price: $('#on_EG').checked ? $('#of_EG').value : '', prices: Object.fromEntries(['SA', 'AE', 'IQ', 'OM'].map(c => [c, $('#on_' + c).checked ? ($('#of_' + c).value || '') : '']))}, deal: { on: $('#dlon').checked, qty: $('#dlq').value, price: $('#on_EG').checked ? $('#dl_EG').value : '', prices: Object.fromEntries(['SA', 'AE', 'IQ', 'OM'].map(c => [c, $('#on_' + c).checked ? ($('#dl_' + c).value || '') : ''])) }, stock: $('#st').value, colors: ADM.c.slice(), sizes: (o => ADM.s.slice().sort((x, y) => { const i = o.indexOf(x), j = o.indexOf(y); return (i < 0 ? 999 : i) - (j < 0 ? 999 : j); }))([...PRE_S, ...PRE_J, ...PRE_H]), description: $('#d').value, images: gal.slice(), cat: $('#cg').value, src: $('#src') ? $('#src').value : 't', hidden: !!($('#hid') && $('#hid').checked) };
    if (editing) await api('/api/products/' + editing.id, 'PUT', data); else await api('/api/products', 'POST', data);
    flash = msg(editing ? 'اتعدل ✓' : 'اتضاف ✓', 'ok'); editing = null; go('admin');
  } catch (e) { $('#m').innerHTML = msg(e.message); }
}
(async () => { const gq = new URLSearchParams(location.search), gm = gq.get('goog') || '', ge = gq.get('googerr') || ''; if (gm || ge) { try { history.replaceState(null, '', '/'); } catch (e) {} } if (gm === 'new' && gq.get('next') === 'cart') after = { v: 'cart' }; let cch = null; try { const c = JSON.parse(localStorage.getItem('cd') || 'null'); if (c && c.p && c.p.length && c.c === COUNTRY && Date.now() - c.t < 604800000) cch = c; } catch {} if (cch) { products = cch.p; offer = cch.o; dataAt = Date.now(); } const m = api('/api/me').then(r => { me = r.user; try { if (me && me.country && !localStorage.getItem('country')) COUNTRY = me.country; } catch {} }).catch(() => {}); await Promise.all([m, cch ? Promise.resolve() : loadData(), cfgP]); const st = SS.get('tk_st') || {}; let v0 = 'shop', a0; const okv = !gm && !ge && st.v && ({ shop: 1, prod: 1, favs: 1, cart: 1, login: !me, register: !me, forgot: !me, orders: me && me.role !== 'admin', settings: !!me, admin: me && me.role === 'admin' })[st.v]; if (okv && (st.v !== 'prod' || products.some(p => p.id === st.a && vis(p)))) { v0 = st.v; a0 = st.a; if (typeof st.c === 'string') cat = st.c; if (st.e) editing = products.find(p => p.id === st.e) || null; } if (gm === 'new') { v0 = 'gnew'; a0 = undefined; } else if (gm === 'linked') { v0 = 'settings'; a0 = undefined; } else if (gm === 'in') { v0 = gq.get('next') === 'cart' ? 'cart' : 'shop'; a0 = undefined; } else if (ge) { v0 = me ? 'shop' : 'login'; a0 = undefined; } { const pm = /^\/p\/(\d+)\/?$/.exec(location.pathname); if (pm) { const pid = +pm[1]; if (cch && !products.some(p => p.id === pid && vis(p))) await loadData().catch(() => {}); if (products.some(p => p.id === pid && vis(p))) { v0 = 'prod'; a0 = pid; try { history.replaceState({ v: 'prod', arg: pid }, '', '/p/' + pid); } catch {} } else { v0 = 'shop'; a0 = undefined; try { history.replaceState({ v: 'shop' }, '', '/'); } catch {} } } } if (gm === 'in' && me) flash = msg('أهلاً ' + me.username, 'ok'); else if (gm === 'linked') flash = msg('تم ربط حسابك بجوجل ✓', 'ok'); else if (ge) flash = msg(GERR[ge] || 'حصلت مشكلة في الدخول بجوجل، جرّب تاني'); await go(v0, a0, true); if (cch) loadData().then(() => { if (JSON.stringify([products, offer]) !== JSON.stringify([cch.p, cch.o]) && ['shop', 'prod', 'cart', 'favs'].includes(view) && !document.activeElement?.matches?.('input,textarea') && !document.querySelector(OVL)) liveRender(); }).catch(() => {}); try { history.replaceState({ g: 1 }, ''); history.pushState({ v: v0, arg: a0 }, ''); histOn = true; } catch (e) {} if (v0 !== 'shop' || st.y) { const y = st.y || 0; [0, 300, 900].forEach(t => setTimeout(() => scrollTo(0, y), t)); } if (me && me.role === 'customer') setTimeout(showAnn, 1200); })();
/* ===== Chat helper: rule-based auto replies + "talk to a person" on WhatsApp (no external services) ===== */
const CH = { faq: null, open: false, log: [], last: '', hist: [], ai: false };
const chL = (a, e) => LANG === 'en' ? e : a;
const chNorm = s => String(s || '').toLowerCase().replace(/[\u064B-\u065F\u0640]/g, '').replace(/[أإآ]/g, 'ا').replace(/ى/g, 'ي').replace(/ة/g, 'ه').replace(/[^\u0600-\u06FFa-z0-9 ]/g, ' ');
function chWa(q) { const wa = String((CH.wa || cfg.ownerWhatsapp) || '').replace(/\D/g, ''); const t = chL('أهلاً، عندي سؤال: ', 'Hi, I have a question: ') + (q || ''); return wa ? `https://wa.me/${wa}?text=${encodeURIComponent(t.trim())}` : '#'; }
async function chLoad() { if (CH.faq) return; try { const r = await api('/api/chat'); CH.faq = r.faq; CH.wa = r.wa; CH.ai = !!r.ai; } catch { CH.faq = []; } }
function chMatch(q) {
  const n = chNorm(q), toks = n.split(/\s+/).filter(w => w.length > 1); let best = null, bs = 0;
  for (const f of CH.faq) { const ks = chNorm(f.k).split(/\s+/).filter(Boolean); let sc = 0; for (const w of toks) for (const k of ks) { if (w === k) sc += 2; else if (w.length > 2 && (k.startsWith(w) || w.startsWith(k)) && k.length > 2) sc += 1; } if (sc > bs) { bs = sc; best = f; } }
  return bs >= 2 ? best : null;
}
function chAdd(who, html) { CH.log.push({ who, html }); chPaint(); }
function chPaint() {
  const box = $('#chlog'); if (!box) return;
  box.innerHTML = CH.log.map(m => `<div class="cm ${m.who}">${m.html}</div>`).join('');
  box.scrollTop = box.scrollHeight;
}
async function chOrderStatus() {
  if (!me) { chAdd('bot', esc(chL('سجّل دخولك الأول عشان أقولك حالة طلباتك.', 'Please log in first so I can show your order status.')) + `<br><a class="cl" onclick="chClose();go('login')">${esc(chL('تسجيل الدخول', 'Log in'))}</a>`); return; }
  try {
    const { orders } = await api('/api/orders'); const mine = me.role === 'admin' ? [] : orders;
    if (!mine.length) return chAdd('bot', esc(chL('مفيش طلبات على حسابك لسه.', 'You have no orders yet.')));
    const o = mine[0]; const dt = o.createdAt ? new Date(o.createdAt).toLocaleDateString(LANG === 'en' ? 'en-GB' : 'ar-EG') : '';
    chAdd('bot', esc(chL(`آخر طلب ليك رقم #${o.id}${dt ? ' بتاريخ ' + dt : ''}: الحالة «${o.status}»، الإجمالي ${money(o.total, SYMC[o.sym])} ${o.sym || 'ج.م'}.`, `Your latest order #${o.id}${dt ? ' on ' + dt : ''}: status "${o.status}", total ${money(o.total, SYMC[o.sym])} ${o.currency || 'EGP'}.`)) + `<br><a class="cl" onclick="chClose();go('orders')">${esc(chL('كل طلباتي', 'All my orders'))}</a>`);
  } catch { chAdd('bot', esc(chL('معرفتش أجيب الطلبات دلوقتي، جرب تاني.', 'Could not load your orders, try again.'))); }
}
const chSens = t => /\d[\d\s\-.]{5,}\d|@|https?:\/\/|password|passwd|cvv|otp|باسورد|كلمة\s*(ال)?(سر|مرور)|(رقم|كود)\s*(الكارت|البطاقة|الفيزا|التحقق)|#\s?\d+|(order|طلب|اوردر|أوردر)\s*(id|no\.?|number|رقم|#)?\s*\d+/i.test(t);
async function chAsk(text, id) {
  text = String(text || '').trim(); if (!text) return; await chLoad();
  if (!id && chSens(text)) { CH.last = ''; chAdd('me', '•••'); return chAdd('bot', esc(chL('لحمايتك، متكتبش أرقام تليفون أو عناوين أو بيانات دفع أو أرقام طلبات أو كلمات سر هنا. اسأل سؤالك من غيرها، أو كلّم حد من الفريق على واتساب.', 'For your safety, please do not type phone numbers, addresses, payment details, order numbers or passwords here. Ask without them, or talk to our team on WhatsApp.')) + chHuman('', true)); }
  CH.last = text;
  chAdd('me', esc(text)); if (id === 'status' || /(حاله|حالة|فين).*(طلب|اوردر)|(طلبي|اوردري)|order status|my order|track/i.test(chNorm(text) + ' ' + text)) return chOrderStatus();
  if (!id && CH.ai) { CH.log.push({ who: 'bot', html: '<i>' + esc(chL('بكتب...', 'Typing...')) + '</i>' }); chPaint(); let ans = null; try { const r = await api('/api/chat/ask', 'POST', { q: text, h: CH.hist.slice(-4), c: COUNTRY }); ans = r.answer || null; } catch {} CH.log.pop();
    if (ans) { CH.hist.push({ r: 'user', t: text }, { r: 'assistant', t: ans }); return chAdd('bot', esc(ans).replace(/\n/g, '<br>') + `<div class="cn">${esc(chL('رد آلي، للتأكيد كلّم حد من الفريق.', 'Automated reply. Confirm with our team if needed.'))}</div>` + chHuman(text)); } }
  const f = id ? CH.faq.find(x => x.id === id) : chMatch(text);
  if (f) chAdd('bot', esc(chFaqText(f)).replace(/\n/g, '<br>') + chHuman(text));
  else chAdd('bot', esc(chL('مش متأكد إني فهمت سؤالك. اختار من الأسئلة السريعة تحت، أو كلّم حد من الفريق على واتساب وهيرد عليك.', 'I am not sure I understood. Pick a quick question below, or talk to our team on WhatsApp.')) + chHuman(text, true));
}
const chFaqText = f => { if (f.id === 'delivery' && COUNTRY !== 'EG') { const rl = regList(); return rl.length ? chL('الشحن لـ' + CNT[COUNTRY].ar + ' حسب المنطقة:\n' + rl.map(r => r.n + ': ' + cm(r.fee)).join('\n') + '\nمدة التوصيل بتتأكد على واتساب.', 'Shipping to ' + CNT[COUNTRY].en + ' by region:\n' + rl.map(r => r.n + ': ' + cm(r.fee)).join('\n') + '\nDelivery time is confirmed on WhatsApp.') : chL('الطلب لـ' + CNT[COUNTRY].ar + ' لسه مش متاح، مناطق الشحن هتتحدد قريب. كلّم حد على واتساب.', 'Orders to ' + CNT[COUNTRY].en + ' are not open yet. Talk to our team on WhatsApp.'); } return chL(f.a, f.ae); };
const chHuman = (q, big) => `<br><a class="cl wa${big ? ' big' : ''}" href="${chWa(q)}" target="_blank" rel="noopener">${esc(chL('كلّم حد على واتساب', 'Talk to a person on WhatsApp'))}</a>`;
function chSend() { const i = $('#chin'); if (!i) return; const v = i.value; i.value = ''; chAsk(v); }
function chChips() { return (CH.faq || []).map(f => `<button class="chip2" onclick="chAsk('${esc(chL(f.q, f.qe)).replace(/'/g, '&#39;')}','${f.id}')">${esc(chL(f.q, f.qe))}</button>`).join('') + `<button class="chip2" onclick="chAsk('${chL('حالة طلبي', 'My order status')}','status')">${chL('حالة طلبي', 'My order status')}</button>`; }
async function chOpen() {
  await chLoad(); CH.open = true; let p = $('#chpanel'); if (p) p.remove();
  if (!CH.log.length) CH.log.push({ who: 'bot', html: esc(chL('أهلاً بيك في تِكمو 👋 اسألني عن الطلب أو الدفع أو التوصيل، أو اختار من الأسئلة السريعة.', 'Welcome to Tekmoo 👋 Ask about ordering, payment or delivery, or pick a quick question.')) });
  p = document.createElement('div'); p.id = 'chpanel'; p.setAttribute('role', 'dialog'); p.setAttribute('dir', LANG === 'en' ? 'ltr' : 'rtl');
  p.innerHTML = `<div class="chh"><b>${esc(chL('مساعد تِكمو', 'Tekmoo assistant'))}</b><button onclick="chClose()" aria-label="close">✕</button></div><div id="chlog"></div><div class="chq">${chChips()}</div>
  ${CH.ai ? `<div class="chw">${esc(chL('ردود آلية بالذكاء الاصطناعي عن طريق Groq. بيتبعت سؤالك وآخر رسايل المحادثة بس. متكتبش كلمات سر أو أرقام تليفون أو بيانات دفع أو أرقام طلبات.', 'AI replies via Groq. Only your question and the recent messages are sent. Do not enter passwords, phone numbers, payment details or order numbers.'))} <a href="/privacy" target="_blank" rel="noopener">${esc(chL('التفاصيل', 'Details'))}</a></div>` : ''}
  <div class="chf"><input id="chin" maxlength="200" autocomplete="off" placeholder="${esc(chL('اكتب سؤالك...', 'Type your question...'))}" onkeydown="if(event.key==='Enter')chSend()"><button class="chs" onclick="chSend()" aria-label="send">➤</button></div>
  <a class="chp" href="${chWa(CH.last)}" target="_blank" rel="noopener" onclick="this.href=chWa(CH.last)">${esc(chL('كلّم حد على واتساب', 'Talk to a person on WhatsApp'))}</a>`;
  document.body.appendChild(p); chPaint(); const b = $('#chbtn'); if (b) b.classList.add('on');
}
function chClose() { CH.open = false; const p = $('#chpanel'); if (p) p.remove(); const b = $('#chbtn'); if (b) b.classList.remove('on'); }
function chToggle() { CH.open ? chClose() : chOpen(); }
(function chInit() { const b = document.createElement('button'); b.id = 'chbtn'; b.setAttribute('aria-label', chL('مساعدة', 'Help')); b.onclick = chToggle; b.innerHTML = '<svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12a8 8 0 0 1-11.6 7.1L4 20l1-4.6A8 8 0 1 1 21 12z"/><path d="M8.5 11h7M8.5 14h4.5"/></svg>'; document.body.appendChild(b); })();
async function chAdminPanel() {
  const app = $('#app'); if (!app || view !== 'admin') return; await chLoad(); const r = await api('/api/chat'); CH.faq = r.faq;
  const d = document.createElement('div'); d.className = 'panel'; d.innerHTML = `<h2>ردود الشات التلقائي</h2><div id="chm"></div><p class="small">عدّل الإجابات اللي العميل بيشوفها في الشات. لو فضيت خانة بيرجع الرد الافتراضي.</p>` +
    CH.faq.map(f => `<label>${esc(f.q)}</label><textarea id="cha_${f.id}" rows="3">${esc(f.a)}</textarea>`).join('') + `<div class="row"><button class="btn" onclick="chSave()">حفظ الردود</button></div>`; app.appendChild(d);
  try { const sr = await api('/api/shipping'); const e = document.createElement('div'); e.className = 'panel'; e.innerHTML = `<h2>مصاريف الشحن حسب المحافظة</h2><div id="shm"></div>` + sr.tiers.map(t => `<label>${esc(t.areas.join('، '))}</label><input id="shf_${t.id}" inputmode="numeric" value="${t.fee}">`).join('') + ['SA', 'AE', 'IQ', 'OM'].map(c => `<h3 style="margin:16px 0 4px">مناطق الشحن - ${CNT[c].ar} (${CNT[c].sym})</h3><p class="small">أضف المناطق وسعر الشحن لكل منطقة. لو مفيش مناطق الطلب لـ${CNT[c].ar} مش هيتم.</p><div id="rg_${c}">${((sr.countries[c] || {}).regions || []).map(r => rgRow(r.n, r.fee)).join('')}</div><button type="button" class="btn ghost" onclick="rgAdd('${c}')">+ إضافة منطقة</button>`).join('') + `<div class="row"><button class="btn" onclick="shSave()">حفظ الشحن</button></div>`; app.appendChild(e); } catch {}
  try { await promoPanel(app); } catch {}
}
async function chSave() { try { const a = {}; CH.faq.forEach(f => { a[f.id] = ($('#cha_' + f.id) || {}).value || ''; }); const r = await api('/api/chat', 'PUT', { answers: a }); CH.faq = r.faq; $('#chm').innerHTML = msg('اتحفظت الردود ✓', 'ok'); } catch (e) { $('#chm').innerHTML = msg(e.message); } }

const rgRow = (n = '', fee = '') => `<div class="rgr" style="display:flex;gap:6px;margin:6px 0"><input class="rgn" placeholder="اسم المنطقة" value="${esc(n)}" style="flex:2"><input class="rgf" inputmode="decimal" placeholder="سعر الشحن" value="${esc(fee)}" style="flex:1"><button type="button" class="rm" onclick="this.parentNode.remove()" aria-label="حذف">✕</button></div>`;
function rgAdd(c) { $('#rg_' + c).insertAdjacentHTML('beforeend', rgRow()); }
async function shSave() { try { const f = {}; ['a', 'b', 'c'].forEach(k => { f[k] = $('#shf_' + k).value; }); const cs = {}; ['SA', 'AE', 'IQ', 'OM'].forEach(c => { cs[c] = [...document.querySelectorAll('#rg_' + c + ' .rgr')].map(r => ({ n: r.querySelector('.rgn').value, fee: r.querySelector('.rgf').value })); }); const r = await api('/api/shipping', 'PUT', { fees: f, regions: cs }); SHIP = r.tiers; SHIPC = r.countries; $('#shm').innerHTML = msg('اتحفظ الشحن ✓', 'ok'); } catch (e) { $('#shm').innerHTML = msg(e.message); } }

async function delOrder(id) { if (!confirm('متأكد إنك عايز تمسح الطلب #' + id + ' نهائي؟ مش هينفع ترجعه.')) return; try { await api('/api/orders/' + id, 'DELETE'); flash = msg('اتمسح الطلب ✓', 'ok'); go('admin'); } catch (e) { alert(e.message); } }

const PK = { truck: { i: 'truck', a: 'توصيل سريع', e: 'Fast delivery' }, cash: { i: 'cash', a: 'الدفع عند الاستلام', e: 'Cash on delivery' }, shield: { i: 'shield', a: 'جودة مضمونة', e: 'Quality' } };
async function perkBody(k) {
  if (k === 'cash') return chL('ادفع نقدًا للمندوب وقت ما تستلم طلبك. مفيش دفع أونلاين ومش محتاج كارت.', 'Pay in cash to the courier when you receive your order. No online payment and no card needed.');
  if (k === 'shield') return chL('بنختار منتجاتنا بعناية. لو عندك سؤال عن أي منتج، كلّمنا على واتساب من القائمة.', 'We pick our products with care. Have a question about a product? Message us on WhatsApp from the menu.');
  try { if (!SHIPC) { const r = await api('/api/shipping'); SHIP = r.tiers; SHIPC = r.countries; FREE = r.freeShip; } } catch { return chL('مصاريف الشحن بتظهر في السلة حسب منطقتك.', 'Shipping fees are shown in your cart based on your area.'); }
  const fees = (COUNTRY === 'EG' ? (SHIP || []).map(t => +t.fee) : ((SHIPC[COUNTRY] || {}).regions || []).map(r => +r.fee)).filter(n => n >= 0 && isFinite(n)), s = sym(), c = cnm(COUNTRY);
  if (!fees.length) return chL(`الشحن إلى ${c}: المصاريف بتظهر في السلة حسب منطقتك.`, `Shipping to ${c}: the fee is shown in your cart based on your area.`);
  const lo = Math.min(...fees), hi = Math.max(...fees), r = lo === hi ? `${money(lo)} ${s}` : chL(`${money(lo)} لـ ${money(hi)} ${s}`, `${money(lo)} to ${money(hi)} ${s}`);
  return chL(`الشحن إلى ${c}: مصاريف الشحن حسب ${COUNTRY === 'EG' ? 'المحافظة' : 'المنطقة'}، من ${r}. بتختار منطقتك في السلة وبتشوف المصاريف بالظبط قبل ما تأكد الطلب.`, `Shipping to ${c}: the fee depends on your ${COUNTRY === 'EG' ? 'governorate' : 'region'}, ${r}. Pick your area in the cart and you see the exact fee before you confirm.`);
}
async function perkOpen(k, el) {
  const ic0 = el && el.querySelector('i'); if (ic0) { ic0.classList.remove('pkpp'); void ic0.offsetWidth; ic0.classList.add('pkpp'); }
  perkClose(); const o = document.createElement('div'); o.id = 'pksh'; o.className = 'pksh'; o.setAttribute('dir', LANG === 'en' ? 'ltr' : 'rtl');
  o.innerHTML = `<div class="pkbg" onclick="perkClose()"></div><div class="pkc" role="dialog" aria-modal="true" aria-label="${chL(PK[k].a, PK[k].e)}"><span class="pkg"></span><div class="pkh"><i>${ic(PK[k].i, 28)}</i><h3>${chL(PK[k].a, PK[k].e)}</h3></div><p id="pkt" class="pkp">…</p><button class="btn wide" onclick="perkClose()">${chL('تمام', 'Got it')}</button></div>`;
  document.body.appendChild(o); document.addEventListener('keydown', perkEsc);
  const t = await perkBody(k); const p = $('#pkt'); if (p) p.textContent = t;
}
function perkEsc(e) { if (e.key === 'Escape') perkClose(); }
function perkClose() { const o = $('#pksh'); if (o) o.remove(); document.removeEventListener('keydown', perkEsc); }

let cardBusy = false;
function cardTap(e, el, id) {
  if (cardBusy) return; cardBusy = true;
  const r = el.getBoundingClientRect(), x = (e.clientX || r.left + r.width / 2) - r.left, y = (e.clientY || r.top + r.height / 2) - r.top, d = Math.max(r.width, r.height) * 1.6;
  const s = document.createElement('span'); s.className = 'rip'; s.style.cssText = `width:${d}px;height:${d}px;left:${x - d / 2}px;top:${y - d / 2}px`;
  el.classList.add('tap'); el.appendChild(s);
  setTimeout(() => { cardBusy = false; el.classList.remove('tap'); s.remove(); openProd(id); }, matchMedia('(prefers-reduced-motion:reduce)').matches ? 0 : 260);
}
if ('serviceWorker' in navigator) addEventListener('load', () => navigator.serviceWorker.register('/sw.js').catch(() => {}));

/* show-password eye on every password field */
(function () {
  const EYE = '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="#6b7280" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M1.5 12S5.5 5 12 5s10.5 7 10.5 7-4 7-10.5 7S1.5 12 1.5 12z"/><circle cx="12" cy="12" r="3"/></svg>', OFF = '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="#6d5efc" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M1.5 12S5.5 5 12 5s10.5 7 10.5 7-4 7-10.5 7S1.5 12 1.5 12z"/><circle cx="12" cy="12" r="3"/><path d="M3 3l18 18"/></svg>';
  function wrap(i) { if (i.dataset.eye) return; i.dataset.eye = '1'; const w = document.createElement('div'); w.className = 'pwwrap'; i.parentNode.insertBefore(w, i); w.appendChild(i); const b = document.createElement('button'); b.type = 'button'; b.className = 'pweye'; b.setAttribute('aria-label', 'إظهار كلمة المرور'); b.innerHTML = EYE; b.onclick = () => { const sh = i.type === 'password'; i.type = sh ? 'text' : 'password'; b.innerHTML = sh ? OFF : EYE; b.setAttribute('aria-label', sh ? 'إخفاء كلمة المرور' : 'إظهار كلمة المرور'); }; w.appendChild(b); }
  function scan() { document.querySelectorAll('input[type=password]').forEach(wrap); }
  new MutationObserver(scan).observe(document.documentElement, { childList: true, subtree: true }); scan();
})();

function settingsView(f) {
  if (!me) return goR('login');
  $('#app').innerHTML = f + `<h2 style="margin:6px 0 14px;font-weight:800">${me.role === 'admin' ? 'الإعدادات' : 'حسابي وإعدادات الحماية'}</h2><div id="m"></div>` + (me.role === 'customer' ? (pushCard(true) || pushOffCard()) : '') + `
  <div class="panel"><h2>${me.hasPass ? 'تغيير الباسورد' : 'اعمل باسورد لحسابك'}</h2><div id="pm"></div>${me.hasPass ? '<label>الباسورد الحالي</label><input id="op" type="password" autocomplete="current-password">' : '<p class="small">حسابك داخل بجوجل. لو عايز باسورد كمان كخطة بديلة، حدده من هنا، وبعدها تقدر تفعّل البصمة.</p>'}<label>${me.hasPass ? 'الباسورد الجديد' : 'الباسورد'}</label><input id="np" type="password" autocomplete="new-password"><button class="btn wide" onclick="chPw()">${me.hasPass ? 'حفظ الباسورد الجديد' : 'حفظ الباسورد'}</button></div>
  ${me.role === 'customer' ? `<div class="panel"><h2>الدخول بجوجل</h2>${me.google ? `<p class="small">حسابك مربوط بجوجل${me.email ? ' (' + esc(me.email) + ')' : ''}. تقدر تدخل بيه بضغطة من غير باسورد.</p>${me.hasPass ? '<button class="btn wide gray" onclick="gUnlink()">افصل الربط</button>' : '<p class="small">اعمل باسورد الأول لو عايز تفصل الربط.</p>'}` : `<p class="small">اربط حسابك بجوجل عشان تدخل بعد كده بضغطة واحدة من غير باسورد.</p><a class="gbtn" href="/api/auth/google?mode=link">${GSVG}<span>اربط حساب جوجل</span></a>`}</div>` : ''}`;
  return Promise.resolve();
}
function gnewView(f) {
  $('#app').innerHTML = `<div class="panel narrow"><div class="ai">${WM('big')}</div><h2>فاضل خطوة واحدة</h2><p class="small" style="margin-top:-8px">حساب جوجل جاهز. محتاجين الدولة ورقم الموبايل عشان نوصّلك الطلب.</p>${f}<div id="m"></div><label>الدولة</label><select id="cn" onchange="regCountry(this.value)">${cOpts(COUNTRY)}</select><label>رقم الموبايل</label><input id="ph" inputmode="tel" autocomplete="tel" dir="ltr" style="text-align:right" placeholder="${COUNTRY === 'EG' ? '01xxxxxxxxx' : '+9665xxxxxxxx'}"><button class="btn wide" onclick="gDone()">كمّل الحساب</button><div class="alt"><a onclick="go('login')">رجوع لتسجيل الدخول</a></div></div>`;
}
async function gDone() {
  const btn = document.querySelector('.panel.narrow .btn.wide'), ph = ($('#ph') || {}).value || '', cn = ($('#cn') || {}).value || COUNTRY;
  if (!ph.trim()) { $('#m').innerHTML = msg('اكتب رقم الموبايل'); return; }
  if (btn) { if (btn.disabled) return; btn.disabled = true; }
  try { const r = await api('/api/google/complete', 'POST', { country: cn, phone: ph }); await afterLogin(r.user); }
  catch (e) { $('#m').innerHTML = msg(e.message); if (btn) btn.disabled = false; }
}
async function gUnlink() {
  if (!confirm('تفصل حساب جوجل عن حسابك؟ هتقدر تدخل بالباسورد بس.')) return;
  try { await api('/api/google/unlink', 'POST', {}); me = (await api('/api/me')).user; flash = msg('تم فصل جوجل ✓', 'ok'); go('settings'); }
  catch (e) { $('#m').innerHTML = msg(e.message); }
}
function pkPromo() {
  if (!me || me.role !== 'customer' || document.getElementById('pkpromo')) return;
  try { if (localStorage.getItem('pkNo_' + me.id)) return; } catch {}
  const o = document.createElement('div'); o.id = 'pkpromo'; o.className = 'lb pop';
  o.innerHTML = `<div class="popc" role="dialog" aria-label="حماية الحساب"><button class="popx" aria-label="إغلاق">✕</button><div class="popi">${ic('lock', 30)}</div><h3>أمّن حسابك بخطوة واحدة</h3><p>فعّل الـ Passkey: تدخل حسابك بعد الباسورد ببصمتك أو PIN جهازك. بياخد ثواني.</p><button class="btn wide" id="pkgo">فعّل الآن</button><button class="btn wide gray" id="pklater" style="margin-top:8px">مش دلوقتي</button><div class="alt"><a id="pkno">مش عايز الخاصية دي</a></div></div>`;
  const close = () => { o.remove(); setTimeout(showAnn, 300); };
  o.querySelector('.popx').onclick = close; o.querySelector('#pklater').onclick = close;
  o.querySelector('#pkno').onclick = () => { try { localStorage.setItem('pkNo_' + me.id, '1'); } catch {} close(); };
  o.querySelector('#pkgo').onclick = () => { o.remove(); go('settings'); };
  document.body.appendChild(o);
}
async function showAnn() {
  if (!me || me.role !== 'customer' || document.querySelector('.pop')) return;
  let r; try { r = await api('/api/announcements'); } catch { return; }
  let seen = []; try { seen = JSON.parse(localStorage.getItem('ann_' + me.id) || '[]'); } catch {}
  const it = (r.items || []).filter(x => x.on && !seen.includes(x.id))[0]; if (!it) return;
  const o = document.createElement('div'); o.className = 'lb pop';
  o.innerHTML = `<div class="popc" role="dialog" aria-label="إعلان"><button class="popx" aria-label="إغلاق">✕</button>${it.image ? `<img class="popimg" src="${esc(it.image)}" alt="">` : ''}${it.title ? `<h3>${esc(it.title)}</h3>` : ''}${it.text ? `<p>${esc(it.text).replace(/\n/g, '<br>')}</p>` : ''}</div>`;
  const close = () => { o.remove(); seen.push(it.id); try { localStorage.setItem('ann_' + me.id, JSON.stringify(seen.slice(-50))); } catch {} setTimeout(showAnn, 300); };
  o.querySelector('.popx').onclick = close; o.onclick = e => { if (e.target === o) close(); };
  document.body.appendChild(o);
}
let annImg = '';
async function annList() { const b = $('#annl'); if (!b) return; let r; try { r = await api('/api/announcements'); } catch { return; } b.innerHTML = (r.items || []).map(x => `<div class="pr" style="grid-template-columns:1fr auto"><div><b>${esc(x.title || x.text.slice(0, 30) || 'إعلان بصورة')}</b><div class="sm">${x.on ? 'ظاهر للعملاء' : 'متوقف'}${x.image ? ' • بصورة' : ''}</div></div><div class="row"><button class="btn gray" onclick="annToggle(${x.id},${!x.on})">${x.on ? 'إيقاف' : 'تشغيل'}</button><button class="btn red" onclick="annDel(${x.id})">حذف</button></div></div>`).join('') || '<div class="empty">مفيش إعلانات.</div>'; }
async function annAdd() { try { await api('/api/announcements', 'POST', { title: $('#at').value, text: $('#ax').value, image: annImg }); annImg = ''; $('#at').value = ''; $('#ax').value = ''; $('#anf').value = ''; $('#anm').innerHTML = msg('اتضاف الإعلان ✓ وبيظهر للعملاء المسجلين بس', 'ok'); annList(); } catch (e) { $('#anm').innerHTML = msg(e.message); } }
async function annToggle(id, on) { try { await api('/api/announcements/' + id, 'PUT', { on }); annList(); } catch (e) { alert(e.message); } }
async function annDel(id) { if (!confirm('تحذف الإعلان؟')) return; try { await api('/api/announcements/' + id, 'DELETE'); annList(); } catch (e) { alert(e.message); } }
async function annFile(inp) { const f = inp.files[0]; if (!f) return; try { annImg = await readFile(f, 1200); $('#anm').innerHTML = msg('الصورة جاهزة، دوس إضافة', 'ok'); } catch { alert('صورة غير صالحة'); } }

/* top news-ticker strip: welcome + adhkar and salawat */
window.tkBuild = function (extra, keep) {
  const base = ['أهلاً بكم في متجر تِكمو', 'سبحان الله وبحمده، سبحان الله العظيم', 'اللهم صلِّ وسلِّم على نبينا محمد ﷺ', 'أستغفر الله العظيم وأتوب إليه', 'لا إله إلا الله وحده لا شريك له، له الملك وله الحمد وهو على كل شيء قدير', 'لا حول ولا قوة إلا بالله', 'اللهم صلِّ على محمد وعلى آل محمد', 'سبحان الله، والحمد لله، ولا إله إلا الله، والله أكبر', 'حسبي الله لا إله إلا هو عليه توكلت وهو رب العرش العظيم', 'اللهم إنك عفوٌّ تحب العفو فاعف عنا', 'لا إله إلا أنت سبحانك إني كنت من الظالمين', 'ربنا آتنا في الدنيا حسنة وفي الآخرة حسنة وقنا عذاب النار'];
  const items = (extra || []).filter(Boolean).concat(keep === false && extra && extra.length ? [] : base);
  const t = document.getElementById('tkt'); if (!t) return;
  const seg = items.map((x, i) => `<span class="tki${i ? '' : ' w'}">${x}</span>`).join('<span class="tks">✦</span>') + '<span class="tks">✦</span>';
  t.innerHTML = `<div class="tkg">${seg}</div><div class="tkg" aria-hidden="true">${seg}</div>`;
  const fit = () => { const g = t.firstChild.getBoundingClientRect().width; t.style.setProperty('--g', g + 'px'); t.style.animationDuration = Math.round(g / 45) + 's'; };
  fit(); if (document.fonts && document.fonts.ready) document.fonts.ready.then(fit);
};
tkBuild(); fetch('/api/ticker').then(r => r.json()).then(t => tkBuild(t.items, t.keepDefault)).catch(() => {});

paintFlags();

// فحص نسخة المتجر: لو نزلت نسخة كود أحدث بيظهر نفس الـpill اللي تحت (رسالة واحدة بس)
(() => {
  const m = ((document.querySelector('script[src*="app.js"]') || {}).src || '').match(/[?&]v=(\d+)/); if (!m) return; const RUNV = m[1];
  const chk = async () => { try { const r = await fetch('/?_=' + Date.now(), { cache: 'no-store' }); if (!r.ok) return; const t = await r.text(), n = t.match(/app\.js\?v=(\d+)/); if (n && n[1] !== RUNV) livePill(true); } catch {} };
  setInterval(chk, 120000); document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') chk(); }); addEventListener('online', chk); window.__chkUpd = chk;
})();

// عدّاد المشاهدات الفريدة (للأدمن بس): كل زائر بيتحسب مرة واحدة لكل منتج
function trackView(id) {
  try {
    if (me && me.role === 'admin') return;
    let vid = localStorage.getItem('vid');
    if (!vid) { vid = (window.crypto && crypto.randomUUID ? crypto.randomUUID() : String(Math.random()).slice(2) + Date.now()).replace(/[^A-Za-z0-9_-]/g, ''); while (vid.length < 16) vid += 'x'; localStorage.setItem('vid', vid); }
    const seen = JSON.parse(localStorage.getItem('vseen') || '[]'); if (seen.includes(id)) return;
    fetch('/api/view', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ pid: id, vid }), keepalive: true }).then(r => { if (r.ok) { seen.push(id); localStorage.setItem('vseen', JSON.stringify(seen.slice(-500))); } }).catch(() => {});
  } catch {}
}
let VIEWS = null, VIEWS_AT = 0, vwT = 0;
const EYE = '<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/></svg>';
async function paintViews() {
  if (!me || me.role !== 'admin') return;
  if (!VIEWS || Date.now() - VIEWS_AT > 20000) { try { const r = await api('/api/views'); VIEWS = r.views || {}; VIEWS_AT = Date.now(); } catch { return; } }
  document.querySelectorAll('.card[data-id]').forEach(c => { if (c.querySelector('.vw')) return; const s = document.createElement('span'); s.className = 'vw'; s.title = 'مشاهدات فريدة (للأدمن فقط)'; s.innerHTML = EYE + ' ' + (VIEWS[c.dataset.id] || 0); (c.querySelector('.img') || c).appendChild(s); });
  const pv = document.getElementById('pvw'); if (pv && !pv.firstChild) pv.innerHTML = '<span class="vw2">' + EYE + ' ' + (VIEWS[pv.dataset.id] || 0) + ' مشاهدة فريدة (للأدمن بس)</span>';
}
new MutationObserver(() => { clearTimeout(vwT); vwT = setTimeout(() => { paintViews().catch(() => {}); }, 150); }).observe(document.body, { childList: true, subtree: true });

function shareHtml(p) { const u = location.origin + '/p/' + p.id, t = p.name + ' - تِكمو'; return `<div class="shr"><span>شارك المنتج</span><a target="_blank" rel="noopener" href="https://wa.me/?text=${encodeURIComponent(t + '\n' + u)}">واتساب</a><a target="_blank" rel="noopener" href="https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(u)}">فيسبوك</a><button type="button" onclick="shareCopy(${p.id},this)">نسخ اللينك</button></div>`; }
async function shareCopy(id, b) { const p = products.find(x => x.id === id), u = location.origin + '/p/' + id; try { if (navigator.share) { await navigator.share({ title: p.name, url: u }); return; } await navigator.clipboard.writeText(u); b.textContent = 'اتنسخ ✓'; setTimeout(() => b.textContent = 'نسخ اللينك', 1800); } catch { const i = document.createElement('input'); i.value = u; document.body.appendChild(i); i.select(); try { document.execCommand('copy'); b.textContent = 'اتنسخ ✓'; } catch {} i.remove(); } }
function relHtml(p) { const top = c => (CATN[c] && CATN[c].parent) || c; let l = products.filter(x => x.id !== p.id && vis(x) && x.stock > 0 && p.cat && x.cat === p.cat); if (l.length < 4 && p.cat) l = l.concat(products.filter(x => x.id !== p.id && vis(x) && x.stock > 0 && x.cat && x.cat !== p.cat && top(x.cat) === top(p.cat))); l = l.slice(0, 4); return l.length ? `<h3 class="relh">منتجات مشابهة</h3><div class="grid rel">${l.map(cardHtml).join('')}</div>` : ''; }
const ordConf = o => { const t = ['أهلاً، دي تفاصيل طلبي رقم #' + o.id, 'الاسم: ' + o.name, o.items.map(i => '- ' + i.name + ' × ' + i.qty).join('\n'), 'الإجمالي: ' + money(o.total, SYMC[o.sym]) + ' ' + (o.sym || 'ج.م') + (o.shipping ? ' (شامل شحن ' + money(o.shipping, SYMC[o.sym]) + ')' : ''), 'العنوان: ' + o.address, 'التليفون: ' + o.phone, 'الدفع عند الاستلام'].join('\n'); return waNum() ? `<a class="btn wide ghost wab" style="margin-top:8px" target="_blank" rel="noopener" href="https://wa.me/${waNum()}?text=${encodeURIComponent(t)}">${ic('spark', 16)} ابعت تأكيد الطلب على واتساب</a>` : ''; };

const FSC = ['EG', 'SA', 'AE', 'IQ', 'OM'];
async function promoPanel(app) {
  const sr = await api('/api/shipping'), { coupons } = await api('/api/coupons'); FREE = sr.freeShip;
  const e = document.createElement('div'); e.className = 'panel'; e.id = 'promo';
  e.innerHTML = `<h2>الشحن المجاني</h2><p class="small">شغّله للدولة اللي تحبها وحدد أقل قيمة طلب (بعملة الدولة). مقفول افتراضيًا.</p><div id="fsm"></div>` + FSC.map(c => { const f = FREE[c] || {}; return `<div class="rgr" style="display:flex;gap:8px;align-items:center;margin:8px 0"><label style="flex:1;margin:0;display:flex;align-items:center;gap:8px;font-weight:700"><input type="checkbox" style="width:auto;margin:0;flex:none" id="fso_${c}" ${f.on ? 'checked' : ''}> ${CNT[c].ar}</label><input id="fsm_${c}" inputmode="decimal" placeholder="أقل طلب (${CNT[c].sym})" value="${f.min || ''}" style="flex:1;margin:0"></div>`; }).join('') + `<div class="row"><button class="btn" onclick="fsSave()">حفظ الشحن المجاني</button></div>
  <h2 style="margin-top:22px">أكواد الخصم</h2><div id="cpmsg"></div><div id="cplist">${cpList(coupons)}</div>
  <h3 style="margin:14px 0 4px">كود جديد</h3><input id="nc_code" dir="ltr" placeholder="الكود (إنجليزي أو أرقام) مثال: WELCOME10" autocapitalize="characters"><select id="nc_type"><option value="pct">نسبة %</option><option value="fix">مبلغ ثابت</option></select><input id="nc_val" inputmode="decimal" placeholder="قيمة الخصم (نسبة أو مبلغ)"><select id="nc_cn"><option value="ALL">كل الدول (للنسبة بس)</option>${FSC.map(c => `<option value="${c}">${CNT[c].ar} (${CNT[c].sym})</option>`).join('')}</select><input id="nc_min" inputmode="decimal" placeholder="أقل طلب (اختياري)"><input id="nc_max" inputmode="numeric" placeholder="أقصى عدد استخدامات (اختياري)"><label>تاريخ الانتهاء (اختياري)</label><input id="nc_exp" type="date"><p class="small">كل عميل يستخدم الكود مرة واحدة، وكود واحد للطلب.</p><div class="row"><button class="btn" onclick="cpAdd()">إضافة الكود</button></div>`;
  app.appendChild(e);
}
const cpList = l => l.length ? l.map(x => `<div style="display:flex;gap:10px;align-items:center;justify-content:space-between;padding:10px 0;border-bottom:1px solid rgba(124,108,255,.15)"><div style="min-width:0"><b dir="ltr">${esc(x.code)}</b><div class="sm">${x.type === 'pct' ? x.value + '%' : x.value + ' ' + CNT[x.country].sym}${x.country !== 'ALL' ? ' • ' + CNT[x.country].ar : ''}${x.min ? ' • أقل طلب ' + x.min : ''} • استُخدم ${x.used || 0}${x.maxUses ? '/' + x.maxUses : ''}${x.exp ? ' • لحد ' + esc(x.exp) : ''}${x.on ? '' : ' • <b style="color:#e8523f">موقوف</b>'}</div></div><div style="display:flex;gap:6px;flex:none"><button class="btn ghost" style="width:auto;margin:0;padding:8px 12px" onclick="cpTog('${esc(x.code)}',${!x.on})">${x.on ? 'إيقاف' : 'تشغيل'}</button><button class="rm" onclick="cpDel('${esc(x.code)}')">${ic('trash', 14)} حذف</button></div></div>`).join('') : '<p class="small">مفيش أكواد لسه.</p>';
async function fsSave() { try { const cfg = {}; FSC.forEach(c => { cfg[c] = { on: $('#fso_' + c).checked, min: ad($('#fsm_' + c).value || '0') }; }); const r = await api('/api/freeship', 'PUT', { cfg }); FREE = r.freeShip; $('#fsm').innerHTML = msg('اتحفظ ✓', 'ok'); } catch (e) { $('#fsm').innerHTML = msg(e.message); } }
const cpUp = r => { $('#cplist').innerHTML = cpList(r.coupons); };
async function cpAdd() { try { const r = await api('/api/coupons', 'POST', { code: $('#nc_code').value, type: $('#nc_type').value, value: ad($('#nc_val').value), country: $('#nc_cn').value, min: ad($('#nc_min').value || '0'), maxUses: ad($('#nc_max').value || '0'), exp: $('#nc_exp').value }); cpUp(r); ['nc_code', 'nc_val', 'nc_min', 'nc_max', 'nc_exp'].forEach(k => $('#' + k).value = ''); $('#cpmsg').innerHTML = msg('اتضاف الكود ✓', 'ok'); } catch (e) { $('#cpmsg').innerHTML = msg(e.message); } }
async function cpTog(code, on) { try { cpUp(await api('/api/coupons/' + encodeURIComponent(code), 'PUT', { on })); } catch (e) { $('#cpmsg').innerHTML = msg(e.message); } }
async function cpDel(code) { if (!confirm('تمسح الكود ' + code + '؟')) return; try { cpUp(await api('/api/coupons/' + encodeURIComponent(code), 'DELETE')); } catch (e) { $('#cpmsg').innerHTML = msg(e.message); } }

const ADM_SECS = [
  { id: 'orders', t: 'الطلبات', i: 'box', m: ['الطلبات ('] },
  { id: 'prods', t: 'المنتجات', i: 'bag', m: ['المنتجات ('] },
  { id: 'add', t: 'إضافة منتج', i: 'plus', m: ['إضافة منتج', 'تعديل منتج'] },
  { id: 'cust', t: 'العملاء', i: 'user', m: ['العملاء المسجلين', 'المنتجات المفضّلة'] },
  { id: 'ship', t: 'الشحن والخصومات', i: 'truck', m: ['مصاريف الشحن', 'الشحن المجاني'] },
  { id: 'mkt', t: 'العروض والتواصل', i: 'spark', m: ['شرائح العروض', 'إعلانات للعملاء', 'شريط الأخبار', 'ردود الشات'] },
  { id: 'cmp', t: 'الشكاوى والاقتراحات', i: 'spark', m: ['الشكاوى والاقتراحات', 'الشكاوى'] },
  { id: 'set', t: 'الأمان والإشعارات', i: 'gear', m: ['حماية الأدمن', 'إشعارات الطلبات'] }
];
function admTiles() {
  const app = $('#app'); if (!app || view !== 'admin') return;
  const panels = [...app.querySelectorAll('.panel')];
  const sec = p => { const h = (p.querySelector('h2') || {}).textContent || ''; const t = h.trim(); const s = ADM_SECS.find(s => s.m.some(x => t.startsWith(x))); return s ? s.id : ''; };
  panels.forEach(p => { p.dataset.sec = sec(p); });
  if (editing && admSec !== 'add') { admSec = 'add'; if (histOn) { try { history.pushState({ v: 'admin', sec: 'add' }, '', '/'); } catch {} } }
  const nNew = (window.ORD || []).filter(o => o.status === 'جديد').length;
  const tiles = `<div class="atiles" id="atiles">${ADM_SECS.map(s => `<button type="button" class="atile" onclick="admOpen('${s.id}')"><i>${ic(s.i, 28)}</i><b>${s.t}</b>${s.id === 'orders' && nNew ? `<em>${nNew} جديد</em>` : ''}${s.id === 'cmp' && (window.CMPU || 0) ? `<em>${window.CMPU} جديد</em>` : ''}</button>`).join('')}</div><div id="aback" style="display:none"><button type="button" class="btn gray" onclick="admBack()">← رجوع للوحة التحكم</button><h2 id="atitle" style="margin:12px 0"></h2></div>`;
  const st = app.querySelector('.stats'); if (st && !$('#atiles')) st.insertAdjacentHTML('beforebegin', tiles);
  admOpen(admSec, true);
}
function admOpen(id, keep) {
  if (!keep && histOn && (id || '') !== admSec) { try { history.replaceState({ ...(history.state || { v: 'admin' }), sec: admSec, y: Math.round(scrollY) }, ''); history.pushState({ v: 'admin', sec: id || '' }, '', '/'); } catch {} }
  admSec = id || ''; const app = $('#app'); if (!app) return;
  app.querySelectorAll('.panel[data-sec]').forEach(p => { p.style.display = admSec && p.dataset.sec === admSec ? '' : 'none'; });
  const adm = app.querySelector('.adm'); if (adm) adm.style.display = admSec ? '' : 'none';
  const T = $('#atiles'), B = $('#aback'), S = app.querySelector('.stats'); if (T) T.style.display = admSec ? 'none' : ''; if (B) B.style.display = admSec ? '' : 'none'; if (S) S.style.display = admSec ? 'none' : '';
  const s = ADM_SECS.find(x => x.id === admSec); const tt = $('#atitle'); if (tt) tt.textContent = s ? s.t : '';
  if (!keep) scrollTo(0, 0);
}

function admBack() { if (history.state && history.state.sec) history.back(); else admOpen(''); }
// lazy-load product images: only cards near the screen fetch their picture
const lazyIO = 'IntersectionObserver' in window ? new IntersectionObserver(es => es.forEach(en => { if (en.isIntersecting) { const el = en.target; lazyIO.unobserve(el); if (el.dataset.bg) { el.style.backgroundImage = "url('" + el.dataset.bg + "')"; el.removeAttribute('data-bg'); } } }), { rootMargin: '250px 0px' }) : null;
function lazyBg() { document.querySelectorAll('[data-bg]').forEach(el => { if (!lazyIO) { el.style.backgroundImage = "url('" + el.dataset.bg + "')"; el.removeAttribute('data-bg'); } else lazyIO.observe(el); }); }
new MutationObserver(() => lazyBg()).observe(document.getElementById('app'), { childList: true, subtree: true });
// مفيش تدقيق إملائي في خانات الكتابة: بيمنع الخط الأحمر تحت الكلمات ومنع الكيبورد من إنه يقفل
let nsT = null;
function noSpellAll() { clearTimeout(nsT); nsT = setTimeout(() => { document.querySelectorAll('input,textarea').forEach(el => { if (el.getAttribute('spellcheck') !== 'false') { el.setAttribute('spellcheck', 'false'); el.setAttribute('autocorrect', 'off'); if (!el.hasAttribute('autocomplete')) el.setAttribute('autocomplete', 'off'); } }); }, 60); }
noSpellAll(); new MutationObserver(noSpellAll).observe(document.body, { childList: true, subtree: true });


let thumbBusy = false;
function mkThumb(u) { return new Promise((ok, no) => { const im = new Image(); im.onload = () => { const k = Math.min(1, 420 / Math.max(im.width, im.height)), c = document.createElement('canvas'); c.width = Math.max(1, Math.round(im.width * k)); c.height = Math.max(1, Math.round(im.height * k)); c.getContext('2d').drawImage(im, 0, 0, c.width, c.height); ok(c.toDataURL('image/jpeg', .72)); }; im.onerror = () => no(new Error('x')); im.src = u; }); }
async function ensureThumbs() {
  if (thumbBusy || !me || me.role !== 'admin') return; thumbBusy = true;
  try { for (const p of products.slice()) { if (!p.image || p.thumb || !p.image.startsWith('/img/')) continue; try { await api('/api/products/' + p.id + '/thumb', 'PUT', { thumb: await mkThumb(p.image) }); } catch (e) {} } } finally { thumbBusy = false; }
}
const pushOk = (force) => { try { return ('serviceWorker' in navigator && 'PushManager' in window && 'Notification' in window && Notification.permission !== 'denied' && Notification.permission !== 'granted' && (force || localStorage.getItem('pnSkip') !== '1')); } catch { return false; } };
const pushCard = (force) => pushOk(force) ? `<div class="panel" id="pnc"><h2>إشعارات الطلبات</h2><p class="small">فعّل الإشعارات وهتوصلك رسالة على موبايلك أول ما طلبك يتشحن أو يتسلم، وأول ما ينزل منتج جديد. مش هتوصلك رسايل دعاية.</p>${(isIOS() && !standalone()) ? '<p class="small">على الآيفون: دوس زرار المشاركة في سفاري، اختار «إضافة إلى الشاشة الرئيسية»، وافتح المتجر من الأيقونة اللي اتضافت، وبعدها فعّل الإشعارات من هنا.</p>' : ''}<div class="row"><button class="btn" onclick="pushEnable()">فعّل الإشعارات</button><button class="btn gray" onclick="pushSkip()">مش دلوقتي</button></div><div id="pnm"></div></div>` : '';
async function pushEnable() {
  const m = $('#pnm');
  try {
    const perm = await Notification.requestPermission();
    if (perm !== 'granted') { if (m) m.innerHTML = msg('لازم تدوس «سماح» عشان الإشعارات تشتغل. لو رفضت قبل كده، فعّلها من إعدادات الموقع في المتصفح.'); return; }
    const reg = await navigator.serviceWorker.ready, { key } = await (await fetch('/api/push/key-public')).json(); let sub = await reg.pushManager.getSubscription();
    if (!sub) sub = await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: u8(key) });
    await api('/api/push/csub', 'POST', { endpoint: sub.endpoint });
    const c = $('#pnc'); if (c) c.innerHTML = '<h2>إشعارات الطلبات</h2>' + msg('تم تفعيل الإشعارات ✓ هتوصلك رسالة أول ما طلبك يتشحن أو يتسلم.', 'ok');
  } catch (e) { if (m) m.innerHTML = msg('معرفتش أفعّل الإشعارات: ' + (e.message || 'المتصفح رفض')); }
}
function pushSkip() { try { localStorage.setItem('pnSkip', '1'); } catch {} const c = $('#pnc'); if (c) c.remove(); }
const pushOffCard = () => { try { return (me && me.role === 'customer' && 'Notification' in window && Notification.permission === 'granted') ? `<div class="panel" id="pno"><h2>إشعارات الطلبات</h2><p class="small">الإشعارات مفعّلة على الجهاز ده. هتوصلك رسالة أول ما طلبك يتشحن أو يتسلم.</p><button class="btn gray" onclick="pushDisable()">إيقاف الإشعارات على الجهاز ده</button><div id="pnm"></div></div>` : ''; } catch { return ''; } };
async function pushDisable() {
  try { const reg = await navigator.serviceWorker.ready, sub = await reg.pushManager.getSubscription(); if (sub) { await api('/api/push/cunsub', 'POST', { endpoint: sub.endpoint }); await sub.unsubscribe(); } const c = $('#pno'); if (c) c.innerHTML = '<h2>إشعارات الطلبات</h2>' + msg('اتوقفت الإشعارات على الجهاز ده.', 'ok'); } catch (e) { const m = $('#pnm'); if (m) m.innerHTML = msg('معرفتش أوقفها: ' + (e.message || '')); }
}

let ADM = { c: [], s: [], g: {} };
const PRE_C = ['أسود', 'أبيض', 'رمادي', 'كحلي', 'أزرق', 'سماوي', 'أحمر', 'عنابي', 'وردي', 'بنفسجي', 'أخضر', 'زيتي', 'أصفر', 'برتقالي', 'بني', 'بيج', 'كريمي', 'ذهبي', 'فضي', 'كاكي'];
const PRE_S = ['XS', 'S', 'M', 'L', 'XL', 'XXL', '3XL', 'مقاس واحد'], PRE_J = ['28', '29', '30', '31', '32', '33', '34', '36', '38', '40', '42', '44'], PRE_H = ['36', '37', '38', '39', '40', '41', '42', '43', '44', '45', '46'];
let ADMG = 'h';
function admVar() {
  const cl = $('#vcol'); if (!cl) return;
  const cx = ADM.c.filter(c => !PRE_C.includes(c.n)), chip = c => { const on = ADM.c.some(x => x.n === c.n), h = c.h || CLR[c.n] || '#ccc'; return `<button type="button" class="vc${on ? ' on' : ''}" data-n="${esc(c.n)}" onclick="admTogC(this.dataset.n)"><i style="background:${esc(h)}"></i>${esc(c.n)}</button>`; };
  cl.innerHTML = PRE_C.map(n => chip({ n })).join('') + cx.map(chip).join('');
  const dup = v => PRE_J.includes(v) && PRE_H.includes(v), sx = ADM.s.filter(x => !PRE_S.includes(x) && !PRE_J.includes(x) && !PRE_H.includes(x));
  const sc = (g) => x => `<button type="button" class="sz${ADM.s.includes(x) && (!dup(x) || ADM.g[x] === g) ? ' on' : ''}" data-v="${esc(x)}" data-g="${g}" onclick="admTogS(this.dataset.v,this.dataset.g)">${esc(x)}</button>`;
  $('#vsz').innerHTML = PRE_S.map(sc('c')).join('') + sx.map(sc('c')).join(''); $('#vsj').innerHTML = PRE_J.map(sc('j')).join(''); $('#vsh').innerHTML = PRE_H.map(sc('h')).join('');
}
function admTogC(n) { const i = ADM.c.findIndex(x => x.n === n); if (i >= 0) ADM.c.splice(i, 1); else ADM.c.push({ n }); admVar(); }
function admTogS(v, g) { const i = ADM.s.indexOf(v); if (i >= 0 && (!(PRE_J.includes(v) && PRE_H.includes(v)) || ADM.g[v] === g)) ADM.s.splice(i, 1); else { if (i < 0) ADM.s.push(v); ADM.g[v] = g; } admVar(); }
function admAddC() { const n = ($('#vcn').value || '').trim().replace(/\s+/g, ' ').slice(0, 30); if (!n) return; if (!ADM.c.some(x => x.n === n)) { const h = $('#vch').value; ADM.c.push(CLR[n] || PRE_C.includes(n) ? { n } : { n, h }); } $('#vcn').value = ''; admVar(); }
function admAddS() { const v = ($('#vsn').value || '').trim().replace(/\s+/g, ' ').slice(0, 12); if (!v) return; if (!ADM.s.includes(v)) ADM.s.push(v); $('#vsn').value = ''; admVar(); }
// ===== الشكاوى والاقتراحات: زرار العميل + النموذج + قسم الأدمن =====
let CMPST = { kind: 'شكوى', product: null, order: 0, phone: '' };
function cmpBox(orders) {
  const o = (orders || [])[0] || null;
  return `<div class="cmpq"><button type="button" class="cmpl" onclick="openComplaint({order:${o ? o.id : 0},phone:'${esc(o ? (o.phone || '') : '')}'})">${ic('spark', 16)}<span>عندك مشكلة في طلب؟ ابعتلنا شكوى</span></button></div>`;
}
function cmpProdLine(p) {
  return `<div class="cmpq cmpqp"><button type="button" class="cmpl" onclick="openComplaint({product:${p.id},kind:'اقتراح'})">${ic('spark', 15)}<span>لو عندك اقتراح أو شكوى قولنا</span></button></div>`;
}
function cmpPhone(v) { let x = String(v || '').replace(/[\s\-()]/g, '').replace(/[٠-٩]/g, d => '٠١٢٣٤٥٦٧٨٩'.indexOf(d)); if (x.startsWith('+20')) x = '0' + x.slice(3); else if (x.startsWith('0020')) x = '0' + x.slice(4); else if (x.startsWith('20') && x.length === 12) x = '0' + x.slice(2); return x; }
function openComplaint(opts) {
  const o = opts || {};
  CMPST = { kind: o.kind === 'اقتراح' ? 'اقتراح' : 'شكوى', product: o.product ? { id: o.product, name: (products.find(x => x.id === o.product) || {}).name || '' } : null, order: o.order || 0, phone: o.phone || '' };
  try { if (typeof menuOpen !== 'undefined' && menuOpen && typeof closeMenu === 'function') closeMenu(); } catch {}
  const old = document.getElementById('cmp'); if (old) old.remove();
  const d = document.createElement('div'); d.id = 'cmp'; d.className = 'cmpov';
  d.innerHTML = `<div class="cmpbg" onclick="cmpClose()"></div><div class="cmpw" role="dialog" aria-label="شكوى أو اقتراح">
    <div class="cmph"><b>عندك مشكلة أو اقتراح؟</b><button type="button" class="cmpx" onclick="cmpClose()" aria-label="إغلاق">✕</button></div>
    <div class="cmpk" id="cmpk"><button type="button" data-k="شكوى" onclick="cmpKind('شكوى')">شكوى</button><button type="button" data-k="اقتراح" onclick="cmpKind('اقتراح')">اقتراح</button></div>
    <p class="small" id="cmpnote" style="margin:2px 0 10px">اكتبلنا المشكلة وهنرجعلك على نفس الرقم. مش لازم تسجل دخول.</p>
    <div id="cmpat"></div>
    <div id="cmpm"></div>
    <label>الاسم</label><input id="cmpn" maxlength="60" value="${esc((me && me.username) || '')}" autocomplete="name"><div class="cerr" id="cmpe_n"></div>
    <label>رقم الموبايل</label><input id="cmpp" dir="ltr" inputmode="tel" maxlength="16" value="${esc(CMPST.phone || (me && me.phone) || '')}" autocomplete="tel"><div class="cerr" id="cmpe_p"></div>
    <div id="cmpof"><label>رقم الطلب (اختياري)</label><input id="cmpo" dir="ltr" inputmode="numeric" maxlength="10" value="${CMPST.order || ''}"><div class="cerr" id="cmpe_o"></div></div>
    <label id="cmpbl">المشكلة</label><textarea id="cmpb" rows="4" maxlength="800" placeholder="اكتب المشكلة بالتفصيل..."></textarea><div class="cerr" id="cmpe_b"></div>
    <button type="button" class="btn wide" id="cmps" onclick="cmpSend()">ابعت الشكوى</button>
  </div>`;
  document.body.appendChild(d); document.body.style.overflow = 'hidden';
  cmpSync();
  setTimeout(() => { const el = document.getElementById('cmpn'); if (el && !el.value) { try { el.focus(); } catch {} } }, 80);
}
function cmpSync() {
  const k = CMPST.kind, sug = k === 'اقتراح';
  document.querySelectorAll('#cmpk button').forEach(b => b.classList.toggle('on', b.dataset.k === k));
  const bl = document.getElementById('cmpbl'); if (bl) bl.textContent = sug ? 'الاقتراح' : 'المشكلة';
  const nt = document.getElementById('cmpnote'); if (nt) nt.textContent = sug ? 'اكتبلنا اقتراحك وهنرجعلك على نفس الرقم. مش لازم تسجل دخول.' : 'اكتبلنا المشكلة وهنرجعلك على نفس الرقم. مش لازم تسجل دخول.';
  const b = document.getElementById('cmpb'); if (b) b.placeholder = sug ? 'اكتب اقتراحك...' : 'اكتب المشكلة بالتفصيل...';
  const s = document.getElementById('cmps'); if (s && !s.disabled) s.textContent = sug ? 'ابعت الاقتراح' : 'ابعت الشكوى';
  const of = document.getElementById('cmpof'); if (of) of.style.display = sug ? 'none' : '';
  const at = document.getElementById('cmpat');
  if (at) at.innerHTML = CMPST.product ? `<div class="cmpat"><span>بخصوص: <b>${esc(CMPST.product.name)}</b></span><button type="button" onclick="cmpClearProd()" aria-label="شيل المنتج">✕</button></div>` : '';
}
function cmpKind(k) { CMPST.kind = k === 'اقتراح' ? 'اقتراح' : 'شكوى'; cmpSync(); }
function cmpClearProd() { CMPST.product = null; cmpSync(); }
function cmpClose() { const d = document.getElementById('cmp'); if (d) d.remove(); document.body.style.overflow = ''; }
function cmpErr(k, m) { const e = document.getElementById('cmpe_' + k); if (e) e.textContent = m || ''; }
async function cmpSend() {
  const sug = CMPST.kind === 'اقتراح';
  const n = (document.getElementById('cmpn').value || '').trim();
  const p = (document.getElementById('cmpp').value || '').trim();
  const oEl = document.getElementById('cmpo'); const o = sug || !oEl ? '' : (oEl.value || '').trim();
  const b = (document.getElementById('cmpb').value || '').trim();
  ['n', 'p', 'o', 'b'].forEach(k => cmpErr(k, ''));
  let bad = false;
  if (n.length < 3) { cmpErr('n', 'اكتب اسمك'); bad = true; }
  if (!/^01[0125]\d{8}$/.test(cmpPhone(p))) { cmpErr('p', 'اكتب رقم موبايل مصري صحيح زي 01012345678'); bad = true; }
  if (o && !/^\d+$/.test(o)) { cmpErr('o', 'رقم الطلب أرقام بس'); bad = true; }
  if (b.length < 10) { cmpErr('b', sug ? 'اكتب الاقتراح في سطرين على الأقل' : 'اكتب المشكلة في سطرين على الأقل'); bad = true; }
  if (bad) { const f = document.querySelector('.cerr:not(:empty)'); if (f) f.scrollIntoView({ block: 'center' }); return; }
  const btn = document.getElementById('cmps'); btn.disabled = true; btn.textContent = 'بيتبعت...';
  try {
    await api('/api/complaints', 'POST', { name: n, phone: p, order: o, message: b, kind: CMPST.kind, product: CMPST.product ? CMPST.product.id : 0 });
    const box = document.getElementById('cmpm');
    if (box) box.innerHTML = msg(sug ? 'وصلنا اقتراحك ✓ شكرًا ليك' : 'وصلتنا شكوتك ✓ هنرجعلك على ' + cmpPhone(p), 'ok');
    ['cmpn', 'cmpp', 'cmpo', 'cmpb'].forEach(id => { const el = document.getElementById(id); if (el) el.value = ''; });
    btn.style.display = 'none';
  } catch (e) {
    const box = document.getElementById('cmpm'); if (box) box.innerHTML = msg(e.message);
    btn.disabled = false; btn.textContent = sug ? 'ابعت الاقتراح' : 'ابعت الشكوى';
  }
}
function cmpPanel() {
  const l = window.CMP || [];
  return `<div class="panel"><h2>الشكاوى والاقتراحات (${l.length})</h2>` + (l.length ? l.map(c => {
    const known = (window.ORD || []).some(o => o.id === c.order);
    const ord = c.order ? (known ? `<a href="#" onclick="ordOpen(${c.order});return false">#${c.order}</a>` : `#${c.order}`) : '';
    const prod = c.product ? `<div class="small">بخصوص: <a href="/p/${c.product}" onclick="go('prod',${c.product});return false">${esc(c.productName || ('#' + c.product))}</a></div>` : '';
    const sug = c.kind === 'اقتراح';
    return `<div class="cprow${c.done ? ' done' : ''}"><div class="h"><b>${esc(c.name)}</b><em class="cpk ${sug ? 'sug' : 'cmp'}">${sug ? 'اقتراح' : 'شكوى'}</em>${c.done ? '' : '<em class="cpnew">جديد</em>'}<span class="small">${new Date(c.date).toLocaleString('ar-EG')}</span></div>
    <div class="small" dir="ltr" style="margin:2px 0 6px">${esc(c.phone)}${ord ? ' • ' + ord : ''}</div>
    ${prod}
    <div class="cpm">${esc(c.message)}</div>
    <button type="button" class="btn gray" onclick="cmpDone(${c.id},${c.done ? 0 : 1})">${c.done ? 'رجّعها غير مقروءة' : 'تم التعامل ✓'}</button></div>`;
  }).join('') : '<div class="empty">مفيش شكاوى أو اقتراحات لحد دلوقتي.</div>') + '</div>';
}
async function cmpDone(id, v) {
  try { await api('/api/complaints/' + id, 'PUT', { done: !!v }); admSec = 'cmp'; go('admin'); } catch (e) { alert(e.message); }
  }
