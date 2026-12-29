/* PDF içindeki yazıları yerleriyle birlikte telefonda okur. Hiçbir yere göndermez, dosyadaki hiçbir kodu çalıştırmaz. */
(function (root) {
  const MAX = 4e7, bad = show => { throw { show }; };
  const N = s => ({ n: s }), isN = (x, s) => x && x.n === s;
  const WS = /[\0\t\n\f\r ]/, DL = /[\0\t\n\f\r ()<>[\]{}/%]/;
  // latin1 metin üzerinde çalışan okuyucu
  function reader(t, i = 0) {
    function ws() { for (; i < t.length;) { if (WS.test(t[i])) i++; else if (t[i] === '%') { while (i < t.length && t[i] !== '\n' && t[i] !== '\r') i++; } else break; } }
    function str() {
      let o = '', d = 1; i++;
      for (; i < t.length; i++) {
        let c = t[i];
        if (c === '\\') {
          c = t[++i]; const m = /^[0-7]{1,3}/.exec(t.substr(i, 3));
          if (m) { o += String.fromCharCode(parseInt(m[0], 8) & 255); i += m[0].length - 1; }
          else if (c === '\r') { if (t[i + 1] === '\n') i++; }
          else if (c !== '\n') o += { n: '\n', r: '\r', t: '\t', b: '\b', f: '\f' }[c] ?? c ?? '';
        } else { if (c === '(') d++; else if (c === ')' && !--d) { i++; break; } o += c; }
      }
      return { s: o };
    }
    // Değer döndürür; işleçler {op}; bitişte undefined
    function next(dep = 0) {
      if (dep > 60) throw Error('derin');
      ws(); if (i >= t.length) return undefined;
      const c = t[i];
      if (c === '/') { let j = ++i; while (j < t.length && !DL.test(t[j])) j++; const s = t.slice(i, j); i = j; return N(s.replace(/#([0-9a-f]{2})/gi, (_, h) => String.fromCharCode(parseInt(h, 16)))); }
      if (c === '(') return str();
      if (c === '<' && t[i + 1] === '<') {
        i += 2; const o = Object.create(null);
        for (;;) { ws(); if (i >= t.length) return o; if (t[i] === '>') { i += 2; return o; } const k = next(dep + 1), v = next(dep + 1); if (!k || k.n === undefined) { if (v === undefined) return o; continue; } o[k.n] = v; }
      }
      if (c === '<') { const e = t.indexOf('>', i), h = t.slice(i + 1, e < 0 ? t.length : e).replace(/[^0-9a-f]/gi, ''); i = e < 0 ? t.length : e + 1; let o = ''; for (let k = 0; k < h.length; k += 2) o += String.fromCharCode(parseInt((h[k] + (h[k + 1] || '0')), 16)); return { s: o }; }
      if (c === '[') { i++; const a = []; for (;;) { ws(); if (i >= t.length) return a; if (t[i] === ']') { i++; return a; } const v = next(dep + 1); if (v === undefined) return a; a.push(v); } }
      if (/[0-9+\-.]/.test(c)) {
        const r = /^(\d+)[\0\t\n\f\r ]+\d+[\0\t\n\f\r ]+R(?![A-Za-z0-9])/.exec(t.substr(i, 32)); if (r) { i += r[0].length; return { r: +r[1] }; }
        const m = /^[+-]*\d*\.?\d*/.exec(t.substr(i, 40)); i += Math.max(1, m[0].length); return parseFloat(m[0].replace(/^[+-]*(?=[+-])/, '')) || 0;
      }
      if (/[)>\]{}]/.test(c)) { i++; return { op: c }; }
      let j = i; while (j < t.length && !DL.test(t[j])) j++;
      const w = t.slice(i, j); i = j; return w === 'true' ? true : w === 'false' ? false : w === 'null' ? null : { op: w };
    }
    return { next, get i() { return i; }, set i(v) { i = v; } };
  }
  const lat = u => { let s = ''; for (let i = 0; i < u.length; i += 32768) s += String.fromCharCode.apply(null, u.subarray(i, i + 32768)); return s; };
  // Yazı tipinde geçebilecek harf adları
  const GL = { space: ' ', nbspace: ' ', exclam: '!', quotedbl: '"', numbersign: '#', dollar: '$', percent: '%', ampersand: '&', quotesingle: "'", quoteright: '’', quoteleft: '‘', parenleft: '(', parenright: ')', asterisk: '*', plus: '+', comma: ',', hyphen: '-', sfthyphen: '-', minus: '-', endash: '–', emdash: '—', period: '.', slash: '/', colon: ':', semicolon: ';', less: '<', equal: '=', greater: '>', question: '?', at: '@', bracketleft: '[', backslash: '\\', bracketright: ']', underscore: '_', bar: '|', bullet: '•', Euro: '€', lira: '₺', multiply: '×', Ccedilla: 'Ç', ccedilla: 'ç', Gbreve: 'Ğ', gbreve: 'ğ', Idotaccent: 'İ', Idot: 'İ', dotlessi: 'ı', Odieresis: 'Ö', odieresis: 'ö', Scedilla: 'Ş', scedilla: 'ş', Udieresis: 'Ü', udieresis: 'ü', Acircumflex: 'Â', acircumflex: 'â', icircumflex: 'î', ucircumflex: 'û', fi: 'fi', fl: 'fl' };
  'zero one two three four five six seven eight nine'.split(' ').forEach((w, i) => GL[w] = String(i));
  const glyph = n => { if (Object.hasOwn(GL, n)) return GL[n]; if (n.length === 1) return n; const m = /^(?:uni|u)([0-9A-F]{4,6})/.exec(n); if (m) return String.fromCodePoint(Math.min(parseInt(m[1], 16), 0x10ffff)); const b = n.split('.')[0]; return b && b !== n ? glyph(b) : ''; };
  const mul = (a, b) => [a[0] * b[0] + a[1] * b[2], a[0] * b[1] + a[1] * b[3], a[2] * b[0] + a[3] * b[2], a[2] * b[1] + a[3] * b[3], a[4] * b[0] + a[5] * b[2] + b[4], a[4] * b[1] + a[5] * b[3] + b[5]];

  // -> [[{x, e, y, h, s}]] sayfa sayfa yazı parçaları (y yukarıdan aşağı artar)
  async function items(buf) {
    if (!root.DecompressionStream) bad('Bu iPhone sürümü PDF dosyasını açamıyor. iPhone’unu güncelle ya da Excel dosyası seç.');
    const u = new Uint8Array(buf), t = lat(u), objs = new Map(), streams = []; let total = 0, root0 = null;
    async function inflate(b, fmt) {
      const rd = new Blob([b]).stream().pipeThrough(new DecompressionStream(fmt)).getReader(), out = []; let n = 0;
      // Sondaki fazla baytlar hata verir; o ana kadar açılan kısım geçerlidir
      try { for (;;) { const { done, value } = await rd.read(); if (done) break; n += value.length; total += value.length; if (total > MAX) { rd.cancel(); bad('Dosya çok büyük.'); } out.push(value); } } catch (e) { if (e && e.show) throw e; }
      const r = new Uint8Array(n); let p = 0; for (const x of out) { r.set(x, p); p += x.length; } return r;
    }
    const get = x => { for (let k = 0; k < 20 && x && x.r !== undefined; k++) x = objs.get(x.r); return x && x.r !== undefined ? null : x; };
    async function data(st) {
      if (st.done !== undefined) return st.done;
      let b = u.subarray(st.a, st.b), f = get(st.d.Filter) || []; f = (Array.isArray(f) ? f : [f]).map(get);
      for (const x of f) { if (isN(x, 'FlateDecode') || isN(x, 'Fl')) { let r = await inflate(b, 'deflate'); if (!r.length && b.length > 8) r = await inflate(b.subarray(2), 'deflate-raw'); b = r; } else return st.done = ''; }
      return st.done = lat(b);
    }
    const re = /(\d+)[\0\t\n\f\r ]+\d+[\0\t\n\f\r ]+obj(?![a-z])/g; let m;
    while ((m = re.exec(t))) {
      const r = reader(t, re.lastIndex); let v; try { v = r.next(); } catch { continue; }
      if (v && typeof v === 'object' && !Array.isArray(v)) {
        const s = /^[\0\t\n\f\r ]*stream(\r\n|\n|\r)?/.exec(t.substr(r.i, 40));
        if (s) {
          const a = r.i + s[0].length; let b = typeof v.Length === 'number' ? a + v.Length : -1;
          if (b < 0 || !/^\s*endstream/.test(t.substr(b, 20))) { b = t.indexOf('endstream', a); if (b < 0) b = t.length; }
          v = { d: v, a, b }; r.i = b; if (isN(v.d.Type, 'ObjStm')) streams.push(v); if (isN(v.d.Type, 'XRef')) { if (v.d.Encrypt) root0 = 'sifre'; }
        }
      }
      objs.set(+m[1], v); re.lastIndex = Math.max(re.lastIndex, r.i);
    }
    for (let p = 0; (p = t.indexOf('trailer', p)) >= 0; p += 7) { try { const d = reader(t, p + 7).next(); if (d && d.Encrypt) root0 = 'sifre'; } catch {} }
    if (root0) bad('Bu PDF şifreli. Bankanın şifre istemeden açılan dosyasını seç ya da Excel olarak indir.');
    for (const s of streams) {
      const x = await data(s), n = Math.min(get(s.d.N) || 0, 1e5), f = get(s.d.First) || 0, r = reader(x), h = [];
      for (let k = 0; k < n; k++) { const a = r.next(), b = r.next(); if (typeof b !== 'number') break; h.push([a, b]); }
      for (const [a, b] of h) if (!objs.has(a)) try { objs.set(a, reader(x, f + b).next()); } catch {}
    }
    // sayfalar
    const pages = [], seen = new Set();
    (function walk(ref, inh, dep) {
      const p = get(ref); if (!p || typeof p !== 'object' || dep > 40 || seen.has(p) || pages.length >= 60) return; seen.add(p);
      const q = { Resources: p.Resources || inh.Resources, MediaBox: p.MediaBox || inh.MediaBox, Rotate: p.Rotate ?? inh.Rotate };
      const kids = get(p.Kids); if (Array.isArray(kids)) kids.forEach(k => walk(k, q, dep + 1)); else if (p.Contents) pages.push({ ...q, Contents: p.Contents });
    })([...objs.values()].filter(o => o && isN(o.Type, 'Catalog')).pop()?.Pages, {}, 0);
    if (!pages.length) for (const o of objs.values()) if (o && isN(o.Type, 'Page') && pages.length < 60) pages.push(o);

    const fonts = new Map();
    async function font(ref) {
      const f = get(ref); if (!f) return null; if (fonts.has(f)) return fonts.get(f);
      const uni = new Map(), w = new Map(), two = isN(get(f.Subtype), 'Type0'); let dw = two ? 1000 : 500;
      const tu = get(f.ToUnicode);
      if (tu && tu.d) {
        const r = reader(await data(tu)), code = s => [...s.s].reduce((a, c) => a * 256 + c.charCodeAt(0), 0), txt = s => { let o = ''; for (let k = 0; k + 1 < s.s.length; k += 2) o += String.fromCharCode(s.s.charCodeAt(k) * 256 + s.s.charCodeAt(k + 1)); return o; };
        for (let st = [], v; (v = r.next()) !== undefined;) {
          if (!v || !v.op) { st.push(v); continue; }
          if (v.op === 'endbfchar') for (let k = 0; k + 1 < st.length; k += 2) { if (st[k]?.s !== undefined && st[k + 1]?.s !== undefined) uni.set(code(st[k]), txt(st[k + 1])); }
          if (v.op === 'endbfrange') for (let k = 0; k + 2 < st.length; k += 3) {
            if (st[k]?.s === undefined || st[k + 1]?.s === undefined) continue;
            const a = code(st[k]), b = Math.min(code(st[k + 1]), a + 65535), x = st[k + 2];
            for (let c = a; c <= b; c++) if (Array.isArray(x)) { if (x[c - a]?.s !== undefined) uni.set(c, txt(x[c - a])); } else if (x?.s !== undefined) { const s = txt(x); uni.set(c, s.slice(0, -1) + String.fromCharCode(s.charCodeAt(s.length - 1) + c - a)); }
          }
          st = [];
        }
      }
      if (two) {
        const d = get((get(f.DescendantFonts) || [])[0]) || {}; dw = get(d.DW) ?? 1000; const a = get(d.W) || [];
        for (let k = 0; k < a.length;) { const c = get(a[k]), x = get(a[k + 1]); if (Array.isArray(x)) { x.forEach((q, n) => w.set(c + n, get(q))); k += 2; } else { const q = get(a[k + 2]); for (let n = c; n <= Math.min(x, c + 65535); n++) w.set(n, q); k += 3; } }
      } else {
        const e = get(f.Encoding), cp = new TextDecoder('windows-1252').decode(Uint8Array.from({ length: 256 }, (_, k) => k)), own = new Map();
        const df = get(e && e.Differences); let c = 0; if (Array.isArray(df)) for (const x of df) if (typeof x === 'number') c = x; else if (x && x.n !== undefined) own.set(c++, glyph(x.n));
        for (let k = 0; k < 256; k++) if (!uni.has(k)) uni.set(k, own.get(k) ?? (k < 32 ? '' : cp[k]));
        const fc = get(f.FirstChar) || 0; (get(f.Widths) || []).forEach((q, k) => w.set(fc + k, get(q)));
      }
      const o = { two, uni, w, dw }; fonts.set(f, o); return o;
    }
    const res = []; let left = 2e6;
    for (const pg of pages) {
      const out = [], mb = (get(pg.MediaBox) || [0, 0, 595, 842]).map(get), rot = (((get(pg.Rotate) || 0) % 360) + 360) % 360;
      const base = rot === 90 ? [0, 1, 1, 0, -mb[1], -mb[0]] : rot === 270 ? [0, -1, -1, 0, mb[3], mb[2]] : rot === 180 ? [-1, 0, 0, 1, mb[2], -mb[1]] : [1, 0, 0, -1, -mb[0], mb[3]];
      async function run(code, rs, ctm, dep) {
        rs = get(rs) || {}; const FN = get(rs.Font) || {}, XO = get(rs.XObject) || {}, r = reader(code), stack = [];
        let g = { m: ctm, f: null, z: 1, c: 0, w: 0, h: 1, l: 0, r: 0 }, tm = [1, 0, 0, 1, 0, 0], lm = tm, a = [], v;
        const move = (x, y) => { lm = mul([1, 0, 0, 1, x, y], lm); tm = lm; };
        const show = s => {
          const f = g.f; if (!f || !s || s.s === undefined) return; let o = '', adv = 0;
          for (let k = 0; k < s.s.length; k += f.two ? 2 : 1) { const c = f.two ? s.s.charCodeAt(k) * 256 + (s.s.charCodeAt(k + 1) || 0) : s.s.charCodeAt(k); o += f.uni.get(c) ?? ''; adv += ((f.w.get(c) ?? f.dw) / 1000 * g.z + g.c + (c === 32 && !f.two ? g.w : 0)) * g.h; }
          const p = mul([1, 0, 0, 1, 0, g.r], mul(tm, g.m)); tm = mul([1, 0, 0, 1, adv, 0], tm); const q = mul(tm, g.m);
          if (o.trim() && Math.abs(p[1]) <= Math.abs(p[0])) out.push({ x: p[4], e: q[4], y: p[5], h: Math.abs(g.z * Math.hypot(p[2], p[3])), s: o });
        };
        while ((v = r.next()) !== undefined) {
          if (!v || !v.op) { if (a.length < 100) a.push(v); continue; }
          if (!--left) bad('Dosya çok büyük.');
          switch (v.op) {
            case 'q': if (stack.length < 200) stack.push({ ...g }); break;
            case 'Q': g = stack.pop() || g; break;
            case 'cm': if (a.length >= 6) g.m = mul(a.slice(-6), g.m); break;
            case 'BT': tm = lm = [1, 0, 0, 1, 0, 0]; break;
            case 'Tf': g.f = a[0] && a[0].n !== undefined ? await font(FN[a[0].n]) : null; g.z = +a[1] || 0; break;
            case 'Td': move(+a[0] || 0, +a[1] || 0); break;
            case 'TD': g.l = -(+a[1] || 0); move(+a[0] || 0, +a[1] || 0); break;
            case 'Tm': if (a.length >= 6) lm = tm = a.slice(-6).map(Number); break;
            case 'T*': move(0, -g.l); break;
            case 'Tc': g.c = +a[0] || 0; break; case 'Tw': g.w = +a[0] || 0; break; case 'Tz': g.h = (+a[0] || 100) / 100; break; case 'TL': g.l = +a[0] || 0; break; case 'Ts': g.r = +a[0] || 0; break;
            case 'Tj': show(a[0]); break;
            case "'": move(0, -g.l); show(a[0]); break;
            case '"': g.w = +a[0] || 0; g.c = +a[1] || 0; move(0, -g.l); show(a[2]); break;
            case 'TJ': for (const x of Array.isArray(a[0]) ? a[0] : []) if (typeof x === 'number') tm = mul([1, 0, 0, 1, -x / 1000 * g.z * g.h, 0], tm); else show(x); break;
            case 'Do': { const x = a[0] && get(XO[a[0].n]); if (x && x.d && isN(get(x.d.Subtype), 'Form') && dep < 8) await run(await data(x), x.d.Resources || rs, mul((get(x.d.Matrix) || [1, 0, 0, 1, 0, 0]).map(get), g.m), dep + 1); break; }
            case 'BI': { const k = code.slice(r.i).search(/[\s]EI[\s]/); r.i = k < 0 ? code.length : r.i + k + 3; break; }
          }
          a = [];
        }
      }
      const c = get(pg.Contents); let code = ''; for (const x of Array.isArray(c) ? c.map(get) : [c]) if (x && x.d) code += await data(x) + '\n';
      await run(code, pg.Resources, base, 0); res.push(out);
    }
    return res;
  }
  // -> [{p, y, c: [{x, e, s}]}] satırlar; aralığı geniş parçalar ayrı hücre olur
  async function lines(buf) {
    const out = [];
    (await items(buf)).forEach((it, p) => {
      const rows = [];
      for (const q of it.sort((a, b) => a.y - b.y || a.x - b.x)) { let r = null; for (let k = rows.length - 1; k >= 0 && k > rows.length - 4; k--) if (Math.abs(rows[k].y - q.y) <= Math.max(1.6, Math.min(rows[k].h, q.h) * .35)) { r = rows[k]; break; } if (r) r.i.push(q); else rows.push({ y: q.y, h: q.h, i: [q] }); }
      for (const r of rows.sort((a, b) => a.y - b.y)) {
        const c = [];
        for (const q of r.i.sort((a, b) => a.x - b.x)) { const l = c[c.length - 1], gap = l ? q.x - l.e : 0; if (l && Math.abs(q.x - l.x) < .6 && q.s === l.s) continue; if (l && gap < Math.max(q.h, 4) * .9) { l.s += (gap > q.h * .16 && !/\s$/.test(l.s) && !/^\s/.test(q.s) ? ' ' : '') + q.s; l.e = Math.max(l.e, q.e); } else c.push({ x: q.x, e: q.e, s: q.s }); }
        for (const q of c) q.s = q.s.replace(/[\s\u00a0]+/g, ' ').trim();
        out.push({ p, y: r.y, c: c.filter(q => q.s) });
      }
    });
    return out;
  }
  root.PdfText = { lines, items };
})(globalThis);
