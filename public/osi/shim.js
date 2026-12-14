/* eslint-disable @next/next/no-location-assign-relative-destination */
/* Kummunity: data adapter for the OSI workspace engine.
   Exposes the small `claude.use('db' | 'user')` surface the engine was written against,
   backed by this site's /api routes (session cookie + server-side role checks). */
(function () {
  async function api(path, opts) {
    const r = await fetch('/api/' + path, Object.assign({ credentials: 'same-origin', headers: { 'Content-Type': 'application/json' } }, opts || {}));
    if (r.status === 401) { location.href = '/login?next=/app'; throw new Error('unauthorized'); }
    if (!r.ok) { const e = new Error((await r.json().catch(() => ({}))).error || ('HTTP ' + r.status)); e.code = r.status === 403 ? 'invalid_argument' : 'error'; throw e; }
    return r.json();
  }
  const subs = new Map(); // collection path -> Set of refresh functions
  function snap(entries) { return { docs: entries.map(([id, d]) => ({ id, data: () => d })) }; }
  function loader(path) {
    const p = path.split('/');
    if (path === 'orgs') return async () => (await api('orgs')).map(o => [o.id, o]);
    if (p[0] === 'orgs' && p.length === 3) {
      const id = encodeURIComponent(p[1]);
      if (p[2] === 'log') return async () => (await api('orgs/' + id + '/log')).map((x, i) => [String(i), x]);
      if (p[2] === 'docs' || p[2] === 'forms') return async () => Object.entries(await api('orgs/' + id + '/' + p[2]));
    }
    return null;
  }
  function refresh(path) { (subs.get(path) || []).forEach(f => f()); }
  function query(path) {
    const q = {
      orderBy() { return q; }, limit() { return q; },
      onSnapshot(cb, onErr) {
        const load = loader(path); if (!load) { onErr && onErr(new Error('unsupported')); return () => {}; }
        let alive = true;
        const run = () => load().then(e => { if (alive) cb(snap(e)); }).catch(e => { if (alive && onErr) onErr(e); });
        if (!subs.has(path)) subs.set(path, new Set());
        subs.get(path).add(run); run();
        return () => { alive = false; subs.get(path).delete(run); };
      },
      async add(obj) {
        const p = path.split('/');
        if (p[0] === 'orgs' && p[2] === 'log') {
          await api('orgs/' + encodeURIComponent(p[1]) + '/log', { method: 'POST', body: JSON.stringify({ what: obj.what, label: obj.label, from: obj.from, to: obj.to }) });
          refresh(path); return;
        }
        throw new Error('unsupported');
      }
    };
    return q;
  }
  const db = {
    collection: query,
    doc(path) {
      const p = path.split('/');
      return {
        async set(obj) {
          if (p[0] === 'orgs' && p.length === 4 && (p[2] === 'forms' || p[2] === 'docs')) {
            await api('orgs/' + encodeURIComponent(p[1]) + '/' + p[2] + '/' + encodeURIComponent(p[3]), { method: 'PUT', body: JSON.stringify(obj) });
            refresh(p.slice(0, 3).join('/')); return;
          }
          throw new Error('unsupported');
        },
        async update() { throw new Error('unsupported'); },
        async get() { throw new Error('unsupported'); }
      };
    }
  };
  const user = {
    me: () => api('me'),
    profiles: (ids) => api('profiles', { method: 'POST', body: JSON.stringify({ ids }) }),
    search: async () => []
  };
  // Pick up colleagues' edits: refresh everything when the tab regains focus and every 45 s.
  const all = () => { subs.forEach((set) => { set.forEach(f => f()); }); };
  window.addEventListener('focus', all);
  setInterval(() => { if (!document.hidden) all(); }, 45000);
  window.claude = { use: async (n) => (n === 'db' ? db : n === 'user' ? user : null) };
})();
