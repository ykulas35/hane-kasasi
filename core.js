/* Cepçe: para hesapları ve şifreleme. Tutarlar her yerde tam sayı kuruştur. */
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

  // Günlük vadeli hesap. f: {rate, tax: yüzdenin yüzde biri; mode: 'fix' faizsiz kısım kuruş, 'pct' faizsiz kısmın oranı (milyonda)}
  function dayYield(bal, f) {
    const idle = Math.max(0, Math.min(bal, f.mode === 'pct' ? Math.round(bal * f.free / 1e6) : f.free || 0)), base = Math.max(0, bal - idle);
    const gross = Math.round(base * f.rate / 3650000), tax = Math.round(gross * (f.tax || 0) / 10000);
    return { base, idle: Math.max(0, bal) - base, gross, tax, net: gross - tax };
  }
  // acc.fz: [{from, ...f}] ayar geçmişi. Gün sonundaki para ertesi gün faizini verir ve o faiz de faiz kazanır.
  // Sonuç: ay başına {net, gross, tax, date}. Hep baştan hesaplanır, tekrar çalışması bir şey değiştirmez.
  function accrue(acc, txs, today, skip = []) {
    const l = [...(acc.fz || [])].sort((a, b) => a.from < b.from ? -1 : 1), out = {}; if (!l.length) return out;
    const day = {}, first = l[0].from; let b = acc.open || 0, k = 0;
    for (const t of txs) {
      if (t.fz || t.date > today || (t.from !== acc.id && t.to !== acc.id)) continue;
      const v = (t.to === acc.id ? t.amt : 0) - (t.from === acc.id ? t.amt : 0);
      if (t.date <= first) b += v; else day[t.date] = (day[t.date] || 0) + v;
    }
    for (let d = first; d < today;) {
      while (k + 1 < l.length && l[k + 1].from <= d) k++;
      const y = dayYield(b, l[k]); d = addD(d, 1); b += day[d] || 0;
      if (!y.net || skip.includes(ym(d))) continue;
      const m = out[ym(d)] ||= { net: 0, gross: 0, tax: 0, date: d }; m.net += y.net; m.gross += y.gross; m.tax += y.tax; m.date = d; b += y.net;
    }
    return out;
  }

  // Vadeli hesap. d: {start, days, rate, tax, base, renew}
  function termYield(d) {
    const gross = Math.round(d.base / 3650000 * d.rate * d.days), tax = Math.round(gross * (d.tax || 0) / 10000);
    return { gross, tax, net: gross - tax, end: addD(d.start, d.days) };
  }
  const termTax = days => days <= 183 ? 1750 : days <= 366 ? 1500 : 1000;
  // Dolan vadeler ve sıradaki vade (yenilenmiyorsa next yok). Vade dolduğunda hesapta olmayan paraya faiz yazılmaz.
  function matured(acc, txs, today) {
    let d = acc.td; const pays = []; let extra = 0;
    while (d && addD(d.start, d.days) <= today) {
      const end = addD(d.start, d.days), y = termYield({ ...d, base: Math.max(0, Math.min(d.base, balance(acc, txs, end) + extra)) });
      if (y.net > 0) { pays.push({ date: end, ...y }); extra += y.net; }
      d = d.renew && y.net > 0 ? { ...d, start: end, base: Math.min(d.base, balance(acc, txs, end) + extra - y.net) + y.net } : null;
    }
    return { pays, next: d };
  }

  // ---------- kredi kartı ----------
  // Bir harcamanın gireceği ekstrenin ayı
  const stmtOf = (date, cut) => date <= dayIn(ym(date), cut) ? ym(date) : addM(ym(date), 1);
  // Kaydın ekstre ayı: ekstreden geldiyse bellidir (sm). Yoksa bankanın gerçek kesim tarihi (st), o da yoksa kesim günü esas alınır.
  function monthOf(t, c) {
    if (t.sm) return t.sm;
    const m = stmtOf(t.date, c.cut), s = c.st;
    return !s ? m : t.date > s.cut && m <= s.m ? addM(s.m, 1) : t.date <= s.cut && m > s.m ? s.m : m;
  }
  function dueOf(m, card) {
    if (card.st && card.st.m === m) return card.st.due;
    const c = dayIn(m, card.cut), d = dayIn(m, card.due);
    return d > c ? d : dayIn(addM(m, 1), card.due);
  }
  function card(c, txs, today) {
    let last = today >= dayIn(ym(today), c.cut) ? ym(today) : addM(ym(today), -1);
    if (c.st && c.st.cut <= today && c.st.m > last) last = c.st.m;
    const stm = {}; let credit = 0;
    const put = (m, a) => { stm[m] = (stm[m] || 0) + a; };
    // Ekstre yüklendiyse o güne kadarki borç bankanın yazdığı tutardır; eski kayıtları silmek ya da değiştirmek onu oynatmaz
    const S = c.st && c.st.total !== undefined && c.st.cut <= today ? c.st : null, after = t => !S || t.date > S.cut || (t.date === S.cut && (t.at || 0) > S.at);
    if (S) {
      if (S.total > 0) { put(S.m, S.total); if (S.paid) credit += S.total; } else credit -= S.total;
      if (c.openRest && c.openDate > S.cut) { const m = stmtOf(addD(c.openDate, 1), c.cut); if (m > S.m) put(m, Math.max(0, c.openRest - ((S.inst || [])[diffM(S.m, m) - 1] || 0))); }
    }
    if (c.openStmt && !S) {
      const d = c.openDate || today;
      put(d >= dayIn(ym(d), c.cut) ? ym(d) : addM(ym(d), -1), c.openStmt);
    }
    if (c.openRest && !S) put(stmtOf(addD(c.openDate, 1), c.cut), c.openRest);
    for (const t of txs) {
      if (t.date > today) continue;
      if (t.to === c.id && after(t)) credit += t.amt;
      if (t.from === c.id) {
        const m = monthOf(t, c);
        if (S && t.k === 'adj') { if (after(t)) put(m, t.amt); continue; }
        split(t.amt, t.n || 1).forEach((a, i) => { if (!S || addM(m, i) > S.m) put(addM(m, i), a); });
      }
    }
    // Son ekstrede görünen, ileriki aylara kalan taksitler
    if (c.st && c.st.cut <= today) (c.st.inst || []).forEach((a, i) => a && put(addM(c.st.m, i + 1), a));
    // Ödemeleri ekstre sırasıyla dağıt. Her kalan borç kendi vadesini korur.
    const next = addM(last, 1), schedule = [];
    let rest = credit, total = -credit, due = 0, per = 0, later = 0;
    for (const m of Object.keys(stm).sort()) {
      total += stm[m];
      const paid = Math.min(rest, stm[m]), amt = stm[m] - paid;
      rest -= paid;
      if (!amt) continue;
      schedule.push({ m, date: dueOf(m, c), amt, billed: m <= last });
      if (m <= last) due += amt;
      else if (m === next) per += amt;
      else later += amt;
    }
    return { due, period: per, later, total, schedule, dueDate: schedule[0]?.date || dueOf(last, c), cutDate: dayIn(next, c.cut), left: c.limit ? c.limit - total : null };
  }
  // Henüz ekstreye girmemiş taksitlerin dökümü: [{name, no, n, parts: [{m, amt}]}]
  // Bir ekstre döneminin harcamaları: ekstreyle gelenler, elle girilenler ve o aya düşen taksitler
  const billed = (c, txs, m) => txs.flatMap(t => {
    if (t.from !== c.id || t.k !== 'exp') return [];
    if (t.sm) return t.sm === m ? [{ t, amt: t.amt }] : [];
    const i = diffM(monthOf(t, c), m), n = t.n || 1; return i >= 0 && i < n ? [{ t, amt: split(t.amt, n)[i] }] : [];
  });
  function digest(c, txs, m) {
    const sum = l => { const by = {}; let all = 0; for (const x of l) { by[x.t.cat || 'diger'] = (by[x.t.cat || 'diger'] || 0) + x.amt; all += x.amt; } return { sum: all, by }; };
    const p = addM(m, -1), now = sum(billed(c, txs, m)), was = (c.sts || []).some(x => x.m === p) ? { m: p, ...sum(billed(c, txs, p)) } : null;
    const cats = [...new Set([...Object.keys(now.by), ...Object.keys(was ? was.by : {})])].map(k => ({ k, amt: now.by[k] || 0, diff: was ? (now.by[k] || 0) - (was.by[k] || 0) : 0 })).sort((a, b) => b.amt - a.amt);
    return { sum: now.sum, was, cats, back: txs.filter(t => t.to === c.id && t.sm === m && t.k === 'inc').reduce((s, t) => s + t.amt, 0) };
  }
  // Abonelik gibi görünenler: bilinen adlar ya da üç ay üst üste aynı günlerde, benzer tutarda, ayda bir çekilenler
  const SUBS = /netflix|spotify|youtube|apple\.?com|icloud|itunes|google (one|storage|drive)|disney|prime|exxen|blu ?tv|mubi|\btabii\b|\bbein\b|digit[uü]rk|d-?smart|playstation|xbox|microsoft|adobe|canva|openai|chatgpt|anthropic|dropbox|notion|patreon|twitch|linkedin|turkcell|vodafone|t[uü]rk ?telekom|t[uü]rknet|superonline|kablonet|mac ?fit/;
  function subs(c, txs, m, same) {
    const by = {}, ms = [0, -1, -2, -3].map(i => addM(m, i));
    ms.forEach((x, i) => { for (const { t, amt } of billed(c, txs, x)) if (t.note && !(t.n > 1) && !t.bill && !/\d+\/\d+ taksit$/.test(t.note)) { const k = same(t.note); if (k) (by[k] ||= [[], [], [], []])[i].push({ t, amt }); } });
    const near = (a, b) => { const d = Math.abs(day(a.t.date) - day(b.t.date)); return Math.min(d, 31 - d) <= 4 && a.amt <= b.amt * 1.5 && b.amt <= a.amt * 1.5; };
    return Object.values(by).filter(l => l[0].length).map(l => {
      const [a, b, d] = l, known = SUBS.test(a[0].t.note.toLocaleLowerCase('tr').replace(/i̇/g, 'i')) || SUBS.test(a[0].t.note.toLowerCase()), steady = [a, b, d].every(x => x.length === 1) && near(a[0], b[0]) && near(b[0], d[0]) && !['market', 'yemek', 'ulasim', 'saglik'].includes(a[0].t.cat);
      if (!known && !steady) return null;
      const amt = a.reduce((s, x) => s + x.amt, 0), old = l.slice(1).find(x => x.length), was = old && old.length === a.length ? old.reduce((s, x) => s + x.amt, 0) : 0;
      return { name: a[0].t.note, amt, was, diff: was && Math.abs(amt - was) > was / 100 ? amt - was : 0 };
    }).filter(Boolean).sort((a, b) => b.amt - a.amt);
  }
  // Kesimi iki günü geçmiş ama ekstresi yüklenmemiş dönem; hiç ekstre yüklenmeyen kart sorulmaz
  function awaited(c, today) {
    const l = [...(c.sts || []).map(x => x.m), ...(c.st ? [c.st.m] : [])].sort(); if (!l.length) return '';
    let m = ym(today); if (addD(dayIn(m, c.cut), 2) > today) m = addM(m, -1);
    return l[l.length - 1] < m && (c.skipSt || '') < m ? m : '';
  }
  // Eski sürüm "x9 … 5.Taksit" yazısını 9 taksit kaldı diye okumuştu; doğrusu toplam 9. Yüklenmiş ekstreyi yerinde onarır.
  // -> null: yapılacak iş yok, {unsure}: anlaşılamadı, {st, notes: [[kayıt, yeni not]]}
  function refit(S, own) {
    if (!S || S.tv || !(S.inst || []).length) return null;
    const read = t => { const q = /, (\d+)\/(\d+) taksit$/.exec(t.note || ''); return q ? { t, d: t.note.slice(0, q.index), no: +q[1], left: q[2] - q[1] } : null; }, noted = own.map(read).filter(Boolean);
    const rows = S.plan ? S.plan.map(p => ({ ...p })) : noted.filter(r => r.left > 0).map(r => ({ d: r.d, no: r.no, left: r.left, rest: r.t.amt * r.left })), sum = l => l.reduce((a, b) => a + b, 0), all = sum(rows.map(r => r.rest));
    if (!rows.length) return { unsure: true };
    if (rows.some(r => r.no > r.left)) return { st: { ...S, tv: 1 }, notes: [] }; // başka düzen: kalan sayısı zaten doğru
    // Bankanın yazdığı toplam, aylık tutarın katından birkaç kuruş ayrılır; bu yalnızca yanlış okunan düzende olur
    const gap = sum(S.inst) - all, odd = S.plan ? rows.some(r => r.rest % r.left) : gap !== 0;
    if (!odd || Math.abs(gap) > sum(rows.map(r => r.left))) return { unsure: true };
    const plan = rows.map(r => { const left = r.left - r.no; return { d: r.d, no: r.no, left, rest: Math.round(r.rest / r.left) * left }; }).filter(r => r.left > 0), inst = [];
    for (const r of plan) split(r.rest, r.left).forEach((a, i) => { inst[i] = (inst[i] || 0) + a; });
    return { st: { ...S, inst, plan, tv: 1 }, notes: noted.filter(r => r.left >= r.no).map(r => [r.t, `${r.d}, ${r.no}/${r.left} taksit`]) };
  }
  function plans(c, txs, today) {
    const next = ym(card(c, txs, today).cutDate), S = c.st && c.st.cut <= today ? c.st : null, out = [];
    const add = (name, no, n, from, parts) => {
      const l = parts.map((amt, i) => ({ m: addM(from, i), amt })), left = l.filter(p => p.m >= next && (!S || p.m > S.m) && p.amt);
      if (left.length) out.push({ name, no: n ? n - left.length : 0, n, parts: left });
    };
    if (S && (S.inst || []).length) {
      // Döküm ekstreyle saklanır. Eski yüklemelerde kayıtların notundan çıkarılır, eksik kalan kısım adsız görünür
      const l = S.plan || txs.filter(t => t.sm === S.m && t.from === c.id).map(t => { const q = /, (\d+)\/(\d+) taksit$/.exec(t.note || ''); return q && +q[2] > +q[1] ? { d: t.note.slice(0, q.index), no: +q[1], left: q[2] - q[1], rest: t.amt * (q[2] - q[1]) } : null; }).filter(Boolean);
      const rows = l.map(p => ({ ...p, parts: split(p.rest, p.left) })), gap = S.inst.map((a, i) => a - rows.reduce((s, r) => s + (r.parts[i] || 0), 0));
      gap.forEach((g, i) => { const r = g && Math.abs(g) <= 5 * l.length && rows.find(x => x.parts[i] > 100); if (r) { r.parts[i] += g; gap[i] = 0; } });
      for (const r of rows) add(r.d, r.no, r.no + r.left, addM(S.m, 1), r.parts);
      if (gap.some(g => g > 0)) add('', 0, 0, addM(S.m, 1), gap.map(g => Math.max(0, g)));
    }
    for (const t of txs) if (t.n > 1 && t.from === c.id && t.date <= today) add(t.note || '', 0, t.n, monthOf(t, c), split(t.amt, t.n));
    return out.sort((a, b) => b.parts.reduce((s, p) => s + p.amt, 0) - a.parts.reduce((s, p) => s + p.amt, 0));
  }
  // ---------- düzenli kayıtlar ----------
  // every: 0 = tek seferlik
  const occurs = (b, m) => b.every === 0 ? m === ym(b.start) : m >= ym(b.start) && (!b.end || m <= b.end) && diffM(ym(b.start), m) % (b.every || 1) === 0;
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
        const o = (b.ov || {})[m] || {}; // yalnızca bu dönem için değiştirilen tarih ve tutar
        out.push({ bill: b, per: m, date: o.date || dayIn(m, day(b.start)), amt: p ? p.amt : o.amt || est, guess: !b.amt && !o.amt && !p, paid: p, skip, moved: !!(o.date || o.amt) });
      }
    }
    return out.sort((a, b) => a.date < b.date ? -1 : a.date > b.date ? 1 : 0);
  }

  // Borçlar ödendikten sonra banka hesabında kalan
  function outlook(d, today) {
    const m = ym(today), isCard = {}; d.cards.forEach(c => isCard[c.id] = 1);
    const bank = d.accs.filter(a => a.type === 'bank').reduce((s, a) => s + balance(a, d.txs, today), 0);
    const open = items(d.bills, d.txs, m).filter(i => !i.paid && !i.skip);
    const inc = open.filter(i => i.bill.k === 'inc' && ym(i.date) === m).reduce((s, i) => s + i.amt, 0);
    const exp = open.filter(i => i.bill.k === 'exp' && ym(i.date) <= m && !isCard[i.bill.acc]).reduce((s, i) => s + i.amt, 0);
    const due = d.cards.reduce((s, c) => s + card(c, d.txs, today).due, 0);
    return { bank, inc, exp, due, left: bank + inc - exp - due, unknown: open.filter(i => i.bill.k === 'exp' && ym(i.date) <= m && !i.amt).length };
  }

  // Bilinen ödeme ve gelirlere göre bankadaki paranın düşeceği en alt nokta. Gecikmiş gelir sayılmaz.
  function lowest(d, today, to) {
    const banks = {}; let b = 0; for (const a of d.accs) if (a.type === 'bank') { banks[a.id] = 1; b += balance(a, d.txs, today); }
    const ev = [];
    for (const c of d.cards) { const s = card(c, d.txs, today); for (const x of s.schedule) if (ym(x.date) <= to) ev.push([x.date < today ? today : x.date, -x.amt]); }
    for (const i of items(d.bills, d.txs, to)) {
      if (i.paid || i.skip || !banks[i.bill.acc] || ym(i.date) > to) continue;
      if (i.bill.k === 'exp') ev.push([i.date < today ? today : i.date, -i.amt]); else if (i.date >= today) ev.push([i.date, i.amt]);
    }
    // Aynı gün önce giderler: en kötü durum
    ev.sort((x, y) => x[0] < y[0] ? -1 : x[0] > y[0] ? 1 : x[1] - y[1]);
    let min = b, date = today; for (const [t, v] of ev) { b += v; if (b < min) { min = b; date = t; } }
    return { min, date, end: b };
  }

  // Banka hesapları için tarih sıralı nakit planı. Aynı gün gider önce gelir.
  function forecast(d, today, extra = 0, count = 12, spend = 0) {
    const first = ym(today), last = addM(first,count - 1), win = addD(today,30), plan = dayIn(last,31), end = win > plan ? win : plan;
    const banks = d.accs.filter(a => a.type === 'bank'), ids = new Set(banks.map(a => a.id));
    const cards = new Set(d.cards.map(c => c.id)), events = [], projected = [...d.txs];
    let cash = banks.reduce((sum,a) => sum + balance(a,d.txs,today),0), unknown = 0, near = 0, estimated = 0;
    const add = (date,value) => { if (date <= end && value) events.push({date:date < today ? today : date,value}); };
    add(today,-extra);
    for (const t of d.txs) if (t.date > today) {
      // Gelecekteki kart ödemesi ayrıca nakit çıkışı yaratmaz, vade esas alınır.
      if (ids.has(t.from) && !cards.has(t.to)) add(t.date,-t.amt);
      if (ids.has(t.to)) add(t.date,t.amt);
    }
    for (const i of items(d.bills,d.txs,addM(ym(end),1))) {
      const b = i.bill;
      if (i.skip || i.paid || i.date > end || (b.k === 'inc' && i.date < today)) continue;
      if (!ids.has(b.acc) && !cards.has(b.acc)) continue;
      if (!i.amt) { if (i.date <= plan) unknown++; if (i.date <= win) near++; continue; }
      if (i.guess && i.date <= plan) estimated++;
      if (ids.has(b.acc)) add(i.date,b.k === 'inc' ? i.amt : -i.amt);
      else if (b.k === 'exp') projected.push({ from:b.acc, date:i.date < today ? today : i.date, amt:i.amt });
    }
    for (const c of d.cards) {
      const applicable = projected.filter(t => t.date <= today || t.to !== c.id);
      for (const x of card({ ...c, openDate: c.openDate || today },applicable,end).schedule) add(x.date,-x.amt);
    }
    events.sort((a,b) => a.date.localeCompare(b.date) || a.value-b.value);
    // Günlük pay: 30 gün içinde her gelirden hemen önce ve sürenin sonunda para eksiye düşmesin
    let run = cash, daily = Infinity;
    const limit = date => { daily = Math.min(daily,Math.floor(run/(daysTo(today,date)+1))); };
    for (const e of events) { if (e.date > win) break; if (e.value > 0) limit(e.date); run += e.value; }
    limit(win); daily = Math.max(0,daily);
    if (spend) { for (let x = addD(today,1); x <= plan; x = addD(x,1)) events.push({date:x,value:-spend}); events.sort((a,b) => a.date.localeCompare(b.date) || a.value-b.value); }
    let index = 0;
    const months = Array.from({length:count},(_,n) => {
      const m = addM(first,n);
      let min = cash, date = n ? dayIn(m,1) : today, inc = 0, exp = 0;
      while (index < events.length && ym(events[index].date) === m) {
        const e = events[index++];
        cash += e.value;
        if (e.value > 0) inc += e.value; else exp -= e.value;
        if (cash < min) { min = cash; date = e.date; }
      }
      return {m,inc,exp,min,date,end:cash};
    });
    return { months,daily,unknown,near,estimated };
  }
  // Son 90 günün düzenli kayıt dışındaki günlük harcama ortalaması; 14 günden az kayıt varsa null
  function habit(d, today) {
    const from = addD(today,-89), type = {}; d.accs.forEach(a => type[a.id] = a.type); d.cards.forEach(c => type[c.id] = 'card');
    const out = t => type[t.from] === 'bank' || type[t.from] === 'card';
    const l = d.txs.filter(t => t.date >= from && t.date <= today && !t.bill && !(t.n > 1) && out(t) && (t.k === 'exp' || (t.k === 'tr' && type[t.to] === 'cash')));
    if (!l.length) return null;
    const days = daysTo(l.reduce((m,t) => t.date < m ? t.date : m,today),today) + 1;
    return days < 14 ? null : { day: Math.round(l.reduce((s,t) => s + t.amt,0)/days), days };
  }

  // ---------- iPhone takvimi için hatırlatma dosyası (tutar yazılmaz) ----------
  function ics(bills, stamp) {
    const e = s => String(s).replace(/[\\;,]/g, m => '\\' + m).replace(/[\r\n]+/g, ' '), n = d => d.replace(/-/g, '');
    const fold = l => { const o = []; let c = '', z = 0; for (const h of l) { const k = new TextEncoder().encode(h).length; if (z + k > 73) { o.push(c); c = ' '; z = 1; } c += h; z += k; } return [...o, c].join('\r\n'); };
    const L = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Hane kasasi//TR', 'CALSCALE:GREGORIAN'];
    for (const b of bills) {
      const g = day(b.start), x = b.every ?? 1;
      L.push('BEGIN:VEVENT', 'UID:' + b.id + '@hane-kasasi', 'DTSTAMP:' + stamp, 'DTSTART;VALUE=DATE:' + n(b.start), 'DTEND;VALUE=DATE:' + n(addD(b.start, 1)), 'SUMMARY:' + e(b.name) + (b.k === 'inc' ? ' yatacak' : ' ödemesi'), 'TRANSP:TRANSPARENT');
      if (x) L.push('RRULE:FREQ=MONTHLY;INTERVAL=' + x + (b.end ? ';UNTIL=' + n(dayIn(b.end, 31)) : '') + (g > 28 ? ';BYMONTHDAY=' + Array.from({ length: g - 27 }, (_, i) => 28 + i).join(',') + ';BYSETPOS=-1' : ''));
      for (const [t, w] of [['-PT15H', 'Yarın'], ['PT9H', 'Bugün']]) L.push('BEGIN:VALARM', 'ACTION:DISPLAY', 'DESCRIPTION:' + w + ': ' + e(b.name), 'TRIGGER:' + t, 'END:VALARM');
      L.push('END:VEVENT');
    }
    return [...L, 'END:VCALENDAR', ''].map(fold).join('\r\n');
  }

  // ---------- rapor: taksitler aylarına dağılır, transferler sayılmaz ----------
  function flows(txs) {
    const out = [];
    for (const t of txs) if (t.k === 'exp' || t.k === 'inc')
      split(t.amt, t.n || 1).forEach((a, i) => out.push({ ym: addM(ym(t.date), i), k: t.k, amt: a, cat: t.cat, who: t.who || '', from: t.from || '' }));
    return out;
  }
  function month(fl, m) {
    const r = { inc: 0, exp: 0, cat: {}, who: {}, src: {} };
    for (const f of fl) if (f.ym === m) {
      r[f.k] += f.amt;
      if (f.k === 'exp') { r.cat[f.cat] = (r.cat[f.cat] || 0) + f.amt; r.who[f.who] = (r.who[f.who] || 0) + f.amt; r.src[f.from] = (r.src[f.from] || 0) + f.amt; }
    }
    return r;
  }

  // ---------- rapor: ay ya da yıl toplamları, yalnızca verisi tamam olan günlerle karşılaştırma ----------
  const parts = txs => txs.flatMap(t => t.k === 'exp' || t.k === 'inc' ? split(t.amt, t.n || 1).map((amt, i) => ({ t, amt, ym: addM(ym(t.date), i), d: i ? 1 : day(t.date) })) : []);
  function tally(l) {
    const r = { inc: 0, exp: 0, cat: {}, icat: {}, src: {} }, add = (o, k, v) => { o[k] = (o[k] || 0) + v; };
    for (const { t, amt } of l) { r[t.k] += amt; if (t.k === 'exp') { add(r.cat, t.cat || 'diger', amt); add(r.src, t.from || '', amt); } else add(r.icat, t.cat || 'digergelir', amt); }
    return r;
  }
  // Ayın kaçına kadar bütün harcamalar belli: bugün ve ekstreyle izlenen kartların son kesimi sınırlar
  function covered(cards, m, today) {
    const end = dayIn(m, 31), lim = today < end ? today : end, wait = []; let d = lim;
    for (const c of cards) { const s = c.st; if (!s || !s.cut || (c.skipSt || '') > s.m || s.cut >= lim) continue; wait.push({ c, cut: s.cut }); if (s.cut < d) d = s.cut; }
    return { full: d >= end, day: d < dayIn(m, 1) ? 0 : day(d), wait };
  }
  function report(pl, cards, m, year, today) {
    const now = ym(today), cov = covered(cards, year ? (m.slice(0, 4) < now.slice(0, 4) ? m.slice(0, 4) + '-12' : now) : m, today), y = m.slice(0, 4), first = pl.reduce((a, p) => p.ym < a ? p.ym : a, '9999-12');
    const ms = year ? Array.from({ length: 12 }, (_, i) => y + '-' + String(i + 1).padStart(2, '0')).filter(x => x <= now) : [m], pick = (l, dd = 31) => pl.filter(p => l.includes(p.ym) && p.d <= dd), items = pick(ms);
    let cmp = null;
    if (year) {
      const done = ms.filter(x => covered(cards, x, today).full), was = done.map(x => addM(x, -12));
      if (done.length && first <= was[0]) cmp = { now: tally(pick(done)), was: tally(pick(was)), months: done.length, all: done.length === 12, n: pick(done), w: pick(was) };
    } else if (cov.full || cov.day >= 7) { const dd = cov.full ? 31 : cov.day, n = pick([m], dd), w = pick([addM(m, -1)], dd); cmp = { now: tally(n), was: tally(w), day: cov.full ? 0 : dd, n, w }; }
    if (cmp && !cmp.was.exp && !cmp.was.inc) cmp = null;
    return { ms, items, sum: tally(items), cov, cmp };
  }
  function places(l, same) {
    const by = new Map();
    for (const p of l) if (p.t.k === 'exp' && p.t.note) { const k = same(p.t.note) || p.t.note, o = by.get(k) || { k, name: '', amt: 0, n: 0, last: '' }; o.amt += p.amt; o.n++; if (p.t.date >= o.last) { o.last = p.t.date; o.cat = p.t.cat; o.name = p.t.note.replace(/, \d+\/\d+ taksit$/, ''); } by.set(k, o); }
    return [...by.values()].sort((a, b) => b.amt - a.amt);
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
  // Kasa: rastgele anahtarı yalnızca 6 haneli şifre ve kasanın kendi kurtarma kodu sarar; uygulama parolası açmaz.
  // Her çağrı yeni bir anahtar üretir, böylece eski yedeklerdeki sarmalar yeni içeriği açamaz.
  async function createSafe(pin, vid, data) {
    const raw = rnd(32), key = await dataKey(raw), code = recCode(), safe = { v: 2, ok: 0, pin: await wrap(raw, pin, vid, 'kasa-pin'), rec: await wrap(raw, recNorm(code), vid, 'kasa-rec') };
    raw.fill(0); safe.box = await enc(key, data, 'kasa/' + vid); return { safe, key, code };
  }
  const safeRaw = (s, secret, byCode, vid) => unwrapRaw(byCode ? s.rec : s.pin, byCode ? recNorm(secret) : secret, vid, byCode ? 'kasa-rec' : 'kasa-pin');
  async function openSafe(s, secret, byCode, vid) { const raw = await safeRaw(s, secret, byCode, vid), k = await dataKey(raw); raw.fill(0); return k; }
  async function rekeySafe(s, secret, byCode, vid, pin) {
    const raw = await safeRaw(s, secret, byCode, vid), o = { ...s, pin: await wrap(raw, pin, vid, 'kasa-pin') }; raw.fill(0); return o;
  }
  // Kaydın yolu doğrulamaya dahildir: şifreli kayıtlar yer değiştirilemez. Boy, 256 bayta yuvarlanır.
  async function enc(key, obj, path) {
    let s = te.encode(JSON.stringify(obj)); const u = new Uint8Array(Math.ceil((s.length + 1) / 256) * 256).fill(32); u.set(s);
    const iv = rnd(12);
    return { v: 1, iv: b64(iv), ct: b64(await C().subtle.encrypt({ name: 'AES-GCM', iv, additionalData: te.encode(path) }, key, u)) };
  }
  const dec = async (key, d, path) => JSON.parse(td.decode(await C().subtle.decrypt({ name: 'AES-GCM', iv: un64(d.iv), additionalData: te.encode(path) }, key, un64(d.ct))));

  root.Core = { forecast, habit, iso, ym, day, addM, addD, diffM, dayIn, daysTo, validDate, parse, split, balance, dayYield, accrue, termYield, termTax, matured, stmtOf, monthOf, dueOf, card, plans, refit, digest, subs, awaited, parts, tally, covered, report, places, occurs, items, outlook, lowest, ics, flows, month, uid, createVault, openVault, rekey, createSafe, openSafe, rekeySafe, enc, dec };
})(globalThis);
