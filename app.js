// Axis campaign tracker. Content comes from data.js; table state is saved on the device and synced by sync.js.
(() => {
  const D = window.AXIS;
  const KEY = 'axis-v1';
  const APT = [['Physical', ['Strength', 'Dexterity', 'Tolerance']], ['Social', ['Charisma', 'Influence', 'Presence']], ['Mental', ['Perception', 'Intellect', 'Cunning']]];
  const ABIL = ['Move', 'Chat', 'Sense', 'Hit', 'Recall', 'Craft', 'Sneak', 'Manipulate', 'Channel'];
  const LOCK = '<svg aria-hidden="true" viewBox="0 0 24 24"><rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/></svg>';

  // ---- saved state ----
  let S;
  const Sync = window.AxisSync;
  const newId = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
  const save = () => localStorage.setItem(KEY, JSON.stringify(S));
  function load() {
    try { S = JSON.parse(localStorage.getItem(KEY)) || {}; } catch { S = {}; }
    S.hp ||= {}; S.wp ||= {}; S.notes ||= {}; S.session ||= {};
    // Sessions added before syncing existed were kept by number. Give each its own id.
    if (S.extra) {
      S.extra.forEach((s, i) => {
        const id = newId() + i;
        S.session[id] = { title: s.title, status: s.status, date: s.date, at: i };
        if (S.notes['s' + s.n] !== undefined) { S.notes['x' + id] = S.notes['s' + s.n]; delete S.notes['s' + s.n]; }
      });
      delete S.extra; save();
    }
  }
  load();
  // Every synced item has a name like "hp:robert" or "notes:s1".
  const split = k => { const i = k.indexOf(':'); return [k.slice(0, i), k.slice(i + 1)]; };
  const store = {
    get: k => { const [g, id] = split(k); return S[g][id]; },
    set: (k, v) => {
      const [g, id] = split(k);
      const ok = g === 'notes' ? typeof v === 'string' : g === 'session' ? v && typeof v === 'object' : Number.isFinite(v);
      if (ok) { S[g][id] = v; save(); }
    },
    keys: () => ['hp', 'wp', 'notes', 'session'].flatMap(g => Object.keys(S[g]).map(id => g + ':' + id)),
  };
  const put = (k, v) => { store.set(k, v); Sync.touch(k); };
  // Planned sessions from data.js, then the ones added with the button, oldest first.
  function sessions() {
    const base = D.sessions.map(s => ({ ...s, key: 's' + s.n }));
    const last = Math.max(...base.map(s => s.n));
    const added = Object.entries(S.session).sort((a, b) => a[1].at - b[1].at || (a[0] < b[0] ? -1 : 1));
    return [...base, ...added.map(([id, s], i) => ({ ...s, n: last + 1 + i, key: 'x' + id, title: s.title || 'Session ' + (last + 1 + i) }))];
  }

  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const $ = s => document.querySelector(s);
  const view = $('#view');
  let toastT;
  const toast = msg => { const t = $('#toast'); t.textContent = msg; t.classList.add('show'); clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove('show'), 1800); };

  const apt = (c, n) => c.stats[n] ?? 1;
  const maxHp = c => 5 + apt(c, 'Tolerance');
  const MAX_WP = 5;
  const hp = c => Math.min(S.hp[c.id] ?? maxHp(c), maxHp(c));
  const wp = c => Math.min(S.wp[c.id] ?? MAX_WP, MAX_WP);
  const cells = (n, max, cls) => Array.from({ length: max }, (_, i) => `<i class="${i < n ? cls : ''}"></i>`).join('');
  const dots = n => `<span class="dots">${Array.from({ length: 5 }, (_, i) => `<i class="${i < n ? 'on' : ''}"></i>`).join('')}</span>`;
  const list = items => `<ul class="list">${items.map(x => `<li>${esc(x)}</li>`).join('')}</ul>`;
  const val = v => v ? esc(v) : '<span class="none">Not picked</span>';

  // ---- Party ----
  function party() {
    const real = D.party.filter(c => !c.empty && !c.error);
    return `
      <header style="display:flex;flex-direction:column;gap:6px">
        <div class="brand"><span class="plate">AXIS</span><span class="sub" style="letter-spacing:.12em;font-size:12px">FST-99</span></div>
        <h1>Party</h1>
        <p class="sub">4 players · ${real.length} characters so far</p>
      </header>
      ${D.party.map(c => {
        if (c.empty) return `<div class="pc empty"><span class="av">+</span><span class="meta"><b style="color:#c9cbd0">${esc(c.player)}</b><span class="line">Waiting for a backstory</span></span></div>`;
        if (c.error) return `<div class="pc err"><span class="av">ERROR</span><span class="meta"><b>${esc(c.name)}</b><span class="line">Empty body. Not a player.</span></span></div>`;
        return `<a class="pc" href="#pc/${c.id}">
          <span class="av ${c.initials !== '?' ? 'on' : ''}">${esc(c.initials)}</span>
          <span class="meta">
            <span class="top"><b>${esc(c.name)}</b><small>${esc(c.robot)}</small></span>
            <span class="line">${esc(c.player)} · ${esc(c.line)}</span>
            <span class="bar" aria-label="Health ${hp(c)} of ${maxHp(c)}, Willpower ${wp(c)} of ${MAX_WP}">${cells(hp(c), maxHp(c), 'h')}</span>
          </span></a>`;
      }).join('')}
      <a class="linkrow" href="#link"><span>Link devices</span><span class="pill" data-sync>${syncText()}</span></a>
      <p class="sub foot">Updated ${esc(D.updated)}</p>`;
  }

  // ---- Character ----
  let pcTab = 'sheet';
  function pc(id) {
    const c = D.party.find(p => p.id === id);
    if (!c || c.empty || c.error) return party();
    const tab = b => `<button aria-pressed="${pcTab === b[0]}" data-pctab="${b[0]}">${b[1]}</button>`;
    let body = '';
    if (pcTab === 'sheet') {
      body = `
        <section class="card">
          <p class="lbl" style="margin:0">Condition</p>
          <div class="meter"><div class="row"><span>Health</span><b>${hp(c)} / ${maxHp(c)}</b></div><div class="cells">${cells(hp(c), maxHp(c), 'h')}</div></div>
          <div class="meter"><div class="row"><span>Willpower</span><b>${wp(c)} / ${MAX_WP}</b></div><div class="cells">${cells(wp(c), MAX_WP, 'w')}</div></div>
          <div class="btns">
            <button data-act="hp" data-d="-1" aria-label="Take 1 damage">− HP</button>
            <button data-act="hp" data-d="1" aria-label="Heal 1">+ HP</button>
            <button data-act="wp" data-d="-1" aria-label="Spend 1 Willpower">− WP</button>
            <button data-act="wp" data-d="1" aria-label="Regain 1 Willpower">+ WP</button>
          </div>
        </section>
        <section class="card">
          <div class="row2"><p class="lbl" style="margin:0">Stats</p>${Object.keys(c.stats).length ? '' : '<span style="font-size:12px;color:var(--amber)">Creation dots not spent</span>'}</div>
          <div class="stats">${APT.map(([g, ns]) => `<div class="col"><span class="lbl" style="margin:0;font-size:10px">${g}</span>${ns.map(n => `<span>${n}${dots(apt(c, n))}</span>`).join('')}</div>`).join('')}</div>
          <div class="abil">${ABIL.map(n => `<span>${n} ${c.stats[n] ?? 0}</span>`).join('')}</div>
        </section>
        <section class="card">
          <div class="facts">
            <div><span>Speed</span><div>${10 + 10 * apt(c, 'Dexterity')} ft</div></div>
            <div><span>Specializations</span><div>${c.specs.length ? esc(c.specs.join(', ')) : '<span class="none">None yet</span>'}</div></div>
            <div><span>Perk</span><div>${val(c.perk)}</div></div>
            <div><span>Quirk</span><div>${val(c.quirk)}</div></div>
          </div>
        </section>`;
    } else if (pcTab === 'story') {
      body = `
        <section class="card"><div class="facts">${c.facts.map(([k, v]) => `<div class="${k === 'Died by' || k === 'Old job' ? 'wide' : ''}"><span>${k}</span><div>${val(v)}</div></div>`).join('')}</div></section>
        ${c.vibe ? `<section class="card"><p class="lbl" style="margin:0">Vibe</p><p>${esc(c.vibe)}</p></section>` : ''}
        ${c.looks ? `<section class="card"><p class="lbl" style="margin:0">Looks</p><p>${esc(c.looks)}</p></section>` : ''}
        ${c.personality ? `<section class="card"><p class="lbl" style="margin:0">Personality</p><p>${esc(c.personality)}</p></section>` : ''}
        ${c.past.length ? `<section class="card"><p class="lbl" style="margin:0">Past life</p>${list(c.past)}</section>` : ''}
        ${c.threads.length ? `<section class="card"><p class="lbl" style="margin:0">Threads</p>${c.threads.map(([t, s]) => `<div class="row2"><span>${esc(t)}</span><span class="pill amber">${esc(s)}</span></div>`).join('')}</section>` : ''}`;
    } else {
      body = `
        <section class="card"><p class="lbl" style="margin:0">Dio's questions</p>
          <div class="qa">${D.questions.map((q, i) => `<div><b style="font-weight:600">${i + 1}. ${esc(q)}</b><span>${c.answers[i] ? esc(c.answers[i]) : 'Not answered yet'}</span></div>`).join('')}</div>
        </section>
        <section class="card"><p class="lbl" style="margin:0">Still needed</p><p>${esc(c.todo)}</p></section>`;
    }
    return `
      <a class="back" href="#party"><svg aria-hidden="true" viewBox="0 0 24 24"><path d="M15 5l-7 7 7 7"/></svg>Party</a>
      <header class="hero">
        <span class="av ${c.initials !== '?' ? 'on' : ''}">${esc(c.initials)}</span>
        <div style="display:flex;flex-direction:column;gap:4px;min-width:0"><h1 style="font-size:28px">${esc(c.name)}</h1><p class="sub">Player: ${esc(c.player)} · ${esc(c.robot)}</p></div>
      </header>
      <div class="seg">${[['sheet', 'Sheet'], ['story', 'Story'], ['choices', 'Choices']].map(tab).join('')}</div>
      ${body}
      ${c.dm.length ? `<details class="dmbox"><summary>${LOCK}DM notes (${c.dm.length})</summary><div class="in">${list(c.dm)}</div></details>` : ''}`;
  }

  // ---- Lore ----
  let loreGroup = 'All', loreQ = '';
  function loreList() {
    const q = loreQ.trim().toLowerCase();
    const groups = D.lore.filter(g => loreGroup === 'All' || g.group === loreGroup);
    const out = groups.map(g => {
      const items = g.items.filter(([t, b]) => !q || (t + ' ' + b).toLowerCase().includes(q));
      if (!items.length) return '';
      return `<p class="lbl">${esc(g.group)}</p>${items.map(([t, b]) => `<section class="card entry"><h2>${esc(t)}</h2><p>${esc(b)}</p></section>`).join('')}`;
    }).join('');
    return out || '<p class="sub" style="text-align:center;padding:24px 0">Nothing matches.</p>';
  }
  function lore() {
    const groups = ['All', ...D.lore.map(g => g.group)];
    return `
      <h1>Lore</h1>
      <label class="search"><svg aria-hidden="true" viewBox="0 0 24 24"><circle cx="11" cy="11" r="6"/><path d="M20 20l-4.5-4.5"/></svg>
        <input id="q" type="search" placeholder="Search the universe" aria-label="Search the lore" value="${esc(loreQ)}"></label>
      <div class="chips">${groups.map(g => `<button aria-pressed="${g === loreGroup}" data-group="${esc(g)}">${esc(g)}</button>`).join('')}</div>
      <div id="lorelist">${loreList()}</div>`;
  }

  // ---- Campaign ----
  let openSession = null;
  const WIDE = matchMedia('(min-width: 860px)'); // room for every notes box at once
  function campaign() {
    const all = sessions();
    const played = all.filter(s => s.status !== 'Planned').length;
    const threads = D.party.filter(c => c.threads && c.threads.length).flatMap(c => c.threads.map(([t, st]) => [t, c.name, st]));
    return `
      <div class="head">
        <div style="display:flex;flex-direction:column;gap:6px"><h1>Campaign</h1><p class="sub">${played} ${played === 1 ? 'session' : 'sessions'} played</p></div>
        <button class="primary" data-act="newsession">+ Session</button>
      </div>
      ${all.map(s => {
        const k = s.key, notes = S.notes[k] || '';
        const open = WIDE.matches || openSession === k || (openSession === null && s === all[all.length - 1]);
        return `<section class="card session ${s.status === 'Planned' ? 'planned' : ''}">
          <div class="top"><span class="lbl" style="margin:0">Session ${s.n}</span><span class="pill ${s.status === 'Planned' ? 'amber' : ''}">${esc(s.status)}</span></div>
          <h2>${esc(s.title)}</h2>
          <p class="sub">${s.date ? esc(s.date) : 'Date not set'}</p>
          <div class="split ${open && s.beats && s.beats.length ? 'two' : ''}">
          ${s.beats && s.beats.length ? list(s.beats) : ''}
          ${open ? `<label class="f">My notes<textarea data-notes="${k}" placeholder="What happened, who was there, loot, deaths, threads...">${esc(notes)}</textarea></label>`
                 : `<button class="ghost" data-open="${esc(k)}">${notes ? 'Notes' : 'Add notes'}</button>`}
          </div>
        </section>`;
      }).join('')}
      <button class="ghost" data-act="copy">Copy all my notes</button>
      <p class="sub" style="font-size:13px">${Sync.code ? 'Notes stay matched on your linked devices.' : 'Notes save on this device only. <a href="#link">Link your devices</a>'}</p>
      ${threads.length ? `<p class="lbl">Open threads</p><section class="card">${threads.map(([t, who, st]) => `<div class="row2"><span>${esc(t)}</span><span class="sub" style="font-size:12px">${esc(who)}</span></div>`).join('')}</section>` : ''}`;
  }

  // ---- DM ----
  function dm() {
    const pcs = D.party.filter(c => c.dm && c.dm.length);
    return `
      <span class="badge">${LOCK}DM ONLY</span>
      <h1>Secrets</h1>
      ${D.dm.map(s => `<section class="card ${s.title === 'DIO-5' ? 'err' : ''}"><h2>${esc(s.title)}</h2>${list(s.items)}</section>`).join('')}
      <p class="lbl">Characters</p>
      ${pcs.map(c => `<section class="card"><div class="row2"><h2>${esc(c.name === '[Name TBD]' ? c.player + "'s character" : c.name)}</h2><span class="sub" style="font-size:12px">${esc(c.player)}</span></div>${list(c.dm)}</section>`).join('')}`;
  }

  // ---- Link devices ----
  const pretty = c => c.slice(0, 5) + '-' + c.slice(5);
  const syncText = () => !Sync.code ? 'Not linked'
    : Sync.status === 'lost' ? 'Link code not found'
    : Sync.status === 'offline' ? 'Offline. Will sync later'
    : Sync.waiting ? 'Syncing' : 'Linked';
  function linkPage() {
    return `
      <a class="back" href="#party"><svg aria-hidden="true" viewBox="0 0 24 24"><path d="M15 5l-7 7 7 7"/></svg>Party</a>
      <h1>Link devices</h1>
      ${Sync.code ? `
        <section class="card">
          <div class="row2"><p class="lbl" style="margin:0">Your code</p><span class="pill" data-sync>${syncText()}</span></div>
          <p class="code">${esc(pretty(Sync.code))}</p>
          <p>Enter this code in Axis on your other device.</p>
          <button class="primary" data-act="link-copy">Copy code</button>
          <button class="ghost" data-act="link-off">Unlink this device</button>
        </section>` : `
        <section class="card"><h2>First device</h2><p>Make a code, then enter it on your other device.</p><button class="primary" data-act="link-new">Make a code</button></section>
        <form class="card" id="join"><h2>Second device</h2>
          <label class="f">Code<input class="field code" id="code" autocomplete="off" autocapitalize="characters" autocorrect="off" spellcheck="false" maxlength="13" placeholder="ABCDE-FGHJK"></label>
          <button class="ghost">Link</button></form>`}`;
  }
  view.addEventListener('submit', e => {
    e.preventDefault();
    const btn = e.target.querySelector('button'), code = $('#code').value;
    if (code.replace(/[^a-z0-9]/gi, '').length !== 10) { toast('The code has 10 characters'); return; }
    btn.disabled = true;
    Sync.join(code).then(() => { toast('Linked'); render(); }, err => { btn.disabled = false; toast(err.status === 404 ? 'That code was not found' : 'No connection. Try again.'); });
  });

  // ---- router ----
  function render() {
    const h = location.hash.slice(1) || 'party';
    const [page, arg] = h.split('/');
    const tab = page === 'pc' || page === 'link' ? 'party' : page;
    document.querySelectorAll('#tabs a').forEach(a => { if (a.dataset.tab === tab) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current'); });
    document.body.classList.toggle('dm', page === 'dm');
    view.innerHTML = page === 'pc' ? pc(arg) : page === 'lore' ? lore() : page === 'campaign' ? campaign() : page === 'dm' ? dm() : page === 'link' ? linkPage() : party();
    view.dataset.page = page;
  }
  let lastPage = '';
  window.addEventListener('hashchange', () => {
    const p = location.hash.split('/')[0];
    if (p !== lastPage) { pcTab = 'sheet'; window.scrollTo(0, 0); }
    lastPage = p; render();
  });

  view.addEventListener('click', e => {
    const b = e.target.closest('button');
    if (!b) return;
    if (b.dataset.pctab) { pcTab = b.dataset.pctab; render(); return; }
    if (b.dataset.group) { loreGroup = b.dataset.group; render(); return; }
    if (b.dataset.open) { openSession = b.dataset.open; render(); return; }
    const act = b.dataset.act;
    if (act === 'hp' || act === 'wp') {
      const id = location.hash.split('/')[1];
      const c = D.party.find(p => p.id === id);
      const max = act === 'hp' ? maxHp(c) : MAX_WP;
      const cur = act === 'hp' ? hp(c) : wp(c);
      put(act + ':' + id, Math.max(0, Math.min(max, cur + +b.dataset.d)));
      render();
      if (act === 'hp' && S.hp[id] === 0) toast('0 Health: roll Tolerance + Channel');
      if (act === 'wp' && S.wp[id] === 0) toast('0 Willpower: shut down');
    } else if (act === 'newsession') {
      const id = newId();
      put('session:' + id, { title: '', status: 'Played', at: Date.now(), date: new Date().toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' }) });
      openSession = 'x' + id; render();
    } else if (act === 'copy') {
      const text = sessions().filter(s => S.notes[s.key]).map(s => `Session ${s.n}: ${s.title}${s.date ? ' (' + s.date + ')' : ''}\n${S.notes[s.key]}`).join('\n\n');
      if (!text) { toast('No notes yet'); return; }
      (navigator.clipboard ? navigator.clipboard.writeText(text) : Promise.reject()).then(() => toast('Notes copied'), () => toast('Could not copy'));
    } else if (act === 'link-new') {
      b.disabled = true;
      Sync.create().then(render, () => { b.disabled = false; toast('No connection. Try again.'); });
    } else if (act === 'link-copy') {
      (navigator.clipboard ? navigator.clipboard.writeText(pretty(Sync.code)) : Promise.reject()).then(() => toast('Code copied'), () => toast('Could not copy'));
    } else if (act === 'link-off') {
      if (confirm('Unlink this device? Your notes stay on it, but they stop syncing.')) { Sync.unlink(); render(); }
    }
  });
  view.addEventListener('input', e => {
    if (e.target.id === 'q') { loreQ = e.target.value; $('#lorelist').innerHTML = loreList(); }
    if (e.target.dataset.notes) { put('notes:' + e.target.dataset.notes, e.target.value); }
  });

  render();
  lastPage = location.hash.split('/')[0];

  // ---- changes from another device ----
  const typing = () => { const a = document.activeElement; return a && view.contains(a) && /^(TEXTAREA|INPUT)$/.test(a.tagName) ? a : null; };
  Sync.start(store, () => {
    const box = typing();
    if (!box) { const y = window.scrollY; render(); window.scrollTo(0, y); return; }
    // Don't redraw under someone who is typing; just update the box, keeping the cursor where it is.
    const fresh = box.dataset.notes && S.notes[box.dataset.notes];
    if (fresh && fresh !== box.value) { const { selectionStart: a, selectionEnd: z } = box; box.value = fresh; box.setSelectionRange(a, z); }
  }, () => document.querySelectorAll('[data-sync]').forEach(el => { el.textContent = syncText(); }));
  window.addEventListener('storage', e => { if (e.key === KEY) { load(); if (!typing()) render(); } });

  // ---- app updates: an app left open picks up new versions by itself ----
  if ('serviceWorker' in navigator && location.protocol === 'https:') {
    const had = !!navigator.serviceWorker.controller;
    let ready = false;
    const swap = () => { if (ready && !typing()) location.reload(); };
    navigator.serviceWorker.addEventListener('controllerchange', () => { if (had) { ready = true; swap(); } });
    view.addEventListener('focusout', () => setTimeout(swap, 200));
    navigator.serviceWorker.register('sw.js').then(reg => {
      const check = () => { if (!document.hidden) reg.update().catch(() => {}); };
      setInterval(check, 120000);
      document.addEventListener('visibilitychange', check);
    });
  }
})();
