// Axis campaign tracker. Content comes from data.js; table state is saved on this phone.
(() => {
  const D = window.AXIS;
  const KEY = 'axis-v1';
  const APT = [['Physical', ['Strength', 'Dexterity', 'Tolerance']], ['Social', ['Charisma', 'Influence', 'Presence']], ['Mental', ['Perception', 'Intellect', 'Cunning']]];
  const ABIL = ['Move', 'Chat', 'Sense', 'Hit', 'Recall', 'Craft', 'Sneak', 'Manipulate', 'Channel'];
  const LOCK = '<svg aria-hidden="true" viewBox="0 0 24 24"><rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/></svg>';

  // ---- saved state (this phone only) ----
  let S;
  try { S = JSON.parse(localStorage.getItem(KEY)) || {}; } catch { S = {}; }
  S.hp ||= {}; S.wp ||= {}; S.notes ||= {}; S.extra ||= [];
  const save = () => localStorage.setItem(KEY, JSON.stringify(S));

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
        <div class="brand"><span class="plate">AXIS</span><span class="sub" style="letter-spacing:.12em;font-size:12px">FST 99</span></div>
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
      <p class="sub" style="text-align:center;font-size:12px;margin-top:8px">Updated ${esc(D.updated)}</p>`;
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
      <div id="lorelist" style="display:flex;flex-direction:column;gap:14px">${loreList()}</div>`;
  }

  // ---- Campaign ----
  let openSession = null;
  function campaign() {
    const all = [...D.sessions, ...S.extra];
    const played = all.filter(s => s.status !== 'Planned').length;
    const threads = D.party.filter(c => c.threads && c.threads.length).flatMap(c => c.threads.map(([t, st]) => [t, c.name, st]));
    return `
      <div class="head">
        <div style="display:flex;flex-direction:column;gap:6px"><h1>Campaign</h1><p class="sub">${played} sessions played</p></div>
        <button class="primary" data-act="newsession">+ Session</button>
      </div>
      ${all.map(s => {
        const k = 's' + s.n, notes = S.notes[k] || '';
        const open = openSession === s.n || (openSession === null && s === all[all.length - 1]);
        return `<section class="card session ${s.status === 'Planned' ? 'planned' : ''}">
          <div class="top"><span class="lbl" style="margin:0">Session ${s.n}</span><span class="pill ${s.status === 'Planned' ? 'amber' : ''}">${esc(s.status)}</span></div>
          <h2>${esc(s.title)}</h2>
          <p class="sub">${s.date ? esc(s.date) : 'Date not set'}</p>
          ${s.beats && s.beats.length ? list(s.beats) : ''}
          ${open ? `<label class="f">My notes<textarea data-notes="${k}" placeholder="What happened, who was there, loot, deaths, threads...">${esc(notes)}</textarea></label>`
                 : `<button class="ghost" data-open="${s.n}">${notes ? 'Notes' : 'Add notes'}</button>`}
        </section>`;
      }).join('')}
      <button class="ghost" data-act="copy">Copy all my notes</button>
      <p class="sub" style="font-size:13px">Notes save on this phone only. Copy them and send them to Claude to add them to the campaign for good.</p>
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

  // ---- router ----
  function render() {
    const h = location.hash.slice(1) || 'party';
    const [page, arg] = h.split('/');
    const tab = page === 'pc' ? 'party' : page;
    document.querySelectorAll('#tabs a').forEach(a => { if (a.dataset.tab === tab) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current'); });
    document.body.classList.toggle('dm', page === 'dm');
    view.innerHTML = page === 'pc' ? pc(arg) : page === 'lore' ? lore() : page === 'campaign' ? campaign() : page === 'dm' ? dm() : party();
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
    if (b.dataset.open) { openSession = +b.dataset.open; render(); return; }
    const act = b.dataset.act;
    if (act === 'hp' || act === 'wp') {
      const id = location.hash.split('/')[1];
      const c = D.party.find(p => p.id === id);
      const max = act === 'hp' ? maxHp(c) : MAX_WP;
      const cur = act === 'hp' ? hp(c) : wp(c);
      S[act][id] = Math.max(0, Math.min(max, cur + +b.dataset.d));
      save(); render();
      if (act === 'hp' && S.hp[id] === 0) toast('0 Health: roll Tolerance + Channel');
      if (act === 'wp' && S.wp[id] === 0) toast('0 Willpower: shut down');
    } else if (act === 'newsession') {
      const all = [...D.sessions, ...S.extra];
      const n = Math.max(...all.map(s => s.n)) + 1;
      S.extra.push({ n, title: 'Session ' + n, status: 'Played', date: new Date().toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' }) });
      openSession = n; save(); render();
    } else if (act === 'copy') {
      const all = [...D.sessions, ...S.extra];
      const text = all.filter(s => S.notes['s' + s.n]).map(s => `Session ${s.n}: ${s.title}${s.date ? ' (' + s.date + ')' : ''}\n${S.notes['s' + s.n]}`).join('\n\n');
      if (!text) { toast('No notes yet'); return; }
      (navigator.clipboard ? navigator.clipboard.writeText(text) : Promise.reject()).then(() => toast('Notes copied'), () => toast('Could not copy'));
    }
  });
  view.addEventListener('input', e => {
    if (e.target.id === 'q') { loreQ = e.target.value; $('#lorelist').innerHTML = loreList(); }
    if (e.target.dataset.notes) { S.notes[e.target.dataset.notes] = e.target.value; save(); }
  });

  render();
  lastPage = location.hash.split('/')[0];

  if ('serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('sw.js');
})();
