/* Telefondaki şifreli kayıt deposu (IndexedDB). Buraya yalnızca şifrelenmiş veri yazılır. */
(function (root) {
  let conn; const subs = new Set(), bc = root.BroadcastChannel ? new BroadcastChannel('hk') : null;
  const connect = () => conn || (conn = new Promise((ok, no) => {
    const r = indexedDB.open('hane-kasasi-kayit', 1);
    r.onupgradeneeded = () => r.result.createObjectStore('docs');
    r.onsuccess = () => { r.result.onclose = r.result.onversionchange = () => { try { r.result.close(); } catch {} conn = null; }; ok(r.result); };
    r.onerror = () => { conn = null; no(r.error); };
  }));
  async function run(mode, fn) {
    const go = async () => { const d = await connect(); return new Promise((ok, no) => { const t = d.transaction('docs', mode, mode === 'readwrite' ? { durability: 'strict' } : {}), q = fn(t.objectStore('docs')); t.oncomplete = () => ok(q && q.result); t.onabort = t.onerror = () => no(t.error); }); };
    try { return await go(); } catch (e) {
      if (e && e.name === 'QuotaExceededError') throw { code: 'quota_exceeded' };
      conn = null; // iOS arka plandan dönünce bağlantıyı kapatabilir: bir kez yeniden bağlan
      try { return await go(); } catch (e2) { throw { code: e2 && e2.name === 'QuotaExceededError' ? 'quota_exceeded' : 'storage' }; }
    }
  }
  const snap = (id, d) => ({ id, exists: !!d, data: () => d, metadata: { fromCache: false } });
  const range = c => IDBKeyRange.bound(c + '/', c + '0', false, true); // '0', '/' işaretinden hemen sonra gelir
  const tell = c => { subs.forEach(s => { if (s.c === c) s.f(); }); };
  if (bc) bc.onmessage = e => tell(e.data);
  const after = p => { const c = p.split('/')[0]; tell(c); if (bc) bc.postMessage(c); };
  root.LocalDB = {
    doc: p => ({
      get: async () => snap(p.split('/')[1], await run('readonly', s => s.get(p))),
      set: async d => { await run('readwrite', s => s.put(d, p)); after(p); },
      delete: async () => { await run('readwrite', s => s.delete(p)); after(p); }
    }),
    // Hepsi ya da hiçbiri: yeni telefona yedek yüklerken yarım kalmaz
    snapshot: () => run('readonly', s => {
      const data = {}, q = s.openCursor();
      q.onsuccess = () => { const c = q.result; if (c) { data[c.key] = c.value; c.continue(); } };
      return { result: data };
    }),
    putAll: async (docs, over = {}) => {
      // add mevcut veriyi ezmez. Çakışmada işlemin tamamı iptal edilir. over: bilerek yenilenen kayıtlar
      await run('readwrite', s => { for (const p in docs) s.add(docs[p], p); for (const p in over) s.put(over[p], p); });
      for (const c of new Set([...Object.keys(docs), ...Object.keys(over)].map(p => p.split('/')[0]))) after(c + '/');
    },
    removeAll: async paths => {
      await run('readwrite', s => { for (const p of paths) s.delete(p); });
      for (const c of new Set(paths.map(p => p.split('/')[0]))) after(c + '/');
    },
    collection: c => ({
      onSnapshot(next, fail) {
        let dead = false, n = 0;
        const s = { c, f: async () => { const my = ++n; try { const out = []; await run('readonly', st => { const q = st.openCursor(range(c)); q.onsuccess = () => { const k = q.result; if (k) { out.push(snap(k.key.split('/')[1], k.value)); k.continue(); } }; }); if (!dead && my === n) next({ docs: out, metadata: { fromCache: false } }); } catch (e) { if (!dead) fail(e); } } };
        subs.add(s); s.f(); return () => { dead = true; subs.delete(s); };
      }
    })
  };
})(globalThis);
