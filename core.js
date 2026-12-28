/* Hane kasası: para hesapları ve şifreleme. Tutarlar her yerde tam sayı kuruştur. */
(function (root) {
  // ---------- tarih: 'YYYY-AA-GG' ve 'YYYY-AA' metinleri ----------
  const p2 = n => String(n).padStart(2, '0');
  const iso = d => d.getFullYear() + '-' + p2(d.getMonth() + 1) + '-' + p2(d.getDate());
  const ym = d => d.slice(0, 7);
  const day = d => +d.slice(8, 10);
  const addM = (m, n) => {
    const t = +m.slice(0, 4) * 12 + (+m.slice(5, 7) - 1) + n;
    return Math.floor(t / 12) + '-' + p2(t % 12 + 1);
  };
  const diffM = (a, b) => (+b.slice(0, 4) - +a.slice(0, 4)) * 12 + (+b.slice(5, 7) - +a.slice(5, 7));
  const dim = m => new Date(Date.UTC(+m.slice(0, 4), +m.slice(5, 7), 0)).getUTCDate();
  const dayIn = (m, d) => m + '-' + p2(Math.min(d, dim(m)));
  const addD = (d, n) => new Date(Date.UTC(+d.slice(0, 4), +d.slice(5, 7) - 1, day(d) + n)).toISOString().slice(0, 10);
  const daysTo = (a, b) => Math.round((Date.parse(b + 'T00:00:00Z') - Date.parse(a + 'T00:00:00Z')) / 864e5);
  const validDate = d => /^20\d\d-\d\d-\d\d$/.test(d) && +d.slice(5, 7) >= 1 && +d.slice(5, 7) <= 12 && day(d) >= 1 && day(d) <= dim(ym(d));

  // ---------- tutar ----------
  // "1.234,56" "1234,5" "1234.56" "1.234" -> kuruş; anlaşılmazsa null
  function parse(s) {
    s = String(s).replace(/[\s₺]/g, '');
    let neg = false;
    if (s[0] === '-') { neg = true; s = s.slice(1); }
    if (s.includes(',')) {
      if (!/^(\d+|\d{1,3}(\.\d{3})+),\d{0,2}$/.test(s)) return null;
      s = s.replace(/\./g, '').replace(',', '.');
    } else if (/^\d{1,3}(\.\d{3})+$/.test(s)) s = s.replace(/\./g, '');
    else if (!/^\d+(\.\d{0,2})?$/.test(s)) return null;
    const [a, b = ''] = s.split('.');
    const v = +a * 100 + +(b + '00').slice(0, 2);
    if (!Number.isSafeInteger(v) || v > 1e13) return null;
    return neg ? -v : v;
  }
  const split = (amt, n) => { const b = Math.floor(amt / n); return Array.from({ length: n }, (_, i) => i ? b : amt - b * (n - 1)); };

  // ---------- hesaplar ----------
  // tx: {k:'exp'|'inc'|'tr'|'adj', amt, from, to, date, n?}
  function balance(acc, txs, today) {
    let b = acc.open || 0;
    for (const t of txs) {
      if (t.date > today) continue;
      if (t.from === acc.id) b -= t.amt;
      if (t.to === acc.id) b += t.amt;
    }
    return b;
  }

  // ---------- kredi kartı ----------
  // Bir harcamanın gireceği ekstrenin ayı
  const stmtOf = (date, cut) => date <= dayIn(ym(date), cut) ? ym(date) : addM(ym(date), 1);
  function dueOf(m, card) {
    const c = dayIn(m, card.cut), d = dayIn(m, card.due);
    return d > c ? d : dayIn(addM(m, 1), card.due);
  }
  function card(c, txs, today) {
    const last = today >= dayIn(ym(today), c.cut) ? ym(today) : addM(ym(today), -1);
    const stm = {}; let credit = 0;
    const put = (m, a) => { stm[m] = (stm[m] || 0) + a; };
    if (c.openStmt) put('0000-01', c.openStmt);
    if (c.openRest) put(stmtOf(addD(c.openDate, 1), c.cut), c.openRest);
    for (const t of txs) {
      if (t.date > today) continue;
      if (t.to === c.id) credit += t.amt;
      if (t.from === c.id) {
        const m = stmtOf(t.date, c.cut);
        split(t.amt, t.n || 1).forEach((a, i) => put(addM(m, i), a));
      }
    }
    let billed = 0, period = 0, later = 0; const next = addM(last, 1);
    for (const m in stm) if (m <= last) billed += stm[m]; else if (m === next) period += stm[m]; else later += stm[m];
    // Ödemeler önce en eski borcu kapatır
    const due = Math.max(0, billed - credit);
    let over = Math.max(0, credit - billed);
    const per = Math.max(0, period - over); over = Math.max(0, over - period);
    const total = billed + period + later - credit;
    return { due, period: per, later: Math.max(0, later - over), total, dueDate: dueOf(last, c), cutDate: dayIn(next, c.cut), left: c.limit ? c.limit - total : null };
  }

  // ---------- düzenli kayıtlar ----------
  const occurs = (b, m) => m >= ym(b.start) && (!b.end || m <= b.end) && diffM(ym(b.start), m) % (b.every || 1) === 0;
  function lastPaid(b, txs) {
    let r = null;
    for (const t of txs) if (t.bill === b.id && (!r || t.per > r.per)) r = t;
    return r;
  }
  // from..to aylarındaki tüm dönemler; paid = ödeme kaydı
  function items(bills, txs, to, from) {
    const paid = {}; for (const t of txs) if (t.bill) paid[t.bill + t.per] = t;
    const out = [];
    for (const b of bills) {
      const lp = lastPaid(b, txs), est = b.amt || (lp ? lp.amt : 0);
      for (let m = from && from > ym(b.start) ? from : ym(b.start); m <= to; m = addM(m, 1)) {
        if (!occurs(b, m)) continue;
        const skip = (b.skip || []).includes(m), p = paid[b.id + m] || null;
        out.push({ bill: b, per: m, date: dayIn(m, day(b.start)), amt: p ? p.amt : est, guess: !b.amt && !p, paid: p, skip });
      }
    }
    return out.sort((a, b) => a.date < b.date ? -1 : a.date > b.date ? 1 : 0);
  }

  // Borçlar ödendikten sonra banka hesabında kalan
  function outlook(d, today) {
    const m = ym(today), isCard = {}; d.cards.forEach(c => isCard[c.id] = 1);
    const bank = d.accs.filter(a => a.type === 'bank').reduce((s, a) => s + balance(a, d.txs, today), 0);
    const open = items(d.bills, d.txs, m).filter(i => !i.paid && !i.skip);
    const inc = open.filter(i => i.bill.k === 'inc' && i.per === m).reduce((s, i) => s + i.amt, 0);
    const exp = open.filter(i => i.bill.k === 'exp' && !isCard[i.bill.acc]).reduce((s, i) => s + i.amt, 0);
    const due = d.cards.reduce((s, c) => s + card(c, d.txs, today).due, 0);
    return { bank, inc, exp, due, left: bank + inc - exp - due, unknown: open.filter(i => i.bill.k === 'exp' && !i.amt).length };
  }

  // ---------- rapor: taksitler aylarına dağılır, transferler sayılmaz ----------
  function flows(txs) {
    const out = [];
    for (const t of txs) if (t.k === 'exp' || t.k === 'inc')
      split(t.amt, t.n || 1).forEach((a, i) => out.push({ ym: addM(ym(t.date), i), k: t.k, amt: a, cat: t.cat, who: t.who || '' }));
    return out;
  }
  function month(fl, m) {
    const r = { inc: 0, exp: 0, cat: {}, who: {} };
    for (const f of fl) if (f.ym === m) {
      r[f.k] += f.amt;
      if (f.k === 'exp') { r.cat[f.cat] = (r.cat[f.cat] || 0) + f.amt; r.who[f.who] = (r.who[f.who] || 0) + f.amt; }
    }
    return r;
  }

  // ---------- şifreleme: AES-256-GCM, PBKDF2-SHA256 ----------
  const te = new TextEncoder(), td = new TextDecoder(), ITER = 600000;
  const C = () => root.crypto;
  const rnd = n => C().getRandomValues(new Uint8Array(n));
  const b64 = u => { let s = ''; u = new Uint8Array(u); for (let i = 0; i < u.length; i += 8192) s += String.fromCharCode(...u.subarray(i, i + 8192)); return btoa(s); };
  const un64 = s => Uint8Array.from(atob(s), c => c.charCodeAt(0));
  const uid = () => [...rnd(12)].map(b => b.toString(16).padStart(2, '0')).join('');

  async function kek(secret, salt, iter) {
    if (!(iter >= ITER && iter <= 1e7)) throw Error('iter');
    const k = await C().subtle.importKey('raw', te.encode(secret.normalize('NFKC')), 'PBKDF2', false, ['deriveKey']);
    return C().subtle.deriveKey({ name: 'PBKDF2', hash: 'SHA-256', salt, iterations: iter }, k, { name: 'AES-GCM', length: 256 }, false, ['encrypt', 'decrypt']);
  }
  async function wrap(raw, secret, vid, kind) {
    const salt = rnd(16), iv = rnd(12), k = await kek(secret, salt, ITER);
    const ct = await C().subtle.encrypt({ name: 'AES-GCM', iv, additionalData: te.encode(vid + kind) }, k, raw);
    return { salt: b64(salt), iv: b64(iv), ct: b64(ct), iter: ITER };
  }
  // Parola yanlışsa hata fırlatır
  async function unwrapRaw(w, secret, vid, kind) {
    const k = await kek(secret, un64(w.salt), w.iter);
    return new Uint8Array(await C().subtle.decrypt({ name: 'AES-GCM', iv: un64(w.iv), additionalData: te.encode(vid + kind) }, k, un64(w.ct)));
  }
  const dataKey = raw => C().subtle.importKey('raw', raw, 'AES-GCM', false, ['encrypt', 'decrypt']);
  const AB = '23456789ABCDEFGHJKLMNPQRSTUVWXYZ';
  const recCode = () => [...rnd(28)].map(b => AB[b & 31]).join('').replace(/(.{4})(?=.)/g, '$1-');
  const recNorm = s => s.toUpperCase().replace(/[^A-Z0-9]/g, '');
  async function createVault(pw) {
    const raw = rnd(32), vid = uid(), code = recCode();
    const meta = { v: 1, vid, pw: await wrap(raw, pw, vid, 'pw'), rec: await wrap(raw, recNorm(code), vid, 'rec') };
    const key = await dataKey(raw); raw.fill(0);
    return { meta, code, key };
  }
  const openRaw = (meta, secret, isRec) => unwrapRaw(isRec ? meta.rec : meta.pw, isRec ? recNorm(secret) : secret, meta.vid, isRec ? 'rec' : 'pw');
  async function openVault(meta, secret, isRec) { const raw = await openRaw(meta, secret, isRec), k = await dataKey(raw); raw.fill(0); return k; }
  async function rekey(meta, secret, isRec, newPw, newRec) {
    const raw = await openRaw(meta, secret, isRec), m = { ...meta }; let code = null;
    if (newPw) m.pw = await wrap(raw, newPw, meta.vid, 'pw');
    if (newRec) { code = recCode(); m.rec = await wrap(raw, recNorm(code), meta.vid, 'rec'); }
    raw.fill(0); return { meta: m, code };
  }
  // Kaydın yolu doğrulamaya dahildir: şifreli kayıtlar yer değiştirilemez. Boy, 256 bayta yuvarlanır.
  async function enc(key, obj, path) {
    let s = te.encode(JSON.stringify(obj)); const u = new Uint8Array(Math.ceil((s.length + 1) / 256) * 256).fill(32); u.set(s);
    const iv = rnd(12);
    return { v: 1, iv: b64(iv), ct: b64(await C().subtle.encrypt({ name: 'AES-GCM', iv, additionalData: te.encode(path) }, key, u)) };
  }
  const dec = async (key, d, path) => JSON.parse(td.decode(await C().subtle.decrypt({ name: 'AES-GCM', iv: un64(d.iv), additionalData: te.encode(path) }, key, un64(d.ct))));

  root.Core = { iso, ym, day, addM, addD, diffM, dayIn, daysTo, validDate, parse, split, balance, stmtOf, card, occurs, items, outlook, flows, month, uid, createVault, openVault, rekey, enc, dec };
})(globalThis);
