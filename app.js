/* Cepçe: arayüz ve kayıt katmanı. Hesap ve şifreleme core.js içindedir. */
{
const C = globalThis.Core, $ = (s, r = document) => r.querySelector(s);
const app = $('#app'), sheet = $('#sheet'), toastEl = $('#toast');
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
const today = () => C.iso(new Date());
const store = { get(k) { try { return localStorage.getItem('hk-' + k); } catch { return null; } }, set(k, v) { try { localStorage.setItem('hk-' + k, v); } catch {} } };

// ---------- sabitler ----------
const I = {
  safe: 'M6.500 3.500h11a3 3 0 0 1 3 3v9a3 3 0 0 1-3 3h-11a3 3 0 0 1-3-3v-9a3 3 0 0 1 3-3zM7.500 18.500v2M16.500 18.500v2M10.500 14.250a3.250 3.250 0 1 0 0-6.500 3.250 3.250 0 0 0 0 6.500zM10.500 11V7.750M17 9v4', gem: 'M6 4h12l3 5-9 11L3 9zM3 9h18M9 9l3 11 3-11', paper: 'M6 3h9l4 4v14H6zM9 11h7M9 15h7M9 7h3', del: 'M9 5h11v14H9l-6-7zM12 9.500l5 5M17 9.500l-5 5',
  pen: 'M4 20l1-4.500L16.500 4l3.500 3.500L8.500 19zM14 6.500l3.500 3.500', bin: 'M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13M10 11v5M14 11v5', grip: 'M5 9h14M5 15h14', grid: 'M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z',
  calc: 'M6 3h12v18H6zM9 7h6M9.500 12h.01M14.500 12h.01M9.500 16.500h.01M14.500 16.500h.01',
  cart: 'M3 4h2l2.4 11h10.2L20 7H6M9 20h.01M17 20h.01', bolt: 'M13 2 5 13h6l-1 9 8-11h-6z', home: 'M3 11 12 4l9 7v9H3zM10 20v-6h4v6', car: 'M4 16v-4l2-5h12l2 5v4zM4 12h16M7 16v2M17 16v2', fork: 'M7 3v18M4 3v5a3 3 0 0 0 6 0V3M17 21V3c-3 1-4 5-4 9h4', heart: 'M12 20S4 15 4 9a4 4 0 0 1 8-1 4 4 0 0 1 8 1c0 6-8 11-8 11z', shirt: 'M8 4 3 7l2 4 2-1v10h10V10l2 1 2-4-5-3a4 4 0 0 1-8 0z', sofa: 'M5 12V7h14v5M3 11h3v4h12v-4h3v7H3z', book: 'M4 5h7a1 1 0 0 1 1 1 1 1 0 0 1 1-1h7v14h-7l-1 1-1-1H4zM12 6v13', me: 'M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4.500 20.500a7.500 7.500 0 0 1 15 0', kid: 'M12 8a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM5 11h14M12 11v5M12 16l-4 6M12 16l4 6', play: 'M4 5h16v12H4zM10 8v6l5-3zM8 21h8', plane: 'M3 12 21 4l-6 17-3-7z', shield: 'M12 3 5 6v6c0 5 7 9 7 9s7-4 7-9V6z', gift: 'M4 11h16v10H4zM3 7h18v4H3zM12 7v14M12 7S7 7 7 4.500s4-2 5 2.500c1-4.5 5-4.5 5-2.500S12 7 12 7z', bank: 'M3 9l9-5 9 5zM5 9v9M10 9v9M14 9v9M19 9v9M3 20h18', fee: 'M6 3h12v18l-3-2-3 2-3-2-3 2zM9 8h6M9 12h6', dots: 'M5 12h.01M12 12h.01M19 12h.01', wage: 'M3 7h18v12H3zM8 7V4h8v3M3 12h18', plus: 'M12 5v14M5 12h14', up: 'M12 19V5M6 11l6-6 6 6', back: 'M9 7 4 12l5 5M4 12h11a5 5 0 0 1 0 8', cash: 'M2 6h20v12H2zM12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM5 12h.01M19 12h.01', card: 'M2 5h20v14H2zM2 10h20M6 15h4', save: 'M12 3a9 4 0 1 0 0 8 9 4 0 1 0 0-8zM3 7v10c0 2 4 4 9 4s9-2 9-4V7M3 12c0 2 4 4 9 4s9-2 9-4', swap: 'M4 8h15M15 4l4 4-4 4M20 16H5M9 12l-4 4 4 4', list: 'M8 6h12M8 12h12M8 18h12M4 6h.01M4 12h.01M4 18h.01', cal: 'M4 5h16v15H4zM4 10h16M8 3v4M16 3v4', chart: 'M5 20V11M12 20V4M19 20v-6', gear: 'M4 7h9M17 7h3M4 17h3M11 17h9M15 9.500a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5zM9 19.500a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5z', eye: 'M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12zM12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6z', off: 'M4 4l16 16M9.5 5.300A10 10 0 0 1 12 5c6 0 10 7 10 7a18 18 0 0 1-3 3.600M6 7.500A17 17 0 0 0 2 12s4 7 10 7a10 10 0 0 0 4-.9', x: 'M6 6l12 12M18 6 6 18', prev: 'M15 5l-7 7 7 7', next: 'M9 5l7 7-7 7', ok: 'M4 12l5 5L20 6', lock: 'M5 11h14v10H5zM8 11V7a4 4 0 0 1 8 0v4', tag: 'M4 4h8l8 8-8 8-8-8zM8 8h.01'
};
const ico = n => `<svg class="i" viewBox="0 0 24 24" aria-hidden="true"><path d="${I[n] || I.tag}"/></svg>`;
const EXP = { market: ['Market', 'cart'], fatura: ['Fatura', 'bolt'], ev: ['Kira, aidat', 'home'], ulasim: ['Ulaşım, yakıt', 'car'], yemek: ['Yeme içme', 'fork'], saglik: ['Sağlık', 'heart'], giyim: ['Giyim', 'shirt'], esya: ['Ev eşyası', 'sofa'], egitim: ['Eğitim', 'book'], cocuk: ['Çocuk', 'kid'], eglence: ['Eğlence, abonelik', 'play'], tatil: ['Tatil', 'plane'], sigorta: ['Sigorta, vergi', 'shield'], hediye: ['Hediye', 'gift'], kredi: ['Kredi taksiti', 'bank'], masraf: ['Banka masrafı', 'fee'], diger: ['Diğer', 'dots'] };
const INC = { maas: ['Maaş', 'wage'], ek: ['Ek gelir', 'plus'], prim: ['İkramiye, prim', 'up'], kira: ['Kira geliri', 'home'], faiz: ['Faiz, getiri', 'save'], iade: ['İade', 'back'], digergelir: ['Diğer', 'dots'] };
const TYPES = { bank: ['Banka hesabı', 'bank'], save: ['Birikim hesabı', 'save'], cash: ['Nakit', 'cash'] };
const EVERY = { 0: 'Tek sefer', 1: 'Her ay', 2: '2 ayda bir', 3: '3 ayda bir', 6: '6 ayda bir', 12: 'Yılda bir' };
const MON = ['Ocak', 'Şubat', 'Mart', 'Nisan', 'Mayıs', 'Haziran', 'Temmuz', 'Ağustos', 'Eylül', 'Ekim', 'Kasım', 'Aralık'];
const monName = m => MON[+m.slice(5) - 1] + ' ' + m.slice(0, 4);
const dayName = d => C.day(d) + ' ' + MON[+d.slice(5, 7) - 1] + (d.slice(0, 4) !== today().slice(0, 4) ? ' ' + d.slice(0, 4) : '');
const rel = d => { const n = C.daysTo(today(), d); return n < 0 ? -n + ' gün gecikti' : n === 0 ? 'Bugün' : n === 1 ? 'Yarın' : n <= 14 ? n + ' gün sonra' : dayName(d); };

// ---------- durum ----------
let db = globalThis.LocalDB, meta = null, key = null, remembered = false, gen = 0;
let cols = {}, seen = {}, unsubs = [], bad = 0, stale = false, D = null;
let tab = 'ozet', month = C.ym(today()), hide = store.get('hide') === '1', flt = { q: '' };
const nf = new Intl.NumberFormat('tr-TR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const plain = v => (v < 0 ? '−' : '') + nf.format(Math.abs(v) / 100);
const tl = v => `<span class="num">${hide ? '•••••' : plain(v) + ' <span class="lira">₺</span>'}</span>`;
const forInput = v => v ? (v < 0 ? '-' : '') + nf.format(Math.abs(v) / 100) : '';

// ---------- anahtarı cihazda tutma (dışa aktarılamayan anahtar, IndexedDB) ----------
function idb(mode, fn) {
  return new Promise((ok, no) => {
    const r = indexedDB.open('hane-kasasi', 1);
    r.onupgradeneeded = () => r.result.createObjectStore('k');
    r.onerror = () => no(r.error);
    r.onsuccess = () => { const t = r.result.transaction('k', mode), q = fn(t.objectStore('k')); t.oncomplete = () => { ok(q.result); r.result.close(); }; t.onerror = t.onabort = () => no(t.error); };
  });
}
const keyLoad = async () => { try { const r = await idb('readonly', s => s.get('key')); return r && meta && r.vid === meta.vid ? r.key : null; } catch { return null; } };
const keySave = async () => { try { await idb('readwrite', s => s.put({ vid: meta.vid, key }, 'key')); return true; } catch { return false; } };
const keyDrop = async () => { try { await idb('readwrite', s => s.delete('key')); } catch {} };

// ---------- kayıt katmanı ----------
const late = (p, ms) => { let t; return Promise.race([p, new Promise((_, no) => { t = setTimeout(() => no({ code: 'late' }), ms); })]).finally(() => clearTimeout(t)); };
const errText = e => ({
  late: 'Telefon yanıt vermedi. Yeniden dene; aynı kayıt iki kez eklenmez.', storage: 'Telefonun depolamasına yazılamadı. Uygulamayı kapatıp yeniden aç.',
  quota_exceeded: 'Telefonda yer kalmadı. Biraz yer açıp yeniden dene.',
  revoked: 'Uygulama kilitlendi. Yeniden aç.'
}[e && e.code] || 'Kaydedilemedi. Birazdan yeniden dene.');
async function retry(fn) {
  try { return await late(fn(), 15000); } catch (e) {
    if (!e || !['unavailable', 'resource_exhausted'].includes(e.code)) throw e;
    await new Promise(r => setTimeout(r, 900 + Math.random() * 900)); return late(fn(), 15000);
  }
}
const newPath = (t, id) => (t === 'tx' ? 't' + today().slice(0, 4) : 'vault') + '/' + (id || C.uid());
async function put(path, rec) {
  if (!key) throw { code: 'revoked' };
  const { _p, id, ...body } = rec, doc = await C.enc(key, body, path);
  await retry(() => db.doc(path).set(doc)); changed();
}
const drop = path => {
  const rec = D.txBy[path] || byP(path);
  if (!rec) throw { code: 'storage' };
  return put(path, { t: 'trash', removed: today(), rec });
};

function open() {
  const g = ++gen; cols = {}; seen = {}; bad = 0; stale = false; D = null;
  const names = ['vault']; for (let y = 2026; y <= +today().slice(0, 4) + 1; y++) names.push('t' + y);
  const waiting = new Set(names), timer = setTimeout(() => { stale = true; D ? render() : gateMsg('Kayıtlar beklenenden uzun sürdü.'); }, 10000);
  unsubs.push(() => clearTimeout(timer));
  app.innerHTML = '<div class="gate"><p>Kayıtlar açılıyor…</p></div>';
  for (const n of names) {
    let q = Promise.resolve();
    unsubs.push(db.collection(n).onSnapshot(snap => {
      q = q.then(async () => {
        if (g !== gen) return;
        const k = key, old = seen[n] || new Map(), now = new Map(); let fail = 0;
        await Promise.all(snap.docs.map(async s => {
          if (n === 'vault' && s.id === 'meta') return;
          const was = old.get(s.id), d = s.data();
          if (was && was.ct === d.ct && was.iv === d.iv) { now.set(s.id, was); return; }
          try { const path = n + '/' + s.id; now.set(s.id, { ct: d.ct, iv: d.iv, rec: { ...await C.dec(k, d, path), id: s.id, _p: path } }); } catch { fail++; }
        }));
        if (g !== gen) return;
        seen[n] = now; cols[n] = { recs: [...now.values()].map(x => x.rec), fail };
        if (!snap.metadata.fromCache) { waiting.delete(n); if (!waiting.size) { clearTimeout(timer); stale = false; } }
        if (names.every(x => cols[x])) { derive(); render(); fixStmts().then(accrueAll); }
      });
    }, e => { clearTimeout(timer); if (g === gen) { stale = true; if (D) render(); else gateMsg(errText(e)); } }));
  }
}
const METAL = ['Mürdüm', 'Bakır', 'Gece mavisi', 'Zümrüt', 'Nar', 'Bronz', 'Menekşe', 'Grafit', 'Petrol', 'Gül kurusu'];
function derive() {
  const all = Object.values(cols).flatMap(c => c.recs); bad = Object.values(cols).reduce((s, c) => s + c.fail, 0);
  const of = t => all.filter(r => r.t === t), byName = (a, b) => a.name.localeCompare(b.name, 'tr');
  const cfg = all.find(r => r.id === 'cfg') || {}, ord = { bank: 0, save: 1, cash: 2 };
  D = { cfg: { p1: cfg.p1 && cfg.p1 !== 'Ben' ? cfg.p1 : '', p2: cfg.p2 || '', photo: jpg(cfg.photo), photoL: jpg(cfg.photo) && jpg(cfg.photoL), cats: cfg.cats || {}, bud: cfg.bud || {}, home: cfg.home && typeof cfg.home === 'object' ? cfg.home : null }, accs: of('acc').sort((a, b) => ord[a.type] - ord[b.type] || byName(a, b)), cards: of('card').sort(byName), bills: of('bill').sort(byName), txs: of('tx').sort((a, b) => a.date < b.date ? 1 : a.date > b.date ? -1 : (b.at || 0) - (a.at || 0)) };
  D.safe = of('safe')[0] || null; D.trash = of('trash'); D.byId = {}; [...D.accs, ...D.cards].forEach(a => D.byId[a.id] = a);
  D.col = {}; { // rengi seçilmemiş kartlar, eklenme sırasıyla boştaki ilk rengi alır
    const ok = c => Number.isInteger(c.col) && c.col >= 0 && c.col < METAL.length, used = new Set(D.cards.filter(ok).map(c => c.col));
    for (const c of D.cards) if (ok(c)) D.col[c.id] = c.col;
    [...D.cards].filter(c => !ok(c)).sort((a, b) => (a.openDate || '') + a._p < (b.openDate || '') + b._p ? -1 : 1).forEach((c, i) => { const n = METAL.findIndex((_, j) => !used.has(j)); D.col[c.id] = n < 0 ? i % METAL.length : n; used.add(D.col[c.id]); });
  }
  D.txBy = {}; D.txs.forEach(t => D.txBy[t._p] = t);
}
const cat = (id, k) => (k === 'inc' ? INC : EXP)[id] || (D.cfg.cats[id] ? [D.cfg.cats[id], 'tag'] : ['Diğer', 'dots']);
const expCats = () => ({ ...EXP, ...Object.fromEntries(Object.entries(D.cfg.cats).map(([k, v]) => [k, [v, 'tag']])) });
const accName = id => D.byId[id] ? D.byId[id].name : 'Silinmiş hesap';
const jpg = v => /^data:image\/jpeg;base64,[A-Za-z0-9+/=]+$/.test(v) ? v : '';
const avIn = () => D.cfg.photo ? `<img src="${D.cfg.photo}" alt="">` : D.cfg.p1 ? esc([...D.cfg.p1][0].toLocaleUpperCase('tr')) : ico('me');
const live = l => l.filter(a => !a.arch);

// ---------- bildirim ----------
let toastT;
function toast(msg, undo) {
  clearTimeout(toastT); toastEl.textContent = msg;
  if (undo) { const b = document.createElement('button'); b.textContent = 'Geri al'; b.onclick = async () => { hideToast(); try { await undo(); } catch (e) { toast(errText(e)); } }; toastEl.append(b); }
  try { toastEl.hidePopover(); } catch {} try { toastEl.showPopover(); } catch {}
  toastT = setTimeout(hideToast, undo ? 7000 : 3500);
}
const hideToast = () => { try { toastEl.hidePopover(); } catch {} };

// ---------- giriş ekranları ----------
const gateMsg = m => { app.innerHTML = `<div class="gate"><h1>Bir sorun var</h1><p>${esc(m)}</p><button class="btn" data-a="boot">Yeniden dene</button></div>`; };
const weak = p => p.length < 10 ? 'Parola en az 10 karakter olmalı.' : new Set(p).size < 5 ? 'Aynı karakterleri tekrar eden bir parola kolay bulunur.' : /^\d+$/.test(p) ? 'Yalnızca rakam yetmez; harf de ekle. Birkaç kelime yan yana iyi olur.' : '';
const pwF = (id, l, ac) => `<label class="f">${l}<input id="${id}" type="password" autocomplete="${ac}" autocapitalize="off" autocorrect="off" spellcheck="false" required></label>`;
const rem = '<label class="chk"><input type="checkbox" id="rem"><span>Bu telefonda parola sorma (otomatik kilit kapanır)</span></label>';
const inGate = html => { lastTab = ''; app.innerHTML = `<div class="gate"><div class="logo"><img src="cepce-192.png" alt=""><span>Cepçe</span></div>${html}</div>`; };
const userF = '<input class="vh" type="text" autocomplete="username" value="Hane kasası" tabindex="-1" aria-hidden="true" readonly>';
function onGate(fn) {
  const f = $('form', app);
  f.onsubmit = async e => {
    e.preventDefault(); const b = $('.btn', f), er = $('.err', f); b.disabled = true; er.textContent = '';
    try { await fn(id => $('#' + id, f)); } catch (x) { er.textContent = x.show || errText(x); b.disabled = false; }
  };
}
function setupView() {
  inGate(`<h1>Parolanı belirle</h1><p>Kayıtların bu parolayla şifrelenip yalnızca bu telefonda durur. Parolayı senden başka kimse bilmez ve sıfırlayamaz.</p>
  <form>${userF}${pwF('pw-a', 'Parola belirle (en az 10 karakter)', 'new-password')}${pwF('pw-b', 'Parola, bir daha', 'new-password')}<p class="err" role="alert"></p><button class="btn wide">Parolayı kaydet</button></form>`);
  onGate(async f => {
    const p = f('pw-a').value, w = weak(p); if (w) throw { show: w }; if (p !== f('pw-b').value) throw { show: 'İki parola aynı değil.' };
    const v = await C.createVault(p);
    // Başka cihaz bu arada kasa kurduysa üzerine yazma
    const s = await retry(() => db.doc('vault/meta').get());
    if (s.exists) { meta = s.data(); lockView('Bu telefonda zaten kayıtlar var.'); return; }
    if (s.metadata.fromCache) throw { code: 'late' };
    await retry(() => db.doc('vault/meta').set(v.meta)); store.set('born', String(Date.now())); if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => {}); meta = v.meta; key = v.key; codeView(v.code);
  });
}
function codeView(code) {
  inGate(`<h1>Kurtarma kodun</h1><p>Parolanı unutursan uygulamayı yalnızca bu kod açar. Bir daha gösterilmez; kâğıda yaz ya da parola yöneticine kaydet.</p><div class="code" id="code">${esc(code)}</div>
  <form><button type="button" class="btn wide" data-a="copycode">Kodu kopyala</button><label class="chk tick"><input type="checkbox" id="saved" required><span>Kodu güvenli bir yere kaydettim</span></label><p class="err" role="alert"></p><button class="btn wide">Devam et</button></form>`);
  $('form', app).onsubmit = e => { e.preventDefault(); open(); };
}
function lockView(msg) {
  inGate(`<h1>Tekrar hoş geldin</h1><p>${esc(msg || 'Cepçe kilitli.')}</p><form>${userF}${pwF('pw-a', 'Parola', 'current-password')}${rem}<p class="err" role="alert"></p><button class="btn wide">Kilidi aç</button><button type="button" class="link" data-a="recover">Parolamı unuttum</button></form>`);
  onGate(async f => {
    try { key = await C.openVault(meta, f('pw-a').value); } catch { throw { show: 'Parola yanlış.' }; }
    remembered = f('rem').checked && await keySave(); open();
  });
}
function recoverView() {
  inGate(`<h1>Parolanı yenile</h1><p>Kurtarma kodunu gir ve yeni bir parola belirle.</p><form>${userF}<label class="f">Kurtarma kodu<input id="rec-code" autocomplete="off" autocapitalize="characters" autocorrect="off" spellcheck="false" required></label>${pwF('pw-a', 'Yeni parola (en az 10 karakter)', 'new-password')}${pwF('pw-b', 'Yeni parola, bir daha', 'new-password')}<p class="err" role="alert"></p><button class="btn wide">Parolayı değiştir</button><button type="button" class="link" data-a="tolock">Geri dön</button></form>`);
  onGate(async f => {
    const p = f('pw-a').value, w = weak(p); if (w) throw { show: w }; if (p !== f('pw-b').value) throw { show: 'İki parola aynı değil.' };
    let r; try { r = await C.rekey(meta, f('rec-code').value, true, p, true); } catch { throw { show: 'Kurtarma kodu yanlış.' }; }
    await retry(() => db.doc('vault/meta').set(r.meta)); changed(); meta = r.meta; key = await C.openVault(meta, p); codeView(r.code);
  });
}
function lock() {
  closeSafe(); fxClear();
  gen++; unsubs.forEach(u => u()); unsubs = []; key = null; D = null; cols = {}; seen = {}; remembered = false; tab = 'ozet'; flt.q = ''; keyDrop();
  if (sheet.open) sheet.close(); sheet.innerHTML = ''; hideToast(); lockView();
}
function installView() {
  inGate(`<h1>Önce ana ekrana ekle</h1><p>Kayıtların güvenle saklanması ve tam ekran çalışması için uygulamayı ana ekrandan açman gerekiyor.</p><ol class="steps"><li>Safari’de <b>Paylaş</b> düğmesine dokun ${ico('share')}</li><li><b>Ana Ekrana Ekle</b>’yi seç</li><li>Ana ekrandaki <b>Cepçe</b> simgesinden aç</li></ol><p class="sm">Bu sayfayı başka bir uygulamanın içinde açtıysan adresi kopyalayıp Safari’ye yapıştır.</p>`);
}
function newPhoneView() {
  inGate(`<h1>Yedekten yükle</h1><p>Eski yedeğini seç. Parolan ve kurtarma kodun aynı kalır.</p><form>${userF}<label class="f">Yedek dosyası<input id="np-file" type="file" accept=".json,application/json" required></label>${pwF('pw-r', 'Yedeği aldığın zamanki parola', 'current-password')}<p class="err" role="alert"></p><button class="btn mint wide">Yedeği yükle</button><button type="button" class="link" data-a="welcome">Geri dön</button></form>`);
  onGate(async f => {
    const j = await readBackup(f('np-file').files[0]); let k; try { k = await C.openVault(j.meta, f('pw-r').value); } catch { throw { show: 'Yedeğin parolası yanlış.' }; }
    await validate(j,k);
    const out = { 'vault/meta': j.meta };
    for (const [p, d] of Object.entries(j.docs)) { if (!okPath(p)) continue; try { await C.dec(k, d, p); } catch { throw { show: 'Yedek dosyası bozuk. Başka bir yedek dene.' }; } out[p] = { v: 1, iv: d.iv, ct: d.ct }; }
    if ((await db.doc('vault/meta').get()).exists) throw { show: 'Bu telefonda zaten kayıtlar var.' };
    await db.putAll(out); if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => {}); store.set('backup', String(Date.now())); meta = j.meta; key = k; open();
  });
}
async function boot() {
  try {
    if (!globalThis.crypto || !crypto.subtle || !globalThis.indexedDB) return gateMsg('Bu tarayıcı desteklenmiyor. iPhone’unu güncelleyip Safari ile aç.');
    // Safari sekmesiyle ana ekran uygulamasının kayıtları ayrıdır; yanlış yerde kasa kurulmasın
    if (navigator.standalone === false) return installView();
    const s = await retry(() => db.doc('vault/meta').get());
    if (!s.exists) return welcome();
    meta = s.data(); key = await keyLoad(); if (key) { remembered = true; open(); } else lockView();
  } catch (e) { gateMsg('Kayıtlara ulaşılamadı. Uygulamayı kapatıp yeniden aç.'); }
}
// Arka planda 2 dk ya da dokunmadan 5 dk geçince kilitle ("parola sorma" açıksa kilitlenmez)
let hidAt = 0, touched = Date.now();
const minutes = () => [1,2,5,10,15].includes(+store.get('idle')) ? +store.get('idle') : 5;
const mayLock = ms => { if (key && !remembered && ms && D) lock(); };
document.addEventListener('visibilitychange', () => { document.body.classList.toggle('veil', document.hidden); if (document.hidden) hidAt = Date.now(); else { mayLock(hidAt && Date.now() - hidAt >= Math.min(2, minutes()) * 60000); touched = Date.now(); if (D && key) { render(); accrueAll(); } } });
for (const e of ['pointerdown', 'keydown']) addEventListener(e, () => { touched = Date.now(); }, true);
setInterval(() => { mayLock(Date.now() - touched >= minutes() * 60000); if (D && key && fzDay !== today()) accrueAll(); }, 5000);

