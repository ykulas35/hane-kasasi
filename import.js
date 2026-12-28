/* Banka ve kart dökümünü telefonda okur (CSV, metin, xlsx, tablo). Hiçbir yere göndermez. */
(function (root) {
  const low = s => String(s ?? '').toLocaleLowerCase('tr').trim();
  const pad = n => String(n).padStart(2, '0');
  const MAX = 4e7, bad = show => { throw { show }; };
  function real(y, m, d) { const s = `${y}-${pad(m)}-${pad(d)}`, t = new Date(s + 'T00:00:00Z'); return y >= 2015 && y < 2100 && !isNaN(t) && t.toISOString().slice(0, 10) === s ? s : ''; }
  function date(v, serial) {
    if (typeof v === 'number') return serial && v > 42000 && v < 73000 ? new Date(Math.floor(v - 25569) * 864e5).toISOString().slice(0, 10) : '';
    const s = String(v ?? '').trim(); let m;
    if ((m = /^(\d{1,2})[./-](\d{1,2})[./-](\d{4}|\d{2})(?!\d)/.exec(s))) return real(m[3].length === 2 ? 2000 + +m[3] : +m[3], +m[2], +m[1]);
    if ((m = /^(\d{4})-(\d{2})-(\d{2})/.exec(s))) return real(+m[1], +m[2], +m[3]);
    return '';
  }
  // Kuruşa çevirir; para değilse null
  function money(v) {
    if (typeof v === 'number') return Number.isFinite(v) && Math.abs(v) < 1e11 ? Math.round(v * 100) : null;
    let s = String(v ?? '').replace(/−/g, '-').replace(/[\s\u00a0₺]|TL|TRY/gi, ''), neg = false;
    if (/^\(.+\)$/.test(s)) { neg = true; s = s.slice(1, -1); }
    if (/^-|-$/.test(s)) neg = true;
    s = s.replace(/^[+-]|[+-]$/g, '');
    if (/^\d{1,3}(\.\d{3})*,\d{1,2}$|^\d+,\d{1,2}$/.test(s)) s = s.replace(/\./g, '').replace(',', '.');
    else if (/^\d{1,3}(,\d{3})+(\.\d{1,2})?$/.test(s)) s = s.replace(/,/g, '');
    else if (/^\d{1,3}(\.\d{3})+$/.test(s)) s = s.replace(/\./g, '');
    else if (!/^\d+(\.\d{1,2})?$/.test(s)) return null;
    const n = Math.round(+s * 100); return Number.isSafeInteger(n) && n < 1e13 ? (neg ? -n : n) : null;
  }
  function csv(text, sep) {
    const rows = []; let row = [], c = '', q = false;
    for (let i = 0; i < text.length; i++) {
      const x = text[i];
      if (q) { if (x === '"') { if (text[i + 1] === '"') { c += x; i++; } else q = false; } else c += x; }
      else if (x === '"' && !c) q = true;
      else if (x === sep) { row.push(c); c = ''; }
      else if (x === '\n') { row.push(c.replace(/\r$/, '')); rows.push(row); row = []; c = ''; }
      else c += x;
    }
    row.push(c); rows.push(row); return rows;
  }
  const usable = r => r.length > 2 && r.some(x => date(x)) && r.some(x => !date(x) && money(x) !== null && /\d/.test(x));
  function text(t) {
    let best = [], n = 0;
    for (const s of ['\t', ';', '|', ',']) { const r = csv(t, s), k = r.filter(usable).length; if (k > n) { n = k; best = r; } }
    if (n) return best;
    // PDF'ten kopyalanan satır: tarih, açıklama, tutar
    return t.split(/\r?\n/).map(l => /^\s*(\d{1,2}[./-]\d{1,2}[./-]\d{2,4})\s+(?:\d{1,2}[./-]\d{1,2}[./-]\d{2,4}\s+)?(.*?)\s+([+-]?\s?\d[\d.]*,\d{2}\s?[+-]?)(?:\s*(?:TL|₺))?(?:\s|$)/i.exec(l)).filter(Boolean).map(m => [m[1], m[2], m[3]]);
  }
  // Tablo satırları -> [{date, desc, amt}] ; amt işaretli kuruş
  function statement(rows) {
    let h = null, at = -1;
    for (let i = 0; i < Math.min(rows.length, 60) && !h; i++) {
      const c = rows[i].map(low), f = (yes, no) => c.findIndex(x => x.length < 45 && yes.test(x) && !(no && no.test(x)));
      const d = f(/tarih|^date/), a = f(/tutar|amount/, /bakiye|taksit|puan|bonus|limit/), b = f(/borç|çıkan|debit/), g = f(/alacak|giren|credit/);
      if (d >= 0 && (a >= 0 || b >= 0 || g >= 0)) { let t = f(/açıklama|description|detay/); if (t < 0) t = f(/işlem|iş yeri|işyeri/, /tarih|tutar|no|saat/); h = { d, a, b, g, t }; at = i; }
    }
    const out = [];
    for (const r of rows.slice(at + 1)) {
      let d = '', a = null, t = '';
      if (h) {
        d = date(r[h.d], true);
        if (h.a >= 0) a = money(r[h.a]);
        if (a === null && (h.b >= 0 || h.g >= 0)) { const b = h.b >= 0 ? money(r[h.b]) : 0, g = h.g >= 0 ? money(r[h.g]) : 0; a = Math.abs(g || 0) - Math.abs(b || 0); }
        if (h.t >= 0) t = String(r[h.t] ?? '');
      } else {
        const i = r.findIndex(x => date(x)); if (i < 0) continue; d = date(r[i]);
        const j = r.findIndex((x, n) => n !== i && !date(x) && money(x) !== null && (typeof x === 'number' || /[.,]\d{1,2}\s*(TL|₺)?\s*[+-]?$/i.test(x))); if (j >= 0) a = money(r[j]);
      }
      if (!t) t = r.filter(x => typeof x === 'string' && !date(x) && money(x) === null).sort((x, y) => y.length - x.length)[0] || '';
      if (d && a) out.push({ date: d, desc: t.replace(/\s+/g, ' ').trim().slice(0, 80), amt: a });
    }
    return out;
  }
  // ---------- dosya ----------
  async function inflate(bytes) {
    if (!root.DecompressionStream) bad('Bu iPhone sürümü Excel dosyasını açamıyor. CSV dosyası seç ya da satırları yapıştır.');
    const rd = new Blob([bytes]).stream().pipeThrough(new DecompressionStream('deflate-raw')).getReader(), parts = []; let n = 0;
    for (;;) { const { done, value } = await rd.read(); if (done) break; n += value.length; if (n > MAX) { rd.cancel(); bad('Dosya çok büyük.'); } parts.push(value); }
    return new Blob(parts).text();
  }
  async function xlsx(buf) {
    const v = new DataView(buf), u = new Uint8Array(buf), files = {}; let e = buf.byteLength - 22;
    while (e >= 0 && v.getUint32(e, true) !== 0x06054b50) e--;
    if (e < 0) throw Error('zip');
    for (let p = v.getUint32(e + 16, true), n = v.getUint16(e + 10, true); n--;) {
      const nl = v.getUint16(p + 28, true), name = new TextDecoder().decode(u.subarray(p + 46, p + 46 + nl));
      files[name] = { m: v.getUint16(p + 10, true), size: v.getUint32(p + 20, true), at: v.getUint32(p + 42, true) };
      p += 46 + nl + v.getUint16(p + 30, true) + v.getUint16(p + 32, true);
    }
    const xml = async name => {
      const f = files[name]; if (!f) return null;
      const s = f.at + 30 + v.getUint16(f.at + 26, true) + v.getUint16(f.at + 28, true), b = u.subarray(s, s + f.size);
      return new DOMParser().parseFromString(f.m === 8 ? await inflate(b) : new TextDecoder().decode(b), 'application/xml');
    };
    const all = (el, n) => [...el.getElementsByTagNameNS('*', n)], str = el => all(el, 't').map(t => t.textContent).join('');
    const ss = await xml('xl/sharedStrings.xml'), shared = ss ? all(ss, 'si').map(str) : [];
    let best = [];
    for (const name of Object.keys(files).filter(n => /^xl\/worksheets\/[^/]+\.xml$/.test(n)).slice(0, 10)) {
      const rows = all(await xml(name), 'row').map(r => {
        const out = [];
        for (const c of all(r, 'c')) {
          const ref = /^[A-Z]+/.exec(c.getAttribute('r') || ''), t = c.getAttribute('t'), x = all(c, 'v')[0]; let i = out.length;
          if (ref) i = [...ref[0]].reduce((a, q) => a * 26 + q.charCodeAt(0) - 64, 0) - 1;
          if (i > 200) continue;
          while (out.length < i) out.push('');
          out[i] = t === 's' ? shared[+(x || {}).textContent] ?? '' : t === 'inlineStr' ? str(c) : x ? t === 'str' ? x.textContent : +x.textContent : '';
        }
        return out;
      });
      const got = statement(rows); if (got.length > best.length) best = got;
    }
    return best;
  }
  async function file(f) {
    if (!f) bad('Bir dosya seç ya da satırları yapıştır.');
    if (f.size > 1e7) bad('En fazla 10 MB boyutunda dosya seç.');
    const buf = await f.arrayBuffer(), u = new Uint8Array(buf), sig = [...u.subarray(0, 4)].map(x => x.toString(16).padStart(2, '0')).join('');
    if (sig === '25504446') bad('PDF okunamıyor. Bankadan Excel ya da CSV indir veya PDF’teki satırları kopyalayıp yapıştır.');
    if (sig === 'd0cf11e0') bad('Bu eski Excel biçimi (.xls). Dosyayı iPhone’da Numbers ile açıp CSV olarak dışa aktar.');
    if (sig === '504b0304') { try { return await xlsx(buf); } catch (e) { if (e && e.show) throw e; bad('Excel dosyası açılamadı. CSV olarak dene.'); } }
    let t;
    if (u[0] === 255 && u[1] === 254) t = new TextDecoder('utf-16le').decode(u);
    else try { t = new TextDecoder('utf-8', { fatal: true }).decode(u); } catch { t = new TextDecoder('windows-1254').decode(u); }
    if (/<table/i.test(t)) return statement([...new DOMParser().parseFromString(t, 'text/html').querySelectorAll('tr')].map(r => [...r.children].map(c => c.textContent.trim())));
    return statement(text(t));
  }
  const WORDS = [['market', /migros|\bbim\b|a101|(^|\s)şok\b|sok market|carrefour|market|\bfile\b|hakmar|macro/], ['ulasim', /\bshell|\bopet|petrol|\bbp\b|\btotal\b|akaryak|taksi(?!t)|\buber\b|bitaksi|istanbulkart|otopark|hgs|metro\b/], ['yemek', /yemeksepeti|getir ?yemek|restoran|restaurant|cafe|kafe|kahve|starbucks|burger|pizza|döner|lokanta/], ['fatura', /elektrik|doğalgaz|igdaş|\biski\b|\baski\b|turkcell|vodafone|telekom|türknet|superonline|fatura/], ['saglik', /eczane|hastane|medikal|diş|sağlık/], ['giyim', /lc ?waikiki|defacto|\bkoton|\bzara\b|h&m|\bmavi\b|boyner|\bflo\b/], ['esya', /ikea|koçtaş|bauhaus|teknosa|mediamarkt|vatan bil|karaca/], ['eglence', /netflix|spotify|youtube|apple\.com|disney|amazon prime|sinema/], ['egitim', /okul|kitap|d&r|kırtasiye|kurs/], ['sigorta', /sigorta|vergi|mtv/], ['kredi', /kredi taksit|kredi tahsil/], ['masraf', /ücret|komisyon|masraf|bsmv|kkdf|faiz/], ['ev', /kira\b|aidat/]];
  const word = s => (WORDS.find(w => w[1].test(low(s))) || [''])[0];
  const same = s => low(s).replace(/[^a-zçğıöşü ]/g, ' ').replace(/\s+/g, ' ').trim().split(' ').slice(0, 2).join(' ');
  root.Statement = { date, money, text, statement, file, word, same };
})(globalThis);