// ---------- ekranlar ----------
Object.assign(I, { bell: 'M12 3.250a5.750 5.750 0 0 0-5.750 5.750c0 4.500-2 5.750-2 7.500h15.500c0-1.750-2-3-2-7.500A5.750 5.750 0 0 0 12 3.250zM9.800 19.500a2.400 2.400 0 0 0 4.400 0', warn: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM12 7v6M12 16h.01', find: 'M11 18a7 7 0 1 0 0-14 7 7 0 0 0 0 14zM20 20l-4-4', goal: 'M5 21V4h12l-2 4 2 4H5', arrow: 'M4 12h15M13 6l6 6-6 6', share: 'M12 15V3M8 7l4-4 4 4M7 10H5v11h14V10h-2', bulb: 'M9 18h6M10 21h4M12 3a6 6 0 0 0-3.500 11V15h7v-1A6 6 0 0 0 12 3z' });
const TI = { market: 4, fatura: 0, ev: 5, ulasim: 2, yemek: 1, saglik: 5, giyim: 3, esya: 2, egitim: 0, cocuk: 1, eglence: 3, tatil: 2, sigorta: 4, hediye: 5, kredi: 0, masraf: 5, maas: 4, ek: 4, kira: 4 };
const HEX = ['#17976a', '#5b59e8', '#f2a033', '#8f45d6', '#ef5468', '#bfaab2'];
const bx = (i, t, c = '') => `<span class="bx t${t ?? 0} ${c}">${ico(i)}</span>`;
let sel = '', wk = '', kind = '', rep = 'genel', wo = '', dkTop = 0;
const FAN = [['txinc', 'wage', 'Gelir'], ['tx', 'cart', 'Gider'], ['txtr', 'swap', 'Transfer']];
function nav() {
  const b = (id, l, i, on = tab === id) => `<button data-a="tab" data-v="${id}" ${on ? 'aria-current="page"' : `aria-label="${l}"`}>${on ? '<i class="pil"></i>' : ''}${ico(i)}${on ? `<span>${l}</span>` : ''}</button>`;
  return `<nav aria-label="Ana menü"><div class="nb">${b('ozet', 'Özet', 'home')}${b(walT, 'Cüzdan', 'card', tab === 'kart' || tab === 'hesap')}${b('odeme', 'Takvim', 'cal')}${b('rapor', 'Rapor', 'chart')}</div><div class="veil"></div><button class="add" data-a="fan" aria-label="Yeni kayıt ekle" aria-expanded="false">${ico('plus')}</button>${FAN.map(([a, i, l]) => `<button class="fan f-${a}" data-a="${a}"><span>${l}</span>${ico(i)}</button>`).join('')}</nav>`;
}
function fanSet(on) { // + düğmesi: gelir, gider ve transfer simgelerini açıp kapatır
  const n = $('nav', app), b = n && $('.add', n); if (!b || n.classList.contains('op') === on) return;
  if (!on && n.contains(document.activeElement) && document.activeElement.matches('.fan')) b.focus({ preventScroll: true });
  n.classList.toggle('op', on); b.setAttribute('aria-expanded', on); b.setAttribute('aria-label', on ? 'Kapat' : 'Yeni kayıt ekle');
}
app.addEventListener('click', e => { if (!e.target.closest('[data-a=fan]')) fanSet(false); });
addEventListener('keydown', e => { if (e.key === 'Escape') fanSet(false); });
// ---------- efektler: yalnızca görüntüdür, kayıtlara dokunmaz; Hareketi Azalt açıksa oynamaz ----------
const calm = () => matchMedia('(prefers-reduced-motion:reduce)').matches, EO = 'cubic-bezier(.2,.8,.2,1)', RANK = { ozet: 0, kart: 1, hesap: 1.5, odeme: 2, rapor: 3, hareket: 4, birikim: 4, plan: 4, profil: 5, kasa: 6 };
const seenN = new Map(), goalOk = new Map(); let cntL = [], cntR = 0, ringK = '', mark = null;
function fxClear() { seenN.clear(); goalOk.clear(); cntL = []; mark = null; document.querySelectorAll('.party').forEach(e => e.remove()); }
function fxOut(old, prev) { // giden sayfanın görüntüsü; kasadan çıkarken içerik hiç tutulmaz
  if (calm()) return null; const pil = $('.pil', app), o = { prev, pil: pil && pil.getBoundingClientRect(), ics: [...app.querySelectorAll('.nb svg')].map(e => e.getBoundingClientRect().left) };
  if (prev !== 'kasa') { const pg = $('.pg', old); o.top = old.scrollTop; o.pad = getComputedStyle(pg).paddingTop; o.box = [old.offsetTop, old.offsetHeight]; o.pg = pg; }
  return o;
}
function fxIn(o) {
  if (o) {
    const d = RANK[tab] >= RANK[o.prev] ? 1 : -1, mn = $('main', app), pil = $('.pil', app);
    mn.animate([{ transform: `translateX(${d * 34}%)`, opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 300, easing: EO });
const mv = { duration: 360, easing: 'cubic-bezier(.3,1.2,.5,1)' };
    if (pil) { const r = pil.getBoundingClientRect(); pil.animate(o.pil ? [{ inset: `0 ${r.right - o.pil.right}px 0 ${o.pil.left - r.left}px` }, { inset: '0' }] : [{ transform: 'scale(.6)', opacity: 0 }, { transform: 'none', opacity: 1 }], mv); pil.parentElement.querySelector('span').animate([{ opacity: 0 }, { opacity: 0, offset: .3 }, { opacity: 1 }], { duration: 320 }); }
    app.querySelectorAll('.nb svg').forEach((e, i) => { const dx = o.ics[i] - e.getBoundingClientRect().left; if (dx) e.animate([{ transform: `translateX(${dx}px)` }, { transform: 'none' }], mv); });
    if (o.pg) {
      const g = document.createElement('div'); g.className = 'bye'; g.inert = true; g.setAttribute('aria-hidden', 'true'); g.style.top = o.box[0] + 'px'; g.style.height = o.box[1] + 'px'; o.pg.style.paddingTop = o.pad;
      o.pg.querySelectorAll('[id]').forEach(e => e.removeAttribute('id')); g.append(o.pg); mn.after(g); g.scrollTop = o.top;
      g.animate([{ transform: 'none', opacity: 1 }, { transform: `translateX(${d * -22}%)`, opacity: 0 }], { duration: 240, easing: 'ease-out', fill: 'forwards' }).finished.then(() => g.remove(), () => g.remove());
    }
  }
  countUp(); payGhost(); goalCheck();
  const rk = tab === 'rapor' ? month + rep + per : ''; if (rk && rk !== ringK && !calm()) ringFx(); ringK = rk;
}
const numAt = (x, t) => { const p = Math.min(1, Math.max(0, (t - x.t) / 800)); return p < 1 ? Math.round(x.a + (x.b - x.a) * (1 - (1 - p) ** 4)) : x.b; };
function countUp() { // en son görülen tutardan yenisine akar
  cntL = []; if (tab === 'kasa') return; const now = performance.now();
  for (const el of app.querySelectorAll('main .big .num,main .tiles .num,main [data-a=acc] .num')) {
    const n = el.firstChild, tile = el.closest('.tiles button'), h = el.closest('[data-v]'); if (!n || n.nodeType !== 3 || !/\d/.test(n.nodeValue)) continue;
    const v = +n.nodeValue.replace(/\D/g, '') * (n.nodeValue.includes('−') ? -1 : 1), k = tile ? 't' + tile.textContent.replace(/[\d.,−₺\s]/g, '') : h ? h.dataset.v + [...h.querySelectorAll('.num')].indexOf(el) : tab;
    let x = seenN.get(k); if (!x || calm()) seenN.set(k, x = { a: v, b: v, t: -1e4 }); else if (x.b !== v) seenN.set(k, x = { a: numAt(x, now), b: v, t: now + (sheet.open ? 220 : 60) });
    if (now < x.t + 800) { n.nodeValue = plain(numAt(x, now)) + ' '; cntL.push([n, x]); }
  }
  const step = t => { let on = false; for (const [n, x] of cntL) { n.nodeValue = plain(numAt(x, t)) + ' '; on ||= t < x.t + 800; } cntR = on ? requestAnimationFrame(step) : 0; };
  if (cntL.length && !cntR) cntR = requestAnimationFrame(step);
}
const evBox = () => [...new Set([...app.querySelectorAll('main .ev')].map(e => e.parentElement))], evPaid = m => m.ev && [...app.querySelectorAll('main .ev')].find(e => { const t = $('.t[data-v]', e); return $('.ic.good', e) && t.dataset.v === m.v && t.dataset.m === m.m; });
function payMark(b) { // Öde düğmesine basılan satır; kayıt bitince tik burada çizilir
  const row = b.closest('.row,.ev'); if (calm() || !row || !app.contains(row)) return null; const ev = row.matches('.ev'), box = row.parentElement;
  return mark = { st: 0, tab, a: b.dataset.a, v: b.dataset.v, m: b.dataset.m, html: row.outerHTML, li: (ev ? evBox() : [...app.querySelectorAll('main .list')]).indexOf(box), i: [...box.children].indexOf(row), ev };
}
function payGhost() {
  if (!mark || mark.st !== 1 || mark.tab !== tab || mark.li < 0) return; const list = (mark.ev ? evBox() : app.querySelectorAll('main .list'))[mark.li], in1 = evPaid(mark);
  if (in1 && in1.parentElement === list) return; // satır yerinde kaldı, tik onun üstünde çizilir
  if (!list || [...list.querySelectorAll('.pay')].some(b => b.dataset.a === mark.a && b.dataset.v === mark.v && b.dataset.m === mark.m)) return;
  const t = document.createElement('template'); t.innerHTML = mark.html; const g = t.content.firstElementChild; g.classList.add('ghost'); g.inert = true; g.setAttribute('aria-hidden', 'true'); list.insertBefore(g, list.children[mark.i] || null);
}
const TICK = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path pathLength="1" stroke-dasharray="1" d="M5 12.500l4.500 4.500L19 7.500"/></svg>';
async function payPlay(m) {
  let g, ev; for (let i = 0; i < 14; i++) { if (mark !== m || m.st !== 1 || m.tab !== tab || !D) return; g = $('.ghost', app); ev = !g && evPaid(m); ev = ev && $('.ic.good', ev); if (g || ev) break; await new Promise(r => setTimeout(r, 100)); }
  m.st = 2; const b = g ? $('.pay', g) : ev; if (!b) return; b.innerHTML = TICK; b.classList.add('okb');
  $('path', b).animate([{ strokeDashoffset: 1 }, { strokeDashoffset: 0 }], { duration: 340, delay: 80, easing: EO, fill: 'backwards' }); await b.animate([{ transform: 'scale(.9)' }, { transform: 'scale(1.14)' }, { transform: 'none' }], { duration: 420, easing: 'ease-out' }).finished;
  if (!g) { setTimeout(() => b.classList.remove('okb'), 700); return; }
  await new Promise(r => setTimeout(r, 380)); const h = g.offsetHeight; if (!g.isConnected) return;
  await g.animate([{ transform: 'none', opacity: 1 }, { transform: 'translateX(60%)', opacity: 0 }], { duration: 240, easing: 'ease-in', fill: 'forwards' }).finished;
  g.style.overflow = 'hidden'; await g.animate([{ height: h + 'px', minHeight: h + 'px' }, { height: 0, minHeight: 0, paddingBlock: 0 }], { duration: 240, easing: EO, fill: 'forwards' }).finished; g.remove();
}
function ringFx() {
  [...app.querySelectorAll('main .ringb circle')].slice(1).forEach((c, i) => c.animate([{ strokeDasharray: '0 100', opacity: 0 }, { opacity: 1, offset: .05 }, { strokeDasharray: c.getAttribute('stroke-dasharray'), opacity: 1 }], { duration: 360, delay: 120 + i * 150, easing: 'ease-out', fill: 'backwards' }));
  app.querySelectorAll('main .leg').forEach((e, i) => e.animate([{ opacity: 0, transform: 'translateX(14px)' }, { opacity: 1, transform: 'none' }], { duration: 300, delay: 160 + i * 150, easing: EO, fill: 'backwards' }));
  app.querySelectorAll('main .mb i').forEach((e, i) => e.animate([{ transform: 'scaleY(0)' }, { transform: 'none' }], { duration: 420, delay: 80 + i * 25, easing: EO, fill: 'backwards' }));
  app.querySelectorAll('main .bar i').forEach((e, i) => e.animate([{ transform: 'scaleX(0)' }, { transform: 'none' }], { duration: 480, delay: 100 + Math.min(i, 8) * 60, easing: EO, fill: 'backwards' }));
}
const dotPos = () => { const b = app.getBoundingClientRect(); return [...app.querySelectorAll('.pdots i')].map(e => { const r = e.getBoundingClientRect(); return [r.left + r.width / 2 - b.left, r.top + r.height / 2 - b.top]; }); };
function haloFx(from) { // altı nokta altın halka olur, halka büyürken kasa içinden görünür; o ana kadar içerik örtülüdür
  if (calm() || from.length !== 6) return; const w = app.clientWidth, h = app.clientHeight, cx = w / 2, cy = h * .46, R = 58, M = Math.hypot(w, h) * .62, d = document.createElement('div'); d.className = 'halo'; d.setAttribute('aria-hidden', 'true');
  d.innerHTML = `<svg viewBox="0 0 ${w} ${h}"><defs><linearGradient id="hg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1c0c20"/><stop offset="1" stop-color="#57233f"/></linearGradient></defs><path class="b" fill-rule="evenodd"/><path class="p" fill-rule="evenodd" fill="url(#hg)"/><circle class="r" cx="${cx}" cy="${cy}" fill="none" stroke="#f3cf78"/>${'<circle class="d" r="7"/>'.repeat(6)}</svg>`; $('main', app).after(d);
  const b = $('.b', d), p = $('.p', d), ring = $('.r', d), ds = [...d.querySelectorAll('.d')], t0 = performance.now(), at = (t, a, z) => Math.min(1, Math.max(0, (t - a) / (z - a))), io = x => x < .5 ? 2 * x * x : 1 - 2 * (1 - x) ** 2;
  const draw = now => {
    if (!d.isConnected) return; const t = now - t0, g = io(at(t, 0, 340)), turn = io(at(t, 0, 860)) * Math.PI * 2, o = at(t, 740, 1200) ** 2, r = R + (M - R) * o, hole = Math.max(0, r - R * (1 - at(t, 740, 860)));
    const f = `M0 0H${w}V${h}H0Z` + (hole > .5 ? `M${cx - hole} ${cy}a${hole} ${hole} 0 1 0 ${2 * hole} 0a${hole} ${hole} 0 1 0 ${-2 * hole} 0Z` : ''); b.setAttribute('d', f); p.setAttribute('d', f); p.style.opacity = at(t, 0, 180);
    ring.setAttribute('r', r); ring.style.opacity = at(t, 420, 740); ring.style.strokeWidth = 2 + 10 * o;
    ds.forEach((c, i) => { const a = i / 6 * Math.PI * 2 - Math.PI / 2 + turn, x = cx + Math.cos(a) * r, y = cy + Math.sin(a) * r; c.setAttribute('cx', from[i][0] + (x - from[i][0]) * g); c.setAttribute('cy', from[i][1] + (y - from[i][1]) * g); c.style.fill = g > .5 ? '#f3cf78' : '#f4660f'; c.setAttribute('r', 7 + 2 * g); });
    if (t < 1200) requestAnimationFrame(draw); else d.remove();
  }; draw(t0); setTimeout(() => d.remove(), 2500);
}
function goalCheck() {
  for (const a of live(D.accs)) { if (a.type !== 'save') continue; const ok = a.goal > 0 && C.balance(a, D.txs, today()) >= a.goal, was = goalOk.get(a.id); goalOk.set(a.id, ok); if (ok && was === false) setTimeout(() => party(a.id), sheet.open ? 650 : 250); }
}
function party(id) {
  if (!D || !D.byId[id]) return; const p = document.createElement('div'); p.className = 'party'; p.setAttribute('role', 'status'); p.innerHTML = `<div>${ico('goal')}<b>Hedefine ulaştın</b><span>${esc(D.byId[id].name)}</span></div>`; document.body.append(p); const end = () => p.remove();
  if (calm()) { setTimeout(end, 2600); return; }
  $('div', p).animate([{ transform: 'scale(.7)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 380, easing: 'cubic-bezier(.3,1.4,.5,1)' });
  const w = innerWidth, h = innerHeight; for (let i = 0; i < 60; i++) {
    const e = document.createElement('i'), x = (Math.random() - .5) * w * 1.1, y = -h * (.12 + Math.random() * .3), z = Math.random() * 720 - 360; e.className = 'f' + i % 5; p.prepend(e);
    e.animate([{ transform: 'translate(0,0) scale(.4)', easing: 'cubic-bezier(.1,.7,.4,1)' }, { transform: `translate(${x * .8}px,${y}px) rotate(${z / 2}deg)`, offset: .35, easing: 'cubic-bezier(.5,0,.9,.6)' }, { transform: `translate(${x}px,${h * .6}px) rotate(${z}deg)` }], { duration: 1700 + Math.random() * 600, fill: 'forwards' });
  }
  p.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 300, delay: 2500, fill: 'forwards' }).finished.then(end, end);
}
function shine(c) { // kartın üstünden geçen ışık
  if (!c || calm()) return; const g = $('.gl', c); g.getAnimations().forEach(a => a.cancel()); g.animate([{ transform: 'translateX(-180%) rotate(18deg)' }, { transform: 'translateX(310%) rotate(18deg)' }], { duration: 850, easing: 'cubic-bezier(.35,.1,.3,1)' });
}
{ // karta dokununca parmağın olduğu köşeye eğilir
  let c = null, t0 = 0; const q = v => Math.max(-1, Math.min(1, v));
  const up = () => { if (!c) return; const k = c; c = null; setTimeout(() => { if (c === k) return; k.classList.remove('dn'); k.style.transform = ''; $('.lt', k).style.opacity = 0; }, Math.max(0, 200 - (Date.now() - t0))); };
  app.addEventListener('pointerdown', e => {
    const k = e.target.closest('.cc'); if (!k || calm()) return; up(); c = k; t0 = Date.now(); const r = k.parentElement.getBoundingClientRect(), x = q((e.clientX - r.left) / r.width * 2 - 1), y = q((e.clientY - r.top) / r.height * 2 - 1);
    k.classList.add('dn'); k.style.transform = `perspective(900px) rotateX(${-y * 8}deg) rotateY(${x * 10}deg) scale(.975)`; const l = $('.lt', k); l.style.transform = `translate(${x * 45}%,${y * 32}%)`; l.style.opacity = 1; shine(k);
  });
  for (const n of ['pointerup', 'pointercancel']) addEventListener(n, up);
}
let lastTab = '';
const fitTop = () => { const h = $('header', app); if (h) app.style.setProperty('--hh', h.offsetHeight + 'px'); };
addEventListener('resize', fitTop);
const glassOn = () => store.get('glass') !== '0', setGlass = () => document.documentElement.classList.toggle('noglass', !glassOn()); setGlass();
// Odak halkası yalnızca klavyeyle gezinirken görünür
addEventListener('keydown', e => { if (e.key === 'Tab') document.documentElement.classList.add('kbd'); }, true);
addEventListener('pointerdown', () => document.documentElement.classList.remove('kbd'), true);
const colorPref = matchMedia('(prefers-color-scheme: dark)');
function paint() {
  const theme = store.get('theme') || 'auto';
  document.documentElement.classList.toggle('dark',theme === 'dark' || (theme === 'auto' && colorPref.matches));
}
paint(); colorPref.addEventListener('change',paint);
// Ana sayfa düzeni kasada saklanır, yedekle birlikte taşınır
const SECS = { tiles: ['Bakiye kutuları', 'grid'], plan: ['Günlük plan', 'bulb'], next: ['Sıradaki ödemeler', 'cal'], recent: ['Son hareketler', 'list'], accounts: ['Hesaplar', 'bank'], cards: ['Kartlar', 'card'], spend: ['Bu ay nereye gitti', 'chart'], limits: ['Aylık limitler', 'tag'] };
const ACTS = { tx: ['Gider', 'cart', 'tx'], inc: ['Gelir', 'wage', 'txinc'], cash: ['Nakit çek', 'cash', 'qcash'], card: ['Kart öde', 'card', 'qcard'], save: ['Biriktir', 'save', 'tosave'], move: ['Transfer', 'swap', 'qmove'], bill: ['Düzenli', 'cal', 'newbill'], imp: ['Ekstre', 'list', 'imp'] };
const TILES = { bank: ['Bankada', 'bank', 2], save: ['Birikim', 'save', 4], due: ['Kart ekstreleri', 'card', 0], inc: ['Beklenen gelir', 'wage', 3], cash: ['Nakit', 'cash', 1], daily: ['Günlük pay', 'bulb', 1], spent: ['Bu ay harcanan', 'chart', 5], limit: ['Kalan kart limiti', 'card', 3] };
const HOME = { order: Object.keys(SECS), off: ['cards', 'spend', 'limits'], acts: ['tx', 'cash', 'card', 'save'], tiles: ['bank', 'save', 'due', 'inc'] };
function homeCfg() {
  const h = D.cfg.home, ok = (l, o) => Array.isArray(l) ? [...new Set(l)].filter(k => Object.hasOwn(o, k)) : null;
  if (!h) return { ...HOME, off: HOME.order.filter(k => HOME.off.includes(k) || store.get('panel-' + k) === '0') };
  const order = ok(h.order, SECS) || HOME.order;
  return { order: [...order, ...HOME.order.filter(k => !order.includes(k))], off: ok(h.off, SECS) || HOME.off, acts: (ok(h.acts, ACTS) || HOME.acts).slice(0, 4), tiles: ok(h.tiles, TILES) || HOME.tiles };
}
function homeForm() {
  let st = structuredClone(homeCfg()), pane = 'sec';
  show('Ana sayfayı düzenle', `<form class="hm">${F.seg('pane', [['sec', 'Bölümler'], ['tiles', 'Kutular'], ['acts', 'Düğmeler']], pane)}<div id="hm-b"></div><button type="button" class="link" id="hm-r">Varsayılana dön</button>${F.end('Kaydet')}</form>`, async () => { await saveCfg({ home: st }); return 'Ana sayfa kaydedildi'; });
  const f = $('form', sheet), box = $('#hm-b', f), er = $('.err', f);
  const pick2 = (o, l) => `<div class="pks">${Object.entries(o).map(([k, [n, i]]) => `<button type="button" class="pk" data-k="${k}" aria-pressed="${l.includes(k)}">${ico(i)}<span>${n}</span>${l.includes(k) ? `<i>${l.indexOf(k) + 1}</i>` : ''}</button>`).join('')}</div>`;
  const draw = () => {
    er.textContent = '';
    box.innerHTML = pane === 'sec' ? `<p class="sm mut">Sırayı değiştirmek için çizgilerden tutup sürükle.</p><div class="card list ord">${st.order.map(k => `<div class="row" data-k="${k}"><button type="button" class="drag" aria-label="${SECS[k][0]}: yerini değiştir, yukarı ve aşağı ok tuşları">${ico('grip')}</button><label class="chk"><input type="checkbox" ${st.off.includes(k) ? '' : 'checked'}><span>${SECS[k][0]}</span></label></div>`).join('')}</div>`
      : pane === 'tiles' ? `<p class="sm mut">Görmek istediğin kutulara dokun. Seçtiğin sırayla dizilir.</p>${pick2(TILES, st.tiles)}` : `<p class="sm mut">Üst karttaki hızlı düğmeler, en fazla dört tane.</p>${pick2(ACTS, st.acts)}`;
  };
  const sync = () => { st.order = [...box.querySelectorAll('.row')].map(x => x.dataset.k); };
  const step = (row, d) => { // komşu satır yer değiştirir, tutulan satır parmağın altında kalır
    const o = d > 0 ? row.nextElementSibling : row.previousElementSibling; if (!o) return 0; const h = o.offsetHeight;
    if (d > 0) row.before(o); else row.after(o);
    if (!matchMedia('(prefers-reduced-motion:reduce)').matches) o.animate([{ transform: `translateY(${d * h}px)` }, { transform: 'none' }], { duration: 170, easing: 'ease-out' });
    sync(); return d * h;
  };
  f.addEventListener('change', e => {
    if (e.target.name === 'pane') { pane = e.target.value; draw(); return; }
    const row = e.target.closest('.ord .row'); if (row) { const k = row.dataset.k; st.off = e.target.checked ? st.off.filter(x => x !== k) : [...st.off, k]; }
  });
  f.addEventListener('click', e => {
    if (e.target.closest('#hm-r')) { st = structuredClone(HOME); draw(); return; }
    const b = e.target.closest('.pk'); if (!b) return; const k = b.dataset.k, l = st[pane];
    if (l.includes(k)) st[pane] = l.filter(x => x !== k); else if (pane === 'acts' && l.length > 3) { er.textContent = 'En fazla dört düğme seçebilirsin. Önce birini kaldır.'; return; } else st[pane] = [...l, k];
    draw(); $(`.pk[data-k=${k}]`, box).focus({ preventScroll: true });
  });
  f.addEventListener('keydown', e => { const b = e.target.closest('.drag'), d = { ArrowUp: -1, ArrowDown: 1 }[e.key]; if (b && d) { e.preventDefault(); step(b.closest('.row'), d); b.focus(); } });
  let g = null;
  box.addEventListener('pointerdown', e => { const b = e.target.closest('.drag'); if (!b || g) return; e.preventDefault(); b.setPointerCapture(e.pointerId); g = { row: b.closest('.row'), y: e.clientY }; g.row.classList.add('up'); });
  box.addEventListener('pointermove', e => {
    if (!g) return; let dy = e.clientY - g.y; const h = g.row.offsetHeight, d = Math.sign(dy);
    if (Math.abs(dy) > h * .55) { const m = step(g.row, d); g.y += m; dy -= m; if (!m) dy = d * h * .3; }
    g.row.style.transform = `translateY(${dy}px)`;
  });
  const end = () => { if (!g) return; const r = g.row; g = null; r.style.transition = 'transform .18s'; r.style.transform = ''; r.classList.remove('up'); setTimeout(() => { r.style.transition = ''; }, 190); };
  box.addEventListener('pointerup', end); box.addEventListener('pointercancel', end); draw();
}
function appearance() {
  show('Görünüm', `<form>${F.sel('theme','Tema',[['auto','Sistem'],['light','Açık'],['dark','Koyu']],store.get('theme') || 'auto')}
    <div><h2>Efekt</h2><div class="card list sws"><label class="chk"><input type="checkbox" id="p-glass" ${glassOn() ? 'checked' : ''}><span>Cam görünüm</span></label></div></div>
    ${F.end('Kaydet')}</form>`, f => {
    store.set('theme',f('theme').value); store.set('glass', f('p-glass').checked ? '1' : '0'); setGlass(); paint(); render();
  });
}
function render() {
  if (!D || !key) return;
  if (tab !== 'kasa') closeSafe();
  const old = $('main', app), top = old && lastTab === tab ? old.scrollTop : 0;
  if (tab === 'hareket' && lastTab === tab && document.activeElement && document.activeElement.id === 'q') { $('#txlist').innerHTML = txList(); return; }
  const fresh = lastTab !== tab, out = fresh && old && fxOut(old, lastTab); lastTab = tab; if (fresh) { wo = ''; dkTop = 0; }
  app.innerHTML = `<header class="${['kart', 'hesap', 'profil', 'birikim', 'kasa'].includes(tab) ? 'flat' : ''} ${tab === 'profil' ? 'ph' : ''}"></header><main class="${fresh ? 'in' : ''}"><div class="pg${tab === 'kart' || tab === 'hesap' ? ' stg' : ''}" data-p="${tab}">${bad ? `<div class="note" role="alert">${bad} kayıt açılamadı; toplamlar eksik olabilir. Silinmediler.</div>` : ''}${{ plan:planner, ozet, hareket, odeme, rapor, profil, birikim, kasa: kasa, hesap: hesaplar, kart: kartlar }[tab]()}</div></main>${nav()}`;
  $('header', app).append($('main .head, main h1', app)); // sayfa başlığı, saat bölümüyle tek parça sabit durur
  fitTop(); const mn = $('main', app), hd = $('header', app), pi = $('.pimg', app), tint = () => { hd.style.setProperty('--solid', Math.max(0, Math.min(1, 1 - mn.scrollTop / 70)).toFixed(2)); if (pi) { const e = pi.offsetHeight - hd.offsetHeight - 40; hd.style.setProperty('--ph', Math.max(0, Math.min(1, (mn.scrollTop - e + 50) / 50)).toFixed(2)); } };
  deckFit(); mn.scrollTop = top; tint(); mn.addEventListener('scroll', tint, { passive: true });
  fxIn(out); if (fresh) deckIn();
}
const logical = () => ({ ...D, bills: live(D.bills) });
function dues(to) {
  const t = today(), cs = live(D.cards).map(c => ({ card: c, s: C.card(c, D.txs, t) })).flatMap(x => x.s.schedule.filter(r => r.billed).map(r => ({ card: x.card, date: r.date, amt: r.amt })));
  return [...cs, ...C.items(live(D.bills), D.txs, to).filter(i => !i.paid && !i.skip)].sort((a, b) => a.date < b.date ? -1 : a.date > b.date ? 1 : 0);
}
const iName = i => i.card ? i.card.name + ' ekstresi' : i.bill.name, iIcon = i => i.card ? 'card' : cat(i.bill.cat, i.bill.k)[1], iTint = i => i.card ? 3 : TI[i.bill.cat] ?? 0;
const late1 = i => !i.paid && !i.skip && i.date < today();
const payBtn = i => i.card ? `<button class="pay" data-a="paycard" data-v="${i.card.id}" data-amt="${i.amt}">Öde</button>` : i.paid ? `<button class="ic good" data-a="edittx" data-v="${i.paid._p}" aria-label="Tamamlandı, kaydı aç">${ico('ok')}</button>` : `<button class="pay" data-a="${i.skip ? 'unskip' : 'paybill'}" data-v="${i.bill.id}" data-m="${i.per}">${i.skip ? 'Geri al' : i.bill.k === 'inc' ? 'Yattı' : 'Öde'}</button>`;
const openAt = i => i.card ? `data-a="card" data-v="${i.card.id}"` : `data-a="item" data-v="${i.bill.id}" data-m="${i.per}"`;
const payRow = i => `<div class="row">${bx(iIcon(i), iTint(i))}<button class="t" ${openAt(i)}><b>${esc(iName(i))}</b><small><span class="${late1(i) ? 'badc' : ''}">${rel(i.date)}</span>, ${i.amt ? tl(i.amt) : 'Tutar belli değil'}</small></button>${payBtn(i)}</div>`;
const tile = (i, t, l, v, a, d = '') => `<button class="card" data-a="${a}" data-v="${d}">${bx(i, t)}<span><small>${l}</small><b class="${String(v).replace(/<[^>]*>/g, '').length > 11 ? 'long' : ''}">${v}</b></span></button>`;
const back = (t, r = '') => `<div class="head"><div class="bk"><button class="ic" data-a="tab" data-v="ozet" aria-label="Özete dön">${ico('prev')}</button><h1 style="font-size:21px">${t}</h1></div>${r}</div>`;
const accRow = a => `<button class="row" data-a="acc" data-v="${a.id}">${bx(TYPES[a.type][1], { bank: 2, save: 4, cash: 1 }[a.type])}<span class="t"><b>${esc(a.name)}</b><small>${TYPES[a.type][0]}</small></span><span class="r">${tl(C.balance(a, D.txs, today()))}</span></button>`;
function setupList() {
  const h = t => live(D.accs).some(a => a.type === t), l = [['Adın ve profil resmin', D.cfg.p1, 'me', '', 'me'], ['Maaşların yattığı banka hesabı', h('bank'), 'newacc', 'bank', 'bank'], ['Birikim hesabı', h('save'), 'newacc', 'save', 'save'], ['Elindeki nakit', h('cash'), 'newacc', 'cash', 'cash'], ['Kredi kartları', D.cards.length, 'newcard', '', 'card'], ['Maaşlar', D.bills.some(b => b.k === 'inc'), 'newbill', 'inc', 'wage'], ['Faturalar ve düzenli ödemeler', D.bills.some(b => b.k === 'exp'), 'newbill', 'exp', 'bolt']];
  if (l.every(x => x[1]) || store.get('nosetup') === '1') return '';
  return `<div class="sec"><div class="head"><h2>Cepçe’ni hazırla</h2><button class="link" data-a="nosetup">Gizle</button></div><div class="card list">${l.map(([n, ok, a, v, i]) => `<button class="row" data-a="${a}" data-v="${v}">${bx(ok ? 'ok' : i, ok ? 4 : 0)}<span class="t"><b class="${ok ? 'mut' : ''}">${n}</b></span>${ok ? '' : ico('next')}</button>`).join('')}</div></div>`;
}
const nearNote = p => p.near ? `30 gün içindeki ${p.near} ödemenin tutarı belli değil, pay daha düşük olabilir.` : '';
function dailyCard() {
  if (!D.accs.some(a => a.type === 'bank') || bad || stale) return '';
  const h = C.habit(logical(),today()), p = C.forecast(logical(),today(),0,1,h ? h.day : 0), x = p.months[0];
  return `<button class="card brief" data-a="plan"><span class="head"><b>Günlük plan</b>${ico('next')}</span>
    <span class="head"><span>Günlük pay</span><b>${tl(p.daily)}</b></span>
    <span class="head"><span>Ay sonu banka tahmini</span><b>${tl(x.end)}</b></span>
    ${x.min < 0 ? `<small class="badc">${dayName(x.date)} · Beklenen açık ${tl(-x.min)}</small>` : ''}
    ${nearNote(p) ? `<small>${nearNote(p)}</small>` : ''}</button>`;
}
function planner() {
  const t = today(), m = C.ym(t), d = logical();
  const cardBox = (title,html,empty) => `<section class="card planbox"><h2>${title}</h2>${html || '<p class="mut">'+empty+'</p>'}</section>`;
  const row = (label,value) => `<div class="head"><span>${label}</span><b>${value}</b></div>`;
  const h = C.habit(d,t), p = C.forecast(d,t,0,12,h ? h.day : 0), first = p.months[0], banks = d.accs.some(a=>a.type === 'bank');
  const max = Math.max(...p.months.map(x=>Math.abs(x.end)),1);
  const horizon = p.months.map(x=>`<details><summary><div class="head"><span>${monName(x.m)}</span><b>${tl(x.end)}</b>${ico('next')}</div><span class="bar"><i style="width:${hide ? 0 : Math.round(100*Math.abs(x.end)/max)}%;background:var(--${x.end<0?'bad':'good'})"></i></span></summary>
    ${row('Giriş',tl(x.inc))}${row('Çıkış',tl(x.exp))}${row('En düşük · '+dayName(x.date),tl(x.min))}</details>`).join('');
  const cards = live(d.cards).map(c=>({c,s:C.card(c,d.txs,t)}));
  const plans = d.txs.filter(x=>x.n>1 && x.date<=t).map(x=>{
    const c=d.byId[x.from], start=c?.cut ? C.monthOf(x,c) : C.ym(x.date);
    const last=C.addM(start,x.n-1);
    const date=c?.cut ? C.dueOf(last,c) : C.dayIn(last,C.day(x.date));
    return {x,date};
  }).filter(r=>r.date>=t).sort((a,b)=>a.date.localeCompare(b.date));
  const recurring=d.bills.filter(b=>b.k==='exp' && b.every && (!b.end || b.end>=m));
  const bills=recurring.map(b=>{
    const history=d.txs.filter(x=>x.bill===b.id && x.date<=t).sort((a,b)=>b.per.localeCompare(a.per));
    const [a,z]=history, delta=z ? a.amt-z.amt : 0;
    const change=z ? (delta ? ', son ödemede '+(delta>0?'+':'')+tl(delta) : ', son iki ödeme aynı') : '';
    return `<button class="row" data-a="bill" data-v="${b.id}">${bx(cat(b.cat,'exp')[1],TI[b.cat] ?? 0)}<span class="t"><b>${esc(b.name)}</b><small>${b.subscription?'Abonelik, ':''}${b.subscription?EVERY[b.every].toLocaleLowerCase('tr'):EVERY[b.every]}${change}</small></span><b class="r">${b.amt || a?.amt ? tl(b.amt || a.amt) : 'Belli değil'}</b>${ico('next')}</button>`;
  }).join('');
  const subs = recurring.filter(b=>b.subscription);
  const goals=d.accs.filter(a=>a.type==='save' && a.goal && !a.arch).map(a=>{
    const left=Math.max(0,a.goal-C.balance(a,d.txs,today()));
    const recent=d.txs.filter(x=>x.date<=t && x.date>C.addD(t,-90) && x.k!=='adj');
    const pace=C.balance({...a,open:0},recent,t)/3;
    const eta=!left?'Hedefe ulaşıldı':pace>0 ? Math.ceil(left/pace)+' ay kaldı':'Düzenli artış yok';
    return `<div>${row(esc(a.name),tl(left))}<small class="mut">${eta}</small></div>`;
  }).join('');
  const summary=banks ? `${cardBox('Nakit dengesi',row('Günlük pay',tl(p.daily))+(h ? row('Günlük harcama ortalaman',tl(h.day)) : '')+row('Ay sonu banka',tl(first.end))+
    row('En düşük · '+dayName(first.date),tl(first.min))+
    `<p class="sm mut">Günlük pay, önümüzdeki 30 günün bilinen gelir ve ödemelerine göre günde harcayabileceğin tutar. ${nearNote(p)}</p><button class="btn em wide" data-a="simulate">Harcama dene</button>`)}
    ${cardBox('12 aylık banka tahmini',horizon)}` : '<button class="btn" data-a="newacc" data-v="bank">Tahmin için banka hesabı ekle</button>';
  return `${back('Plan')}<p class="mut sm">Bankadaki para, bilinen gelir ve ödemelerle nasıl değişecek? Nakit ve birikim hariç. ${h ? `Son ${h.days} günün günlük harcama ortalaması tahmine katıldı.` : 'Günlük harcama ortalaman, en az 14 günlük kayıt olunca katılır.'} ${p.unknown || p.estimated ? `${[p.unknown ? `Tutarı belli olmayan ${p.unknown} ödeme hesaba katılmadı.` : '', p.estimated ? `${p.estimated} ödemenin tutarı son ödemeden tahmin edildi.` : ''].filter(Boolean).join(' ')}` : ''}</p>
    ${bad || stale ? '<p class="note">Kayıtlar eksik. Tahmin kullanılamıyor.</p>' : summary}
    ${cardBox('Kart kullanımı',cards.map(({c,s})=>row(esc(c.name),c.limit ? '%'+Math.round(Math.max(0,s.total)*100/c.limit) : 'Limit girilmedi')).join(''),'Henüz kart yok.')}
    ${cardBox('Son taksit vadeleri',plans.map(({x,date})=>row(esc(txTitle(x))+' · '+dayName(date),tl(C.split(x.amt,x.n).at(-1)))).join(''),'Planlanmış taksit yok.')}
    ${cardBox('Düzenli giderler',(subs.length ? row('Aktif abonelik',subs.length) : '')+'<div class="rows">'+bills+'</div><button class="btn soft wide" data-a="newbill" data-v="exp">Düzenli gider ekle</button>')}
    ${cardBox('Hedefe kalan',goals+'<p class="sm mut">Son 90 gündeki net artışa göre yaklaşık süre.</p><button class="btn soft wide" data-a="tab" data-v="birikim">Birikimleri yönet</button>')}`;
}
function simulate() {
  show('Bugün harcarsam',`<form>${F.amt('trial','Bankadan tek seferlik gider',0,true)}
    <p class="mut">Bu deneme kayıt oluşturmaz.</p><div id="impact" class="planbox" role="status"></div>${F.end('Etkiyi hesapla')}</form>`, f => {
    const h=C.habit(logical(),today()), p=C.forecast(logical(),today(),need(f('trial')),12,h ? h.day : 0), x=p.months[0], low=p.months.find(a=>a.min<0);
    f('impact').innerHTML=kv2('Ay sonu',tl(x.end))+kv2('Günlük pay',tl(p.daily))+
      (low ? `<p class="badc">${monName(low.m)} içinde açık · ${tl(-low.min)}</p>` : '<p>Bilinen ödemelerde açık görünmüyor.</p>');
    return false;
  });
}
function ozet() {
  const t = today(), m = C.ym(t), o = C.outlook(logical(), t), h = new Date().getHours(), hi = h < 6 ? 'İyi geceler' : h < 12 ? 'Günaydın' : h < 18 ? 'İyi günler' : 'İyi akşamlar';
  const its = C.items(live(D.bills), D.txs, m, m).filter(i => i.bill.k === 'exp' && !i.skip), cs = live(D.cards).map(c => C.card(c, D.txs, t).due), all = its.length + cs.length, done = its.filter(i => i.paid).length + cs.filter(d => !d).length;
  const next = dues(C.addM(m, 1)).filter(i => !i.bill || i.bill.k === 'exp'), late = next.filter(late1), act = (a, i, l, v = '') => `<button data-a="${a}" data-v="${v}"><span>${ico(i)}</span>${l}</button>`;
  const hm = homeCfg(), show1 = hm.order.filter(k => !hm.off.includes(k)), sumOf = k => live(D.accs).filter(a => a.type === k).reduce((s, a) => s + C.balance(a, D.txs, t), 0), mon = () => C.month(C.flows(D.txs), m);
  const daily = () => { const q = C.habit(logical(), t); return C.forecast(logical(), t, 0, 1, q ? q.day : 0).daily; };
  const val = { bank: () => [o.bank, 'hesap'], save: () => [sumOf('save'), 'birikim'], due: () => [o.due, 'kart'], inc: () => [o.inc, 'odeme'], cash: () => [sumOf('cash'), 'hesap'], daily: () => [daily(), 'plan'], spent: () => [mon().exp, 'rapor'], limit: () => [live(D.cards).reduce((s, c) => s + (C.card(c, D.txs, t).left || 0), 0), 'kart'] };
  const box = (h, a, v, l, body, x = '') => `<div class="sec"><div class="head"><h2>${h}</h2><span class="lks">${x}<button class="link" data-a="${a}" data-v="${v}">${l}</button></span></div>${body}</div>`, list = (l, e) => `<div class="card list">${l || `<p class="empty">${e}</p>`}</div>`;
  const notes = `${o.unknown ? `<div class="tip"><span class="bx t1">${ico('warn')}</span><p>${o.unknown} ödemenin tutarı henüz belli değil, kalan hesabına katılmadı.</p></div>` : ''}${setupList()}`;
  const sec = {
    tiles: () => hm.tiles.length ? `<div class="tiles">${hm.tiles.map(k => { const [v, to] = val[k](); return tile(TILES[k][1], TILES[k][2], TILES[k][0], tl(v), 'tab', to); }).join('')}</div>` : '',
    plan: dailyCard,
    next: () => box('Sıradaki ödemeler', 'tab', 'odeme', 'Tümü', list(next.slice(0, 4).map(payRow).join(''), 'Bekleyen ödeme yok.')),
    recent: () => box('Son hareketler', 'tab', 'hareket', 'Tümü', list(D.txs.filter(x => x.date <= t).slice(0, 5).map(txRow).join(''), 'Henüz kayıt yok. Sağ alttaki + ile ekle.')),
    accounts: () => box('Hesaplar', 'tab', 'hesap', 'Tümü', list(live(D.accs).map(accRow).join(''), 'Henüz hesap yok.'), '<button class="link" data-a="newacc" data-v="bank">Ekle</button>'),
    cards: () => box('Kartlar', 'tab', 'kart', 'Tümü', list(live(D.cards).map(c => { const s = C.card(c, D.txs, t); return `<button class="row" data-a="card" data-v="${c.id}"><span class="mc k${D.col[c.id]}"></span><span class="t"><b>${esc(c.name)}</b><small>${s.left === null ? 'Toplam borç' : 'Kalan limit ' + tl(s.left)}</small></span><span class="r">${tl(s.total)}</span></button>`; }).join(''), 'Henüz kart yok.')),
    spend: () => { const r = mon(), l = Object.entries(r.cat).sort((a, b) => b[1] - a[1]).slice(0, 4); return box('Bu ay nereye gitti', 'tab', 'rapor', 'Rapor', list(l.map(([c, v]) => `<div class="row">${bx(cat(c, 'exp')[1], TI[c])}<span class="t"><span class="head"><b>${esc(cat(c, 'exp')[0])}</b><b>${tl(v)}</b></span><span class="bar"><i style="width:${v / (r.exp || 1) * 100}%"></i></span></span></div>`).join(''), 'Bu ay harcama yok.')); },
    limits: () => limits(mon())
  };
  return `<div class="head hdh"><button class="av" data-a="settings" aria-label="Profil ve ayarlar${backupAge() > 13 ? ', yedek zamanı geldi' : ''}">${avIn()}</button><div class="hi" data-a="settings"><p class="mut">${hi},</p><h1>${esc(D.cfg.p1 || 'Hoş geldin')}</h1></div><span class="hdi"><button data-a="kasa" aria-label="Kasa">${ico('safe')}</button><button data-a="tab" data-v="odeme" aria-label="${late.length ? late.length + ' geciken ödeme' : 'Ödemeler, geciken yok'}">${ico('bell')}${late.length ? `<i>${late.length > 9 ? '9+' : late.length}</i>` : ''}</button></span></div>
  <div class="bal"><div class="head"><span>Borçlar ödenince birikime kalan</span><button class="ic" style="margin:-6px -8px -6px 0" data-a="hide" aria-label="${hide ? 'Tutarları göster' : 'Tutarları gizle'}">${ico(hide ? 'off' : 'eye')}</button></div><span class="big">${tl(o.left)}</span><div class="meter"><i style="width:${all ? done / all * 100 : 0}%"></i></div><p>${all ? `Bu ayki ${all} ödemenin ${done} tanesi tamam` : 'Bu ay için henüz ödeme eklenmedi'}</p>
  ${hm.acts.length ? `<div class="acts" style="--n:${hm.acts.length}">${hm.acts.map(k => act(ACTS[k][2], ACTS[k][1], ACTS[k][0])).join('')}</div>` : ''}</div>
  ${live(D.cards).map(c => [c, C.awaited(c, t)]).filter(x => x[1]).slice(0, 4).map(([c, w]) => `<div class="tip old wst"><button class="t" data-a="imp" data-v="${c.id}">${bx('card', 1)}<span><b>${esc(c.name)}, ${monName(w).split(' ')[0]} ekstresi bekleniyor</b><p>${dayName(C.dayIn(w, c.cut))} günü kesildi. Dokun, PDF’i seç.</p></span></button><button class="ic" data-a="skipst" data-v="${c.id}|${w}" aria-label="Bu dönemi hatırlatma">${ico('x')}</button></div>`).join('')}
  ${backupAge() > 13 ? `<button class="tip old" data-a="backup">${bx('shield', 1)}<span class="t"><b>Yedek zamanı geldi</b><p>${backupText()} Dokun, Dosyalar’a kaydet.</p></span>${ico('next')}</button>` : ''}${show1.includes('tiles') ? '' : notes}${show1.map(k => sec[k]() + (k === 'tiles' ? notes : '')).join('')}`;
}
let walT = 'kart';
const walSeg = c => `<div class="wdt" style="--s:${c === 'hesap' ? 1 : 0}">${[['kart', 'Kartlar'], ['hesap', 'Hesaplar']].map(([k, t]) => `<button data-a="tab" data-v="${k}" aria-pressed="${k === c}" aria-label="${t}"><i></i></button>`).join('')}</div>`;
const pager = () => `<div class="head"><button class="ic" data-a="mon" data-v="-1" aria-label="Önceki ay">${ico('prev')}</button><b>${monName(month)}</b><button class="ic" data-a="mon" data-v="1" aria-label="Sonraki ay">${ico('next')}</button></div>`;
const pills = (a, l, cur) => `<div class="pills">${l.map(([k, t]) => `<button data-a="${a}" data-v="${k}" aria-pressed="${k === cur}">${t}</button>`).join('')}</div>`;
const txTitle = t => t.note || (t.k === 'tr' ? (D.byId[t.to] && D.byId[t.to].cut ? 'Kart ödemesi' : 'Transfer') : t.k === 'adj' ? 'Bakiye düzeltme' : cat(t.cat, t.k)[0]);
const txSub = t => t.k === 'tr' ? accName(t.from) + ' → ' + accName(t.to) : accName(t.from || t.to) + (t.n > 1 ? `, ${t.n} taksit` : '');
const txRow = t => `<button class="row" data-a="edittx" data-v="${t._p}">${bx(t.cat ? cat(t.cat, t.k)[1] : t.k === 'tr' ? 'swap' : 'gear', t.k === 'tr' ? 2 : TI[t.cat] ?? 0)}<span class="t"><b>${esc(txTitle(t))}</b><small>${esc(txSub(t))}</small></span><span class="r ${t.k === 'inc' ? 'good' : ''}">${t.k === 'inc' ? '+' : t.k === 'exp' ? '−' : ''}${tl(t.amt)}<small>${t.date === today() ? 'Bugün' : dayName(t.date)}</small></span></button>`;
function txList() {
  const q = flt.q.trim().toLocaleLowerCase('tr'), l = D.txs.filter(t => (q || C.ym(t.date) === month) && (!kind || t.k === kind) && (!q || [txTitle(t), txSub(t), t.cat ? cat(t.cat, t.k)[0] : '', plain(t.amt)].join(' ').toLocaleLowerCase('tr').includes(q)));
  let d = '', h = ''; l.slice(0, 200).forEach(t => { if (t.date !== d) { d = t.date; h += `<div class="dayh">${d === today() ? 'Bugün' : dayName(d)}</div>`; } h += txRow(t); });
  return h || '<p class="empty">Uyan kayıt yok.</p>';
}
const swipeHint = () => store.get('swiped') || !D.txs.length ? '' : '<p class="sm mut" style="text-align:center">Kaydı sağa kaydır: düzenle. Sola kaydır: sil.</p>';
const hareket = () => `${back('Hareketler', '<button class="link" data-a="imp">Ekstre aktar</button>')}<div class="srch">${ico('find')}<input id="q" type="search" placeholder="Tüm aylarda ara" aria-label="Ara" value="${esc(flt.q)}"></div>${pills('kind', [['', 'Tümü'], ['exp', 'Gider'], ['inc', 'Gelir'], ['tr', 'Transfer']], kind)}${pager()}${swipeHint()}<div id="txlist">${txList()}</div>`;
// Kart sayfalarındaki sayılar: sıradaki aya düşen taksit de taksitlerde gösterilir
function cardSums(c) {
  const s = C.card(c, D.txs, today()), l = C.plans(c, D.txs, today()), next = C.ym(s.cutDate), n = Math.min(s.period, l.reduce((a, p) => a + p.parts.filter(q => q.m === next).reduce((x, q) => x + q.amt, 0), 0));
  return { ...s, fresh: s.period - n, inst: s.later + n, plans: l };
}
const instRow = (c, s) => s.inst ? `<button class="kvb" data-a="plans" data-v="${c.id}"><span>Kalan taksitler</span><b>${tl(s.inst)}</b>${ico('next')}</button>` : '';
function plansView(id) {
  const c = D.byId[id]; if (!c) return; const s = cardSums(c), sum = l => l.reduce((a, p) => a + p.amt, 0), all = s.plans.reduce((a, p) => a + sum(p.parts), 0), by = {};
  for (const p of s.plans) for (const q of p.parts) by[q.m] = (by[q.m] || 0) + q.amt;
  const months = Object.entries(by).sort((a, b) => a[0] < b[0] ? -1 : 1), max = Math.max(1, ...months.map(m => m[1]));
  show('Kalan taksitler', `<div class="body"><div class="stm"><span class="mut">${esc(c.name)}</span><b>${tl(all)}</b><span>${s.plans.length} alışveriş, son taksit ${monName(months[months.length - 1][0])} ekstresinde</span></div>
    ${all > s.inst ? `<p class="sm mut">Karta fazla ödediğin ${tl(all - s.inst)} bu taksitlerden düşülecek.</p>` : ''}
    ${c.st && (stFit(c, c.st) || {}).unsure ? `<div class="note"><p>Bu ekstre eski sürümle yüklendi, kalan taksit sayıları fazla görünebilir. Aynı PDF’i yeniden yüklersen düzelir, harcamalar ikinci kez eklenmez.</p><button class="btn soft wide" style="margin-top:10px" data-a="imp" data-v="${c.id}">Ekstreyi yeniden yükle</button></div>` : ''}
    <div><h2>Hangi alışverişten</h2>${s.plans.map(p => `<div class="pp"><div class="head"><b>${esc(p.name || (p.n ? 'Taksitli alışveriş' : 'Diğer taksitler'))}</b><b class="r">${tl(sum(p.parts))}</b></div><small>${p.n ? `Ayda ${tl(p.parts[p.parts.length - 1].amt)}, ${p.parts.length} taksit kaldı` : 'Adı ekstre kaydında bulunamadı'}, ${p.parts.length > 1 ? 'son ' : ''}${monName(p.parts[p.parts.length - 1].m)}</small></div>`).join('')}</div>
    <div><h2>Hangi ekstrede ne kadar</h2>${months.map(([m, v]) => `<div class="pm"><div class="head"><span>${monName(m)}</span><b>${tl(v)}</b></div><span class="bar"><i style="width:${hide ? 0 : Math.round(v / max * 100)}%"></i></span></div>`).join('')}</div></div>`);
}
function cardInfo() {
  const c = D.byId[wo], s = cardSums(c), kv = (k, v) => `<div class="kv"><span>${k}</span><b>${v}</b></div>`, l = D.txs.filter(t => t.from === c.id || t.to === c.id).slice(0, 5), a = (x, i, n) => `<button data-a="${x}" data-v="${c.id}"><span>${ico(i)}</span>${n}</button>`;
  const oldSt = stmtOld(c);
  return `<div class="rnd">${a('paycard', 'up', 'Ödeme yap')}${a('card', 'list', 'Hareketler')}${a('fix', 'swap', 'Borcu düzelt')}${a('editcard', 'gear', 'Düzenle')}</div>
  <div class="pnl"><div class="card"><h2 style="margin-bottom:6px">Kart durumu</h2>${kv('Ödenecek ekstre', tl(s.due))}${s.due ? kv('İlk vade', `<span class="${s.dueDate < today() ? 'badc' : ''}">${dayName(s.dueDate)}, ${rel(s.dueDate).toLocaleLowerCase('tr')}</span>`) : ''}${kv('Dönem içi harcama', tl(s.fresh))}${instRow(c, s)}${kv('Sonraki kesim', dayName(s.cutDate))}${s.left === null ? '' : kv('Kalan limit', tl(s.left)) + `<span class="bar"><i style="width:${Math.max(0, Math.min(100, s.total / c.limit * 100))}%"></i></span><p class="sm mut" style="margin-top:6px">Limitin %${Math.max(0, Math.round(s.total / c.limit * 100))} kadarı dolu</p>`}</div>
  ${oldSt ? `<div class="card fixst"><h2>Yüklediğin ekstreler karıştıysa</h2><p class="mut">Hepsini tek seferde geri alabilirsin. Sonra yeniden yüklersen borcun ekstredekiyle aynı olur.</p><button class="btn em wide" data-a="stdrop" data-v="${c.id}">Ekstreleri geri al</button></div>` : `<button class="btn soft wide" data-a="imp" data-v="${c.id}">Ekstre yükle (PDF)</button>`}
  ${!oldSt && c.sts ? `<div class="sec"><h2>Yüklenen ekstreler</h2><div class="card list">${[...c.sts].reverse().map(x => `<button class="row" data-a="stsum" data-v="${c.id}|${x.m}"><span class="t"><b>${monName(x.m)}</b><small>Borç ${tl(x.total)}, özeti gör</small></span>${ico('next')}</button>`).join('')}</div></div>` : ''}
  <div class="sec"><h2>Son harcamalar</h2><div class="card list">${l.map(txRow).join('') || '<p class="empty">Henüz hareket yok.</p>'}</div></div></div>`;
}
const CHIP = '<div class="chs" aria-hidden="true"><svg viewBox="0 0 52 40"><defs><linearGradient id="cg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff0c4"/><stop offset=".45" stop-color="#d9a648"/><stop offset="1" stop-color="#f3d58c"/></linearGradient></defs><rect x=".5" y=".5" width="51" height="39" rx="7" fill="url(#cg)" stroke="#8a6220" stroke-opacity=".7"/><path d="M0 13h16v14H0M52 13H36v14h16M16 13c0-6 3-7 3-13M36 13c0-6-3-7-3-13M16 27c0 6 3 7 3 13M36 27c0 6-3 7-3 13M16 20h20" fill="none" stroke="#7d5718" stroke-opacity=".75" stroke-width="1.3"/></svg><svg class="nf" viewBox="0 0 24 28" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M4 9.5c2 3 2 6 0 9M9.5 6c3.500 5 3.500 11 0 16M15 2.500c5 7 5 16 0 23"/></svg></div>';
// ---------- kart destesi ----------
// Kartlar üst üste dizilir. Dokunulan kart yukarı uçup kendi sayfasını açar, aşağı çekilince destedeki yerine döner.
const cardFace = (c, btn) => { const s = C.card(c, D.txs, today()), v = tl(s[c.sts ? 'due' : 'total']), t = btn ? 'button' : 'div'; return `<${t} class="cc k${D.col[c.id]}" data-v="${c.id}" ${btn ? 'data-a="cardopen"' : ''}><span class="tx"></span><span class="lt"></span><div class="head"><b>${esc(c.name)}</b><b class="pka">${v}</b></div>${CHIP}<div><span class="sm" style="opacity:.85">${c.sts ? 'Ödenecek ekstre' : 'Toplam borç'}</span><b class="big">${v}</b></div><div class="head sm"><span>Kesim ayın ${c.cut}. günü</span><span>${c.limit ? 'Limit ' + tl(c.limit) : ''}</span></div><span class="gl"></span><span class="rm"></span></${t}>`; };
// Hesaplar tek bir deri cüzdanın içindeki kâğıtlardır; dokunulan kâğıt cüzdandan çıkıp açılır
const accSub = a => { const f = fzOf(a) || a.td; return a.type === 'cash' ? 'Yanındaki para' : a.type === 'save' && a.goal ? `Hedefin %${Math.floor(Math.max(0, Math.min(1, C.balance(a, D.txs, today()) / a.goal)) * 100)} kadarı` : f ? 'Yıllık faiz ' + pct(f.rate) : TYPES[a.type][0]; };
const papC = a => 'p-' + a.type + (a.type === 'save' && live(D.accs).filter(x => x.type === 'save').indexOf(a) % 2 ? ' p-mor' : '');
const papIn = a => { const b = C.balance(a, D.txs, today()); return `<span class="t"><b>${esc(a.name)}</b><small>${accSub(a)}</small></span><b class="${b < 0 ? 'badc' : ''}">${tl(b)}</b>`; };
function wallet(open) { // open: açık hesabın kimliği; o sırada cüzdan aşağıda, kâğıtlar içinde durur
  const l = live(D.accs), n = l.length, st = Math.min(7, 26 / n), sum = f => l.filter(f).reduce((s, a) => s + C.balance(a, D.txs, today()), 0);
  return `<div class="wl${open ? ' low' : ''}" style="--n:${n};--st:${st.toFixed(2)}px"><i class="wb" data-w="back"></i>${l.map((a, i) => a.id === open ? '' : `<button class="pap ${papC(a)}" data-w="${a.id}" data-a="${open ? 'deck' : 'cardopen'}" data-v="${a.id}" ${open ? 'tabindex="-1" aria-hidden="true"' : ''} style="--i:${i};--in:${Math.max(6, 16 - i * 2)}px;--r0:${[-.35, .25, -.15, .2][i % 4]}deg">${papIn(a)}</button>`).join('')}<div class="wf" data-w="front"><span class="wtx"><small>Hesaplardaki toplam para</small><b class="big">${tl(sum(() => true))}</b><small>${l.some(a => a.type === 'save') ? tl(sum(a => a.type === 'save')) + ' kadarı birikim' : n + ' hesap'}</small></span>${open ? '<button class="wfb" data-a="deck" aria-label="Cüzdana geri koy"></button>' : ''}</div></div>`;
}
const sgn = (c, v) => (v ? c : '') + tl(v);
function accInfo() { // cüzdandan çıkan kâğıdın içi
  const c = D.byId[wo], m = C.ym(today()), kv = (k, v) => `<div class="kv"><span>${k}</span><b>${v}</b></div>`, all = D.txs.filter(t => t.from === c.id || t.to === c.id), mon = all.filter(t => t.date.startsWith(m) && t.date <= today() && t.k !== 'adj'), sum = l => l.reduce((s, t) => s + t.amt, 0), a = (x, i, n) => `<button data-a="${x}" data-v="${c.id}"><span>${ico(i)}</span>${n}</button>`;
  const b = C.balance(c, D.txs, today()), p = c.goal ? Math.max(0, Math.min(100, b / c.goal * 100)) : 0, f = fzOf(c) || c.td;
  return `<div class="psum"><small>${{ bank: 'Hesaptaki para', save: 'Biriken para', cash: 'Yanındaki para' }[c.type]}</small><b class="big ${b < 0 ? 'badc' : ''}">${tl(b)}</b>${c.goal ? `<span class="bar"><i style="width:${p}%"></i></span><small>${tl(c.goal)} hedefin %${Math.floor(p)} kadarı</small>` : f ? `<small>${accSub(c)}</small>` : ''}</div>
  <div class="rnd">${a('accmove', 'swap', c.type === 'save' ? 'Para ekle' : c.type === 'cash' ? 'Nakit çek' : 'Para aktar')}${a('acc', 'list', 'Hareketler')}${a('fix', 'calc', 'Bakiyeyi düzelt')}${a('editacc', 'gear', 'Düzenle')}</div>
  <div class="pnl"><div>${c.goal ? kv(b >= c.goal ? 'Hedef' : 'Hedefe kalan', b >= c.goal ? 'Tamamlandı' : tl(c.goal - b)) : ''}${kv('Bu ay giren', sgn('+', sum(mon.filter(t => t.to === c.id))))}${kv('Bu ay çıkan', sgn('−', sum(mon.filter(t => t.from === c.id))))}</div>
  ${fzBox(c)}
  <div><h2>Son hareketler</h2><div class="list">${all.slice(0, 5).map(txRow).join('') || '<p class="empty">Henüz hareket yok.</p>'}</div></div></div>`;
}
const deckOf = k => live(k === 'kart' ? D.cards : D.accs);
function pane(k) {
  const l = deckOf(k), kart = k === 'kart';
  if (!l.length) return `<div class="dks"><span>${kart ? 'Henüz kart yok.' : 'Henüz hesap yok.'}</span></div><button class="btn em wide" data-a="${kart ? 'newcard' : 'newacc'}" data-v="${kart ? '' : 'bank'}">${kart ? 'İlk kartını ekle' : 'İlk hesabını ekle'}</button>`;
  if (!kart) return `<div class="dk">${wallet('')}</div>`;
  const next = dues(today()).filter(i => i.card)[0], h = `<div class="dks"><span>Ödenecek ekstreler</span><b class="big">${tl(l.reduce((s, c) => s + C.card(c, D.txs, today()).due, 0))}</b><span>${next ? `İlk vade ${esc(next.card.name)}, <span class="${next.date < today() ? 'badc' : ''}">${rel(next.date).toLocaleLowerCase('tr')}</span>` : 'Bekleyen kart borcun yok'}</span></div>`;
  return h + `<div class="dk">${l.map((c, i) => `<div class="cs" style="--i:${i};--z:${Math.max(.86, 1 - (l.length - 1 - i) * .035)}">${cardFace(c, true)}</div>`).join('')}</div>`;
}
function cuzdan(k) {
  if (!deckOf(k).some(c => c.id === wo)) wo = '';
  if (wo) { const c = D.byId[wo]; return `<div class="head"><div class="bk"><button class="ic" data-a="deck" aria-label="${k === 'kart' ? 'Kartlara' : 'Hesaplara'} dön">${ico('prev')}</button><h1 style="font-size:21px">${esc(c.name)}</h1></div></div>${k === 'kart' ? `<div class="hero k${D.col[c.id]}"><i class="grab"></i><div class="cs">${cardFace(c)}</div></div>${cardInfo()}` : `<div class="opn"><div class="hero kag"><i class="grab"></i><div class="cs shp ${papC(c)}" data-v="${c.id}" style="--i:${live(D.accs).indexOf(c)}">${accInfo()}</div></div>${wallet(c.id)}</div>`}`; }
  return `${back('Cüzdan', `<button class="ic" data-a="${k === 'kart' ? 'newcard' : 'newacc'}" data-v="${k === 'kart' ? '' : 'bank'}" aria-label="${k === 'kart' ? 'Kart' : 'Hesap'} ekle">${ico('plus')}</button>`)}${walSeg(k)}<div class="panes"><div class="pane">${pane(k)}</div></div>`;
}
const kartlar = () => cuzdan('kart'), hesaplar = () => cuzdan('hesap');
function deckFit() { // sayıya göre aralık: azsa ferah, çoksa sık
  const m = $('main', app); for (const d of app.querySelectorAll('.dk')) {
    const w = $('.wl', d), n = d.children.length, top = d.getBoundingClientRect().top - m.getBoundingClientRect().top + m.scrollTop, low = m.clientHeight - parseFloat(getComputedStyle($('.pg', app)).paddingBottom);
    d.style.minHeight = Math.max(0, low - top) + 'px'; if (w) { const k = +w.style.getPropertyValue('--n'), pk = Math.floor(Math.max(44, Math.min(68, (low - top - 34 - $('.wf', w).offsetHeight) / k))); w.style.setProperty('--pk', pk + 'px'); w.classList.toggle('sik', pk < 58); continue; }
    d.style.setProperty('--pk', Math.round(n > 1 ? Math.max(58, Math.min(86, (low - top - d.children[0].offsetHeight) / (n - 1))) : 0) + 'px');
  }
}
addEventListener('resize', deckFit);
// Kartlar ile Hesaplar yan yana iki sayfadır: parmakla çekilir ya da üstteki düğmeyle yumuşakça kayar
const WAL = ['kart', 'hesap']; let gl = null, glR = 0;
function glOpen() { // komşu sayfayı yanına koyar
  const box = $('.panes', app), cur = $('.pane', app); if (!box || wo || box.children.length > 1) return null;
  box.querySelectorAll('.dn').forEach(e => { e.classList.remove('dn'); e.style.transform = ''; const l = $('.lt', e); if (l) l.style.opacity = 0; });
  const to = tab === 'kart' ? 'hesap' : 'kart', side = document.createElement('div'); side.className = 'pane side'; side.inert = true; side.innerHTML = pane(to); box.append(side); deckFit();
  return { cur, side, to, dir: to === 'hesap' ? 1 : -1, w: $('.pg', app).clientWidth, p: 0, seg: $('.wdt', app) };
}
function glSet(s, p) { // p: 0 bu sayfa, 1 komşu sayfa
  s.p = p; const q = Math.max(0, Math.min(1, p)); s.cur.style.transform = `translateX(${-s.dir * p * s.w}px)`; s.side.style.transform = `translateX(${s.dir * (1 - p) * s.w}px)`;
  s.cur.style.setProperty('--q', (-s.dir * q).toFixed(3)); s.side.style.setProperty('--q', (s.dir * (1 - q)).toFixed(3)); s.cur.style.opacity = 1 - q * .5; s.side.style.opacity = .5 + q * .5;
  const h = s.to === 'hesap', r = h ? q : 1 - q; (h ? s.side : s.cur).style.setProperty('--r', Math.max(0, (r - .35) / .65).toFixed(3));
  s.seg.style.setProperty('--s', r); const on = q > .5 ? s.to : tab; s.seg.querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', b.dataset.v === on));
}
function glEnd(s, go, v = 0) { // kalan yolu yavaşlayarak tamamlar
  const a = s.p, z = go ? 1 : 0, t0 = performance.now(), T = Math.max(220, Math.min(420, 420 * Math.abs(z - a) / (1 + Math.abs(v)) + 140)); cancelAnimationFrame(glR);
  const done = () => { gl = null; if (!s.cur.isConnected) return; if (!go) { s.side.remove(); s.cur.style.cssText = ''; return; } $('main', app).scrollTop = 0; tab = walT = lastTab = s.to; dkTop = 0; render(); };
  const step = t => { if (!s.cur.isConnected) { gl = null; return; } const k = Math.min(1, Math.max(0, (t - t0) / T)); glSet(s, a + (z - a) * (1 - (1 - k) ** 3)); if (k < 1) glR = requestAnimationFrame(step); else done(); };
  glR = requestAnimationFrame(step);
}
{
  let g = null;
  app.addEventListener('touchstart', e => { const t = e.touches[0]; if (gl) { g = null; return; } g = WAL.includes(tab) && D && !wo && e.touches.length === 1 && e.target.closest('main') ? { x: t.clientX, y: t.clientY, at: Date.now() } : null; }, { passive: true });
  app.addEventListener('touchmove', e => {
    if (!g) return; const t = e.touches[0], dx = t.clientX - g.x, dy = t.clientY - g.y;
    if (!g.s) { if (Math.abs(dx) < 8 && Math.abs(dy) < 8) return; if (Math.abs(dx) < 1.2 * Math.abs(dy) || !e.cancelable) { g = null; return; } g.s = gl = glOpen(); if (!g.s) { g = null; return; } g.x = t.clientX; }
    if (e.cancelable) e.preventDefault(); if (!g.s.cur.isConnected) { g = gl = null; return; } const p = -(t.clientX - g.x) * g.s.dir / g.s.w; glSet(g.s, p < 0 ? p * .22 : Math.min(1, p));
  }, { passive: false });
  const end = e => { if (!g) return; const s = g; g = null; if (!s.s) return; if (e.cancelable) e.preventDefault(); const v = s.s.p * s.s.w / Math.max(1, Date.now() - s.at); glEnd(s.s, e.type === 'touchend' && (s.s.p > .38 || (s.s.p > .06 && v > .4)), v); };
  app.addEventListener('touchend', end, { passive: false }); app.addEventListener('touchcancel', end);
}
const SPR = 'cubic-bezier(.22,1.12,.36,1)', zOf = e => +getComputedStyle(e).getPropertyValue('--z') || 1;
function deckIn() { // sayfaya girişte kartlar alttan sırayla gelir
  if (calm()) return; const h = app.clientHeight, y0 = app.getBoundingClientRect().top;
  app.querySelectorAll('.dk .cs').forEach((e, i) => { const z = zOf(e), k = Math.min(i, 7); e.animate([{ transform: `translateY(${h - e.getBoundingClientRect().top + y0 + 30}px) scale(${z * .9})` }, { transform: `translateY(0px) scale(${z})` }], { duration: 560, delay: 60 + k * 75, easing: SPR, fill: 'backwards' }); });
  const w = $('.wl', app); if (w) { w.animate([{ transform: `translateY(${h}px)` }, { transform: 'none' }], { duration: 520, easing: EO, fill: 'backwards' }); w.querySelectorAll('.pap').forEach((e, i) => e.animate([{ transform: 'translateY(var(--sk))' }, { transform: 'none' }], { duration: 520, delay: 400 + Math.min(i, 7) * 70, easing: EO, fill: 'backwards' })); }
  const last = $('.dk .cs:last-child', app)?.firstElementChild; if (last) setTimeout(() => last.isConnected && shine(last), 700);
}
function flyer() { const f = document.createElement('div'); f.className = 'fly'; f.inert = true; f.setAttribute('aria-hidden', 'true'); return f; }
// Kâğıdın cüzdandan çıkışı ve girişi: aynı parçalar eski yerinden yeni yerine kayar
const WE = 'cubic-bezier(.3,.85,.25,1)', walR = () => new Map([...app.querySelectorAll('.wl [data-w]')].map(e => [e.dataset.w, e.getBoundingClientRect()]));
function walGo(was, ms) { const a = app.getBoundingClientRect(), low = y => Math.min(y, a.bottom + 40); app.querySelectorAll('.wl [data-w]').forEach(e => { const b = was.get(e.dataset.w), r = e.getBoundingClientRect(); if (b) e.animate([{ translate: `0px ${low(b.top) - r.top}px` }, { translate: `0px ${low(r.top) - r.top}px` }], { duration: ms, easing: WE }); }); }
function sheetGo(s, a, p, back, ms) { // s: açık kâğıt, a: onun yeri, p: cüzdandaki kâğıdın yeri
  const g = document.createElement('div'), l = p.left - a.left, clip = `inset(0px ${a.right - p.right}px ${Math.max(0, a.height - p.height)}px ${l}px)`, on = [{ transform: 'none', clipPath: 'inset(-20px)' }, { transform: `translateY(${p.top - a.top}px)`, clipPath: clip }], o = back ? {} : { fill: 'backwards' };
  g.className = 'pap gst ' + [...s.classList].filter(x => x.startsWith('p-')).join(' '); g.style.left = l + 'px'; g.style.width = p.width + 'px'; g.innerHTML = papIn(D.byId[s.dataset.id]); s.append(g);
  for (const e of s.children) if (e !== g) e.animate(back ? [{ opacity: 1 }, { opacity: 0 }] : [{ opacity: 0 }, { opacity: 1 }], { duration: back ? 140 : 260, delay: back ? 0 : 150, fill: 'both' });
  g.animate(back ? [{ opacity: 0 }, { opacity: 1 }] : [{ opacity: 1 }, { opacity: 0 }], { duration: back ? 180 : 200, delay: back ? 90 : 0, fill: 'both' });
  return s.animate(back ? on : on.reverse(), { duration: ms, easing: WE, fill: back ? 'forwards' : 'none', ...o }).finished.then(() => g.remove(), () => g.remove());
}
function openAcc(id) {
  const m = $('main', app), p = walR(); dkTop = m.scrollTop; m.scrollTop = 0; wo = id; render(); if (calm() || !p.has(id)) return;
  const s = $('.shp', app); s.dataset.id = id; sheetGo(s, s.getBoundingClientRect(), p.get(id), false, 520); walGo(p, 520);
}
function closeAcc() {
  const id = wo, s = $('.shp', app), a = s.getBoundingClientRect(), was = walR(); wo = ''; render(); $('main', app).scrollTop = dkTop; if (calm()) return;
  const w = $('.wl', app), e = w && [...w.querySelectorAll('.pap')].find(x => x.dataset.w === id); if (!e) return; const p = e.getBoundingClientRect(), b = w.getBoundingClientRect();
  Object.assign(s.style, { position: 'absolute', margin: 0, minHeight: 0, transition: 'none', transform: 'none', left: a.left - b.left + 'px', top: a.top - b.top + 'px', width: a.width + 'px', height: a.height + 'px' }); s.inert = true; s.dataset.id = id; w.append(s); e.style.visibility = 'hidden';
  walGo(was, 520); sheetGo(s, a, p, true, 520).then(() => { e.style.visibility = ''; s.remove(); });
}
function openCard(id) {
  const m = $('main', app); if (!m || !WAL.includes(tab) || wo || !deckOf(tab).some(c => c.id === id)) return; if (tab === 'hesap') return openAcc(id); const list = [...app.querySelectorAll('.dk .cs')], n = list.findIndex(e => e.firstElementChild.dataset.v === id);
  dkTop = m.scrollTop; if (calm() || n < 0) { m.scrollTop = 0; wo = id; render(); return; }
  const a = app.getBoundingClientRect(), info = list.map(e => { const r = e.getBoundingClientRect(); return { e, r, w: e.offsetWidth, h: e.offsetHeight, z: r.width / e.offsetWidth }; }), f = flyer();
  for (const x of info) { x.e.getAnimations().forEach(q => q.cancel()); Object.assign(x.e.style, { position: 'absolute', margin: 0, left: x.r.left - a.left + 'px', top: x.r.top - a.top + 'px', width: x.w + 'px', height: x.h + 'px', transformOrigin: '0 0', transform: `scale(${x.z})` }); }
  f.append(...list); m.scrollTop = 0; wo = id; render(); $('main', app).after(f);
  const hero = $('.hero .cs', app), t = hero.getBoundingClientRect(), H = a.height; hero.style.visibility = 'hidden'; $('main', app).addEventListener('scroll', () => { hero.style.visibility = ''; f.remove(); }, { once: true });
  info.forEach((x, i) => {
    if (i === n) { x.e.animate([{ transform: `translate(0px,0px) scale(${x.z})` }, { transform: `translate(${t.left - x.r.left}px,${t.top - x.r.top}px) scale(${t.width / x.w})` }], { duration: 480, easing: SPR, fill: 'forwards' }).finished.then(() => { hero.style.visibility = ''; f.remove(); shine(hero.firstElementChild); }, () => { hero.style.visibility = ''; f.remove(); }); return; }
    const up = i < n, far = Math.abs(i - n); x.e.animate([{ transform: `translate(0px,0px) scale(${x.z})`, opacity: 1 }, { transform: `translate(0px,${up ? -(x.r.bottom - a.top) - 40 : H - (x.r.top - a.top) + 40}px) scale(${x.z})`, opacity: up ? 0 : 1 }], { duration: 340, delay: Math.max(0, 3 - far) * 25, easing: 'cubic-bezier(.4,0,.7,.4)', fill: 'both' });
  });
  app.querySelectorAll('.rnd button').forEach((e, i) => e.animate([{ transform: 'translateY(26px) scale(.7)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 380, delay: 190 + i * 45, easing: SPR, fill: 'backwards' }));
  $('.pnl', app).animate([{ transform: 'translateY(70vh)' }, { transform: 'none' }], { duration: 480, delay: 120, easing: EO, fill: 'backwards' });
}
function closeCard() {
  const m = $('main', app); if (!m || !wo) return; if (tab === 'hesap') return closeAcc(); const id = wo; if (calm()) { wo = ''; render(); $('main', app).scrollTop = dkTop; return; }
  const a = app.getBoundingClientRect(), r = $('.hero .cs', app).getBoundingClientRect(), p = $('.pnl', app), pr = p.getBoundingClientRect(), f = flyer(), H = a.height;
  Object.assign(p.style, { position: 'absolute', margin: 0, left: pr.left - a.left + 'px', top: pr.top - a.top + 'px', width: p.offsetWidth + 'px', transform: 'none', transition: 'none' }); f.append(p);
  wo = ''; render(); const mn = $('main', app); mn.scrollTop = dkTop; mn.after(f);
  p.animate([{ transform: 'none' }, { transform: `translateY(${Math.max(80, H - (pr.top - a.top))}px)` }], { duration: 280, easing: 'cubic-bezier(.4,0,.8,.5)', fill: 'forwards' }).finished.then(() => f.remove(), () => f.remove());
  const list = [...app.querySelectorAll('.dk .cs')], n = list.findIndex(e => e.firstElementChild.dataset.v === id);
  list.forEach((e, i) => {
    const b = e.getBoundingClientRect(), z = zOf(e), end = { transform: `translate(0px,0px) scale(${z})` };
    if (i === n) { e.animate([{ transform: `translate(${r.left + r.width / 2 - b.left - b.width / 2}px,${r.top - b.top}px) scale(${r.width / e.offsetWidth})` }, end], { duration: 520, easing: SPR, fill: 'backwards' }); return; }
    const up = i < n; e.animate([{ transform: `translate(0px,${up ? -(b.bottom - a.top) - 40 : H - (b.top - a.top) + 40}px) scale(${z})` }, end], { duration: 500, delay: 40 + Math.min(6, Math.abs(i - n)) * 55, easing: SPR, fill: 'backwards' });
  });
  const top = $('.dks', app); if (top) top.animate([{ opacity: 0, transform: 'translateY(-14px)' }, { opacity: 1, transform: 'none' }], { duration: 320, delay: 160, easing: EO, fill: 'backwards' });
}
{ // açık kart parmakla aşağı çekilir, bırakılınca desteye döner
  let g = null; const parts = () => [$('.hero .cs', app), $('.pnl', app), $('.rnd', app)];
  const put = (y, ease) => { const [c, p, r] = parts(); if (!c) return; if (c.classList.contains('shp')) { c.style.transition = ease ? 'transform .32s cubic-bezier(.22,1.12,.36,1)' : 'none'; c.style.transform = y ? `translateY(${y}px)` : ''; return; } for (const e of [c, p, r]) e.style.transition = ease ? 'transform .32s cubic-bezier(.22,1.12,.36,1),opacity .25s' : 'none'; const q = Math.min(1, y / 260); c.style.transform = y ? `translateY(${y}px) scale(${1 - q * .05})` : ''; p.style.transform = y ? `translateY(${y * 1.7}px)` : ''; r.style.transform = y ? `translateY(${y * 1.25}px)` : ''; r.style.opacity = y ? Math.max(0, 1 - q * 2) : ''; };
  app.addEventListener('touchstart', e => { const t = e.touches[0]; if (g && g.on) put(0, true); g = wo && e.touches.length === 1 && e.target.closest('.hero') && $('main', app).scrollTop <= 0 ? { x: t.clientX, y: t.clientY, at: Date.now(), on: false } : null; }, { passive: true });
  app.addEventListener('touchmove', e => {
    if (!g) return; const t = e.touches[0], dx = t.clientX - g.x, dy = t.clientY - g.y;
    if (!g.on) { if (Math.abs(dx) < 7 && Math.abs(dy) < 7) return; if (dy <= 0 || Math.abs(dx) > dy || !e.cancelable) { g = null; return; } g.on = true; }
    if (e.cancelable) e.preventDefault(); put(Math.max(0, dy));
  }, { passive: false });
  const end = e => { if (!g) return; const s = g; g = null; if (!s.on) return; if (e.cancelable) e.preventDefault(); const dy = e.changedTouches[0].clientY - s.y; if (e.type === 'touchend' && wo && (dy > 100 || (dy > 40 && dy / (Date.now() - s.at) > .5))) closeCard(); else put(0, true); };
  app.addEventListener('touchend', end, { passive: false }); app.addEventListener('touchcancel', end);
}
const evRow = i => `<div class="ev"><span><b>${C.day(i.date)}</b>${MON[+i.date.slice(5, 7) - 1].slice(0, 3)}</span><div class="evb t${late1(i) ? 5 : i.bill && i.bill.k === 'inc' ? 4 : iTint(i) === 5 ? 1 : iTint(i)}"><button class="t" ${openAt(i)}><b>${esc(iName(i))}</b><small>${i.paid ? 'Tamamlandı, ' : i.skip ? 'Atlandı, ' : late1(i) ? `<span class="badc">${rel(i.date)}</span>, ` : ''}${i.amt ? (i.guess && !i.card ? 'yaklaşık ' : '') + tl(i.amt) : 'Tutar belli değil'}</small></button>${ico('next')}${payBtn(i)}</div></div>`;
let calM = store.get('cal') === 'ay', calF = '';
const tl0 = v => hide ? '•••' : NF0.format(Math.round(v / 100)) + ' ₺';
function odeme() {
  const t = today(), base = wk || t, m = C.ym(t), nx = C.addM(m, 1), wd = d => (new Date(d + 'T12:00:00').getDay() + 6) % 7;
  const first = calM ? C.dayIn(C.ym(base), 1) : C.addD(base, -wd(base)), cm = calM ? C.ym(base) : C.ym(C.addD(first, 3)), pad = calM ? wd(first) : 0, len = calM ? C.day(C.dayIn(cm, 31)) : 7;
  const days = Array.from({ length: len }, (_, i) => C.addD(first, i)), go = n => calM ? (C.addM(cm, n) === m ? t : C.dayIn(C.addM(cm, n), 1)) : C.addD(base, 7 * n), far = [nx, cm, C.ym(days[len - 1])].sort().pop();
  const all = [...dues(m).filter(i => i.card), ...C.items(live(D.bills), D.txs, far)].sort((a, b) => a.date < b.date ? -1 : 1), isInc = i => !!i.bill && i.bill.k === 'inc', done = i => i.paid || i.skip;
  const fit = { '': () => true, exp: i => !done(i) && !isInc(i), inc: isInc, done }[calF], list = all.filter(fit), open = list.filter(i => !done(i)), sec = (h, l) => l.length ? `<div class="sec"><h2>${h}</h2>${l.map(evRow).join('')}</div>` : '';
  const dots = d => { const l = all.filter(x => x.date === d && !x.skip); return `<span class="dt">${[['late', l.some(late1)], ['exp', l.some(x => !x.paid && !isInc(x) && !late1(x))], ['inc', l.some(x => !x.paid && isInc(x) && !late1(x))], ['paid', l.length && l.every(x => x.paid)]].filter(x => x[1]).map(x => `<i class="d-${x[0]}"></i>`).join('')}</span>`; };
  const inM = all.filter(i => C.ym(i.date) === cm && !i.skip), sum = f => inM.filter(f).reduce((s, i) => s + i.amt, 0), hz = cm > nx ? cm : nx, unk = C.items(live(D.bills), D.txs, hz).filter(i => !done(i) && !isInc(i) && !i.amt && C.ym(i.date) <= hz).length;
  const lo = cm >= m && live(D.accs).some(a => a.type === 'bank') && C.lowest(logical(), t, hz);
  const body = sel ? `<div class="head"><h2>${dayName(sel)}</h2><button class="link" data-a="day" data-v="${sel}">Tümünü göster</button></div><div class="sec">${list.filter(i => i.date === sel).map(evRow).join('') || '<p class="empty">Bu gün kayıt yok.</p>'}<button class="btn soft" data-a="planon" data-v="${sel}">${ico('plus')}Bu güne ödeme ekle</button></div>`
    : calF === 'done' ? sec(monName(cm), list.filter(i => C.ym(i.date) === cm)) : cm !== m && (calM || cm !== nx) ? sec(monName(cm), list.filter(i => C.ym(i.date) === cm))
    : sec('Gecikenler', open.filter(late1)) + sec('Bu ay', open.filter(i => i.date >= t && C.ym(i.date) === m)) + sec('Gelecek ay', open.filter(i => C.ym(i.date) === nx)) + sec('Bu ay tamamlananlar', list.filter(i => done(i) && C.ym(i.date) === m));
  return `<div class="head"><h1>Ödeme takvimi</h1><button class="ic" data-a="newbill" data-v="exp" aria-label="Ödeme ekle">${ico('plus')}</button></div>
  <div class="card weekc" style="padding:8px 8px 12px"><div class="head"><button class="ic" data-a="week" data-v="${go(-1)}" aria-label="Önceki ${calM ? 'ay' : 'hafta'}">${ico('prev')}</button><b>${monName(cm)}</b><button class="ic" data-a="week" data-v="${go(1)}" aria-label="Sonraki ${calM ? 'ay' : 'hafta'}">${ico('next')}</button></div>
  <div class="week ${calM ? 'mon' : ''}">${calM ? ['Pzt', 'Sal', 'Çar', 'Per', 'Cum', 'Cmt', 'Paz'].map(x => `<small>${x}</small>`).join('') + '<span></span>'.repeat(pad) : ''}${days.map((d, i) => `<button data-a="day" data-v="${d}" aria-pressed="${d === sel}" class="${d === t ? 'now' : ''}" aria-label="${dayName(d)}${all.some(x => x.date === d) ? ', kayıt var' : ''}">${calM ? '' : ['Pzt', 'Sal', 'Çar', 'Per', 'Cum', 'Cmt', 'Paz'][i]}<b>${C.day(d)}</b>${dots(d)}</button>`).join('')}</div>
  <div class="calft"><span class="key"><span><i class="d-exp"></i>Ödeme</span><span><i class="d-inc"></i>Gelir</span><span><i class="d-paid"></i>Tamam</span></span><span>${C.ym(base) !== m || sel ? `<button class="link" data-a="caltoday">Bugün</button>` : ''}<button class="link" data-a="calmode">${calM ? 'Haftalık' : 'Aylık'}</button></span></div></div>
  <div class="card"><div class="sum3"><span><small>Kalan ödeme</small><b>${tl0(sum(i => !i.paid && !isInc(i)))}</b></span><span><small>Ödenen</small><b>${tl0(sum(i => i.paid && !isInc(i)) + D.txs.filter(x => x.k === 'tr' && C.ym(x.date) === cm && D.byId[x.to] && D.byId[x.to].cut).reduce((s, x) => s + x.amt, 0))}</b></span><span><small>Beklenen gelir</small><b>${tl0(sum(i => !i.paid && isInc(i)))}</b></span></div>
  ${lo ? `<p class="lo ${lo.min < 0 ? 'badc' : ''}">${ico(lo.min < 0 ? 'warn' : 'bulb')}<span>${lo.min < 0 ? `Banka hesabı ${tl0(-lo.min)} eksiye düşebilir (${dayName(lo.date)}).` : `Bilinen ödemelerle bankada en az ${tl0(lo.min)} kalır (${dayName(lo.date)}).`}${unk ? ` Tutarı belli olmayan ${unk} ödeme hesaba katılmadı.` : ''}</span></p>` : ''}</div>
  ${pills('calf', [['', 'Tümü'], ['exp', 'Ödenecek'], ['inc', 'Gelir'], ['done', 'Tamam']], calF)}
  ${body || '<p class="empty">Burada gösterilecek kayıt yok.</p>'}
  <div class="card list menu"><button class="row" data-a="bills">${bx('list', 0)}<span class="t"><b>Tüm düzenli kayıtlar</b><small>Düzenle, durdur ya da sil</small></span>${ico('next')}</button><button class="row" data-a="ics">${bx('bell', 0)}<span class="t"><b>iPhone takvimine hatırlatma ekle</b><small>Bir gün önce ve o gün bildirim gelir</small></span>${ico('next')}</button></div>`;
}
const axis = v => v < 1e6 ? NF0.format(Math.round(v / 100)) : (v < 1e7 ? (v / 1e5).toFixed(1).replace('.', ',').replace(',0', '') : Math.round(v / 1e5)) + ' bin', NF0 = new Intl.NumberFormat('tr-TR');
const bars = (l, cur, go) => { // gider ve gelir sütunları; dokununca o aya gider
  if (!l.some(x => x.inc || x.exp)) return '<p class="empty">Kayıt ekledikçe grafik burada oluşur.</p>';
  const mx = Math.max(...l.flatMap(x => [x.inc || 0, x.exp])), h = v => `style="height:${v ? Math.max(3, v / mx * 100).toFixed(1) : 0}%"`, T = go ? 'button' : 'span';
  return `<div class="mb ${l.length > 6 ? 'yr' : ''}" ${go ? '' : 'aria-hidden="true"'}>${l.map(x => `<${T} ${go ? `data-a="gomon" data-v="${x.m}" aria-label="${monName(x.m)}, gider ${hide ? 'gizli' : tl0(x.exp)}, gelir ${hide ? 'gizli' : tl0(x.inc)}"` : ''} class="${x.m === cur ? 'on' : ''}"><span class="col"><i class="e" ${h(x.exp)}></i>${x.inc === undefined ? '' : `<i class="g" ${h(x.inc)}></i>`}</span><small>${MON[+x.m.slice(5) - 1].slice(0, 3)}</small></${T}>`).join('')}</div>`;
};
const limits = r => { const l = Object.entries(D.cfg.bud); return `<div class="sec"><div class="head"><h2>Aylık limitler</h2><button class="link" data-a="budgets">Düzenle</button></div><div class="each">${l.map(([c, b]) => { const v = r.cat[c] || 0; return `<div class="row">${bx(cat(c, 'exp')[1], TI[c])}<span class="t"><b>${esc(cat(c, 'exp')[0])}</b><small>${tl(v)} / ${tl(b)}, ${v > b ? `<span class="badc">${tl(v - b)} aşıldı</span>` : `${tl(b - v)} kaldı`}</small><span class="bar"><i style="width:${Math.min(100, v / b * 100)}%;${v > b ? 'background:#cf2440' : ''}"></i></span></span><b class="${v > b ? 'badc' : ''}">%${Math.round(v / b * 100)}</b></div>`; }).join('') || '<p class="empty">Henüz limit yok.</p>'}</div></div>`; };
let per = 'ay';
const repNow = () => { const pl = C.parts(D.txs), yr = per === 'yil'; return { pl, yr, ...C.report(pl, live(D.cards), month, yr, today()) }; };
const pctOf = (a, b) => { const p = b ? Math.round(Math.abs(a - b) / b * 100) : 0; return p && p < 1000 ? ` (%${p})` : ''; };
const versus = r => !r.cmp ? '' : r.yr ? `${+month.slice(0, 4) - 1} yılının ${r.cmp.all ? 'tamamına' : 'aynı aylarına'} göre` : `${r.cmp.day ? `İlk ${r.cmp.day} günde, ` : ''}${MON[+C.addM(month, -1).slice(5) - 1]} ayın${r.cmp.day ? 'ın aynı günlerine' : 'a'} göre`;
const upDown = (a, b, inc) => Math.abs(a - b) <= Math.max(b, 1) / 100 ? 'hemen hemen aynı' : `<b class="${(a > b) === !inc ? 'badc' : 'good'}">${tl(Math.abs(a - b))} ${a > b ? 'fazla' : 'az'}</b>${pctOf(a, b)}`;
const lastMs = (pl, n, f) => Array.from({ length: n }, (_, i) => { const m = C.addM(month, i - n + 1), l = pl.filter(p => p.ym === m && (!f || f(p))), t = C.tally(l); return { m, exp: f ? l.reduce((s, p) => s + p.amt, 0) : t.exp, inc: f ? undefined : t.inc }; });
function rapor() {
  const r = repNow(), { pl, yr, sum, cmp, cov } = r, t = today(), net = sum.inc - sum.exp, by = o => Object.entries(o).sort((a, b) => b[1] - a[1]), share = v => { const p = v / (sum.exp || 1) * 100; return p > 0 && p < .5 ? '&lt;%1' : '%' + Math.round(p); }, word = yr ? 'yıl' : 'ay', none = `<p class="empty">Bu ${word} harcama yok.</p>`;
  const cs = by(sum.cat), top = cs.slice(0, cs.length > 6 ? 5 : 6).map(([c, v]) => [cat(c, 'exp')[0], v, `data-a="repv" data-v="cat|${c}"`]); if (cs.length > 6) top.push(['Diğerleri', cs.slice(5).reduce((s, x) => s + x[1], 0), 'data-a="rep" data-v="kat"']);
  const wait = cov.wait.length ? `<p class="lo">${ico('card')}<span>${cov.wait.slice(0, 3).map(w => `${esc(w.c.name)} ${dayName(w.cut)}`).join(', ')} gününe kadar işlendi. Sonrası yeni ekstreyle gelir.</span></p>` : '';
  const rise = cmp && Object.keys(cmp.now.cat).map(k => [k, cmp.now.cat[k] - (cmp.was.cat[k] || 0)]).sort((a, b) => b[1] - a[1])[0], big = r.items.filter(p => p.t.k === 'exp').sort((a, b) => b.amt - a.amt)[0], inst = r.items.filter(p => p.t.k === 'exp' && (p.t.n > 1 || /\d+\/\d+ taksit$/.test(p.t.note || ''))).reduce((s, p) => s + p.amt, 0);
  const days = cov.full ? C.day(C.dayIn(month, 31)) : cov.day, dayExp = C.tally(r.items.filter(p => p.d <= days)).exp, mons = [...new Set(r.items.map(p => p.ym))].length, row = (i, tint, h, sm, v, at = '') => `<${at ? 'button' : 'div'} class="row" ${at}>${bx(i, tint)}<span class="t"><b>${h}</b><small>${sm}</small></span><span class="r">${v}</span></${at ? 'button' : 'div'}>`;
  const best = yr && mons > 1 ? r.ms.map(m => [m, C.tally(pl.filter(p => p.ym === m)).exp]).sort((a, b) => b[1] - a[1])[0] : null;
  const facts = !sum.exp ? '' : [
    yr ? (mons > 1 ? row('cal', 0, 'Aylık ortalama', `${mons} ayın ortalaması`, tl(Math.round(sum.exp / mons))) : '') : days >= 7 ? row('cal', 0, 'Günlük ortalama', cov.full ? 'Bütün ay' : `İlk ${days} gün`, tl(Math.round(dayExp / days))) : '',
    best ? row('chart', 1, 'En çok harcanan ay', monName(best[0]), tl(best[1]), `data-a="gomon" data-v="${best[0]}"`) : '',
    big ? row(cat(big.t.cat, 'exp')[1], TI[big.t.cat] ?? 0, 'En büyük harcama', `${esc(txTitle(big.t))}, ${dayName(big.t.date)}`, tl(big.amt), `data-a="edittx" data-v="${big.t._p}"`) : '',
    rise && rise[1] > 0 ? row('up', 5, 'En çok artan', esc(cat(rise[0], 'exp')[0]), '+' + tl(rise[1]), `data-a="repv" data-v="cat|${rise[0]}"`) : '',
    inst ? row('card', 3, 'Taksitler', `Harcamanın ${share(inst)} kadarı`, tl(inst)) : ''].join('');
  const chart = yr ? Array.from({ length: 12 }, (_, i) => { const m = month.slice(0, 4) + '-' + String(i + 1).padStart(2, '0'), x = m <= C.ym(t) ? C.tally(pl.filter(p => p.ym === m)) : { inc: 0, exp: 0 }; return { m, exp: x.exp, inc: x.inc }; }) : lastMs(pl, 6), full = chart.filter(x => x.exp || x.inc), avg = k => tl0(full.reduce((s, x) => s + x[k], 0) / (full.length || 1));
  let off = 0; const arcs = top.map(([, v], i) => { const w = v / (sum.exp || 1) * 100, s = `<circle cx="50" cy="50" r="42" fill="none" stroke="${HEX[i]}" stroke-width="10" pathLength="100" stroke-dasharray="${Math.max(0, w - 1)} 100" stroke-dashoffset="${-off}"/>`; off += w; return s; }).join('');
  const view = {
    genel: () => `<div class="card"><div class="sum3"><span><small>Gelir</small><b>${tl0(sum.inc)}</b></span><span><small>Gider</small><b>${tl0(sum.exp)}</b></span><span><small>${net < 0 ? 'Açık' : 'Kalan'}</small><b class="${net < 0 ? 'badc' : sum.inc ? 'good' : ''}">${tl0(Math.abs(Math.round(sum.inc / 100) - Math.round(sum.exp / 100)) * 100)}</b></span></div>
      ${cmp ? `<p class="lo">${ico('chart')}<span>${versus(r)} gider ${upDown(cmp.now.exp, cmp.was.exp)}${cmp.was.inc && cmp.now.inc ? `, gelir ${upDown(cmp.now.inc, cmp.was.inc, 1)}` : ''}.</span></p>` : ''}${sum.inc && net > 0 ? `<p class="lo">${ico('save')}<span>Gelirinin %${Math.round(net / sum.inc * 100)} kadarı elinde kaldı.</span></p>` : ''}${wait}</div>
      <div class="card"><div class="ringb"><svg viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="42" fill="none" stroke="#f1e7e0" stroke-width="10"/>${arcs}</svg><div><span class="sm mut">Harcanan</span><b>${tl(sum.exp)}</b><span class="sm mut">${sum.inc ? `gelirin %${Math.round(sum.exp / sum.inc * 100)} kadarı` : 'gelir yok'}</span></div></div>${top.map(([n, v, at], i) => `<button class="leg" ${at}><i style="background:${HEX[i]}"></i><span>${esc(n)}</span><b>${tl(v)}</b><em>${share(v)}</em>${ico('next')}</button>`).join('') || none}</div>
      ${facts ? `<div class="sec"><h2>Öne çıkanlar</h2><div class="card list">${facts}</div></div>` : ''}
      <div class="card"><div class="head"><h2>${yr ? 'Ay ay ' + month.slice(0, 4) : 'Son altı ay'}</h2><span class="key"><span><i class="ke"></i>Gider</span><span><i class="kg"></i>Gelir</span></span></div>${bars(chart, yr ? '' : month, 1)}${full.length > 1 ? `<p class="sm mut">Ortalama gider ${avg('exp')}, gelir ${avg('inc')}. Aya dokun, raporu açılsın.</p>` : ''}</div>
      <button class="card head" data-a="plan"><span><b>12 aylık plan</b><small class="mut" style="display:block">Önümüzdeki aylarda bankada ne kalır</small></span>${ico('next')}</button>`,
    kat: () => `<div class="sec"><h2>Nereye gitti</h2>${cmp ? `<p class="sm mut">Farklar ${versus(r).replace(/^İ/, 'i')}.</p>` : ''}<div class="each">${cs.map(([k, v]) => { const d = cmp ? (cmp.now.cat[k] || 0) - (cmp.was.cat[k] || 0) : 0; return `<button class="row" data-a="repv" data-v="cat|${k}">${bx(cat(k, 'exp')[1], TI[k] ?? 0)}<span class="t"><span class="head"><b>${esc(cat(k, 'exp')[0])}</b><b>${tl(v)}</b></span><small class="head"><span>${share(v)}</span>${d ? `<span>${tl(Math.abs(d))} ${d > 0 ? 'fazla' : 'az'}</span>` : ''}</small><span class="bar"><i style="width:${v / (cs[0][1] || 1) * 100}%"></i></span></span></button>`; }).join('') || none}</div></div>
      ${sum.inc ? `<div class="sec"><h2>Gelirler</h2><div class="card list">${by(sum.icat).map(([k, v]) => row(cat(k, 'inc')[1], TI[k] ?? 4, esc(cat(k, 'inc')[0]), `Gelirin %${Math.round(v / sum.inc * 100)} kadarı`, tl(v), `data-a="repv" data-v="inc|${k}"`)).join('')}</div></div>` : ''}`,
    hesap: () => { const pp = C.places(r.items, Statement.same), one = p => row(cat(p.cat, 'exp')[1], TI[p.cat] ?? 0, esc(p.name), p.n > 1 ? `${p.n} kez, ortalama ${tl(Math.round(p.amt / p.n))}` : dayName(p.last), tl(p.amt), `data-a="repv" data-v="yer|${esc(p.k)}"`);
      return `<div class="sec"><h2>En çok harcadığın yerler</h2><div class="card list">${pp.slice(0, 8).map(one).join('') || `<p class="empty">Not yazdığın ve ekstreden gelen harcamalar burada toplanır.</p>`}${pp.length > 8 ? `<details class="fold"><summary><span>Diğer ${pp.length - 8} yer</span>${ico('next')}</summary>${pp.slice(8, 60).map(one).join('')}</details>` : ''}</div></div>
      <div class="sec"><h2>Hangi karttan, hesaptan</h2><div class="each">${by(sum.src).map(([id, v]) => { const a = D.byId[id]; return `<button class="row" data-a="repv" data-v="src|${id}">${bx(!a || a.cut ? 'card' : TYPES[a.type][1], !a || a.cut ? 0 : { bank: 2, save: 4, cash: 1 }[a.type])}<span class="t"><span class="head"><b>${esc(accName(id))}</b><b>${tl(v)}</b></span><span class="bar"><i style="width:${v / (sum.exp || 1) * 100}%"></i></span></span></button>`; }).join('') || none}</div></div>`; },
    limit: () => limits(sum)
  };
  return `<div class="head"><h1>Rapor</h1><div class="aysw" role="group" aria-label="Rapor dönemi">${[['ay', 'Ay'], ['yil', 'Yıl']].map(([k, l]) => `<button data-a="per" data-v="${k}" aria-pressed="${per === k}">${l}</button>`).join('')}</div></div>${yr ? pager().replaceAll('Önceki ay', 'Önceki yıl').replaceAll('Sonraki ay', 'Sonraki yıl').replace('data-v="-1"', 'data-v="-12"').replace('data-v="1"', 'data-v="12"').replace(monName(month), month.slice(0, 4)) : pager()}${pills('rep', [['genel', 'Genel'], ['kat', 'Kategori'], ['hesap', 'Yerler'], ...(yr ? [] : [['limit', 'Limitler']])], rep)}${view[rep]()}`;
}
// Rapordaki bir satırın dökümü: kategori, yer, hesap ya da gelir türü
function repView(v) {
  const i = v.indexOf('|'), kd = v.slice(0, i), id = v.slice(i + 1), r = repNow(), f = p => kd === 'inc' ? p.t.k === 'inc' && (p.t.cat || 'digergelir') === id : p.t.k === 'exp' && (kd === 'cat' ? (p.t.cat || 'diger') === id : kd === 'src' ? (p.t.from || '') === id : !!p.t.note && (Statement.same(p.t.note) || p.t.note) === id);
  const l = r.items.filter(f).sort((a, b) => a.t.date < b.t.date ? 1 : -1), sum = x => x.reduce((s, p) => s + p.amt, 0), all = sum(l), six = lastMs(r.pl, 6, f), on = six.filter(x => x.exp);
  const name = kd === 'cat' ? cat(id, 'exp')[0] : kd === 'inc' ? cat(id, 'inc')[0] : kd === 'src' ? accName(id) : (C.places(l, Statement.same)[0] || { name: id }).name, a = r.cmp && sum(r.cmp.n.filter(f)), b = r.cmp && sum(r.cmp.w.filter(f));
  const split = kd === 'cat' ? C.places(l, Statement.same).slice(0, 5).map(p => [p.name, p.amt]) : kd === 'src' ? Object.entries(C.tally(l).cat).sort((x, y) => y[1] - x[1]).slice(0, 6).map(([k, x]) => [cat(k, 'exp')[0], x]) : [];
  show(name, `<div class="body" id="repv"><div class="stm"><span class="mut">${r.yr ? month.slice(0, 4) : monName(month)}, ${l.length} kayıt</span><b>${tl(all)}</b>${b ? `<span class="cmp">${versus(r)} ${upDown(a, b, kd === 'inc')}.</span>` : ''}</div>
    ${on.length > 1 ? `<div>${bars(six, month)}<p class="sm mut">${on.length} ayın ortalaması ${tl0(sum(six.map(x => ({ amt: x.exp }))) / on.length)}</p></div>` : ''}
    ${split.length > 1 ? `<div><h2>${kd === 'src' ? 'Nelere gitti' : 'En çok nerede'}</h2><div class="kvs" style="margin-top:8px">${split.map(([n, x]) => kv2(esc(n), tl(x))).join('')}</div></div>` : ''}
    <div><h2>Kayıtlar</h2>${l.slice(0, 60).map(p => txRow({ ...p.t, amt: p.amt })).join('') || '<p class="empty">Bu dönemde kayıt yok.</p>'}${l.length > 60 ? `<p class="sm mut">Son 60 kayıt gösteriliyor.</p>` : ''}</div></div>`);
}
function birikim() {
  const r = C.month(C.flows(D.txs), C.ym(today()));
  return `<div class="navy" style="padding-bottom:70px">${back('Birikim')}</div><div style="margin-top:-76px;display:grid;gap:12px">${live(D.accs).some(a => a.type === 'save') ? '' : '<button class="card" data-a="newacc" data-v="save"><b>Birikim hesabı ekle</b><p class="mut">Birikimini ve hedefini burada izle.</p></button>'}${live(D.accs).filter(a => a.type === 'save').map(a => { const b = C.balance(a, D.txs, today()), p = a.goal ? Math.min(100, b / a.goal * 100) : 0; return `<button class="card" data-a="acc" data-v="${a.id}"><span class="head" style="justify-content:start">${bx('save', 4)}<span><span class="mut">${esc(a.name)}</span><b style="display:block;font-size:26px;letter-spacing:-.02em">${tl(b)}</b></span></span>${fzOf(a) ? `<span class="kv" style="padding-bottom:0"><span>Bu ay faiz, ${pct(fzOf(a).rate)}</span><b class="good">+${tl((D.txBy[fzId(a, C.ym(today()))] || { amt: 0 }).amt)}</b></span>` : a.td ? `<span class="kv" style="padding-bottom:0"><span>Vade sonu ${dayName(C.termYield(a.td).end)}</span><b class="good">+${tl(C.termYield(a.td).net)}</b></span>` : ''}${a.goal ? `<span class="bar"><i style="width:${p}%"></i></span><span class="kv" style="padding-bottom:0"><span>Hedef ${tl(a.goal)}</span><b>%${Math.floor(p)}</b></span>` : ''}</button>`; }).join('')}<button class="btn" data-a="tosave">${ico('plus')}Birikime aktar</button></div>${limits(r)}`;
}
function profil() {
  const arch = [...D.accs, ...D.cards].filter(a => a.arch);
  const m = (a, i, l, s = '') => `<button class="row" data-a="${a}">${bx(i, 0)}<span class="t"><b>${l}</b>${s ? `<small>${s}</small>` : ''}</span>${ico('next')}</button>`;
  return `<div class="prof ${D.cfg.photo ? '' : 'np'}">${back('Profil', `<button class="ic" data-a="me" aria-label="Adını ve profil resmini düzenle">${ico('pen')}</button>`)}<button class="pimg" data-a="me" aria-label="Profil resmini değiştir">${D.cfg.photo ? `<img src="${D.cfg.photoL || D.cfg.photo}" alt="">` : `<span>${ico('me')}Fotoğraf ekle</span>`}</button><div class="pcv"><h2>${esc(D.cfg.p1 || 'Adını ekle')}</h2><p>${ico('bank')}${live(D.accs).length} hesap<i></i>${ico('card')}${live(D.cards).length} kart</p></div></div>
  <button class="tip bkup ${backupAge() > 13 ? 'old' : ''}" data-a="backup">${bx('shield', backupAge() > 13 ? 1 : 4)}<span class="t"><b>${backupAge() > 13 ? 'Yedek zamanı geldi' : store.get('backup') ? 'Şifreli yedek al' : 'İlk yedeğini al'}</b><p>${backupText()}</p></span>${ico('next')}</button>
  <div class="card list menu">${m('hesaplar','bank','Hesaplarım ve kartlarım','Ekle, düzenle, bakiyeleri gör')}${m('edithome','grid','Ana sayfayı düzenle','Bölümler, kutular ve hızlı düğmeler')}${m('appearance','eye','Görünüm','Tema ve cam görünüm')}${m('history','list','Tüm hareketler')}${m('cats', 'tag', 'Kendi kategorilerim')}</div>
  <div class="card list menu">${waitingWorker ? m('refresh','arrow','Güncellemeyi aç','Kayıtların yerinde kalır') : ''}${m('safety','shield','Güvenlik ve kilit','Otomatik kilit ve depolama')}${m('checkfile','ok','Yedeği doğrula')}${m('trash','back','Çöp kutusu',D.trash.length + ' kayıt')}</div>
  <div class="card list menu">${m('backup', 'save', 'Şifreli yedek al', 'Yalnızca parolanla açılır')}${m('restore', 'back', 'Yedekten geri yükle')}${m('imp', 'list', 'Ekstreden aktar', 'Banka dosyasından toplu kayıt')}${m('csv', 'fee', 'Excel için dışa aktar', 'Şifresizdir, dikkatli sakla')}${m('chpw', 'lock', 'Parolayı değiştir', 'Yeni kurtarma kodu da verir')}</div>
  ${arch.length ? `<div class="sec"><h2>Arşiv</h2><div class="card list">${arch.map(a => `<button class="row" data-a="${a.cut ? 'card' : 'acc'}" data-v="${a.id}">${bx(a.cut ? 'card' : 'bank', 0)}<span class="t"><b>${esc(a.name)}</b></span></button>`).join('')}</div></div>` : ''}
  <button class="btn bad" data-a="lock">${ico('lock')}Uygulamayı kilitle</button><p class="sm mut" style="text-align:center">${remembered ? 'Bu telefonda parola sorulmuyor. Kilitlersen yeniden sorulur.' : minutes() + ' dakika dokunulmazsa kendiliğinden kilitlenir.'} Ana ekrandan uygulamayı silmek kayıtları da siler.</p>`;
}
const backupAge = () => { const t = +(store.get('backup') || store.get('born') || Date.now()); return !store.get('backup') && D && D.txs.length > 5 ? 99 : Math.floor((Date.now() - t) / 864e5); };
const changes = () => Number(store.get('changes')) || 0;
function changed(n = 1) { store.set('changes', String(changes() + n)); }
const backupText = () => {
  const t = +store.get('backup');
  return (t ? 'Son yedek · ' + new Date(t).toLocaleDateString('tr-TR') : 'Doğrulanmış yedek yok') +
    ' · ' + changes() + ' değişiklik' + (store.get('pending') ? ' · Dosyayı doğrula' : '');
};
function welcome() {
  lastTab = ''; app.innerHTML = `<div class="wel"><div class="tx"><div class="logo"><img src="cepce-192.png" alt=""><span>Cepçe</span></div><h1>Bütçen artık<br><span>cebinde</span></h1><p>Maaşlar, faturalar, kartlar ve birikim. Hepsi telefonunda, parolanla şifreli.</p></div>
  <svg class="pic" viewBox="0 0 400 330" aria-hidden="true"><defs><linearGradient id="ph" x1="0" x2="1" y2="1"><stop stop-color="#ffb366"/><stop offset="1" stop-color="#f4640f"/></linearGradient><linearGradient id="cr" x1="0" x2="1" y2="1"><stop stop-color="#6b2a55"/><stop offset="1" stop-color="#2a1030"/></linearGradient><linearGradient id="mn" x1="0" x2="1" y1="1" y2="0"><stop stop-color="#f05a0a"/><stop offset="1" stop-color="#ffc27a"/></linearGradient><linearGradient id="gd" x1="0" x2="1" y2="1"><stop stop-color="#ffe7b0"/><stop offset="1" stop-color="#dba53f"/></linearGradient></defs>
  <ellipse cx="205" cy="306" rx="150" ry="18" fill="#0d0510" opacity=".55"/>
  <g transform="rotate(-13 190 170)"><rect x="118" y="26" width="152" height="272" rx="27" fill="#b03d0c"/><rect x="110" y="22" width="152" height="272" rx="27" fill="url(#ph)"/><rect x="119" y="31" width="134" height="254" rx="20" fill="#ff8f45"/><rect x="164" y="39" width="44" height="11" rx="5.500" fill="#7a2408"/><rect x="133" y="222" width="106" height="44" rx="12" fill="#fff" opacity=".22"/><path d="M147 238h44M147 250h26" stroke="#fff" stroke-width="5" stroke-linecap="round"/><circle cx="222" cy="244" r="10" fill="#ffc27a"/></g>
  <g transform="rotate(-10 60 190)"><rect x="22" y="158" width="86" height="68" rx="13" fill="#ffd0a0" opacity=".3" stroke="#fff" stroke-opacity=".45"/><circle cx="65" cy="192" r="16" fill="url(#mn)"/><path d="M65 184v16M57 192h16" stroke="#1c0c20" stroke-width="3.500" stroke-linecap="round"/></g>
  <g transform="rotate(-11 240 165)"><rect x="124" y="112" width="232" height="144" rx="18" fill="#0d0510" opacity=".45"/><rect x="118" y="100" width="232" height="144" rx="18" fill="url(#cr)" stroke="#d99ab0" stroke-opacity=".6"/><path d="M270 100h62a18 18 0 0 1 18 18v108z" fill="#fff" opacity=".06"/><rect x="138" y="152" width="38" height="30" rx="7" fill="url(#gd)"/><path d="M138 162h38M138 172h38M157 152v30" stroke="#9a6d1d" stroke-width="1.500" opacity=".6"/><path d="M138 126h62" stroke="#fff" stroke-width="7" stroke-linecap="round"/><path d="M138 210h22M170 210h22M202 210h22M234 210h22" stroke="#e6cfd2" stroke-width="6" stroke-linecap="round"/><circle cx="300" cy="212" r="15" fill="#ff8a3d"/><circle cx="319" cy="212" r="15" fill="#fae6a5" opacity=".85"/></g>
  <g transform="rotate(-6 176 48)"><rect x="126" y="26" width="98" height="44" rx="13" fill="#fff"/><path d="M140 42h36M140 54h22" stroke="#57233f" stroke-width="5" stroke-linecap="round"/><circle cx="204" cy="48" r="11" fill="#dcf6e8"/><path d="M199 48l4 4 7-8" fill="none" stroke="#0a7f50" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></g>
  <circle cx="318" cy="62" r="38" fill="#ff8a3d" opacity=".14"/><path d="M276 90l28-26 16 14 34-36-10-10 34-5-5 34-10-10-44 47-16-14-19 18z" fill="url(#mn)"/></svg>
  <div class="ft"><button class="btn mint" data-a="setup">Başla ${ico('arrow')}</button><button class="link" data-a="newphone">Yedeğim var, geri yükle</button></div></div>`;
}
// ---------- kasa: 6 haneli şifreyle açılır, hiçbir toplam, rapor, takvim ya da dışa aktarma bu kayıtları okumaz ----------
const GOLD = { gram: ['Gram altın', 'gr'], ceyrek: ['Çeyrek altın', 'adet'], yarim: ['Yarım altın', 'adet'], tam: ['Tam altın', 'adet'], ata: ['Cumhuriyet (Ata) altını', 'adet'], resat: ['Reşat altını', 'adet'], b22: ['22 ayar bilezik', 'gr'], b18: ['18 ayar takı', 'gr'], b14: ['14 ayar takı', 'gr'], gumus: ['Gümüş', 'gr'] };
const FX = { USD: 'Amerikan doları', EUR: 'Euro', GBP: 'İngiliz sterlini', CHF: 'İsviçre frangı', JPY: 'Japon yeni', CAD: 'Kanada doları', AUD: 'Avustralya doları', SEK: 'İsveç kronu', NOK: 'Norveç kronu', DKK: 'Danimarka kronu', SAR: 'Suudi riyali', AED: 'BAE dirhemi', KWD: 'Kuveyt dinarı', QAR: 'Katar riyali', CNY: 'Çin yuanı', RUB: 'Rus rublesi', AZN: 'Azerbaycan manatı' };
const SAFE = { gold: ['Altın ve gümüş', 'gem', 1, 'Altın ekle'], fx: ['Döviz', 'swap', 2, 'Döviz ekle'], doc: ['Çek ve senet', 'paper', 3, 'Çek ya da senet ekle'], other: ['Diğer değerler', 'safe', 4, 'Başka bir şey ekle'] };
let kk = null, kd = null, kp = null, kbusy = false; // anahtar ve açık içerik yalnızca kasa açıkken bellekte durur
function closeSafe() { kk = kd = kp = null; if (tab === 'kasa' && sheet.open) sheet.close(); }
const safeWait = () => Math.max(0, Math.ceil(((+store.get('ktime') || 0) - Date.now()) / 1000));
async function safeFresh(pin, data, g) { // yeni anahtar ve yeni kurtarma kodu; kod ekrana gelmeden önce kaydedilir
  const s = await C.createSafe(pin, meta.vid, data), rec = { ...s.safe, t: 'safe' }; if (g !== gen) throw { code: 'revoked' }; await put('vault/safe', rec); if (g !== gen) throw { code: 'revoked' }; D.safe = { ...rec, id: 'safe', _p: 'vault/safe' }; return s;
}
async function saveSafe(data) { const k = kk, g = gen; if (!k) throw { code: 'revoked' }; const box = await C.enc(k, data, 'kasa/' + meta.vid); if (g !== gen) throw { code: 'revoked' }; await put('vault/safe', { ...D.safe, t: 'safe', box }); if (kk === k) { kd = data; render(); } }
const padText = { open: ['Kasa şifresi', '6 haneli şifreni gir'], old: ['Şimdiki şifre', 'Önce eski şifreni gir'], new: ['Yeni şifre', '6 haneli bir şifre seç'], again: ['Bir daha gir', 'Aynı şifreyi tekrarla'] };
const safeHead = (x = '') => back('Kasa', x);
function padPaint(msg, bad) {
  const d = $('.pdots', app), t = $('#pmsg', app); if (!d) return; [...d.children].forEach((i, n) => i.classList.toggle('on', n < kp.buf.length)); d.setAttribute('aria-label', kp.buf.length + ' hane girildi');
  if (msg) { t.textContent = msg; t.classList.toggle('badc', !!bad); if (bad) { d.classList.remove('shake'); void d.offsetWidth; d.classList.add('shake'); } }
}
async function padKey(v) {
  if (!kp || kbusy || tab !== 'kasa' || sheet.open) return;
  if (v === 'del') { kp.buf = kp.buf.slice(0, -1); padPaint(); return; }
  const w = kp.stage === 'open' || kp.stage === 'old' ? safeWait() : 0; if (w) { padPaint(`Çok fazla yanlış deneme. ${w > 60 ? Math.ceil(w / 60) + ' dakika' : w + ' saniye'} bekle.`, true); return; }
  if (kp.buf.length > 5) return; kp.buf += v; padPaint(); if (kp.buf.length < 6) return;
  const p = kp, pin = p.buf, g = gen; kbusy = true; $('.pad', app).classList.add('busy');
  try {
    if (p.stage === 'open' || p.stage === 'old') {
      let k; try { k = await C.openSafe(D.safe, pin, false, meta.vid); } catch {
        if (g !== gen || kp !== p) return; const n = (+store.get('kfail') || 0) + 1; store.set('kfail', String(n)); if (n > 4) store.set('ktime', String(Date.now() + Math.min(60, 5 ** (n - 5)) * 60000));
        p.buf = ''; padPaint(n > 4 ? 'Çok fazla yanlış deneme. Biraz bekle.' : `Şifre yanlış. ${5 - n} hakkın kaldı.`, true); return;
      }
      if (g !== gen || kp !== p) return; store.set('kfail', '0'); store.set('ktime', '0');
      if (p.stage === 'old' && !p.go) { kp = { stage: 'new', buf: '', auth: [pin, false] }; render(); return; }
      const data = await C.dec(k, D.safe.box, 'kasa/' + meta.vid); if (g !== gen || kp !== p) return;
      let code = ''; if (p.go || !D.safe.rec || D.safe.pw) { padPaint(p.go ? 'Yeni kod hazırlanıyor…' : 'Kasan yeni düzene geçiyor…'); const s = await safeFresh(pin, data, g); k = s.key; code = s.code; if (kp !== p) return; }
      kk = k; kd = data; kp = null; touched = Date.now(); const from = dotPos(), ask = code || !D.safe.ok, me = k; render(); haloFx(from);
      if (ask) setTimeout(() => { if (kk === me && !sheet.open) code ? safeCode(code) : safeCheck(); }, calm() ? 0 : 1250);
    } else if (p.stage === 'new') {
      if (new Set(pin).size < 3 || '01234567890'.includes(pin) || '09876543210'.includes(pin)) { p.buf = ''; padPaint('Bu şifre kolay tahmin edilir, başka bir tane seç.', true); return; }
      kp = { ...p, stage: 'again', buf: '', pin }; render();
    } else if (pin !== p.pin) { kp = { ...p, stage: 'new', buf: '', pin: '' }; render(); padPaint('İki şifre aynı değil. Baştan gir.', true); }
    else if (p.auth) {
      const o = await C.rekeySafe(D.safe, p.auth[0], p.auth[1], meta.vid, pin); if (g !== gen || kp !== p) return;
      await put('vault/safe', o); const k = await C.openSafe(o, pin, false, meta.vid), data = await C.dec(k, o.box, 'kasa/' + meta.vid); if (g !== gen || kp !== p) return;
      store.set('kfail', '0'); store.set('ktime', '0'); kk = k; kd = data; kp = null; touched = Date.now(); render(); toast('Kasa şifresi değişti');
    } else if (!D.safe) {
      const data = { items: [], px: {}, at: '' }, s = await safeFresh(pin, data, g); if (kp !== p) return; kk = s.key; kd = data; kp = null; touched = Date.now(); render(); safeCode(s.code);
    }
  } catch (e) { console.error(e); if (kp === p) { p.buf = ''; padPaint(errText(e), true); } } finally { kbusy = false; const e = $('.pad', app); if (e) e.classList.remove('busy'); }
}
const codeOk = async () => { const o = { ...D.safe, ok: 1 }; await put('vault/safe', o); D.safe = o; };
function safeCode(code) {
  show('Kasa kurtarma kodun', `<form><p>Kasa şifreni unutursan yeni şifreyi yalnızca bu kodla belirlersin. Uygulama parolan kasayı açmaz.</p><div class="code" id="code">${esc(code)}</div><p class="sm mut">Kâğıda yaz ya da iPhone’un Parolalar uygulamasına kaydet. Bir daha gösterilmez. Uygulamanın kurtarma kodundan farklıdır, ikisini ayrı adlarla sakla.</p><button type="button" class="btn soft wide" data-a="copycode">Kodu kopyala</button><p class="note">Hem şifreni hem bu kodu kaybedersen kasadakiler geri getirilemez.</p>${F.end('Kaydettim')}</form>`, async () => { if (!kk) throw { code: 'revoked' }; await codeOk(); return 'Kasa kurtarma kodun hazır'; });
}
const codeIn = () => `<label class="f">Kasa kurtarma kodu<input id="ks-code" autocomplete="off" autocapitalize="characters" autocorrect="off" spellcheck="false" maxlength="60" placeholder="XXXX-XXXX-…"></label>`;
const tryCode = async (v, g) => { try { await C.openSafe(D.safe, v, true, meta.vid); } catch { throw { show: 'Kod uymadı. Uygulamanın değil, kasanın kurtarma kodunu gir.' }; } if (g !== gen) throw { code: 'revoked' }; };
function safeCheck() { // kod gösterildi ama kaydedildiği onaylanmadı
  show('Kasa kodunu kaydettin mi?', `<form><p class="mut">Kurtarma kodun geçen sefer gösterildi ama kaydettiğini onaylamadın. Kaydettiysen buraya gir, kaydetmediysen yeni bir kod al.</p>${codeIn()}${F.end('Kodu doğrula')}<button type="button" class="btn soft wide" data-a="kcode">Yeni kod al</button></form>`, async f => { const g = gen; await tryCode(f('ks-code').value, g); await codeOk(); return 'Kod doğru, kasan güvende'; });
}
function safeForgot() {
  if (!D.safe.rec) return show('Kasa şifremi unuttum', '<div class="body"><p>Bu kasa için henüz kurtarma kodu oluşturulmadı. Kodun, kasayı 6 haneli şifrenle bir kez açtığında gösterilir.</p><button class="btn em wide" data-a="close">Tamam</button></div>');
  show('Kasa şifremi unuttum', `<form><p class="mut">Kasanın kurtarma kodunu gir, sonra yeni bir 6 haneli şifre seç. Kasandakiler silinmez.</p>${codeIn()}${F.end('Devam et')}</form>`, async f => {
    const v = f('ks-code').value, g = gen; await tryCode(v, g); kp = { stage: 'new', buf: '', auth: [v, true] }; render();
  });
}
const safeKind = i => i.k === 'cek' || i.k === 'senet' ? 'doc' : i.k, pxKey = i => i.k === 'gold' ? 'g_' + i.s : 'f_' + i.s, qty = v => nf.format(v / 100).replace(/,00$/, '').replace(/(,\d)0$/, '$1');
const safeVal = i => i.k === 'gold' || i.k === 'fx' ? (kd.px[pxKey(i)] ? Math.round(i.q * kd.px[pxKey(i)] / 100) : null) : i.k === 'other' ? i.amt : i.dir === 'out' ? -i.amt : i.amt;
const safeName = i => i.k === 'gold' ? GOLD[i.s][0] : i.k === 'fx' ? FX[i.s] : i.name;
const safeSub = i => i.k === 'gold' ? qty(i.q) + ' ' + GOLD[i.s][1] : i.k === 'fx' ? qty(i.q) + ' ' + i.s : i.k === 'other' ? '' : `${i.k === 'cek' ? 'Çek' : 'Senet'}, ${i.dir === 'out' ? 'ödenecek' : 'alınacak'}, `;
function kasa() {
  if (!kk) {
    if (!D.safe && !kp) return `<div class="navy walh">${safeHead()}</div><div class="kintro"><span class="kico">${ico('safe')}</span><h2>Kendi kasan</h2><p class="mut">Altın, döviz, çek ve senetlerini burada tut. Açmak için her seferinde 6 haneli şifren sorulur.</p><p class="mut">Buradaki hiçbir şey özet, rapor, takvim veya Excel dosyasında görünmez.</p><button class="btn wide" data-a="kstart">Şifre belirle</button></div>`;
    if (!kp) kp = { stage: 'open', buf: '' };
    const [h, m] = padText[kp.stage], key = (v, t, l) => `<button data-a="kkey" data-v="${v}" ${l ? `aria-label="${l}"` : ''}>${t}</button>`;
    return `<div class="navy walh">${safeHead()}</div><div class="pad"><span class="kico">${ico('safe')}</span><h2>${h}</h2><p class="mut" id="pmsg" role="status">${m}</p><div class="pdots" role="img" aria-label="${kp.buf.length} hane girildi">${Array.from({ length: 6 }, (_, i) => `<i class="${i < kp.buf.length ? 'on' : ''}"></i>`).join('')}</div><div class="pkeys">${[1, 2, 3, 4, 5, 6, 7, 8, 9].map(n => key(n, n)).join('')}<span></span>${key(0, 0)}${key('del', ico('del'), 'Son haneyi sil')}</div>${kp.stage === 'open' ? '<button class="link" data-a="kforgot">Şifremi unuttum</button>' : ''}</div>`;
  }
  const t = today(), tot = l => l.reduce((s, i) => s + (safeVal(i) || 0), 0), all = kd.items, priced = all.some(i => i.k === 'gold' || i.k === 'fx'), miss = all.filter(i => safeVal(i) === null).length;
  const one = i => { const v = safeVal(i), late = i.due && i.due < t; return `<button class="row" data-a="kedit" data-v="${i.id}">${bx(SAFE[safeKind(i)][1], SAFE[safeKind(i)][2])}<span class="t"><b>${esc(safeName(i))}</b><small>${esc(safeSub(i))}${i.due ? `<span class="${late ? 'badc' : ''}">${dayName(i.due)}</span>` : ''}${i.note ? (safeSub(i) || i.due ? ', ' : '') + esc(i.note) : ''}</small></span><span class="r">${v === null ? '<small>Fiyat girilmedi</small>' : tl(v)}</span></button>`; };
  const sec = Object.entries(SAFE).map(([k, [n, , , add]]) => { const l = all.filter(i => safeKind(i) === k).sort((a, b) => (a.due || '') < (b.due || '') ? -1 : 1); return `<div class="sec"><div class="head"><h2>${n}</h2>${l.length > 1 ? `<b class="mut">${tl(tot(l))}</b>` : ''}</div><div class="card list">${l.map(one).join('')}<button class="row addr" data-a="kadd" data-v="${k === 'doc' ? 'cek' : k}">${bx('plus', 1)}<span class="t"><b>${add}</b></span></button></div></div>`; }).join('');
  return `<div class="navy walh">${safeHead(`<button class="ic" data-a="kclose" aria-label="Kasayı kapat">${ico('lock')}</button>`)}<p>Kasadaki toplam değer</p><b class="big">${tl(tot(all))}</b>${miss ? `<p style="margin-top:6px">${miss} kaydın fiyatı girilmedi, toplama katılmadı.</p>` : kd.at && priced ? `<p style="margin-top:6px">Fiyatları ${dayName(kd.at)} günü girdin.</p>` : ''}${priced ? '<button class="kpx" data-a="kprice">Fiyatları güncelle</button>' : ''}</div>${sec}<button class="btn soft wide" data-a="kpin">Kasa şifresini değiştir</button><button class="btn soft wide" data-a="kcode">Yeni kurtarma kodu al</button><p class="sm mut" style="text-align:center">Bu sayfadan çıkınca ya da 2 dakika dokunmayınca kasa kendiliğinden kapanır.</p>`;
}
function safeItem(i) {
  const ed = !!i.id, doc = safeKind(i) === 'doc', px = i.k === 'gold' || i.k === 'fx', opts = i.k === 'gold' ? Object.entries(GOLD).map(([k, v]) => [k, v[0]]) : Object.entries(FX).map(([k, v]) => [k, `${v} (${k})`]);
  const s0 = i.s || (i.k === 'gold' ? 'gram' : 'USD'), unit = s => i.k === 'gold' ? GOLD[s][1] : s, lab = s => i.k === 'gold' ? (GOLD[s][1] === 'gr' ? 'Bir gramı kaç TL' : 'Tanesi kaç TL') : `1 ${s} kaç TL`;
  show(ed ? 'Kaydı düzenle' : SAFE[safeKind(i)][3], `<form>${px ? F.sel('ks-s', 'Türü', opts, s0) + `<div class="two">${F.amt('ks-q', `<span id="ks-ql">Miktar (${unit(s0)})</span>`, i.q)}${F.amt('ks-p', `<span id="ks-pl">${lab(s0)}</span>`, kd.px[pxKey({ k: i.k, s: s0 })])}</div><p class="sm mut">Fiyatı bilmiyorsan boş bırak. Girdiğin fiyat bu türdeki bütün kayıtlara uygulanır.</p>`
    : doc ? `${F.seg('ks-k', [['cek', 'Çek'], ['senet', 'Senet']], i.k)}${F.seg('ks-d', [['in', 'Alacağım'], ['out', 'Ödeyeceğim']], i.dir || 'in')}${F.text('ks-n', 'Kiminle', i.name, 'Kişi veya firma', 60)}<div class="two">${F.amt('ks-a', 'Tutar (TL)', i.amt)}${F.date('ks-t', 'Vade tarihi', i.due || today())}</div>`
      : `${F.text('ks-n', 'Adı', i.name, 'Örneğin hisse, koleksiyon', 60)}${F.amt('ks-a', 'Değeri (TL)', i.amt)}`}${F.text('ks-o', 'Not', i.note, 'İsteğe bağlı', 120)}${F.end('Kaydet', ed ? ['kdel', i.id, 'Kasadan sil'] : null)}</form>`, async (f, form) => {
    const n = { id: i.id || C.uid(), k: i.k, note: f('ks-o').value.trim() }, prices = { ...kd.px }; let at = kd.at;
    if (px) { n.s = f('ks-s').value; n.q = need(f('ks-q')); const v = need(f('ks-p'), true), k = pxKey(n); if (v !== (prices[k] || 0)) { if (v) prices[k] = v; else delete prices[k]; at = today(); } }
    else { n.name = needName(f('ks-n')); n.amt = need(f('ks-a')); if (doc) { n.k = pick(form, 'ks-k'); n.dir = pick(form, 'ks-d'); n.due = needDate(f('ks-t')); } }
    await saveSafe({ ...kd, items: ed ? kd.items.map(x => x.id === i.id ? n : x) : [...kd.items, n], px: prices, at }); return ed ? 'Kayıt güncellendi' : 'Kasaya eklendi';
  });
  if (px) $('#ks-s', sheet).onchange = e => { const s = e.target.value; $('#ks-ql', sheet).textContent = `Miktar (${unit(s)})`; $('#ks-pl', sheet).textContent = lab(s); $('#ks-p', sheet).value = forInput(kd.px[pxKey({ k: i.k, s })]); };
}
function safePrices() {
  const l = [...new Map(kd.items.filter(i => i.k === 'gold' || i.k === 'fx').map(i => [pxKey(i), i])).entries()];
  show('Fiyatları güncelle', `<form><p class="mut">Uygulama internete bağlanmadığı için güncel fiyatları sen girersin.</p>${l.map(([k, i]) => F.amt('px-' + k, `${safeName(i)}, ${i.k === 'gold' ? (GOLD[i.s][1] === 'gr' ? 'gramı' : 'tanesi') : '1 ' + i.s}`, kd.px[k])).join('')}${F.end('Kaydet')}</form>`, async f => {
    const px = { ...kd.px }; for (const [k] of l) { const v = need(f('px-' + k), true); if (v) px[k] = v; else delete px[k]; } await saveSafe({ ...kd, px, at: today() }); return 'Fiyatlar güncellendi';
  });
}
document.addEventListener('visibilitychange', () => { if (document.hidden && tab === 'kasa' && D) { closeSafe(); render(); } });
setInterval(() => { if (kk && Date.now() - touched > ($('.code', sheet) ? 600000 : 120000)) // kodu yazarken daha uzun bekler
  { closeSafe(); render(); } }, 5000);
addEventListener('keydown', e => { if (tab !== 'kasa' || !kp || sheet.open) return; if (/^\d$/.test(e.key)) padKey(e.key); else if (e.key === 'Backspace') padKey('del'); });
// ---------- formlar ----------
function show(title, html, submit) {
  sheet.innerHTML = `<div class="head"><h2 id="sheet-title">${esc(title)}</h2><button class="ic" data-a="close" aria-label="Kapat">${ico('x')}</button></div>${html}`;
  const f = $('form', sheet);
  if (f && submit) f.onsubmit = async e => {
    e.preventDefault(); const b = $('button.main', f), er = $('.err', f); if (b.disabled) return; b.disabled = true; er.textContent = '';
    try { const m = await submit(id => $('#' + id, f), f); if (m !== false) { sheet.close(); if (m) toast(m); } else b.disabled = false; } catch (x) { if (!x.show && !x.code) console.error(x); er.textContent = x.show || errText(x); b.disabled = false; er.scrollIntoView({ block: 'nearest' }); }
  };
  if (!sheet.open) { sheet.showModal(); sheet.focus({ preventScroll: true }); } sheet.scrollTop = 0;
}
sheet.addEventListener('click', e => { if (e.target === sheet) { const r = sheet.getBoundingClientRect(); if (e.clientY < r.top) sheet.close(); } });
sheet.addEventListener('close', () => { if (!sheet.open) sheet.innerHTML = ''; });
const F = {
  amt: (id, l, v, big, hint = '') => `<label class="f">${l}<input id="${id}" class="${big ? 'amt' : ''}" inputmode="decimal" autocomplete="off" placeholder="0,00" value="${forInput(v)}">${hint ? `<small>${hint}</small>` : ''}</label>`,
  text: (id, l, v, ph = '', max = 60) => `<label class="f">${l}<input id="${id}" autocomplete="off" maxlength="${max}" placeholder="${esc(ph)}" value="${esc(v || '')}"></label>`,
  date: (id, l, v, hint = '') => `<label class="f">${l}<input id="${id}" type="date" min="2020-01-01" max="2099-12-31" value="${v || ''}" required>${hint ? `<small>${hint}</small>` : ''}</label>`,
  sel: (id, l, o, v) => `<label class="f">${l}<select id="${id}">${o.map(([k, t]) => `<option value="${k}" ${String(k) === String(v) ? 'selected' : ''}>${esc(t)}</option>`).join('')}</select></label>`,
  seg: (n, o, v, l) => `<div>${l ? `<div class="seg-l">${l}</div>` : ''}<div class="seg" role="radiogroup" ${l ? `aria-label="${l}"` : ''}>${o.map(([k, t]) => `<label><input type="radio" name="${n}" value="${k}" ${k === v ? 'checked' : ''}>${esc(t)}</label>`).join('')}</div></div>`,
  chips: (n, o, v, l) => `<fieldset class="chips"><legend>${l}</legend>${Object.entries(o).map(([k, [t, i]]) => `<label><input type="radio" name="${n}" value="${k}" ${k === v ? 'checked' : ''}>${ico(i)}${esc(t)}</label>`).join('')}</fieldset>`,
  end: (l, del) => `<p class="err" role="alert"></p><button class="btn em wide main">${l}</button>${del ? `<button type="button" class="btn bad wide" data-a="${del[0]}" data-v="${del[1]}">${del[2]}</button>` : ''}`
};
const negBox = v => `<label class="chk"><input type="checkbox" id="neg" ${v ? 'checked' : ''}><span>Hesap ekside (ek hesap kullanımda)</span></label>`;
const pick = (f, n) => (f.querySelector(`[name=${n}]:checked`) || {}).value;
const need = (el, zero, neg) => { const s = el.value.trim(); if (!s && zero) return 0; const v = C.parse(s); if (v === null || (!neg && v < 0) || (!zero && v === 0)) throw { show: 'Tutarı kontrol et. Örnek: 1.250,50' }; return v; };
const needDate = el => { if (!C.validDate(el.value)) throw { show: 'Tarihi kontrol et.' }; return el.value; };
const needName = el => { const v = el.value.trim(); if (!v) throw { show: 'Bir ad yaz.' }; return v; };

function frequent() { // son 90 günde en az iki kez girilenler
  const m = new Map(), from = C.addD(today(), -90);
  for (const t of D.txs) {
    if (t.k !== 'exp' || t.bill || t.n > 1 || t.date < from || t.date > today() || !D.byId[t.from] || D.byId[t.from].arch) continue;
    const k = [t.cat, t.from, t.note.toLocaleLowerCase('tr')].join('|'), x = m.get(k); if (x) x.n++; else m.set(k, { t, n: 1 });
  }
  return [...m.values()].filter(x => x.n > 1).sort((a, b) => b.n - a.n).slice(0, 4).map(x => x.t);
}
function txForm(p = {}) {
  if (!live(D.accs).length && !live(D.cards).length) { accForm({ type: 'bank' }); return toast('Önce bir hesap ekle.'); }
  const edit = !!p._p, path = p._p || newPath('tx', p.fixed), last = D.txs.find(t => t.k === 'exp' && !t.bill && D.byId[t.from] && !D.byId[t.from].arch), bank = live(D.accs).find(a => a.type === 'bank') || live(D.accs)[0];
  let s = { k: 'exp', cat: '', from: '', to: '', who: '', n: 1, note: '', date: today(), ...p };
  const freq = edit || s.bill || s.title ? [] : frequent();
  const opts = (cards, cur) => [...D.accs, ...(cards ? D.cards : [])].filter(a => !a.arch || a.id === cur).map(a => [a.id, a.name]);
  const draw = () => {
    const src = s.from || (s.k === 'exp' && last ? last.from : bank ? bank.id : (live(D.cards)[0] || {}).id), dst = s.to || (s.k === 'inc' ? (bank || {}).id : (D.accs.find(a => a.type === 'cash' && !a.arch) || {}).id);
    const isC = s.k === 'exp' && D.byId[src] && D.byId[src].cut;
    show(edit ? 'Kaydı düzenle' : s.title || 'Yeni kayıt', `<form autocomplete="off">
      ${s.bill ? '' : F.seg('k', [['exp', 'Gider'], ['inc', 'Gelir'], ['tr', 'Transfer']], s.k)}
      ${freq.length && s.k === 'exp' ? `<div><div class="seg-l">Sık harcamalar</div><div class="freq">${freq.map((t, i) => `<button type="button" data-fq="${i}">${bx(cat(t.cat, 'exp')[1], TI[t.cat] ?? 0)}<span><b>${esc(t.note || cat(t.cat, 'exp')[0])}</b><small>${esc(accName(t.from))}</small></span></button>`).join('')}</div></div>` : ''}
      ${F.amt('tx-amt', 'Tutar (TL)', s.amt, true)}
      <details class="calc"><summary>${ico('calc')}<span>Hesap makinesi</span>${ico('next')}</summary><div class="calcb">
        ${F.seg('op',[['+','+'],['-','−'],['*','×'],['/','÷']],'+')}
        ${F.amt('operand','Tutara uygulanacak sayı')}
        <button type="button" class="btn soft wide" data-a="calculate">Sonucu tutara yaz</button><small role="status"></small></div>
      </details>
      ${s.k === 'tr' ? `<div class="two">${F.sel('tx-from', 'Nereden', opts(true, s.from), src)}${F.sel('tx-to', 'Nereye', opts(true, s.to), dst)}</div>` : s.k === 'inc' ? F.sel('tx-to', 'Yattığı hesap', opts(true, s.to), dst) : `<div class="${isC ? 'two' : ''}">${F.sel('tx-from', 'Nereden ödendi', opts(true, s.from), src)}${isC ? F.sel('tx-n', 'Taksit', [[1, 'Tek çekim'], ...Array.from({ length: 35 }, (_, i) => [i + 2, i + 2 + ' taksit'])], s.n || 1) : ''}</div>`}
      ${s.k === 'tr' ? '' : F.chips('cat', s.k === 'inc' ? INC : expCats(), s.cat, 'Kategori')}
      <div class="two">${F.date('tx-date', 'Tarih', s.date)}${F.text('tx-note', 'Not', s.note, 'İsteğe bağlı', 80)}</div>
      ${F.end('Kaydet', edit ? ['deltx', path, 'Kaydı sil'] : s.bill ? ['skip', s.bill + '|' + s.per, 'Bu ay atla'] : null)}</form>`, async (f, form) => {
      const r = { t: 'tx', k: s.k, amt: need(f('tx-amt')), date: needDate(f('tx-date')), note: f('tx-note').value.trim(), at: s.at || Date.now() };
      if (s.k !== 'inc') r.from = f('tx-from').value; if (s.k !== 'exp') r.to = f('tx-to').value;
      if (s.k === 'tr') { if (r.from === r.to) throw { show: 'Aynı hesaba transfer olmaz. Hesaplardan birini değiştir.' }; }
      else { r.cat = pick(form, 'cat'); if (!r.cat) throw { show: 'Bir kategori seç.' }; r.who = s.who || ''; }
      if (f('tx-n') && +f('tx-n').value > 1) r.n = +f('tx-n').value;
      if (s.bill) { r.bill = s.bill; r.per = s.per; }
      if (p.sm && r.from === p.from && r.date === p.date) r.sm = p.sm;
      if (s.mark) s.mark.st = 1; try { await put(path, r); } catch (e) { if (s.mark) s.mark.st = 0; throw e; } if (s.mark) setTimeout(() => payPlay(s.mark), 240); if (!s.bill) month = C.ym(r.date);
      if (edit) { toast('Değişiklik kaydedildi', () => put(path,p)); return; }
      return s.done || 'Kaydedildi';
    });
    const f = $('form', sheet), keep = () => { const v = id => $('#' + id, f), a = C.parse(v('tx-amt').value); s = { ...s, amt: a === null ? 0 : a, date: v('tx-date').value, note: v('tx-note').value, cat: pick(f, 'cat') || s.cat, from: v('tx-from') ? v('tx-from').value : s.from, to: v('tx-to') ? v('tx-to').value : s.to, n: v('tx-n') ? +v('tx-n').value : 1 }; };
    f.onclick = e => { const b = e.target.closest('[data-fq]'); if (!b) return; const t = freq[+b.dataset.fq]; keep(); s = { ...s, amt: s.amt || t.amt, cat: t.cat, from: t.from, who: t.who || '', note: t.note, n: 1 }; draw(); $('#tx-amt', sheet).select(); };
    f.onchange = e => { const id = e.target.name || e.target.id; if (id === 'k') { keep(); s.k = e.target.value; s.cat = ''; s.from = ''; s.to = ''; draw(); $('[name=k]:checked', sheet).focus(); } else if (id === 'tx-from' && s.k === 'exp') { keep(); draw(); $('#tx-from', sheet).focus(); } };
  };
  if (p.fz) return show('Günlük faiz', `<div class="body"><div class="stm"><span class="mut">${esc(accName(p.to))}, ${monName(p.date.slice(0, 7))}</span><b>+${tl(p.amt)}</b><span>${dayName(p.date)} gününe kadar</span></div><div class="kvs">${kv2('Faiz', tl(p.gross))}${kv2('Vergi', '−' + tl(p.tax))}</div><p class="sm mut">Uygulama her gün kendisi ekler. Bankadakiyle fark oluşursa hesaptan Bakiyeyi düzelt’i kullan.</p>${D.byId[p.to] ? `<button class="btn soft wide" data-a="fzform" data-v="${p.to}">Faiz ayarı</button>` : ''}</div>`);
  if (p.k === 'adj') return show('Bakiye düzeltme', `<div class="body"><p>${dayName(p.date)} tarihinde ${esc(accName(p.from || p.to))} bakiyesi ${p.to ? '+' : '−'}${tl(p.amt)} düzeltildi.</p><button class="btn bad wide" data-a="deltx" data-v="${path}">Düzeltmeyi sil</button></div>`);
  draw(); if (!edit && !s.amt) $('#tx-amt', sheet).focus();
}
function payBill(id, per, mark) {
  const b = D.bills.find(x => x.id === id), i = C.items([b], D.txs, per, per)[0]; if (!i || i.paid) return;
  txForm({ k: b.k, amt: i.amt, cat: b.cat, [b.k === 'inc' ? 'to' : 'from']: b.acc, who: b.who || '', note: b.name, bill: id, per, mark, fixed: D.trash.some(x=>x.rec.bill===id && x.rec.per===per) ? C.uid() : 'b_' + id + '_' + per, title: b.name + ', ' + MON[+per.slice(5) - 1], done: b.k === 'inc' ? 'Gelir işlendi' : 'Ödeme işlendi' });
}
function payCard(id,amount,mark) {
  const cs = live(D.cards).map(c => ({ c, s: C.card(c, D.txs, today()) })), x = id ? cs.find(y => y.c.id === id) : cs.sort((a, b) => b.s.due - a.s.due)[0];
  if (!x) return cardForm();
  const b = live(D.accs).find(a => a.type === 'bank');
  txForm({ k: 'tr', amt: amount || x.s.due || Math.max(0, x.s.total), from: b ? b.id : '', to: x.c.id, mark, title: 'Kart ödemesi', done: 'Kart ödemesi işlendi' });
}
function quick(type, title) {
  const o = C.outlook(logical(), today()), a = live(D.accs).find(x => x.type === type), b = live(D.accs).find(x => x.type === 'bank');
  if (type !== 'bank' && !a) { accForm({ type }); return toast(TYPES[type][0] + ' ekle, sonra aktar.'); }
  txForm({ k: 'tr', from: b ? b.id : '', to: type === 'bank' ? '' : a.id, title, amt: type === 'save' && b ? Math.max(0, Math.min(o.bank - o.exp - o.due, C.balance(b, D.txs, today()))) : 0 }); // henüz yatmayan gelir önerilmez
}
const used = id => D.txs.some(t => t.from === id || t.to === id) || D.bills.some(b => b.acc === id);
const archBtn = a => a._p ? used(a.id) ? ['arch', a._p, a.arch ? 'Yeniden kullanıma aç' : 'Arşivle'] : ['delacc', a._p, 'Sil'] : null;
// ---------- günlük faiz ----------
// Aradan geçen günlerin faizini ay başına tek gelir kaydında toplar. Telefon günlerce açılmasa da açılışta tamamlanır.
let fzDay = '', fzBusy = false;
const fzOf = a => { const f = (a.fz || [])[(a.fz || []).length - 1]; return f && f.rate ? f : null; };
const fzId = (a, m) => 't' + m.slice(0, 4) + '/f_' + a.id + '_' + m;
// Taksit sayısı eski sürümde yanlış okunan ekstreleri bir kez onarır
let stBusy = false;
const stFit = (c, S) => C.refit(S, [...D.txs, ...D.trash.map(x => x.rec)].filter(t => t.sm === S.m && t.from === c.id));
async function fixStmts() {
  if (stBusy || !D || !key) return; stBusy = true; const g = gen, k = key;
  try {
    const docs = {}; let n = 0;
    for (const c of D.cards) {
      if (!c.st || c.st.tv) continue; const notes = new Map(), fit = S => { const r = stFit(c, S); if (!r || !r.st) return S; for (const [t, v] of r.notes) if (t._p && D.txBy[t._p]) notes.set(t, v); if (r.st.plan !== S.plan) n++; return r.st; };
      const st = fit(c.st), sts = c.sts && c.sts.map(fit); if (st === c.st && !(sts || []).some((x, i) => x !== c.sts[i])) continue;
      const { _p, id, ...body } = c; docs[_p] = await C.enc(k, { ...body, st, ...(sts ? { sts } : {}) }, _p);
      for (const [t, note] of notes) { const { _p: p, id: _, ...r } = t; docs[p] = await C.enc(k, { ...r, note }, p); }
    }
    if (Object.keys(docs).length && g === gen) { await db.putAll({}, docs); if (n) toast('Kartlarındaki taksit sayıları düzeltildi'); }
  } catch (e) { console.error(e); } finally { stBusy = false; }
}
async function accrueAll() {
  if (fzBusy || !D || !key) return; fzBusy = true; const g = gen, k = key; fzDay = today();
  try {
    const docs = {}; let say = '';
    for (const a of live(D.accs)) {
      if (a.td) { const r = C.matured(a, D.txs, fzDay); if (r.pays.length || !r.next) {
        const { _p, id, ...body } = a; docs[_p] = await C.enc(k, { ...body, td: r.next || undefined }, _p);
        for (const [i, y] of r.pays.entries()) { const p = 't' + y.date.slice(0, 4) + '/d_' + id + '_' + y.date; docs[p] = await C.enc(k, { t: 'tx', k: 'inc', cat: 'faiz', to: id, amt: y.net, date: y.date, note: 'Vade faizi', who: a.who || '', at: Date.now() + i }, p); }
        if (r.pays.length) say = a.name + ' vadesi doldu, ' + (hide ? 'faizi' : nf.format(r.pays.reduce((s, y) => s + y.net, 0) / 100) + ' ₺ faiz') + ' eklendi';
      } continue; }
      if (!a.fz) continue; const pre = 'f_' + a.id + '_', cut = D.trash.filter(x => x._p.split('/')[1].startsWith(pre)).map(x => x._p.slice(-7)), res = C.accrue(a, D.txs, fzDay, cut);
      for (const m of new Set([...Object.keys(res), ...D.txs.filter(t => t.fz && t.to === a.id).map(t => t._p.slice(-7))])) {
        const p = fzId(a, m), was = D.txBy[p], r = res[m]; if (was ? was.amt === (r ? r.net : 0) && was.date === (r ? r.date : was.date) : !r) continue;
        docs[p] = await C.enc(k, { t: 'tx', k: 'inc', fz: 1, cat: 'faiz', to: a.id, amt: r ? r.net : 0, gross: r ? r.gross : 0, tax: r ? r.tax : 0, date: r ? r.date : was.date, note: 'Günlük faiz', who: a.who || '', at: was ? was.at : Date.now() }, p);
      }
    }
    if (Object.keys(docs).length && g === gen) { await db.putAll({}, docs); if (say) toast(say); }
  } catch (e) { console.error(e); fzDay = ''; } finally { fzBusy = false; }
}
const pct = v => '%' + String(v / 100).replace('.', ',');
const TERM = [[32, 'Aylık, 32 gün'], [92, '3 aylık, 92 gün'], [181, '6 aylık, 181 gün'], [365, 'Yıllık, 365 gün'], [0, 'Başka gün sayısı']];
function fzBox(a) {
  if (a.type === 'cash') return ''; const f = fzOf(a), d = a.td, kv = (k, v) => `<div class="head"><span>${k}</span><b>${v}</b></div>`;
  if (!f && !d) return `<button class="btn soft wide" data-a="fzform" data-v="${a.id}">Faiz ekle</button>`;
  const b = C.balance(a, D.txs, today()), box = (h, x) => `<div><div class="head"><h2>${h}</h2><button class="link" data-a="fzform" data-v="${a.id}">Ayarla</button></div><div class="kvs">${x}</div></div>`;
  if (d) { const y = C.termYield(d); return box('Vadeli faiz', kv('Vadedeki para', tl(d.base)) + kv('Yıllık oran', pct(d.rate)) + kv('Vade sonu', dayName(y.end) + (C.daysTo(today(), y.end) <= 14 ? ', ' + rel(y.end).toLocaleLowerCase('tr') : '')) + kv('Vade sonunda eklenecek', '+' + tl(y.net)) + kv('Sonra', d.renew ? 'Vade yenilenir' : 'Vade biter')) + (b < d.base ? '<p class="note">Hesaptaki para vadeye bağlanandan az. Vadeyi bozduysan Ayarla’dan faizi kapat.</p>' : ''); }
  const y = C.dayYield(b, f), m = D.txBy[fzId(a, C.ym(today()))];
  return box('Günlük faiz', kv('Yıllık oran', pct(f.rate)) + kv('Faiz işleyen', tl(y.base)) + kv('Faiz işlemeyen', tl(y.idle)) + kv('Yarın eklenecek', '+' + tl(y.net)) + kv('Bu ay eklenen', '+' + tl(m ? m.amt : 0)));
}
// Kapatılınca geçmiş günlerin faizi yerinde kalır
const fzStop = a => { const l = (a.fz || []).filter(x => x.from < today()); return !fzOf(a) ? a.fz : l.length ? [...l, { from: today(), rate: 0, tax: 0, mode: 'fix', free: 0 }] : undefined; };
function fzForm(id) {
  const a = D.byId[id]; if (!a) return; const f = fzOf(a), d = a.td, b = C.balance(a, D.txs, today());
  if (b <= 0) return toast('Önce hesabın bakiyesini gir.');
  const std = !d || TERM.some(t => t[0] === d.days);
  show(f || d ? 'Faiz ayarı' : 'Faiz ekle', `<form><p class="mut">${esc(a.name)}, bugün <b>${tl(b)}</b></p>
    ${F.seg('fz-k', [['day', 'Günlük'], ['term', 'Vadeli']], d ? 'term' : 'day', 'Faiz türü')}
    ${F.amt('fz-rate', 'Yıllık faiz oranı (%)', f ? f.rate : d ? d.rate : 0, true)}
    <div class="fzs" id="fz-day">${F.amt('fz-base', 'Bankanın faiz işlettiği tutar (TL)', f ? C.dayYield(b, f).base : b, false, 'Paranın hepsine faiz işliyorsa olduğu gibi bırak.')}
    ${F.seg('fz-mode', [['fix', 'Aynı tutar'], ['pct', 'Aynı oran']], f ? f.mode : 'fix', 'Bakiye değişince faizsiz kısım nasıl kalsın?')}</div>
    <div class="fzs" id="fz-term">${F.amt('fz-main', 'Vadeye bağlanan para (TL)', d ? d.base : b)}
    <div class="two">${F.date('fz-start', 'Vade başlangıcı', d ? d.start : today())}${F.sel('fz-len', 'Vade', TERM, std ? d ? d.days : 32 : 0)}</div>
    <label class="f" id="fz-dl">Kaç gün<input id="fz-days" inputmode="numeric" autocomplete="off" maxlength="4" value="${std ? '' : d.days}"></label>
    ${F.seg('fz-renew', [['1', 'Yenilensin'], ['', 'Bitsin']], d && !d.renew ? '' : '1', 'Vade dolunca')}</div>
    ${F.amt('fz-tax', 'Vergi kesintisi, stopaj (%)', f ? f.tax : d ? d.tax : 1750, false, 'Bankanın gösterdiği oranı yaz. Değişirse buradan güncelle.')}
    <div class="kvs" id="fz-sum"></div>${F.end('Kaydet', f || d ? ['fzoff', a.id, 'Faizi kapat'] : null)}</form>`, async (_, form) => {
    const n = read(form); if (n.err) throw { show: n.err };
    await put(a._p, n.d ? { ...a, fz: fzStop(a), td: n.d } : { ...a, td: undefined, fz: [...(a.fz || []).filter(x => x.from < today()), n.f] });
    return n.d ? 'Kaydedildi, faiz vade sonunda eklenir' : f ? 'Faiz ayarı kaydedildi' : 'Kaydedildi, ilk faiz yarın eklenir';
  });
  const form = $('form', sheet), el = i => $('#' + i, form), days = () => +el('fz-len').value || (/^\d+$/.test(el('fz-days').value.trim()) ? +el('fz-days').value : 0); let taxed = !!(f || d);
  const read = r => {
    const v = i => C.parse(el(i).value.trim() || '0'), rate = v('fz-rate'), tax = v('fz-tax'), term = pick(r, 'fz-k') === 'term', base = v(term ? 'fz-main' : 'fz-base');
    if (!(rate > 0 && rate <= 20000)) return { err: 'Faiz oranını yaz. Örnek: 34' }; if (tax === null || tax < 0 || tax >= 10000) return { err: 'Vergi oranını kontrol et. Örnek: 17,5' };
    if (!(base > 0)) return { err: term ? 'Vadeye bağlanan parayı yaz.' : 'Faiz işleyen tutarı yaz.' }; if (base > b) return { err: 'Bu tutar hesaptaki paradan fazla olamaz.' };
    if (term) {
      const start = el('fz-start').value, n = days(); if (!C.validDate(start) || start > today()) return { err: 'Vade başlangıcı bugün ya da daha önce olmalı.' };
      if (!(n >= 1 && n <= 1830)) return { err: 'Vadenin kaç gün olduğunu yaz.' }; if (C.addD(start, n) <= today()) return { err: 'Bu vade dolmuş. Şu an süren vadenin başlangıcını yaz.' };
      return { d: { start, days: n, rate, tax, base, renew: pick(r, 'fz-renew') ? 1 : 0 } };
    }
    const mode = pick(r, 'fz-mode'); return { f: { from: today(), rate, tax, mode, free: mode === 'pct' ? Math.round((b - base) / b * 1e6) : b - base } };
  }, sum = e => {
    const term = pick(form, 'fz-k') === 'term'; if (e && e.target.id === 'fz-tax') taxed = true;
    el('fz-day').hidden = term; el('fz-term').hidden = !term; el('fz-dl').hidden = el('fz-len').value !== '0';
    if (!taxed || (e && ['fz-len', 'fz-days'].includes(e.target.id))) el('fz-tax').value = forInput(term ? C.termTax(days() || 32) : 1750);
    const n = read(form), y = n.f ? C.dayYield(b, n.f) : n.d && C.termYield(n.d);
    el('fz-sum').innerHTML = !y ? '' : (n.f ? kv2('Faiz işlemeyen', tl(y.idle)) + kv2('Günlük faiz', tl(y.gross)) : kv2('Vade sonu', dayName(y.end)) + kv2('Faiz', tl(y.gross))) + kv2('Vergi', '−' + tl(y.tax)) + kv2(n.f ? 'Her gün hesabına eklenecek' : 'Vade sonunda eklenecek', '+' + tl(y.net));
  };
  form.oninput = form.onchange = sum; sum();
}
async function fzOff(id) {
  const a = D.byId[id], { fz, td } = a;
  await put(a._p, { ...a, td: undefined, fz: fzStop(a) }); sheet.close(); toast('Faiz kapatıldı', () => put(a._p, { ...D.byId[id], fz, td }));
}
function accForm(a) {
  const path = a._p || newPath('acc');
  show(a._p ? 'Hesabı düzenle' : TYPES[a.type][0] + ' ekle', `<form>${a._p ? '' : F.seg('type', [['bank', 'Banka'], ['save', 'Birikim'], ['cash', 'Nakit']], a.type)}${F.text('a-name', 'Hesap adı', a.name, 'Örneğin Maaş hesabı', 40)}${a._p ? '' : F.amt('a-open', 'Bugünkü bakiye (TL)', 0, true, 'Bundan sonraki kayıtlar bu bakiyenin üstüne işlenir.') + negBox(false)}${F.amt('a-goal', 'Birikim hedefi (TL)', a.goal, false, 'Birikim hesapları için, isteğe bağlı.')}${F.end('Kaydet', archBtn(a))}</form>`, async (f, form) => {
    const type = a._p ? a.type : pick(form, 'type');
    await put(path, { ...a, t: 'acc', type, openDate: a._p ? a.openDate || '' : today(), name: needName(f('a-name')), open: a._p ? a.open : Math.abs(need(f('a-open'), true, true)) * (f('neg').checked ? -1 : 1), goal: type === 'save' ? need(f('a-goal'), true) : 0 }); return 'Hesap kaydedildi';
  });
  const g = $('#a-goal', sheet).closest('label'), sync = () => { g.hidden = (a._p ? a.type : pick(sheet, 'type')) !== 'save'; g.style.display = g.hidden ? 'none' : ''; }; $('form', sheet).onchange = sync; sync();
}
function cardForm(c = {}) {
  const free = METAL.findIndex((_, i) => !Object.values(D.col).includes(i)), col = c._p ? D.col[c.id] : free < 0 ? D.cards.length % METAL.length : free, path = c._p || newPath('card'), days = Array.from({ length: 31 }, (_, i) => [i + 1, i + 1]);
  show(c._p ? 'Kartı düzenle' : 'Kredi kartı ekle', `<form>${F.text('c-name', 'Kartın adı', c.name, 'Banka ve kart adı, numara yazma', 40)}
  <div class="two">${F.sel('c-cut', 'Hesap kesim günü', days, c.cut || 15)}${F.sel('c-due', 'Son ödeme günü', days, c.due || 25)}</div>${F.amt('c-limit', 'Kart limiti (TL)', c.limit)}
  <fieldset class="cols"><legend>Kartın rengi</legend>${METAL.map((n, i) => `<label class="k${i}"><input type="radio" name="c-col" value="${i}" aria-label="${n}" ${i === col ? 'checked' : ''}></label>`).join('')}</fieldset>
  ${c._p ? '' : F.amt('c-stmt', 'Son ekstrenin ödenmemiş kısmı (TL)', 0, false, 'Kesilmiş ama henüz ödemediğin tutar.') + F.amt('c-rest', 'Dönem içi harcamalar (TL)', 0, false, 'Bir sonraki ekstrede ödeyeceğin tutar. İleriki aylara kalan taksitlerini, bitiş ayı olan ve bu karta bağlı bir düzenli kayıt olarak ekle.')}${F.end('Kaydet', archBtn(c))}</form>`, async (f, form) => {
    const cut = +f('c-cut').value, due = +f('c-due').value; if (cut === due) throw { show: 'Kesim günü ile son ödeme günü aynı olamaz.' };
    await put(path, { ...c, t: 'card', name: needName(f('c-name')), who: c.who || '', col: +pick(form, 'c-col') || 0, cut, due, limit: need(f('c-limit'), true), ...(c._p ? {} : { openStmt: need(f('c-stmt'), true), openRest: need(f('c-rest'), true), openDate: today() }) }); return 'Kart kaydedildi';
  });
}
// ---------- ekstreden toplu aktarma ----------
function impForm(id) {
  const l = [...live(D.accs).filter(a => a.type !== 'cash'), ...live(D.cards)]; if (!l.length) return toast('Önce bir hesap ya da kart ekle.');
  const g = gen;
  show('Ekstreden aktar', `<form><p class="mut">Bankandan indirdiğin ekstreyi seç. PDF, Excel ve CSV olur. Dosya yalnızca telefonunda okunur, kaydetmeden önce listeyi görürsün.</p>
    ${F.sel('im-acc', 'Hangi kartın ya da hesabın', l.map(a => [a.id, a.name]), (id && l.some(a => a.id === id) ? id : l[0].id))}
    <label class="f">Dosya<input id="im-file" type="file" accept=".pdf,application/pdf,.csv,.txt,.xlsx,.xls,.htm,.html,text/csv,text/plain"></label>
    <label class="f">Ya da satırları yapıştır<textarea id="im-text" rows="4" autocomplete="off" placeholder="05.01.2027  MARKET  -350,00"></textarea></label>${F.end('Listeyi göster')}</form>`, async f => {
    const t = f('im-text').value.trim(), rows = t ? Statement.statement(Statement.text(t)) : await Statement.file(f('im-file').files[0]);
    if (g !== gen) throw { code: 'revoked' };
    if (!rows.length) throw { show: 'Tarih ve tutar içeren satır bulunamadı. Bankadan başka bir biçim indirip dene.' };
    if (rows.length > 2000) throw { show: 'Bir seferde en fazla 2000 satır aktarılabilir. Daha kısa bir tarih aralığı indir.' };
    const a = D.byId[f('im-acc').value], c = rows.card;
    if (c && c.total !== null && c.cut && c.due) { if (!a.cut) throw { show: 'Bu bir kredi kartı ekstresi. Listeden kartını seç, kartın yoksa önce ekle.' }; if (c.cut > today()) throw { show: 'Ekstrenin kesim tarihi ileride görünüyor. Telefonunun tarihini kontrol et.' }; stmtList(a, rows, c); return false; }
    impList(a, rows); return false;
  });
}
function impList(acc, rows) {
  const isC = !!acc.cut, g = gen, neg = rows.filter(x => x.amt < 0).length;
  let since = acc.openDate || C.iso(new Date(+store.get('born') || Date.now())), flip = isC ? neg <= rows.length / 2 : !neg, list = [], moved = false;
  const known = {}; for (const t of D.txs) if (t.cat && t.k !== 'tr' && t.note) known[t.k + Statement.same(t.note)] ??= t.cat;
  const others = [...live(D.accs), ...live(D.cards)].filter(a => a.id !== acc.id), bank = live(D.accs).find(a => a.type === 'bank');
  const near = (a, b, n) => Math.abs(C.daysTo(a, b)) <= n;
  const build = () => { // her satır için tür ve ön seçim
    const usedTx = new Set(), usedBill = new Set(); list = [];
    const its = C.items(live(D.bills), D.txs, C.addM(C.ym(today()), 1)).filter(i => !i.paid && !i.skip && i.amt && !i.guess && i.bill.acc === acc.id);
    for (const x of rows) {
      const L = x.desc.toLocaleLowerCase('tr'), v = flip ? -x.amt : x.amt, out = v < 0, amt = Math.abs(v), o = { date: x.date, desc: x.desc, amt, out, on: true, why: '', to: '' };
      if (x.date <= since) { o.old = true; list.push(o); continue; }
      const dup = D.txs.find(t => !usedTx.has(t._p) && (out ? t.from : t.to) === acc.id && t.amt === amt && near(t.date, x.date, 3));
      const it = its.find(i => !usedBill.has(i.bill.id + i.per) && i.bill.k === (out ? 'exp' : 'inc') && i.amt === amt && near(i.date, x.date, 7));
      o.to = (out ? Statement.word(x.desc) && (known['exp' + Statement.same(x.desc)] || Statement.word(x.desc)) || known['exp' + Statement.same(x.desc)] || 'diger' : known['inc' + Statement.same(x.desc)] || (/maaş|maas\b|ücret öde/.test(L) ? 'maas' : 'digergelir'));
      if (x.date > today()) { o.on = false; o.why = 'İleri tarihli'; }
      else if (dup) { usedTx.add(dup._p); o.on = false; o.why = 'Zaten kayıtlı görünüyor'; }
      else if (it) { usedBill.add(it.bill.id + it.per); o.bill = it; o.to = it.bill.cat || o.to; o.why = it.bill.name + ' olarak işlenecek'; }
      else if (isC && !out) { o.on = false; o.to = bank ? '>' + bank.id : 'iade'; o.why = 'Karta ödeme ya da iade olabilir'; }
      else if (isC && /taksit|\b\d{1,2}\s*\/\s*\d{1,2}\b/.test(L)) { o.on = false; o.why = 'Taksit satırı, ilk alışveriş kayıtlıysa ekleme'; }
      else if (!isC && out && /kredi kart|kart[ıi]? (borc|borç|öde)|ekstre/.test(L)) { const cs = live(D.cards); o.on = cs.length === 1; if (cs.length) o.to = '>' + cs[0].id; o.why = cs.length === 1 ? 'Kart ödemesi' : 'Kart ödemesi olabilir, kartı seç'; }
      list.push(o);
    }
  };
  const opts = o => { const c = o.out ? expCats() : INC; return Object.entries(c).map(([k, [n]]) => `<option value="${k}" ${o.to === k ? 'selected' : ''}>${esc(n)}</option>`).join('') + others.map(a => `<option value="&gt;${a.id}" ${o.to === '>' + a.id ? 'selected' : ''}>${o.out ? 'Transfer: ' + esc(a.name) : 'Geldiği yer: ' + esc(a.name)}</option>`).join(''); };
  const draw = () => {
    moved = false; build(); const vis = list.filter(o => !o.old), old = list.length - vis.length;
    show(acc.name + ' aktarımı', `<form><div class="kvs" id="im-sum"></div>
      ${F.date('im-since', 'Bu tarihten sonrakileri al', since, 'Bu tarihe kadar olanlar, girdiğin açılış tutarına zaten dahildir.')}
      <label class="chk"><input type="checkbox" id="im-flip" ${flip ? 'checked' : ''}><span>Gider ve geliri ters çevir</span></label>
      ${old ? `<p class="sm mut">${old} satır başlangıç tarihinden önce olduğu için alınmadı.</p>` : ''}
      <div>${vis.map(o => { const i = list.indexOf(o); return `<div class="imp"><label class="chk tick"><input type="checkbox" data-i="${i}" ${o.on ? 'checked' : ''}><span class="t"><b>${esc(o.desc || 'Açıklama yok')}</b><small>${dayName(o.date)}${o.why ? ', ' + esc(o.why) : ''}</small></span><b class="r ${o.out ? '' : 'good'}">${o.out ? '−' : '+'}${tl(o.amt)}</b></label>${o.bill ? '' : `<select data-s="${i}" aria-label="Tür">${opts(o)}</select>`}</div>`; }).join('') || '<p class="empty">Alınacak satır yok.</p>'}</div>${F.end('Seçilenleri kaydet')}</form>`, save);
    const f = $('form', sheet), sum = () => { const on = list.filter(o => o.on && !o.old), t = b => on.filter(o => o.out === b).reduce((s, o) => s + o.amt, 0); $('#im-sum', f).innerHTML = kv2('Seçilen', on.length + ' / ' + vis.length + ' satır') + kv2('Çıkan', tl(t(true))) + kv2('Giren', tl(t(false))); };
    f.onchange = e => { const x = e.target; if (x.dataset.i) list[+x.dataset.i].on = x.checked; else if (x.dataset.s) { list[+x.dataset.s].to = x.value; } else if (x.id === 'im-flip') { flip = x.checked; return draw(); } else if (x.id === 'im-since') { if (C.validDate(x.value)) { since = x.value; moved = true; } return; } sum(); };
    $('#im-since', f).onblur = () => { if (moved) draw(); };
    sum();
  };
  const save = async () => {
    if (moved) { draw(); toast('Liste yeni tarihe göre yenilendi, kontrol et.'); return false; }
    const on = list.filter(o => o.on && !o.old); if (!on.length) throw { show: 'Kaydedilecek satır seç.' };
    const docs = {}, at = Date.now();
    for (const [i, o] of on.entries()) {
      const r = { t: 'tx', k: o.out ? 'exp' : 'inc', amt: o.amt, date: o.date, note: o.desc, at: at + i }; let fixed;
      r[o.out ? 'from' : 'to'] = acc.id;
      if (o.bill) { r.cat = o.to; r.who = o.bill.bill.who || ''; r.note = o.bill.bill.name; r.bill = o.bill.bill.id; r.per = o.bill.per; fixed = 'b_' + r.bill + '_' + r.per; if (D.trash.some(x => x._p.endsWith('/' + fixed)) || D.txs.some(x => x._p.endsWith('/' + fixed))) fixed = ''; }
      else if (o.to[0] === '>') { r.k = 'tr'; r[o.out ? 'to' : 'from'] = o.to.slice(1); }
      else { r.cat = o.to; r.who = acc.who || ''; }
      const p = newPath('tx', fixed); docs[p] = await C.enc(key, r, p);
    }
    if (g !== gen) throw { code: 'revoked' };
    await db.putAll(docs); const paths = Object.keys(docs); changed(paths.length); month = C.ym(on.reduce((m, o) => o.date > m ? o.date : m, ''));
    sheet.close(); toast(paths.length + ' kayıt eklendi', async () => { await db.removeAll(paths); changed(paths.length); }); return '';
  };
  draw();
}
// Kart ekstresi (PDF). Borç ekstrede yazan tutardır, harcamalar yalnızca rapora girer
function stmtList(acc, rows, st) {
  const g = gen, m = [-1, 0, 1].map(n => C.addM(C.ym(st.cut), n)).sort((a, b) => Math.abs(C.daysTo(C.dayIn(a, acc.cut), st.cut)) - Math.abs(C.daysTo(C.dayIn(b, acc.cut), st.cut)))[0];
  const old = !!acc.st && acc.st.m > m, card = { m, cut: st.cut, due: st.due, l4: st.last4, inst: [], tv: 1, total: st.total, min: st.min || 0 };
  const known = {}, same = o => o.k + Statement.same(o.desc); for (const t of D.txs) if (t.cat && t.k !== 'tr' && t.note) known[t.k + Statement.same(t.note)] ??= t.cat;
  const near = (a, b, n) => Math.abs(C.daysTo(a, b)) <= n, usedTx = new Set(), usedBill = new Set();
  const its = C.items(live(D.bills), D.txs, C.addM(C.ym(today()), 1)).filter(i => !i.paid && !i.skip && i.amt && !i.guess && i.bill.acc === acc.id && i.bill.k === 'exp');
  const base = rows.map(x => { const tag = x.no ? `, ${x.no}/${x.no + x.left} taksit` : ''; return { x, out: x.amt < 0, amt: Math.abs(x.amt), date: x.no > 1 && C.daysTo(x.date, st.cut) > 40 ? st.cut : x.date, note: x.desc.slice(0, 80 - tag.length) + tag }; });
  // Zaten kayıtlı olanlar: önce birebir aynılar, sonra tarihi en yakın olanlar eşleşir
  const twin = (o, exact) => { let hit = null; for (const t of D.txs) if (!usedTx.has(t._p) && (o.out ? t.from : t.to) === acc.id && t.k !== 'adj' && !(t.n > 1) && t.amt === o.amt && (!t.sm || t.sm === m) && (exact ? t.date === o.date && t.note === o.note : near(t.date, o.date, 3)) && (!hit || Math.abs(C.daysTo(t.date, o.date)) < Math.abs(C.daysTo(hit.date, o.date)))) hit = t; if (hit) usedTx.add(hit._p); return hit; };
  for (const e of [true, false]) for (const o of base) o.dup ||= twin(o, e);
  const list = base.map(({ x, out, amt, date, note, dup: hit }) => {
    const o = { k: out ? 'exp' : 'inc', out, amt, date, desc: x.desc, note, on: true, why: x.no ? x.no + '. taksit' + (x.left ? ', ' + x.left + ' ay daha var' : ', son taksit') : '', to: '', left: x.left, rest: x.rest, no: x.no };
    const plan = !hit && out && x.no && D.txs.find(t => !usedTx.has(t._p) && t.from === acc.id && t.n === x.no + x.left && Math.abs(Math.floor(t.amt / t.n) - amt) <= t.n);
    const dup = hit || plan;
    const it = out && !dup && its.find(i => !usedBill.has(i.bill.id + i.per) && i.amt === amt && near(i.date, date, 7));
    const w = Statement.word(x.desc); o.to = known[same(o)] || (out ? w || x.sec || 'diger' : 'iade'); o.unk = out && o.to === 'diger' && known[same(o)] !== 'diger';
    if (dup) { usedTx.add(dup._p); o.on = false; o.dup = true; o.why = plan ? 'Taksitli alışverişin zaten kayıtlı' : 'Zaten kayıtlı'; o.unk = false; if (plan) o.left = 0; }
    else if (it) { usedBill.add(it.bill.id + it.per); o.bill = it; o.unk = false; o.left = 0; o.why = it.bill.name + ' olarak işlenecek'; }
    else if (!out && /ödeme|tahsilat|teşekkür/.test(x.desc.toLocaleLowerCase('tr'))) { o.pay = true; o.on = false; o.why = 'Karta yaptığın ödeme, borçtan zaten düşülmüş'; }
    return o;
  });
  const late = list.filter(o => o.left); for (const o of late) C.split(o.rest, o.left).forEach((a, i) => { card.inst[i] = (card.inst[i] || 0) + a; });
  const cats = expCats(), money = l => l.reduce((s, o) => s + o.amt, 0), on = () => list.filter(o => o.on && !o.pay);
  const spots = new Map(); for (const o of list) if (o.unk) { const k = same(o).length > 5 ? same(o) : o.desc; spots.set(k, [...(spots.get(k) || []), o]); }
  const groups = [...spots.values()].sort((a, b) => money(b) - money(a)), dups = list.filter(o => o.dup).length;
  const paidBy = old ? 0 : money(D.txs.filter(t => t.to === acc.id && t.k === 'tr' && t.date > st.cut)), was = (acc.sts || []).find(x => x.m === m);
  // Bankadan düşülecek ödemeler: bu ekstre için "Ödedim" ve ekstrede görünüp programda olmayan önceki ödemeler
  const paysTo = D.txs.filter(t => t.to === acc.id && t.k === 'tr'), payer = live(D.accs).filter(a => a.type !== 'cash' || paysTo.some(t => t.from === a.id)), fixAt = id => D.txs.filter(t => t.k === 'adj' && (t.from === id || t.to === id)).map(t => t.date).sort().pop() || '';
  const lastFrom = (paysTo.find(t => payer.some(a => a.id === t.from)) || {}).from || '', firstBank = (payer.find(a => a.type === 'bank') || payer[0] || {}).id || '', prevSt = (acc.sts || []).find(x => x.m === C.addM(m, -1));
  const payRows = list.filter(o => o.pay && !paysTo.some(t => t.amt === o.amt && near(t.date, o.date, 10))), seenPay = paysTo.filter(t => t.date <= st.cut && t.date > (prevSt ? prevSt.cut : C.addD(st.cut, -33))).reduce((s, t) => s + t.amt, 0);
  const miss = old || !payer.length || seenPay >= list.filter(o => o.pay).reduce((s, o) => s + o.amt, 0) ? [] : payRows, missD = miss.map(o => o.date).sort()[0], missFrom = prevSt && !prevSt.paid && lastFrom && fixAt(lastFrom) < missD ? lastFrom : '';
  const from = v => [...payer.map(a => [a.id, a.name]), ['', 'Bankadan düşme']];
  const other = acc.st && acc.st.l4 && st.last4 && acc.st.l4 !== st.last4, note = (t, bad) => `<p class="note ${bad ? '' : 'ok'}">${t}</p>`;
  const fold = (h, html) => `<details class="fold"><summary><span>${h}</span>${ico('next')}</summary>${html}</details>`;
  const pickCat = (i, l) => `<div class="imp"><div class="head"><span class="t"><b>${esc(l[0].desc)}</b><small>${l.length > 1 ? l.length + ' kez' : dayName(l[0].date)}</small></span><b class="r">${tl(money(l))}</b></div><select data-s="${i}" aria-label="${esc(l[0].desc)} kategorisi">${Object.entries(cats).map(([k, [n]]) => `<option value="${k}" ${k === 'diger' ? 'selected' : ''}>${esc(n)}</option>`).join('')}</select></div>`;
  const line = (o, i) => `<div class="imp"><label class="chk tick"><input type="checkbox" data-i="${i}" ${o.on ? 'checked' : ''} ${o.pay ? 'disabled' : ''}><span class="t"><b>${esc(o.desc)}</b><small>${dayName(o.date)}${o.why ? ', ' + esc(o.why) : ''}</small></span><b class="r ${o.out ? '' : 'good'}">${o.out ? '−' : '+'}${tl(o.amt)}</b></label></div>`;
  show(acc.name + ', ' + monName(m), `<form><div class="stm"><span class="mut">Bankaya borcun</span><b>${tl(st.total)}</b><span>Son ödeme ${dayName(st.due)}${st.min ? ', en az ' + tl(st.min) : ''}</span></div>
    ${other ? note('Bu ekstrenin kart numarası öncekinden farklı. Doğru kartı seçtiğinden emin ol.', 1) : ''}${st.ok ? '' : note(`<b>${tl(Math.abs(st.diff))} fark var.</b> Bir harcama okunamamış olabilir. Borcun yine ekstredeki tutar olarak kaydedilir, ama harcama listesini kontrol et.`, 1)}
    ${old ? note('Bu eski bir ekstre. Harcamaların rapora eklenir, bugünkü borcun değişmez.') : paidBy ? note(`Kesimden sonra ${tl(paidBy)} ödeme girmişsin, borcundan düşülecek.`) : F.seg('st-paid', [['', 'Henüz ödemedim'], ['1', 'Ödedim']], was && was.paid ? '1' : '', 'Bu ekstreyi ödedin mi?') + (payer.length && st.total > 0 ? `<div id="st-how" class="sec" hidden><div class="two">${F.sel('st-from', 'Hangi hesaptan', from(), was && was.paid ? '' : lastFrom || firstBank)}${F.date('st-date', 'Ödeme günü', today())}</div><p class="sm mut" id="st-say"></p></div>` : '')}
    ${miss.length ? `<div class="card soft"><b>Kayıtlı olmayan ödemen var</b><p class="sm mut" style="margin:4px 0 12px">${miss.length > 1 ? `Bu karta ${miss.length} ödemede ${tl(money(miss))} yatırmışsın` : `${dayName(miss[0].date)} günü bu karta ${tl(miss[0].amt)} ödemişsin`}, programda yok. Hesabını seçersen o hesaptan düşülür. Hesabın bakiyesini bu ödemeden sonra yazdıysan zaten düşülmüştür, “Bankadan düşme” kalsın.</p>${F.sel('st-miss', 'Hangi hesaptan ödendi', from(), missFrom)}</div>` : ''}
    <div><h2 id="im-n"></h2><div class="kvs" id="im-sum"></div>${dups ? `<p class="sm mut" style="margin-top:8px">${dups} satır zaten kayıtlı, ikinci kez eklenmez.</p>` : ''}</div>
    ${groups.length ? fold(`${groups.length} yerin kategorisini seç <small>İstersen, şart değil</small>`, groups.map((l, i) => pickCat(i, l)).join('')) : ''}
    ${fold(`Bütün satırları gör <small>${list.length} satır${st.ok ? ', toplam ekstreyle aynı' : ''}</small>`, list.map(line).join(''))}${F.end('Kaydet')}</form>`, async (_, form) => {
    if (g !== gen) throw { code: 'revoked' };
    const docs = {}, at = Date.now(), add = on();
    for (const [i, o] of add.entries()) {
      const r = { t: 'tx', k: o.k, amt: o.amt, date: o.date, note: o.note, at: at + i, sm: m, [o.out ? 'from' : 'to']: acc.id, cat: o.to, who: acc.who || '' }; let fixed = '';
      if (o.bill) { const b = o.bill.bill; Object.assign(r, { cat: b.cat || 'diger', who: b.who || '', note: b.name, bill: b.id, per: o.bill.per }); fixed = 'b_' + b.id + '_' + o.bill.per; if ([...D.trash, ...D.txs].some(x => x._p.endsWith('/' + fixed))) fixed = ''; }
      const p = newPath('tx', fixed); docs[p] = await C.enc(key, r, p);
    }
    Object.assign(card, { at, plan: late.map(o => ({ d: o.desc, no: o.no, left: o.left, rest: o.rest })), n: list.filter(o => !o.pay).length }); 
    const q = x => $('#' + x, form), send = async (src, amt, date, i) => { const p = newPath('tx', ''); docs[p] = await C.enc(key, { t: 'tx', k: 'tr', amt, date, note: '', at: at + add.length + 1 + i, from: src, to: acc.id }, p); };
    if (pick(form, 'st-paid')) { const src = q('st-from') && q('st-from').value, d = src && q('st-date').value; if (src) { if (!C.validDate(d) || d <= st.cut || d > today()) throw { show: `Ödeme günü kesimden (${dayName(st.cut)}) sonra olmalı, bugünden ileri olamaz.` }; await send(src, st.total, d, 0); } else card.paid = 1; }
    if (q('st-miss') && q('st-miss').value) for (const [i, o] of miss.entries()) await send(q('st-miss').value, o.amt, o.date, i + 1);
    const { _p, id, ...prev } = acc, far = !old && Math.abs(C.daysTo(C.dayIn(m, acc.cut), st.cut)) > 3 && C.day(st.cut) !== C.day(st.due), sts = [...(acc.sts || []).filter(x => x.m !== m), card].sort((a, b) => a.m < b.m ? -1 : 1);
    const next = { ...prev, sts, st: old && acc.st.total === undefined ? acc.st : sts[sts.length - 1], ...(far ? { cut: C.day(st.cut), due: C.day(st.due) } : {}) }, back = await C.enc(key, prev, _p), doc = await C.enc(key, next, _p);
    if (g !== gen) throw { code: 'revoked' };
    await db.putAll(docs, { [_p]: doc }); const paths = Object.keys(docs); changed(paths.length + 1); month = C.ym(st.cut);
    stUndo = async () => { await db.removeAll(paths); await db.putAll({}, { [_p]: back }); changed(paths.length + 1); };
    for (let i = 0; i < 80 && !(((D || {}).byId || {})[id]?.sts || []).some(x => x.at === at); i++) await new Promise(r => setTimeout(r, 50));
    if (g !== gen) return ''; stSum(id, m, true); return false;
  });
  const f = $('form', sheet), sum = () => {
    const l = on(), by = {}; for (const o of l) if (o.out) { const k = o.bill ? o.bill.bill.cat || 'diger' : o.to; by[k] = (by[k] || 0) + o.amt; }
    $('#im-n', f).textContent = l.length ? l.length + ' harcama eklenecek' : 'Eklenecek yeni harcama yok';
    $('#im-sum', f).innerHTML = Object.entries(by).sort((a, b) => b[1] - a[1]).map(([k, v]) => kv2(esc(cat(k, 'exp')[0]), tl(v))).join('');
  };
  const how = () => { // hesap ve gün yalnızca "Ödedim" seçilince sorulur
    const h = $('#st-how', f); if (!h) return; h.hidden = !pick(f, 'st-paid'); const a = $('#st-from', f).value, d = $('#st-date', f).value, x = a && fixAt(a);
    $('#st-say', f).innerHTML = !a ? 'Kart borcun kapanır, hesap bakiyelerin değişmez.' : x && x >= d ? `Bu hesabın bakiyesini ${dayName(x)} günü düzeltmişsin. Ödeme o bakiyeden zaten çıkmışsa “Bankadan düşme” seç.` : `${tl(st.total)} bu hesaptan düşülür, kart borcun kapanır.`;
  };
  f.onchange = e => { how(); const x = e.target; if (x.dataset.i) list[+x.dataset.i].on = x.checked; else if (x.dataset.s) for (const o of groups[+x.dataset.s]) o.to = x.value; else return; sum(); };
  how(); sum();
}
// Ekstre özeti: önceki ayla karşılaştırma ve abonelikler
let stUndo = null;
function stSum(id, m, fresh) {
  const c = D.byId[id]; if (!c) return; const x = C.digest(c, D.txs, m), w = x.was, d = w ? x.sum - w.sum : 0, up = w && x.cats.filter(k => k.diff > 0).sort((a, b) => b.diff - a.diff)[0], subs = C.subs(c, D.txs, m, Statement.same), all = subs.reduce((s, y) => s + y.amt, 0), pm = w && monName(w.m).split(' ')[0];
  const nx = fresh && live(D.cards).find(y => y.id !== id && C.awaited(y, today())), pctOf = w && w.sum ? Math.round(Math.abs(d) / w.sum * 100) : 0, near = w && Math.abs(d) <= w.sum / 100;
  show(monName(m) + ' özeti', `<div class="body" id="st-sum"><div class="stm"><span class="mut">${esc(c.name)}, bu ekstredeki harcaman</span><b>${tl(x.sum)}</b><span>${!w ? 'Karşılaştırma, art arda iki ekstre olunca başlar.' : near ? `${pm} ayıyla hemen hemen aynı.` : `${pm} ayına göre <b class="in ${d > 0 ? 'badc' : 'good'}">${tl(Math.abs(d))} ${d > 0 ? 'fazla' : 'az'}</b>${pctOf && pctOf < 1000 ? ` (%${pctOf})` : ''}.`}${up && !near && d > 0 ? ` En çok artan: ${esc(cat(up.k, 'exp')[0])}.` : ''}</span></div>
    ${x.cats.length ? `<div><h2>Nereye gitti</h2>${x.cats.slice(0, 6).map(k => `<div class="pp"><div class="head"><b>${esc(cat(k.k, 'exp')[0])}</b><b class="r">${tl(k.amt)}</b></div>${w ? `<small>${k.diff ? `${pm} ayından ${tl(Math.abs(k.diff))} ${k.diff > 0 ? 'fazla' : 'az'}` : `${pm} ayıyla aynı`}</small>` : ''}</div>`).join('')}${x.back ? `<p class="sm mut" style="margin-top:10px">Ayrıca ${tl(x.back)} iade gelmiş.</p>` : ''}</div>` : ''}
    <div><h2>Abonelik gibi görünenler</h2>${subs.length ? subs.map(y => `<div class="pp"><div class="head"><b>${esc(y.name)}</b><b class="r">${tl(y.amt)}</b></div>${y.diff ? `<small class="${y.diff > 0 ? 'badc' : ''}">Önceden ${tl(y.was)} idi, ${tl(Math.abs(y.diff))} ${y.diff > 0 ? 'zamlandı' : 'ucuzladı'}</small>` : ''}</div>`).join('') + `<p class="sm mut" style="margin-top:10px">Ayda ${tl(all)}, yılda yaklaşık ${tl(all * 12)}.</p>` : '<p class="mut" style="margin-top:6px">Bu ekstrede görünmüyor. Üç ay üst üste gelen düzenli çekimler de burada çıkar.</p>'}</div>
    ${nx ? `<button class="btn em wide" data-a="imp" data-v="${nx.id}">Sıradaki: ${esc(nx.name)} ekstresini yükle</button>` : ''}<button class="btn ${nx ? 'soft' : 'em'} wide" data-a="close">Tamam</button>
    ${fresh ? '<button class="btn bad wide" data-a="stundo">Bu yüklemeyi geri al</button>' : `<button class="btn bad wide" data-a="stdrop" data-v="${id}|${m}">Bu ekstreyi kaldır</button>`}</div>`);
}
// Yüklenen ekstreler: eski sürümde yüklenenlerin tutarı kayıtlı değildir, onlar topluca kaldırılır
const stmtTx = (c, m) => t => !!t.sm && (t.from === c.id || t.to === c.id) && (!m || t.sm === m);
const stmtOld = c => (!!c.st && c.st.total === undefined) || D.txs.some(t => stmtTx(c)(t) && !(c.sts || []).some(x => x.m === t.sm));
function stmtDrop(id, m) {
  const c = D.byId[id]; if (!c) return; const l = D.txs.filter(stmtTx(c, m)), t = D.trash.filter(x => stmtTx(c, m)(x.rec)), own = D.trash.length - t.length;
  show(m ? monName(m) + ' ekstresini kaldır' : 'Ekstreleri geri al', `<div class="body"><p>${esc(c.name)} için ${m ? 'bu ekstreyle' : 'ekstrelerle'} gelen <b>${l.length + t.length} kayıt</b> kaldırılır, kartın borcu ekstre yüklemeden önceki hesaba döner.</p><p>Elle girdiğin kayıtlara dokunulmaz.</p>${own ? `<p class="mut">Çöp kutusunda kendi sildiğin ${own} kayıt var. İstersen Profil, Çöp kutusu’ndan geri alabilirsin.</p>` : ''}<button class="btn bad wide" data-a="stdropok" data-v="${id}|${m || ''}">Kaldır</button></div>`);
}
async function stmtDropOk(v) {
  const [id, m] = v.split('|'), c = D.byId[id]; if (!c) return; const { _p, id: _, st, sts, ...rest } = c, left = m ? (sts || []).filter(x => x.m !== m) : [];
  const next = left.length ? { ...rest, sts: left, st: left[left.length - 1] } : rest, gone = [...D.txs.filter(stmtTx(c, m)), ...D.trash.filter(x => stmtTx(c, m)(x.rec))], docs = {};
  for (const { _p: p, id: _, ...r } of gone) docs[p] = await C.enc(key, r, p);
  const back = await C.enc(key, { ...rest, ...(st ? { st } : {}), ...(sts ? { sts } : {}) }, _p), doc = await C.enc(key, next, _p);
  await db.putAll({}, { [_p]: doc }); await db.removeAll(Object.keys(docs)); changed(gone.length + 1);
  sheet.close(); toast(gone.length + ' ekstre kaydı kaldırıldı', async () => { await db.putAll(docs, { [_p]: back }); changed(gone.length + 1); });
}
const itemOf = (id, per) => { const b = D.bills.find(x => x.id === id); return b && C.items([b], D.txs, per, per)[0]; };
const kv2 = (k, v) => `<div class="head"><span class="mut">${k}</span><b>${v}</b></div>`;
function itemView(id, per) {
  const i = itemOf(id, per); if (!i) return; const b = i.bill, inc = b.k === 'inc', one = b.every === 0, h = D.txs.filter(t => t.bill === id && t.k === b.k).sort((x, y) => x.per < y.per ? 1 : -1).slice(0, 6), mv = `data-v="${id}" data-m="${per}"`;
  const avg = h.length > 1 ? h.reduce((s, t) => s + t.amt, 0) / h.length : 0;
  show(b.name, `<div class="body"><div class="kvs">${kv2('Tarih', dayName(i.date))}${kv2('Tutar', i.amt ? (i.guess ? 'yaklaşık ' : '') + tl(i.amt) : 'Belli değil')}${kv2('Durum', i.paid ? 'Tamamlandı' : i.skip ? 'Atlandı' : late1(i) ? `<span class="badc">${rel(i.date)}</span>` : rel(i.date))}${kv2(inc ? 'Yattığı hesap' : 'Ödendiği hesap', esc(accName(b.acc)))}${kv2('Sıklık', EVERY[b.every ?? 1])}${i.moved ? '<p class="sm mut">Bu dönemin tarihi ya da tutarı ayrıca değiştirildi.</p>' : ''}</div>
  ${i.paid ? `<button class="btn em wide" data-a="edittx" data-v="${i.paid._p}">${inc ? 'Gelir' : 'Ödeme'} kaydını aç</button>` : i.skip ? `<button class="btn em wide" data-a="unskip" ${mv}>Atlamayı geri al</button>` : `<button class="btn em wide" data-a="paybill" ${mv}>${inc ? 'Yattı olarak işle' : 'Ödendi olarak işle'}</button>`}
  <div class="two"><button class="btn soft" data-a="bill" data-v="${id}">Kaydı düzenle</button>${one || i.paid || i.skip ? `<button class="btn soft" data-a="ics" data-v="${id}">Hatırlat</button>` : `<button class="btn soft" data-a="ovr" ${mv}>Yalnız bu dönem</button>`}</div>
  ${one || i.paid || i.skip ? '' : `<div class="two"><button class="btn soft" data-a="skip" data-v="${id}|${per}">Bu dönemi atla</button><button class="btn soft" data-a="ics" data-v="${id}">Hatırlat</button></div>`}
  ${h.length ? `<div><h2>Geçmiş</h2>${avg ? `<p class="sm mut">Son ${h.length} kaydın ortalaması ${tl(Math.round(avg))}</p>` : ''}${h.map(t => `<button class="row" data-a="edittx" data-v="${t._p}"><span class="t"><b>${monName(t.per)}</b><small>${dayName(t.date)}</small></span><b>${tl(t.amt)}</b></button>`).join('')}</div>` : ''}
  <button class="btn bad wide" data-a="delbill" data-v="${b._p}">${one ? 'Kaydı sil' : 'Düzenli kaydı tamamen sil'}</button>${h.length ? '<p class="sm mut">Silersen geçmiş ödemelerin Hareketler’de kalır.</p>' : ''}</div>`);
}
function ovForm(id, per) {
  const i = itemOf(id, per); if (!i || i.paid) return; const b = i.bill, o = (b.ov || {})[per] || {}, lo = C.dayIn(per, 1), hi = C.dayIn(C.addM(per, 1), 31);
  show(b.name + ', ' + monName(per), `<form><p class="mut">Yalnızca bu dönem değişir, sonraki aylar aynı kalır.</p>${F.amt('ov-amt', 'Bu dönemin tutarı (TL)', o.amt || (i.guess ? 0 : i.amt), true, 'Boş bırakırsan kayıttaki tutar kullanılır.')}${F.date('ov-date', 'Bu dönemin tarihi', i.date)}${F.end('Kaydet', i.moved ? ['ovdel', id + '|' + per, 'Değişikliği kaldır'] : null)}</form>`, async f => {
    const amt = need(f('ov-amt'), true), date = needDate(f('ov-date')); if (date < lo || date > hi) throw { show: `Tarih ${dayName(lo)} ile ${dayName(hi)} arasında olmalı.` };
    const n = {}; if (amt && amt !== b.amt) n.amt = amt; if (date !== C.dayIn(per, C.day(b.start))) n.date = date;
    const ov = { ...(b.ov || {}) }; if (n.amt || n.date) ov[per] = n; else delete ov[per];
    await put(b._p, { ...b, ov }); return 'Bu dönem güncellendi';
  });
}
function billsView() {
  const row = b => `<button class="row" data-a="bill" data-v="${b.id}">${bx(cat(b.cat, b.k)[1], TI[b.cat] ?? 0)}<span class="t"><b>${esc(b.name)}</b><small>${EVERY[b.every ?? 1]}, ${b.amt ? tl(b.amt) : 'tutar değişken'}</small></span>${ico('next')}</button>`, sec = (h, l) => l.length ? `<div><h2>${h}</h2>${l.map(row).join('')}</div>` : '', on = live(D.bills);
  show('Düzenli kayıtlar', `<div class="body">${sec('Ödemeler', on.filter(b => b.k === 'exp')) + sec('Gelirler', on.filter(b => b.k === 'inc')) + sec('Durdurulanlar', D.bills.filter(b => b.arch)) || '<p class="empty">Henüz düzenli kayıt yok.</p>'}<button class="btn em wide" data-a="newbill" data-v="exp">Yeni ekle</button></div>`);
}
async function icsFile(id) {
  const l = live(D.bills).filter(b => !id || b.id === id); if (!l.length) return toast('Önce bir ödeme ekle.');
  if (await saveFile('cepce-hatirlatma.ics', C.ics(l, new Date().toISOString().replace(/[-:]|\.\d+/g, '')), 'text/calendar')) toast('Hatırlatma dosyası hazır');
}
function detail(a) {
  const isC = !!a.cut, t = today(), l = D.txs.filter(x => x.from === a.id || x.to === a.id), s = isC && cardSums(a);
  const kv = (k, v) => `<div class="head"><span>${k}</span><b>${v}</b></div>`;
  show(a.name, `<div class="body">${isC ? `<div class="kvs">${kv('Ödenecek ekstre', tl(s.due))}${s.due ? s.schedule.filter(r => r.billed).map(r => kv(dayName(r.date), tl(r.amt))).join('') : ''}${kv('Dönem içi harcama', tl(s.fresh))}${kv('Sonraki kesim', dayName(s.cutDate))}${instRow(a, s)}${kv('Toplam borç', tl(s.total))}${s.left === null ? '' : kv('Kullanılabilir limit', tl(s.left))}</div>` : `<div style="font-size:36px;font-weight:800;letter-spacing:-.02em">${tl(C.balance(a, D.txs, t))}</div>`}
  <div class="two">${isC ? `<button class="btn em" data-a="paycard" data-v="${a.id}">Ödeme yap</button>` : `<button class="btn em" data-a="fix" data-v="${a.id}">Bakiyeyi düzelt</button>`}<button class="btn soft" data-a="${isC ? 'editcard' : 'editacc'}" data-v="${a.id}">Düzenle</button></div>${isC ? `<button class="btn soft wide" data-a="imp" data-v="${a.id}">Ekstre yükle (PDF)</button><button class="link" data-a="fix" data-v="${a.id}">Bankadaki borçla uyuşmuyor mu? Düzelt</button>` : fzBox(a)}
  <div><h2>Son hareketler</h2>${l.slice(0, 30).map(txRow).join('') || '<p class="empty">Henüz hareket yok.</p>'}</div></div>`);
}
function fixForm(a) {
  const isC = !!a.cut, now = () => isC ? C.card(a, D.txs, today()).total : C.balance(a, D.txs, today()), path = newPath('tx');
  show(isC ? 'Kart borcunu düzelt' : 'Bakiyeyi düzelt', `<form>${F.amt('fx', isC ? 'Bankada görünen toplam borç (TL)' : 'Gerçek bakiye (TL)', isC ? now() : Math.abs(now()), true, 'Aradaki fark düzeltme olarak işlenir, gelir ya da gider sayılmaz.')}${isC ? '' : negBox(now() < 0)}${F.end('Düzelt')}</form>`, async f => {
    const v = need(f('fx'), true, true), d = isC ? now() - v : Math.abs(v) * (f('neg').checked ? -1 : 1) - now(); if (!d) return 'Bakiye zaten doğru';
    await put(path, { t: 'tx', k: 'adj', amt: Math.abs(d), [d > 0 ? 'to' : 'from']: a.id, date: today(), at: Date.now(), note: '' }); return 'Düzeltildi';
  });
}
function billForm(b) {
  const path = b._p || newPath('bill'); let k = b.k || 'exp';
  const draw = v => {
    show(b._p ? 'Düzenli kaydı düzenle' : 'Düzenli kayıt ekle', `<form>${b._p ? '' : F.seg('k', [['exp', 'Ödeme'], ['inc', 'Gelir']], k)}${F.text('b-name', 'Ad', v.name, k === 'inc' ? 'Örneğin Maaşım' : 'Örneğin Elektrik', 40)}
    ${F.amt('b-amt', 'Tutar (TL)', v.amt, false, 'Her ay değişiyorsa boş bırak; son ödenen tutar tahmin olarak kullanılır.')}
    <div class="two">${F.date('b-start', v._p ? 'İlk tarih' : 'Sıradaki tarih', v.start || today())}${F.sel('b-every', 'Ne sıklıkta', Object.entries(EVERY), v.every ?? 1)}</div>
    ${F.sel('b-acc', k === 'inc' ? 'Yattığı hesap' : 'Ödendiği hesap', [...live(D.accs), ...(k === 'exp' ? live(D.cards) : [])].map(a => [a.id, a.name]), v.acc)}
    ${F.chips('cat', k === 'inc' ? INC : expCats(), v.cat || (k === 'inc' ? 'maas' : 'fatura'), 'Kategori')}
    ${k==='exp' ? `<label class="chk"><input type="checkbox" id="sub" ${v.subscription ? 'checked':''}><span>Abonelik olarak izle</span></label>` : ''}
    <label class="f">Bittiği ay<input id="b-end" type="month" min="2020-01" max="2099-12" value="${v.end || ''}"><small>Kredi ve taksit gibi sonu olanlar için, isteğe bağlı.</small></label>
    ${F.end('Kaydet', b._p ? ['delbill', b._p, 'Çöp kutusuna taşı'] : null)}${b._p && b.every !== 0 ? `<button type="button" class="btn soft wide" data-a="arch" data-v="${b._p}">${b.arch ? 'Yeniden başlat' : 'Durdur, sonra devam ederim'}</button>` : ''}</form>`, async (f, form) => {
      const start = needDate(f('b-start')), end = f('b-end').value; if (end && (!/^20\d\d-\d\d$/.test(end) || end < C.ym(start))) throw { show: 'Bitiş ayı başlangıçtan önce olamaz.' };
      if (C.diffM(C.ym(start), C.ym(today())) > 24) throw { show: 'Başlangıç en fazla iki yıl geride olabilir.' };
      await put(path, { ...b, t: 'bill', subscription:!!f('sub')?.checked && !!+f('b-every').value, k, name: needName(f('b-name')), amt: need(f('b-amt'), true), start, end: +f('b-every').value ? end : '', every: +f('b-every').value, acc: f('b-acc').value, cat: pick(form, 'cat'), who: b.who || '' }); return 'Düzenli kayıt eklendi'.replace('eklendi', b._p ? 'güncellendi' : 'eklendi');
    });
    $('form', sheet).onchange = e => { if (e.target.name === 'k') { k = e.target.value; draw({ name: $('#b-name', sheet).value, amt: C.parse($('#b-amt', sheet).value) || 0, start: $('#b-start', sheet).value, every: +$('#b-every', sheet).value }); } };
  };
  if (!live(D.accs).length) { accForm({ type: 'bank' }); return toast('Önce ödemelerin yapıldığı hesabı ekle.'); }
  draw(b);
}
const saveCfg = c => put('vault/cfg', { t: 'cfg', ...D.cfg, ...c });
function budgetForm() {
  const cs = Object.entries(expCats());
  show('Aylık limitler', `<form><p class="mut">Boş bıraktığın kategoride limit olmaz.</p>${cs.map(([k, [n]]) => F.amt('bud-' + k, esc(n), D.cfg.bud[k])).join('')}${F.end('Limitleri kaydet')}</form>`, async f => {
    const bud = {}; for (const [k] of cs) { const v = need(f('bud-' + k), true); if (v) bud[k] = v; } await saveCfg({ bud }); return 'Limitler kaydedildi';
  });
}
function meForm() {
  let img = null, photo = D.cfg.photo, z = 1, x = 0, y = 0;
  show('Profilim', `<form class="me"><div class="mep"><span class="av" id="me-av">${avIn()}</span><canvas id="me-cv" width="320" height="320" hidden aria-label="Fotoğrafı sürükleyerek yerleştir"></canvas></div>
    <label class="f" id="me-zl" hidden>Yakınlaştır<input class="rng" id="me-z" type="range" min="1" max="4" step="0.01" value="1"><small>Fotoğrafı parmağınla sürükleyerek yerleştir.</small></label>
    <div class="two"><label class="btn soft">Fotoğraf seç<input class="vh" id="me-f" type="file" accept="image/*"></label><button type="button" class="btn soft" id="me-x" ${photo ? '' : 'disabled'}>Kaldır</button></div>
    ${F.text('p1', 'Adın', D.cfg.p1, 'Örneğin Deniz', 20)}<p class="sm mut">Fotoğraf küçültülüp kayıtlarınla birlikte şifrelenir, telefonundan çıkmaz.</p>${F.end('Kaydet')}</form>`, async f => {
    await saveCfg({ p1: needName(f('p1')), photo: img ? cv.toDataURL('image/jpeg', .86) : photo, photoL: img ? big() : photo ? D.cfg.photoL : '' }); return 'Profil kaydedildi';
  });
  const f = $('form', sheet), cv = $('#me-cv', f), av = $('#me-av', f), zl = $('#me-zl', f), er = $('.err', f), g = cv.getContext('2d');
  const view = () => { cv.hidden = zl.hidden = !img; av.hidden = !!img; $('#me-x', f).disabled = !img && !photo; };
  const paintTo = (g, k) => { const s = 320 * k / Math.min(img.width, img.height) * z, w = img.width * s, h = img.height * s; g.fillStyle = '#fff'; g.fillRect(0, 0, 320 * k, 320 * k); g.drawImage(img, x * k - (w - 320 * k) / 2, y * k - (h - 320 * k) / 2, w, h); };
  const draw = () => { const s = 320 / Math.min(img.width, img.height) * z, mx = (img.width * s - 320) / 2, my = (img.height * s - 320) / 2; x = Math.max(-mx, Math.min(mx, x)); y = Math.max(-my, Math.min(my, y)); paintTo(g, 1); };
  const big = () => { const c = document.createElement('canvas'); c.width = c.height = 960; paintTo(c.getContext('2d'), 3); return c.toDataURL('image/jpeg', .82); }; // profil sayfasındaki büyük resim
  $('#me-f', f).onchange = async e => {
    const file = e.target.files[0]; e.target.value = ''; if (!file) return; er.textContent = '';
    try {
      const im = new Image(); im.src = await new Promise((ok, no) => { const rd = new FileReader(); rd.onload = () => ok(rd.result); rd.onerror = no; rd.readAsDataURL(file); }); await im.decode();
      const k = Math.min(1, 1280 / Math.min(im.naturalWidth, im.naturalHeight)), c = document.createElement('canvas');
      c.width = Math.max(1, Math.round(im.naturalWidth * k)); c.height = Math.max(1, Math.round(im.naturalHeight * k)); c.getContext('2d').drawImage(im, 0, 0, c.width, c.height);
      if (!cv.isConnected) return; img = c; z = 1; x = y = 0; $('#me-z', f).value = 1; draw(); view();
    } catch { er.textContent = 'Bu fotoğraf açılamadı. Başka bir fotoğraf seç.'; }
  };
  $('#me-z', f).oninput = e => { const n = +e.target.value; x *= n / z; y *= n / z; z = n; draw(); };
  $('#me-x', f).onclick = () => { img = null; photo = ''; av.textContent = ($('#p1', f).value.trim()[0] || '').toLocaleUpperCase('tr'); if (!av.textContent) av.innerHTML = ico('me'); view(); };
  let p = null;
  cv.onpointerdown = e => { p = [e.clientX, e.clientY]; cv.setPointerCapture(e.pointerId); };
  cv.onpointermove = e => { if (!p) return; const k = 320 / cv.clientWidth; x += (e.clientX - p[0]) * k; y += (e.clientY - p[1]) * k; p = [e.clientX, e.clientY]; draw(); };
  cv.onpointerup = cv.onpointercancel = () => { p = null; };
}
function catsForm() {
  const c = D.cfg.cats, l = Object.entries(c);
  show('Kendi kategorilerim', `<form>${l.map(([k, n]) => F.text('cat-' + k, 'Kategori', n, '', 24)).join('')}${F.text('cat-new', 'Yeni kategori', '', 'Örneğin Evcil hayvan', 24)}${F.end('Kaydet')}</form>`, async f => {
    const o = {}; for (const [k] of l) o[k] = needName(f('cat-' + k)); const n = f('cat-new').value.trim(); if (n) o['c' + C.uid().slice(0, 8)] = n; await saveCfg({ cats: o }); return 'Kategoriler kaydedildi';
  });
}
function pwForm() {
  show('Parolayı değiştir', `<form>${pwF('pw-o', 'Şimdiki parola', 'current-password')}${pwF('pw-a', 'Yeni parola (en az 10 karakter)', 'new-password')}${pwF('pw-b', 'Yeni parola, bir daha', 'new-password')}${F.end('Parolayı değiştir')}</form>`, async f => {
    const p = f('pw-a').value, w = weak(p); if (w) throw { show: w }; if (p !== f('pw-b').value) throw { show: 'İki yeni parola aynı değil.' };
    const s = await retry(() => db.doc('vault/meta').get()); if (!s.exists || s.metadata.fromCache) throw { code: 'late' };
    let r; try { r = await C.rekey(s.data(), f('pw-o').value, false, p, true); } catch { throw { show: 'Şimdiki parola yanlış.' }; }
    await retry(() => db.doc('vault/meta').set(r.meta)); changed(); meta = r.meta;
    show('Yeni kurtarma kodun', `<div class="body"><p>Eski kod artık çalışmaz. Bunu güvenli bir yere kaydet, bir daha gösterilmez.</p><div class="code" id="code">${esc(r.code)}</div><button class="btn soft wide" data-a="copycode">Kodu kopyala</button><button class="btn em wide" data-a="close">Kaydettim</button></div>`); return false;
  });
}
async function saveFile(name, data, type) {
  const file = new File([data], name, { type });
  if (navigator.canShare && navigator.canShare({ files: [file] })) { try { await navigator.share({ files: [file] }); return true; } catch (e) { if (e && e.name === 'AbortError') return false; } }
  const u = URL.createObjectURL(file), l = document.createElement('a'); l.href = u; l.download = name; document.body.append(l); l.click(); l.remove(); setTimeout(() => URL.revokeObjectURL(u), 60000); return true;
}
async function fingerprint(j) {
  const bytes = new TextEncoder().encode(JSON.stringify([j.meta, j.docs]));
  return Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',bytes))).join('.');
}
async function backup() {
  const g = gen, n = changes();
  try {
    const docs = await db.snapshot(), current = docs['vault/meta'];
    delete docs['vault/meta'];
    if (bad || stale || g !== gen || current.vid !== meta.vid) throw Error();
    const j = { app: 'hane-kasasi', v: 2, meta: current, docs };
    const hash = await fingerprint(j);
    j.seal = await C.enc(key,{ hash },'backup/index');
    await validate(j,key);
    if (g !== gen) return;
    if (await saveFile('cepce-yedek-' + today() + '.json', JSON.stringify(j), 'application/json')) {
      store.set('pending',hash); store.set('pendingCount',String(n));
      if (g === gen) { render(); restoreForm(true); }
    }
  } catch { toast('Yedek hazırlanamadı. Eski yedeğini sakla.'); }
}
function csv() {
  // Excel'in formül sanacağı metinler tırnakla etkisizleştirilir
  const q = s => '"' + String(s ?? '').replace(/^(?=[\s]*[=+\-@\t\r])/, "'").replace(/"/g, '""') + '"', K = { exp: 'Gider', inc: 'Gelir', tr: 'Transfer', adj: 'Düzeltme' };
  saveFile(`cepce-${today()}.csv`, '\ufeff' + ['Tarih;Tür;Tutar;Kategori;Nereden;Nereye;Taksit;Not', ...D.txs.map(t => [t.date, K[t.k], (t.amt / 100).toFixed(2).replace('.', ','), q(t.cat ? cat(t.cat, t.k)[0] : ''), q(t.from ? accName(t.from) : ''), q(t.to ? accName(t.to) : ''), t.n || 1, q(t.note)].join(';'))].join('\r\n'), 'text/csv');
}
const okPath = p => /^(vault|t20\d\d)\/[A-Za-z0-9_-]{1,80}$/.test(p) && p !== 'vault/meta';
async function readBackup(file) {
  if (!file || file.size > 6e7) throw { show: 'En fazla 60 MB boyutunda yedek seç.' };
  try {
    const j = JSON.parse(await file.text());
    if (j.app !== 'hane-kasasi' || ![1,2].includes(j.v) || !j.meta?.vid || !j.docs || Array.isArray(j.docs) || typeof j.docs !== 'object') throw Error();
    return j;
  } catch { throw { show: 'Desteklenen bir Cepçe yedeği seç.' }; }
}
async function validate(j,k) {
  try {
    const hash = await fingerprint(j);
    if (j.v === 2 && (await C.dec(k,j.seal,'backup/index')).hash !== hash) throw Error();
    for (const [p,d] of Object.entries(j.docs)) {
      if (!okPath(p)) throw Error();
      const r = await C.dec(k,d,p);
      if (!['acc','card','bill','cfg','tx','trash','safe'].includes(r.t)) throw Error();
    }
    return hash;
  } catch { throw { show: 'Yedek doğrulanamadı. Hiçbir kayıt değiştirilmedi.' }; }
}
function restoreForm(check = false) {
  const g = gen;
  show(check ? 'Yedeği doğrula' : 'Yedekten geri yükle', `<form><p class="mut">${check ? 'Dosyalar’dan kaydettiğin yedeği seç. Kayıtların değişmez.' : 'Yalnızca bu uygulamanın eksik kayıtları eklenir. Çöp kutusundakileri ayrıca geri alabilirsin.'}</p>
    <label class="f">Yedek dosyası<input id="rs-file" type="file" accept=".json,application/json" required></label>
    ${pwF('pw-r','Yedeğin parolası','off')}${F.end(check ? 'Doğrula' : 'Eksikleri ekle')}</form>`, async f => {
    const j = await readBackup(f('rs-file').files[0]);
    if (j.meta.vid !== meta.vid) throw { show: 'Bu yedek başka bir kuruluma ait.' };
    let k;
    try { k = await C.openVault(j.meta, f('pw-r').value); } catch { throw { show: 'Yedek parolası yanlış.' }; }
    const hash = await validate(j,k);
    if (g !== gen) throw { code:'revoked' };
    if (check) {
      if (hash === store.get('pending')) {
        store.set('changes',String(Math.max(0,changes() - Number(store.get('pendingCount')))));
        store.set('backup',String(Date.now())); store.set('pending',''); render();
      }
      return Object.keys(j.docs).length + (j.v === 2 ? ' kayıt ve bütünlük doğrulandı' : ' kayıt açıldı. Eski biçimde eksiklik denetlenemez.');
    }
    const existing = await db.snapshot(), out = {};
    for (const [p,d] of Object.entries(j.docs)) if (!existing[p]) out[p] = await C.enc(key,await C.dec(k,d,p),p);
    if (g !== gen) throw { code:'revoked' };
    const n = Object.keys(out).length;
    if (n) { await db.putAll(out); changed(n); }
    return n ? n + ' kayıt geri yüklendi' : 'Eksik kayıt yok';
  });
}

// ---------- dokunuşlar ----------
const all = () => [...D.accs, ...D.cards, ...D.bills];
const byP = p => all().find(a => a._p === p);
async function sure(b, fn) { // ikinci dokunuş onaydır
  if (!b.dataset.ok) { b.dataset.ok = 1; b.dataset.l = b.textContent; b.textContent = 'Emin misin? Onaylamak için dokun'; setTimeout(() => { if (b.isConnected && !b.disabled) { delete b.dataset.ok; b.textContent = b.dataset.l; } }, 4000); return; }
  b.disabled = true; try { await fn(); sheet.close(); } catch (e) { b.disabled = false; toast(errText(e)); }
}
async function safety() {
  const g = gen;
  let state = '';
  try { if (navigator.storage?.persisted) state = await navigator.storage.persisted() ? '' : 'iPhone yer açmak için uygulama verisini silebilir. '; } catch {}
  if (g !== gen) return;
  show('Güvenlik ve kilit', `<form><p class="mut">Kayıtların yalnızca bu telefonda. ${state}Ara ara şifreli yedek al.</p>
    ${F.sel('idle','Hareketsiz kalınca kilitle',[1,2,5,10,15].map(n => [n,n+' dakika']),minutes())}
    <p class="sm mut">Başka uygulamaya geçince en geç 2 dakikada kilitlenir. Kaydedersen “parola sorma” seçeneği kapanır.</p>${F.end('Kaydet')}</form>`, async f => {
    await idb('readwrite', s => s.delete('key'));
    remembered = false; store.set('idle', f('idle').value); render(); return 'Kilit ayarlandı';
  });
}
function trash() {
  show('Çöp kutusu', '<div class="body"><p class="sm mut">Silinen kayıtlar şifreli saklanır. Geri almak için kayda dokun.</p>' +
    (D.trash.map(x => `<button class="row" data-a="trashitem" data-v="${x._p}">${bx('back',0)}<span class="t"><b>${esc(x.rec.name || x.rec.note || 'Hareket')} ${x.rec.amt ? tl(x.rec.amt) : ''}</b><small>${dayName(x.removed)} silindi</small></span>${ico('next')}</button>`).join('') || '<p>Kutu boş.</p>') + (D.trash.length ? '<button class="btn bad wide" data-a="trashempty">Kutuyu boşalt</button>' : '') + '</div>');
}
function trashItem(v) {
  const x = D.trash.find(x => x._p === v); if (!x) return;
  show(x.rec.name || x.rec.note || 'Hareket', `<div class="body"><div class="kvs">${x.rec.amt ? kv2('Tutar', tl(x.rec.amt)) : ''}${x.rec.date ? kv2('Tarih', dayName(x.rec.date)) : ''}${kv2('Silindi', dayName(x.removed))}</div>
    <button class="btn em wide" data-a="recoverItem" data-v="${v}">Geri al</button><button class="btn bad wide" data-a="trashdel" data-v="${v}">Kalıcı olarak sil</button><p class="sm mut">Kalıcı silinen kayıt geri gelmez. Eski bir yedekte varsa yalnızca o yedekten geri yüklenebilir.</p></div>`);
}
async function purge(paths) { if (!paths.length) return; await db.removeAll(paths); changed(paths.length); toast('Kalıcı olarak silindi'); }
const A = {
  refresh: () => { waitingWorker?.postMessage('apply'); toast('Güncelleniyor'); },
  stsum: v => stSum(...v.split('|')), stundo: async (_, b) => { if (!stUndo) return; b.disabled = true; const u = stUndo; try { await u(); stUndo = null; sheet.close(); toast('Yükleme geri alındı'); } catch (e) { b.disabled = false; toast(errText(e)); } },
  skipst: async v => { const [id, m] = v.split('|'), c = D.byId[id]; if (!c) return; const was = { ...c }; try { await put(c._p, { ...c, skipSt: m }); toast('Bu dönem için hatırlatılmayacak', () => put(was._p, was)); } catch (e) { toast(errText(e)); } },
  imp: v => impForm(v), plan: () => A.tab('plan'), simulate,
  appearance, history: () => A.tab('hareket'),
  calculate: () => {
    const field = $('#tx-amt',sheet), a = C.parse(field.value), b = C.parse($('#operand',sheet).value);
    const op = pick(sheet,'op'), msg = $('.calc small',sheet);
    const v = Math.round({ '+': a+b, '-': a-b, '*': a*b/100, '/': a*100/b }[op]);
    if (a === null || b === null || !Number.isSafeInteger(v) || v < 0 || v > 1e13) {
      msg.textContent = 'Sayıları kontrol et. Sonuç negatif olamaz, sıfıra bölünemez.'; return;
    }
    msg.textContent = plain(a) + ' ' + { '+': '+', '-': '−', '*': '×', '/': '÷' }[op] + ' ' + plain(b) + ' = ' + plain(v);
    field.value = plain(v); $('#operand',sheet).value = ''; field.dispatchEvent(new Event('input',{ bubbles:true }));
  },
  trashitem: trashItem, trashdel: (v,b) => sure(b, () => purge(D.trash.filter(x => x._p === v).map(x => x._p))), trashempty: (v,b) => sure(b, () => purge(D.trash.map(x => x._p))),
  safety, trash, checkfile: () => restoreForm(true),
  recoverItem: (v,b) => sure(b, async () => {
    const x = D.trash.find(x => x._p === v);
    if (!x) return;
    if (x.rec.bill && D.txs.some(t=>t.bill===x.rec.bill && t.per===x.rec.per)) return toast('Bu dönem için zaten bir ödeme var.');
    if ([x.rec.from,x.rec.to,x.rec.acc].some(id => id && !D.byId[id])) return toast('Önce ilgili hesabı geri al.');
    await put(v,x.rec); toast('Geri alındı');
  }),
  boot, recover: recoverView, tolock: () => lockView(), lock, close: () => sheet.close(),
  copycode: async () => { try { await navigator.clipboard.writeText($('#code').textContent); toast('Kod kopyalandı'); } catch { toast('Kopyalanamadı. Koda basılı tutup kopyala.'); } },
  cardopen: v => { if (!gl) openCard(v); }, deck: closeCard, accmove: v => { const a = D.byId[v], b = live(D.accs).find(x => x.type === 'bank'); if (a) txForm(a.type === 'bank' ? { k: 'tr', from: a.id, to: '', title: 'Para aktar' } : { k: 'tr', from: b ? b.id : '', to: a.id, title: a.type === 'save' ? 'Birikime aktar' : 'Nakit çek' }); },
  tab: v => { if (gl) { if (WAL.includes(v)) return; cancelAnimationFrame(glR); gl = null; } if (tab !== v && WAL.includes(tab) && WAL.includes(v) && !wo && !calm()) { const s = glOpen(); if (s) { gl = s; glSet(s, 0); return glEnd(s, true); } } if (tab === v) { if (wo) return closeCard(); $('main', app).scrollTo({ top: 0, behavior: 'smooth' }); return; } tab = v; if (v === 'kart' || v === 'hesap') walT = v; month = C.ym(today()); sel = wk = calF = ''; render(); }, hide: () => { hide = !hide; store.set('hide', hide ? '1' : '0'); render(); }, glass: () => { store.set('glass', glassOn() ? '0' : '1'); setGlass(); render(); }, nosetup: () => { store.set('nosetup', '1'); render(); },
  mon: v => { month = C.addM(month, +v); render(); }, gomon: v => { month = v; per = 'ay'; render(); },
  kasa: () => { tab = 'kasa'; render(); }, kkey: v => padKey(v), kstart: () => { kp = { stage: 'new', buf: '' }; render(); }, kforgot: safeForgot, kcode: () => { if (sheet.open) sheet.close(); kk = kd = null; kp = { stage: 'old', go: 1, buf: '' }; render(); padPaint('Yeni kod için şifreni gir'); }, kpin: () => { kk = kd = null; kp = { stage: 'old', buf: '' }; render(); }, kclose: () => { closeSafe(); render(); }, kadd: v => safeItem({ k: v }), kedit: v => { const i = kd && kd.items.find(x => x.id === v); if (i) safeItem(i); }, kprice: safePrices,
  kdel: (v, b) => sure(b, async () => { await saveSafe({ ...kd, items: kd.items.filter(x => x.id !== v) }); toast('Kasadan silindi'); }),
  edithome: homeForm, hesaplar: () => A.tab('hesap'), txinc: () => txForm({ k: 'inc' }), txtr: () => txForm({ k: 'tr' }), fan: () => fanSet(!$('nav', app).classList.contains('op')),
  tx: () => txForm(), edittx: v => D.txBy[v] && txForm(D.txBy[v]), paybill: (v, b) => payBill(v, b.dataset.m, payMark(b)), paycard: (v,b) => payCard(v,+b.dataset.amt, payMark(b)), qcard: () => payCard(), qcash: () => quick('cash', 'Nakit çek'), tosave: () => quick('save', 'Birikime aktar'), qmove: () => quick('bank', 'Transfer'),
  kind: v => { kind = v; render(); }, calf: v => { calF = v; render(); }, calmode: () => { calM = !calM; store.set('cal', calM ? 'ay' : 'hafta'); render(); }, caltoday: () => { wk = sel = ''; render(); },
  item: (v, b) => itemView(v, b.dataset.m), ovr: (v, b) => ovForm(v, b.dataset.m), bills: billsView, ics: v => icsFile(v), planon: v => billForm({ k: 'exp', start: v, every: 0 }),
  ovdel: (v, b) => sure(b, async () => { const [id, m] = v.split('|'), x = D.bills.find(y => y.id === id), ov = { ...x.ov }; delete ov[m]; await put(x._p, { ...x, ov }); toast('Değişiklik kaldırıldı'); }),
  delbill: (v, b) => sure(b, async () => { const a = byP(v); await drop(v); toast('Kayıt silindi', () => put(v, a)); }), rep: v => { rep = v; render(); }, per: v => { per = v; if (v === 'yil' && rep === 'limit') rep = 'genel'; render(); }, repv: v => repView(v), week: v => { wk = v; sel = ''; render(); }, day: v => { sel = sel === v ? '' : v; wk = v; render(); },
  newacc: v => accForm({ type: v || 'bank' }), newcard: () => cardForm(), newbill: v => billForm({ k: v }), acc: v => detail(D.byId[v]), card: v => detail(D.byId[v]), editacc: v => accForm(D.byId[v]), editcard: v => cardForm(D.byId[v]), fix: v => fixForm(D.byId[v]), bill: v => billForm(D.bills.find(b => b.id === v)),
  settings: () => { tab = 'profil'; render(); }, welcome, setup: setupView, newphone: newPhoneView, me: meForm, cats: catsForm, budgets: budgetForm, chpw: pwForm, backup, csv, restore: () => restoreForm(),
  plans: plansView, fzform: fzForm, fzoff: (v, b) => sure(b, () => fzOff(v)), stdrop: v => stmtDrop(...v.split('|')), stdropok: (v, b) => sure(b, () => stmtDropOk(v)),
  deltx: (v, b) => D.txBy[v]?.fz ? toast('Bunu uygulama ekler. Durdurmak için hesaptan faizi kapat.') : sure(b, async () => { const t = D.txBy[v]; await drop(v); toast(t.sm && D.byId[t.from || t.to]?.st?.total !== undefined ? 'Silindi, kart borcun değişmedi' : 'Kayıt silindi', () => put(v, t)); }),
  delacc: (v, b) => sure(b, async () => { const a = byP(v); await drop(v); toast('Silindi', () => put(v, a)); }),
  arch: (v, b) => { const a = byP(v); if (!a.arch && a.t !== 'bill' && (a.cut ? C.card(a, D.txs, today()).total : C.balance(a, D.txs, today()))) return toast('Önce bakiyeyi ya da borcu sıfırla.'); if (!a.arch && a.t !== 'bill' && live(D.bills).some(x => x.acc === a.id)) return toast('Bu hesaba bağlı düzenli kayıtlar var. Önce onları taşı.'); return sure(b, async () => { await put(v, { ...a, arch: !a.arch }); toast('Kaydedildi'); }); },
  skip: (v, b) => sure(b, async () => { const [id, m] = v.split('|'), x = D.bills.find(y => y.id === id); await put(x._p, { ...x, skip: [...(x.skip || []), m] }); toast('Bu dönem atlandı'); }),
  unskip: async (v, b) => { const x = D.bills.find(y => y.id === v); b.disabled = true; try { await put(x._p, { ...x, skip: x.skip.filter(m => m !== b.dataset.m) }); if (sheet.open) sheet.close(); } catch (e) { b.disabled = false; toast(errText(e)); } }
};
document.addEventListener('click', e => { const b = e.target.closest('[data-a]'); if (b && !b.disabled && Object.hasOwn(A, b.dataset.a)) A[b.dataset.a](b.dataset.v, b); });
app.addEventListener('input', e => { if (e.target.id === 'q') { flt.q = e.target.value; $('#txlist').innerHTML = txList(); } });
// ---------- iPhone hareketleri ----------
{ // Sayfada: ay/hafta için yana kaydır, alt sayfadan dönmek için sol kenardan çek
  let g = null; const SUB = ['plan', 'hareket', 'birikim', 'profil', 'kasa'];
  app.addEventListener('touchstart', e => { const t = e.touches[0]; g = e.touches.length > 1 || !D || e.target.closest('.pills,input,select') ? null : { x: t.clientX, y: t.clientY, at: Date.now(), row: e.target.closest('[data-a=edittx].row'), week: !!e.target.closest('.weekc') }; const s = g; if (s && tab === 'ozet' && e.target.closest('main')) s.hold = setTimeout(() => { if (g === s && !s.on && !sheet.open) { s.held = true; A.edithome(); } }, 600); }, { passive: true });
  let act = null; // satırın arkasında açılan düğme
  const slide = (row, x) => {
    if (!row) return; const old = act;
    if (!x || (old && old.dataset.s !== (x > 0 ? 'pen' : 'bin'))) { act = null; if (old) { old.classList.add('gone'); setTimeout(() => old.remove(), 200); } }
    row.style.transition = x ? 'none' : 'transform .24s cubic-bezier(.2,.8,.2,1)'; row.style.transform = x ? `translateX(${x}px)` : '';
    if (!x) { setTimeout(() => { row.style.transition = ''; }, 250); return; }
    if (!act) {
      act = document.createElement('span'); act.dataset.s = x > 0 ? 'pen' : 'bin'; act.className = 'swb ' + act.dataset.s; act.setAttribute('aria-hidden', 'true');
      act.innerHTML = `<span>${ico(act.dataset.s)}${x > 0 ? 'Düzenle' : 'Sil'}</span>`; act.style.top = row.offsetTop + 5 + 'px'; act.style.height = row.offsetHeight - 10 + 'px';
      if (x > 0) act.style.left = row.offsetLeft + 'px'; else act.style.right = row.parentElement.clientWidth - row.offsetLeft - row.offsetWidth + 'px';
      row.parentElement.prepend(act);
    }
    act.style.width = Math.max(0, Math.abs(x) - 10) + 'px'; act.style.setProperty('--p', Math.min(1, Math.abs(x) / 72).toFixed(2)); act.classList.toggle('arm', Math.abs(x) >= 72);
  };
  app.addEventListener('touchmove', e => {
    if (!g) return; const t = e.touches[0], dx = t.clientX - g.x, dy = t.clientY - g.y;
    if (Math.abs(dx) > 8 || Math.abs(dy) > 8) clearTimeout(g.hold);
    if (!g.row || g.x < 30) return;
    // Yön ilk harekette seçilir: dikeyse sayfa kayar, yataysa yalnızca satır
    if (!g.on) { if (Math.abs(dx) < 9 && Math.abs(dy) < 9) return; if (Math.abs(dx) < 1.3 * Math.abs(dy) || !e.cancelable) { g.row = null; return; } g.on = true; }
    if (e.cancelable) e.preventDefault(); const m = Math.abs(dx), v = m > 100 ? 100 + (m - 100) * .18 : m; slide(g.row, (dx < 0 ? -1 : 1) * Math.max(1, v));
  }, { passive: false });
  app.addEventListener('touchcancel', () => { if (g) clearTimeout(g.hold); if (g && g.on) slide(g.row, 0); g = null; });
  app.addEventListener('touchend', e => {
    if (!g) return; const s = g, t = e.changedTouches[0], dx = t.clientX - s.x, dy = t.clientY - s.y, quick = Date.now() - s.at < 700; g = null; clearTimeout(s.hold); if (s.held) { if (e.cancelable) e.preventDefault(); return; }
    if (s.on) { slide(s.row, 0); if (Math.abs(dx) < 72 && !(quick && Math.abs(dx) > 45)) return; }
    else if (Math.abs(dx) < 60 || Math.abs(dx) < 2 * Math.abs(dy) || !quick) return;
    const next = dx < 0 ? 1 : -1;
    if (dx > 0 && s.x < 30) { if (wo) closeCard(); else if (SUB.includes(tab)) A.tab('ozet'); return; }
    if (s.on && D) {
      const path = s.row.dataset.v, r = D.txBy[path];
      if (!r) return; store.set('swiped', '1');
      if (dx > 0) txForm(r);
      else show('Hareketi kaldır', `<div class="body"><p>${esc(txTitle(r))} · ${tl(r.amt)}</p><button class="btn bad wide" data-a="deltx" data-v="${path}">Çöp kutusuna taşı</button></div>`);
      return;
    }
    if (tab === 'odeme' && s.week) $('.weekc [data-a=week]' + (next > 0 ? ':last-child' : ''), app).click(); else if ((tab === 'rapor' || tab === 'hareket') && !flt.q) A.mon(next);
  }, { passive: false });
}
{ // Açılan pencereyi aşağı çekerek kapat; içine yazıldıysa yalnızca başlıktan
  let g = null, dirty = false;
  const reset = () => { sheet.style.transition = 'transform .2s'; sheet.style.transform = ''; };
  sheet.addEventListener('input', () => { dirty = true; }); sheet.addEventListener('close', () => { dirty = false; sheet.style.transform = sheet.style.transition = ''; });
  sheet.addEventListener('touchstart', e => { const t = e.touches[0], head = e.target.closest('#sheet>.head'); g = e.touches.length > 1 || e.target.closest('.drag') || (!head && (dirty || sheet.scrollTop > 0 || e.target.closest('input,select,.drag'))) ? null : { x: t.clientX, y: t.clientY, at: Date.now(), on: false }; }, { passive: true });
  sheet.addEventListener('touchmove', e => {
    if (!g) return; const t = e.touches[0], dy = t.clientY - g.y;
    if (!g.on) { if (Math.abs(dy) < 8 && Math.abs(t.clientX - g.x) < 8) return; if (dy <= 0 || Math.abs(t.clientX - g.x) > dy) { g = null; return; } g.on = true; }
    if (e.cancelable) e.preventDefault(); sheet.style.transition = 'none'; sheet.style.transform = `translateY(${Math.max(0, dy)}px)`;
  }, { passive: false });
  const end = e => { if (!g) return; const s = g; g = null; if (!s.on) return; const dy = e.changedTouches[0].clientY - s.y; if (e.type === 'touchend' && (dy > 130 || (dy > 50 && dy / (Date.now() - s.at) > .6))) { sheet.style.transition = 'transform .18s'; sheet.style.transform = 'translateY(100%)'; setTimeout(() => sheet.close(), 170); } else reset(); };
  sheet.addEventListener('touchend', end); sheet.addEventListener('touchcancel', end);
}
if (globalThis.visualViewport) { // Klavye: pencere yerinde kalır, içi kayar; yazılan kutu klavyenin üstünde görünür
  const vv = visualViewport, root = document.documentElement.style; let timer;
  const typing = () => { const e = document.activeElement; return e && e.matches('input:not([type=checkbox]):not([type=radio]):not([type=file])') ? e : null; };
  const reveal = () => {
    const e = typing(), box = e && e.closest('#sheet,.gate'); if (!box) return;
    const r = (e.closest('.f') || e).getBoundingClientRect(), head = $('.head', box), low = vv.offsetTop + vv.height - 14;
    const high = (box === sheet && head ? head.getBoundingClientRect().bottom : Math.max(0, box.getBoundingClientRect().top) + 60) + 6;
    if (r.bottom > low) box.scrollTop += Math.min(r.bottom - low, r.top - high); else if (r.top < high) box.scrollTop -= high - r.top;
  };
  const fit = () => {
    const kb = vv.scale > 1.05 ? 0 : Math.round(document.body.clientHeight - vv.height), up = kb > 120;
    if (up && typing() && (scrollY || vv.offsetTop)) scrollTo(0, 0); // iPhone'un sayfayı yukarı itmesini geri al
    root.setProperty('--kb', (up ? kb : 0) + 'px'); root.setProperty('--vt', (up && sheet.open ? Math.round(vv.offsetTop) : 0) + 'px');
    clearTimeout(timer); if (up) timer = setTimeout(reveal, 60); else if (scrollY) scrollTo(0, 0);
  };
  vv.addEventListener('resize', fit); vv.addEventListener('scroll', fit); sheet.addEventListener('close', fit);
  document.addEventListener('focusin', () => { clearTimeout(timer); timer = setTimeout(reveal, 320); }); fit();
}
let waitingWorker;
if ('serviceWorker' in navigator) {
  const active = navigator.serviceWorker.controller;
  navigator.serviceWorker.addEventListener('controllerchange', () => { if (active && !sheet.open && D) location.reload(); });
  navigator.serviceWorker.register('sw.js').then(reg => {
    const check = () => setTimeout(() => { if (reg.waiting && active) { waitingWorker = reg.waiting; if (D && key) render(); toast('Yeni sürüm hazır. Profil’den güncelle.'); } }, 3000); // normalde kendiliğinden geçer
    const watch = () => reg.installing?.addEventListener('statechange',check);
    check(); watch(); reg.addEventListener('updatefound',watch);
  }).catch(() => {});
}
boot();
}
