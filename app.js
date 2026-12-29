// Axis: the DM's live tool. Starting content comes from data.js, entries.js, scripts.js, and classes.js.
// Everything the DM writes is saved on the device and synced by sync.js.
(() => {
  const D = window.AXIS, CLASSES = window.AXIS_CLASSES || [], Sync = window.AxisSync;
  const KEY = 'axis-v1';
  const APT = [['Physical', ['Strength', 'Dexterity', 'Tolerance']], ['Social', ['Charisma', 'Influence', 'Presence']], ['Mental', ['Perception', 'Intellect', 'Cunning']]];
  const ABIL = ['Move', 'Chat', 'Sense', 'Hit', 'Recall', 'Craft', 'Sneak', 'Manipulate', 'Channel'];
  const TYPES = { story: 'Story', players: 'Players', dm: 'DM note', scene: 'Scene' };
  const HINT = { story: 'What you read out loud...', players: 'What the players do...', dm: 'Only for you...', scene: 'Scene name' };
  const GROUPS = ['NPCs', 'Races', 'Places', 'Factions', 'Setting', 'Classes', 'Rules'];
  const DOCKED = matchMedia('(min-width: 1180px)'); // room for the side panel next to the script
  const svg = d => `<svg aria-hidden="true" viewBox="0 0 24 24">${d}</svg>`;
  const LOCK = svg('<rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>');
  const LEFT = svg('<path d="M15 5l-7 7 7 7"/>'), GLASS = svg('<circle cx="11" cy="11" r="6"/><path d="M20 20l-4.5-4.5"/>');
  const UP = svg('<path d="M6 14l6-6 6 6"/>'), DOWN = svg('<path d="M6 10l6 6 6-6"/>'), BIN = svg('<path d="M5 7h14M10 7V5h4v2M7 7l1 12h8l1-12"/>');

  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const view = $('#view'), panel = $('#panel'), card = $('#card');
  const newId = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
  let toastT, undoFn;
  function toast(msg, undo) {
    const t = $('#toast');
    t.innerHTML = esc(msg) + (undo ? '<button data-act="undo">Undo</button>' : '');
    undoFn = undo; t.classList.add('show'); t.classList.toggle('act', !!undo);
    clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove('show', 'act'), undo ? 6000 : 1800);
  }

  // ---------- saved state ----------
  // Every synced item has a name like "hp:robert", "block:s1-02", or "entry:abc". null means deleted.
  const isStr = v => typeof v === 'string', isObj = v => v === null || (typeof v === 'object' && !Array.isArray(v));
  const KINDS = { hp: Number.isFinite, wp: Number.isFinite, notes: isStr, note: isStr, answer: isStr, session: isObj, block: isObj, entry: isObj, sug: isObj, timer: isObj, show: isObj, play: isObj, look: isObj };
  let S;
  const save = () => localStorage.setItem(KEY, JSON.stringify(S));
  function load() {
    try { S = JSON.parse(localStorage.getItem(KEY)) || {}; } catch { S = {}; }
    for (const g in KINDS) S[g] ||= {};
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
  const split = k => { const i = k.indexOf(':'); return [k.slice(0, i), k.slice(i + 1)]; };
  const store = {
    get: k => { const [g, id] = split(k); return S[g]?.[id]; },
    set: (k, v) => { const [g, id] = split(k); if (KINDS[g]?.(v)) { S[g][id] = v; save(); } },
    keys: () => Object.keys(KINDS).flatMap(g => Object.keys(S[g]).map(id => g + ':' + id)),
  };
  const put = (k, v) => { store.set(k, v); Sync.touch(k); if (k.startsWith('entry:')) IDX = null; };

  // Starting content, used until the DM changes it.
  const START = {};
  for (const [s, bs] of Object.entries(D.scripts)) bs.forEach((b, i) => { START['block:' + b.id] = { s, type: b.type, text: b.text, at: (i + 1) * 1000 }; });
  for (const g of D.suggest) START['sug:' + g.id] = { s: g.s, after: g.after, as: g.as, text: g.text };
  for (const c of D.party) (c.answers || []).forEach((a, i) => { if (a) START[`answer:${c.id}-${i + 1}`] = a; });
  const eff = k => store.get(k) ?? (store.get(k) === null ? null : START[k]);
  const all = kind => [...new Set([...Object.keys(START).filter(k => k.startsWith(kind + ':')).map(k => split(k)[1]), ...Object.keys(S[kind])])]
    .map(id => { const v = eff(kind + ':' + id); return v && { ...v, id }; }).filter(Boolean);
  const byAt = (a, b) => a.at - b.at || (a.id < b.id ? -1 : 1);
  const blocksOf = key => all('block').filter(b => b.s === key).sort(byAt);

  function sessions() {
    const base = D.sessions.map(s => ({ ...s, ...S.session['s' + s.n], n: s.n, key: 's' + s.n, sid: 's' + s.n }));
    const taken = new Set(base.map(s => s.key)), last = Math.max(...base.map(s => s.n));
    const added = Object.entries(S.session).filter(([id, s]) => s && !taken.has(id)).map(([id, s]) => ({ ...s, id })).sort(byAt);
    return [...base, ...added.map((s, i) => ({ ...s, n: last + 1 + i, key: 'x' + s.id, sid: s.id }))].map(s => ({ ...s, label: s.label || 'Session ' + (s.n - 1), title: s.title || '' })); // the ship is Session 0, so the numbers people see sit one below the ones in the keys
  }
  const putSession = (s, change) => put('session:' + s.sid, { title: s.title, status: s.status, date: s.date || null, at: s.at ?? s.n, ...change });

  // ---------- party numbers ----------
  const real = c => !c.empty && !c.error;
  const apt = (c, n) => c.stats[n] ?? 1;
  const maxHp = c => 5 + apt(c, 'Tolerance'), MAX_WP = 5;
  const hp = c => Math.min(S.hp[c.id] ?? maxHp(c), maxHp(c)), wp = c => Math.min(S.wp[c.id] ?? MAX_WP, MAX_WP);
  const called = c => c.name.startsWith('[') ? c.player : c.name.split(' ')[0];
  const fullName = c => c.name.startsWith('[') ? c.player + "'s character" : c.name;
  const cells = (n, max, cls) => Array.from({ length: max }, (_, i) => `<i class="${i < n ? cls : ''}"></i>`).join('');
  const dots = n => `<span class="dots">${cells(n, 5, 'on')}</span>`;

  // ---------- pages and name links ----------
  const EVERYDAY = /^(will|art|may|mark|hope|grace|faith|rose|sky|ash|bill|rob|pat|jack|drew|chase|hunter|guard|captain|doc|ace|max|gene|dawn|ray|clay|cliff|rock|storm|king|queen)$/i;
  let IDX;
  const norm = s => s.replace(/[\u2018\u2019]/g, "'");
  function idx() {
    if (IDX) return IDX;
    const own = Object.entries(S.entry).filter(([, e]) => e).map(([id, e]) => ({ ...e, id: 'my-' + id, own: 'entry:' + id, name: e.name || 'No name yet', alias: (e.alias || '').split(',').map(a => a.trim()).filter(Boolean), nolink: !e.name }));
    const pcs = D.party.filter(real).map(c => ({ id: 'pc-' + c.id, name: fullName(c), alias: c.alias || [], group: 'Party', short: `Player: ${c.player}. ${c.line}.`, text: '', pc: c }));
    const list = [...D.entries, ...CLASSES, ...pcs, ...own], names = new Map();
    for (const e of list) if (!e.nolink) for (const n of [e.name, ...e.alias]) {
      const t = norm(n).trim(), k = t.toLowerCase();
      if (t.length > 1 && !names.has(k)) names.set(k, { id: e.id, exact: e.cs || EVERYDAY.test(t) ? t : '' });
    }
    const alts = [...names.keys()].sort((a, b) => b.length - a.length).map(n => n.replace(/[.*+?^${}()|[\]\\/]/g, '\\$&'));
    IDX = { list, names, byId: new Map(list.map(e => [e.id, e])), re: new RegExp(`(${alts.join('|')})(?![\\p{L}\\p{N}]|-[\\d[])`, 'giu') };
    return IDX;
  }
  const entry = id => idx().byId.get(id);
  function finds(text) {
    const { re, names } = idx(), out = [], t = norm(text || ''); let m; re.lastIndex = 0;
    while ((m = re.exec(t))) {
      if (m.index && /[\p{L}\p{N}]/u.test(t[m.index - 1])) { re.lastIndex = m.index + 1; continue; } // the middle of a longer word. Older iPads can't check this inside the pattern
      const n = names.get(m[1].toLowerCase());
      if (n && (!n.exact || n.exact === m[1])) out.push({ i: m.index, len: m[1].length, id: n.id });
    }
    return out;
  }
  // Wraps every known name in a piece of text. The text itself is always escaped.
  function wrap(text, tag, skip) {
    let out = '', at = 0;
    for (const f of finds(text)) {
      if (f.id === skip) continue;
      out += esc(text.slice(at, f.i)) + tag(f.id, esc(text.slice(f.i, f.i + f.len))); at = f.i + f.len;
    }
    return out + esc(text.slice(at));
  }
  const href = id => id.startsWith('pc-') ? '#pc/' + id.slice(3) : '#e/' + id;
  const link = (text, skip) => wrap(text, (id, t) => `<a class="nm" data-e="${esc(id)}" href="${href(esc(id))}">${t}</a>`, skip);
  const bold = h => h.replace(/\*\*(.+?)\*\*/g, '<b>$1</b>');
  const list = (items, skip) => `<ul class="list">${items.map(x => `<li><span>${bold(link(x, skip))}</span></li>`).join('')}</ul>`;
  function rich(text, skip) {
    let out = '', items = [];
    const flush = () => { if (items.length) out += list(items, skip); items = []; };
    for (const l of (text || '').split('\n')) {
      const m = l.match(/^\s*[-•]\s+(.*)/);
      if (m) { items.push(m[1]); continue; }
      flush();
      if (l.startsWith('## ')) out += `<h3>${link(l.slice(3), skip)}</h3>`; else if (l.trim()) out += `<p>${bold(link(l, skip))}</p>`;
    }
    flush(); return out;
  }
  const val = v => v ? link(v) : '<span class="none">Not picked</span>';

  // ---------- writing boxes: a plain text box with name links drawn behind the words ----------
  const read = (k, f) => { const v = eff(k); return (f ? v?.[f] : v) ?? ''; };
  const ed = (k, f, ph, cls = '') => `<div class="ed ${cls}"><div class="under" aria-hidden="true"></div><textarea data-k="${esc(k)}" ${f ? `data-f="${f}"` : ''} placeholder="${esc(ph)}" aria-label="${esc(ph.replace(/\.+$/, ''))}" rows="1">\n${esc(read(k, f))}</textarea></div>`;
  function paint(ta) {
    const under = ta.previousElementSibling;
    if (under) under.innerHTML = (ta.value ? wrap(ta.value, (id, t) => `<mark data-e="${esc(id)}">${t}</mark>`, ta.closest('[data-self]')?.dataset.self) : esc(ta.placeholder)) + '\u200b';
  }
  const paintAll = (root = document) => $$('.ed textarea', root).forEach(paint);
  function fill(el) { // bring one box up to date without moving the cursor
    const v = String(read(el.dataset.k, el.dataset.f));
    if (el.value === v) return;
    const on = document.activeElement === el && el.setSelectionRange && el.tagName !== 'SELECT', a = el.selectionStart, z = el.selectionEnd;
    el.value = v; if (on) el.setSelectionRange(a, z);
    if (el.tagName === 'TEXTAREA') paint(el);
  }
  // Which linked name, if any, is under this point of a writing box?
  function nameAt(ta, x, y) {
    const under = ta.previousElementSibling;
    if (under) for (const m of under.querySelectorAll('mark')) for (const r of m.getClientRects()) if (x >= r.left && x <= r.right && y >= r.top - 2 && y <= r.bottom + 2) return { id: m.dataset.e, rect: r };
    return null;
  }

  // The picture beside a page. Races the mirrors can draw get their real portrait, one at a time so typing stays smooth.
  const ART = window.AXIS_ART, em = e => ART.emblem(e, n => play.G[n], e.pc && worn(e.pc)), faces = {}; let faceT = 0;
  // Which robot a player is, and how they look: their past self, or their second form while they're shifted into it. Until there's a face, a plain robot.
  // Kept as one item, play:dio, like { robert: 1 }. The server already accepts that name.
  // data.js can give a character their number (dio). Whatever is tapped here wins, and 0 means cleared.
  const dios = () => { const m = { ...store.get('play:dio') }, used = Object.values(m); for (const c of D.party) if (c.dio && !(c.id in m) && !used.includes(c.dio)) m[c.id] = c.dio; return m; };
  const dioOf = c => dios()[c.id] || 0, robotOf = c => dioOf(c) ? 'DIO-' + dioOf(c) : 'DIO-?';
  const formOf = c => { const n = dioOf(c); return n ? play.wornLook(play.state('s1'), n) : null; }, shifted = c => !!formOf(c) && !!play.state('s1').shift[dioOf(c)], lookOf = c => c.error ? null : shifted(c) ? formOf(c) : play.pastSelf(c, dioOf(c));
  const worn = c => { const l = lookOf(c); return l ? faces[l.id] || '' : ''; };
  const avatar = c => `<span class="av pic9 ${worn(c) ? 'has9' : ''}" data-dio="${c.id}">${worn(c) || AXIS_ROBOT('#59d0ff')}</span>`;
  function addFaces() {
    clearTimeout(faceT); const L = window.AXIS_LOOKS, ST = window.AXIS_SCULPT, pcOf = e => D.party.find(c => c.id === e.dataset.dio);
    const el = $$('[data-dio]:not(.has9), .em9[data-race]:not(.has9)').find(e => e.offsetParent && (e.dataset.race || lookOf(pcOf(e)))); if (!el) return;
    const r = el.dataset.race, l = r ? L.star(r) : lookOf(pcOf(el)), k = r || l.id, same = r ? `.em9[data-race="${r}"]` : `[data-dio="${el.dataset.dio}"]`;
    const show = () => { if (play.on) return; faces[k] ||= L.portrait(l, 260); $$(same).forEach(e => { e.innerHTML = faces[k]; e.classList.add('has9'); }); addFaces(); };
    if (faces[k]) show(); else ST.whenReady(l.race, () => { clearTimeout(faceT); faceT = setTimeout(show, 30); });
  }

  // Which version this page is running, read from the name of the saved copy (axis-v37).
  let runVer = 0;
  const verText = () => runVer ? ' · Version ' + runVer : '', verOf = t => +(/axis-v(\d+)/.exec(t)?.[1] || 0);
  const savedVer = async () => window.caches ? Math.max(0, ...(await caches.keys()).map(verOf)) : 0;

  // ---------- Party ----------
  function party() {
    return `
      <header class="top9">${ART.banner()}
        <div class="brand"><span class="plate">AXIS</span></div>
        <div class="stack"><h1>Party</h1><p class="sub">4 players · ${D.party.filter(real).length} characters so far</p></div>
      </header>
      ${D.party.map(c => {
        if (c.empty) return `<div class="pc empty"><span class="av">+</span><span class="meta"><b style="color:#c9cbd0">${esc(c.player)}</b><span class="line">Waiting for a backstory</span></span></div>`;
        if (c.error) return `<a class="pc err" href="#e/dio5"><span class="av pic9">${ART.broken5()}</span><span class="meta"><b>${esc(c.name)}</b><span class="line">Empty body. Not a player.</span></span></a>`;
        return `<a class="pc" href="#pc/${c.id}">
          ${avatar(c)}
          <span class="meta">
            <span class="top"><b>${esc(c.name)}</b><small>${esc(robotOf(c))}</small></span>
            <span class="line">${esc(c.player)} · ${esc(c.line)}</span>
            <span class="bar" aria-label="Health ${hp(c)} of ${maxHp(c)}, Willpower ${wp(c)} of ${MAX_WP}">${cells(hp(c), maxHp(c), 'h')}</span>
          </span></a>`;
      }).join('')}
      <a class="linkrow" href="#link"><span>Link devices</span><span class="pill" data-sync>${syncText()}</span></a>
      <p class="sub foot">Updated ${esc(D.updated)}<span data-ver>${verText()}</span></p>`;
  }

  // ---------- Character ----------
  let pcTab = 'sheet';
  const hpButtons = c => ['hp', 'wp'].map(a => [-1, 1].map(d => `<button data-act="${a}" data-id="${c.id}" data-d="${d}" aria-label="${a === 'hp' ? (d < 0 ? 'Take 1 damage' : 'Heal 1') : (d < 0 ? 'Spend 1 Willpower' : 'Regain 1 Willpower')}">${d < 0 ? '−' : '+'} ${a.toUpperCase()}</button>`).join('')).join('');
  const meters = c => `
    <div class="meter"><div class="row"><span>Health</span><b>${hp(c)} / ${maxHp(c)}</b></div><div class="cells">${cells(hp(c), maxHp(c), 'h')}</div></div>
    <div class="meter"><div class="row"><span>Willpower</span><b>${wp(c)} / ${MAX_WP}</b></div><div class="cells">${cells(wp(c), MAX_WP, 'w')}</div></div>
    <div class="btns">${hpButtons(c)}</div>`;
  const box = (title, html) => `<section class="card">${title ? `<p class="lbl flat">${title}</p>` : ''}${html}</section>`;
  const facts = c => `<div class="facts">${c.facts.map(([k, v]) => `<div class="${k === 'Died by' || k === 'Old job' ? 'wide' : ''}"><span>${k}</span><div>${val(v)}</div></div>`).join('')}</div>`;
  const secrets = (items, skip) => items?.length ? `<details class="dmbox" ${localStorage.getItem('axis-dm-open') === '0' ? '' : 'open'}><summary>${LOCK}DM only</summary><div class="in">${list(items, skip)}</div></details>` : '';
  const story = c => `${c.vibe ? box('Vibe', `<p>${link(c.vibe)}</p>`) : ''}${c.looks ? box('Looks', `<p>${link(c.looks)}</p>`) : ''}${c.personality ? box('Personality', `<p>${link(c.personality)}</p>`) : ''}${c.past.length ? box('Past life', list(c.past, 'pc-' + c.id)) : ''}`;
  function pc(id) {
    const c = D.party.find(p => p.id === id);
    if (!c || !real(c)) return party();
    let body = '';
    if (pcTab === 'sheet') {
      body = box('Condition', meters(c)) + `
        <section class="card">
          <div class="row2"><p class="lbl flat">Stats</p>${Object.keys(c.stats).length ? '' : '<span style="font-size:12px;color:var(--amber)">Creation dots not spent</span>'}</div>
          <div class="stats">${APT.map(([g, ns]) => `<div class="col"><span class="lbl flat" style="font-size:10px">${g}</span>${ns.map(n => `<span>${n}${dots(apt(c, n))}</span>`).join('')}</div>`).join('')}</div>
          <div class="abil">${ABIL.map(n => `<span>${n} ${c.stats[n] ?? 0}</span>`).join('')}</div>
        </section>` + box('', `<div class="facts">
            <div><span>Speed</span><div>${10 + 10 * apt(c, 'Dexterity')} ft</div></div>
            <div><span>Specializations</span><div>${c.specs.length ? esc(c.specs.join(', ')) : '<span class="none">None yet</span>'}</div></div>
            <div><span>Perk</span><div>${val(c.perk)}</div></div>
            <div><span>Quirk</span><div>${val(c.quirk)}</div></div>
          </div>`);
    } else if (pcTab === 'story') {
      body = box('', facts(c)) + story(c) + (c.threads.length ? box('Threads', c.threads.map(([t, s]) => `<div class="row2"><span>${link(t)}</span><span class="pill amber">${esc(s)}</span></div>`).join('')) : '');
    } else {
      body = box("Dio's questions", `<div class="qa">${D.questions.map((q, i) => `<div><b>${i + 1}. ${esc(q)}</b>${ed(`answer:${c.id}-${i + 1}`, '', 'Their answer, and the dot you gave', 'boxed')}</div>`).join('')}</div>`) + box('Still needed', `<p>${esc(c.todo)}</p>`);
    }
    return `
      <a class="back" href="#party" data-back>${LEFT}Back</a>
      <header class="hero scene9">${ART.spark(9)}
        ${avatar(c)}
        <div class="stack"><h1>${esc(c.name)}</h1><p class="sub">Player: ${esc(c.player)} · ${esc(robotOf(c))}</p></div>
      </header>
      <div class="dio9" role="group" aria-label="Robot">${[1, 2, 3, 4].map(n => `<button data-act="dio" data-id="${c.id}" data-n="${n}" aria-pressed="${dioOf(c) === n}">DIO-${n}</button>`).join('')}</div>${formOf(c) ? `<div class="dio9 two9" role="group" aria-label="Form">${[[0, 'Past self'], [1, formOf(c).name || 'Second form']].map(([v, t]) => `<button data-act="shift" data-n="${dioOf(c)}" data-v="${v || ''}" aria-pressed="${shifted(c) === !!v}">${esc(t)}</button>`).join('')}</div>` : ''}
      <div class="seg">${[['sheet', 'Sheet'], ['story', 'Story'], ['choices', 'Choices']].map(b => `<button aria-pressed="${pcTab === b[0]}" data-pctab="${b[0]}">${b[1]}</button>`).join('')}</div>
      ${body}${secrets(c.dm, 'pc-' + c.id)}${more('pc-' + c.id)}`;
  }

  // ---------- Pages (NPCs, lore, classes, and the DM's own) ----------
  function mentions(id) {
    const out = [];
    for (const s of sessions()) {
      let scene = '', seen = '';
      for (const b of blocksOf(s.key)) {
        if (b.type === 'scene') scene = b.text;
        if (scene + s.key !== seen && finds(b.text).some(f => f.id === id)) { out.push({ s, scene, b }); seen = scene + s.key; }
      }
    }
    return out;
  }
  const chips = es => `<div class="names">${es.map(e => `<a class="chip" data-e="${esc(e.id)}" href="${href(esc(e.id))}">${esc(e.pc ? called(e.pc) : e.name)}</a>`).join('')}</div>`;
  function more(id) {
    const ms = mentions(id), me = entry(id);
    const linked = idx().list.filter(e => e.id !== id && [e.text, ...(Array.isArray(e.dm) ? e.dm : [e.dm]), ...(e.pc ? [...e.pc.past, ...e.pc.dm] : [])].some(t => finds(t).some(f => f.id === id)));
    return `${me?.own ? '' : `<section class="card"><p class="lbl flat">My notes</p>${ed('note:' + id, '', 'Add your own notes', 'boxed')}</section>`}
      ${ms.length ? box('In the script', ms.map(m => `<a class="mention" href="#session/${esc(m.s.key)}" data-goto="${esc(m.b.id)}"><b>${m.s.label}</b>${m.scene ? ' · ' + esc(m.scene) : ''}</a>`).join('')) : ''}
      ${linked.length ? box('Linked pages', chips(linked.slice(0, 14))) : ''}`;
  }
  function pageBody(id) {
    const e = entry(id);
    if (!e) return '<p class="sub">This page was deleted.</p>';
    if (e.pc) return `<header class="hero9">${em(e)}<div class="stack"><h2 class="ttl9">${esc(e.name)}</h2><p class="sub">Player: ${esc(e.pc.player)}</p></div></header>${box('', meters(e.pc))}${box('', facts(e.pc))}${story(e.pc)}${secrets(e.pc.dm, id)}<a class="ghost btnlink" href="#pc/${e.pc.id}">Full sheet</a>${more(id)}`;
    if (e.own) return `<div class="stack own" data-self="${esc(id)}">
        <label class="f">Name<input class="field name" data-k="${esc(e.own)}" data-f="name" value="${esc(read(e.own, 'name'))}" placeholder="Name"></label>
        <div class="two"><label class="f">Kind<select class="field" data-k="${esc(e.own)}" data-f="group">${GROUPS.map(g => `<option ${g === e.group ? 'selected' : ''}>${g}</option>`).join('')}</select></label>
        <label class="f">Also called<input class="field" data-k="${esc(e.own)}" data-f="alias" value="${esc(read(e.own, 'alias'))}" placeholder="Nickname, title"></label></div>
        <div class="f">Quick look${ed(e.own, 'short', 'One line, shown on hover', 'boxed')}</div>
        <div class="f">Page${ed(e.own, 'text', 'Everything else', 'boxed tall')}</div>
        <div class="f red">DM only${ed(e.own, 'dm', 'Secrets', 'boxed dmed')}</div></div>
      ${more(id)}<button class="ghost danger" data-act="del-entry" data-id="${esc(e.own)}">Delete page</button>`;
    return `<header class="hero9" style="--t:${ART.TINT[e.group] || '#a7a9ae'}">${em(e)}<div class="stack"><span class="kind9">${esc(e.group)}</span><h2 class="ttl9">${esc(e.name)}</h2></div></header>
      <section class="card">${rich(e.text || e.short, id)}</section>${secrets(e.dm, id)}${more(id)}`;
  }
  const page = id => `<a class="back" href="#lore" data-back>${LEFT}Back</a>${pageBody(id)}`;
  function newEntry(name, group = 'NPCs') {
    const id = newId();
    put('entry:' + id, { name, alias: '', group, short: '', text: '', dm: '' });
    paintAll(); return 'my-' + id;
  }

  // ---------- Lore ----------
  let loreGroup = 'All', loreQ = '';
  function search(q) {
    q = norm(q.trim().toLowerCase());
    const score = e => {
      const ns = [e.name, ...e.alias].map(n => norm(n).toLowerCase());
      if (ns.some(n => n.replace(/^the /, '').startsWith(q) || n.startsWith(q))) return 0;
      if (ns.some(n => n.includes(q))) return 1;
      return norm(`${e.short} ${e.text}`).toLowerCase().includes(q) ? 2 : 9;
    };
    return idx().list.map(e => [score(e), e]).filter(x => x[0] < 9).sort((a, b) => a[0] - b[0]).map(x => x[1]);
  }
  function loreList() {
    const hits = (loreQ.trim() ? search(loreQ) : idx().list).filter(e => !e.pc || loreQ.trim());
    const out = ['Party', ...GROUPS].filter(g => loreGroup === 'All' || g === loreGroup).map(g => {
      const items = hits.filter(e => e.group === g);
      return items.length ? `<p class="lbl">${g}</p>${items.map(e => `<a class="card entry" href="${href(esc(e.id))}">${em(e)}<span class="txt9"><h2>${esc(e.name)}</h2><p>${esc(e.short || 'No quick look yet')}</p></span></a>`).join('')}` : '';
    }).join('');
    return out || '<p class="sub" style="text-align:center;padding:24px 0">Nothing matches.</p>';
  }
  const lore = () => `
      <div class="head"><h1>Lore</h1><button class="primary" data-act="new-entry">+ Page</button></div>
      <label class="search">${GLASS}<input id="q" type="search" placeholder="Search the universe" aria-label="Search the lore" value="${esc(loreQ)}"></label>
      <div class="chips">${['All', ...GROUPS].map(g => `<button aria-pressed="${g === loreGroup}" data-group="${g}">${g}</button>`).join('')}</div>
      <div id="lorelist">${loreList()}</div>`;

  // ---------- Campaign ----------
  const nice = d => { if (!d) return ''; const t = new Date(/^\d{4}-\d\d-\d\d$/.test(d) ? d + 'T12:00' : d); return isNaN(t) ? d : t.toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' }); };
  const iso = d => { if (!d) return ''; if (/^\d{4}-\d\d-\d\d$/.test(d)) return d; const t = new Date(d); return isNaN(t) ? '' : `${t.getFullYear()}-${String(t.getMonth() + 1).padStart(2, '0')}-${String(t.getDate()).padStart(2, '0')}`; };
  function campaign() {
    const ss = sessions(), played = ss.filter(s => s.status !== 'Planned').length;
    const threads = D.party.filter(c => c.threads?.length).flatMap(c => c.threads.map(([t]) => [t, c]));
    return `
      <div class="head"><div class="stack"><h1>Campaign</h1><p class="sub">${played} ${played === 1 ? 'session' : 'sessions'} played</p></div><button class="primary" data-act="newsession">+ Session</button></div>
      ${ss.map(s => {
        const bs = blocksOf(s.key), scenes = bs.filter(b => b.type === 'scene' && b.text.trim()), sugs = openSugs(s.key).length;
        return `<a class="card session ${s.status === 'Planned' ? 'planned' : ''}" href="#session/${esc(s.key)}"><span class="art9">${ART.spark(s.n * 37 + 3)}${s.key === 's1' ? ART.ship() : s.key === 's0' ? AXIS_ROBOT('#59d0ff') : ''}</span>
          <div class="top"><span class="lbl flat">${s.label}</span><span class="pills">${sugs ? `<span class="pill violet">${sugs} from Claude</span>` : ''}<span class="pill ${s.status === 'Planned' ? 'amber' : ''}">${esc(s.status)}</span></span></div>
          <h2>${esc(s.title || 'Untitled')}</h2>
          <p class="sub">${esc([nice(s.date) || 'Date not set', ...scenes.map(b => b.text)].join(' · '))}</p></a>`;
      }).join('')}
      <button class="ghost" data-act="copy">Copy everything as text</button>
      ${Sync.code ? '' : '<p class="sub" style="font-size:13px">Your writing is only on this device. <a href="#link">Link your devices</a> to share it with your phone and with Claude.</p>'}
      ${threads.length ? `<p class="lbl">Open threads</p>${box('', threads.map(([t, c]) => `<div class="row2"><span>${link(t)}</span><span class="sub" style="font-size:12px">${link(called(c))}</span></div>`).join(''))}` : ''}`;
  }

  // ---------- Session script ----------
  const sessionNow = () => { const [p, k] = location.hash.slice(1).split('/'); return p === 'session' ? sessions().find(s => s.key === k) : null; };
  function sessionPage(key) {
    const s = sessions().find(x => x.key === key);
    if (!s) return campaign();
    return `
      <a class="back" href="#campaign">${LEFT}Campaign</a>
      <header class="shead">
        <div class="smeta"><span class="lbl flat">${s.label}</span>
          <button class="pill ${s.status === 'Planned' ? 'amber' : ''}" data-act="status" aria-label="Change status">${esc(s.status)}</button>
          <input type="date" class="date" data-sess="date" aria-label="Date" ${s.date ? 'data-set' : ''} value="${iso(s.date)}"></div>
        <input class="title" data-sess="title" aria-label="Session title" placeholder="Session title" value="${esc(s.title)}">
        <button class="ghost gamebtn" data-act="game">Game Mode</button>
      </header>
      <div id="script" data-key="${esc(key)}"><div class="add" data-after=""><button data-act="plus" aria-label="Add a section here">+</button></div></div>
      <section class="blk after"><p class="lbl flat">After the session</p>${ed('notes:' + key, '', 'Loot, deaths, threads, and what to remember', '')}</section>`;
  }
  const openSugs = key => all('sug').filter(g => g.s === key && !g.state);
  const addRow = id => `<div class="add" data-after="${esc(id)}"><button data-act="plus" aria-label="Add a section here">+</button></div>`;
  function sugHTML(gs) {
    if (!gs.length) return '';
    return `<div class="sugbox"><div class="row2"><span class="lbl flat">Claude suggests</span>${gs.filter(g => g.as !== 'comment').length > 1 ? `<button class="mini" data-act="sug-all" data-ids="${gs.map(g => esc(g.id)).join(' ')}">Add all</button>` : ''}</div>
      ${gs.map(g => `<div class="sug"><span class="kind">${g.as === 'comment' ? 'Note' : TYPES[g.as] || 'Story'}</span><div class="sugtext">${g.text ? rich(g.text) : '<p class="none">An empty player section</p>'}</div>
        <div class="sugbtns">${g.as === 'comment' ? `<button class="mini" data-act="sug-no" data-id="${esc(g.id)}">Got it</button>` : `<button class="mini yes" data-act="sug-yes" data-id="${esc(g.id)}">Add</button><button class="mini" data-act="sug-no" data-id="${esc(g.id)}">Dismiss</button>`}</div></div>`).join('')}</div>`;
  }
  function blockEl(b) {
    const el = document.createElement('section');
    el.dataset.id = b.id;
    el.innerHTML = `<div class="blkbar"><select class="kindsel" data-act="kind" aria-label="Section kind">${Object.entries(TYPES).map(([k, v]) => `<option value="${k}">${v}</option>`).join('')}</select>
        <span class="tools"><button class="mk" data-act="mkpage" title="Select a name, then make it a page">+ Page</button><button data-act="up" title="Move up" aria-label="Move up">${UP}</button><button data-act="down" title="Move down" aria-label="Move down">${DOWN}</button><button data-act="del" title="Delete" aria-label="Delete section">${BIN}</button></span></div>
      ${ed('block:' + b.id, 'text', HINT.story)}<div class="who"></div><div class="sugs"></div>${addRow(b.id)}`;
    return el;
  }
  // Updates the script in place, so typing is never interrupted.
  function drawScript() {
    const root = $('#script'); if (!root) return;
    const bs = blocksOf(root.dataset.key), ids = new Set(bs.map(b => b.id)), sugs = openSugs(root.dataset.key);
    let at = root.firstElementChild;
    for (const b of bs) {
      const type = TYPES[b.type] ? b.type : 'story';
      const el = $(`:scope > [data-id="${b.id}"]`, root) || blockEl(b);
      if (el.dataset.type !== type) {
        el.dataset.type = type; el.className = 'blk ' + type; $('.kindsel', el).value = type;
        const ta = $('textarea', el); ta.placeholder = HINT[type]; ta.setAttribute('aria-label', TYPES[type]);
        $('.who', el).innerHTML = type === 'players' ? D.party.filter(real).map(c => `<button data-act="who" data-name="${esc(called(c))}">${esc(called(c))}</button>`).join('') : '';
      }
      if (at.nextElementSibling !== el) at.after(el);
      const ta = $('textarea', el); fill(ta); if (!$('.under', el).textContent) paint(ta);
      const html = sugHTML(sugs.filter(g => g.after === b.id)), sb = $('.sugs', el);
      if (sb.dataset.html !== html) { sb.innerHTML = html; sb.dataset.html = html; }
      at = el;
    }
    while (at.nextElementSibling && at.nextElementSibling.id !== 'loose') { if (ids.has(at.nextElementSibling.dataset.id)) at = at.nextElementSibling; else at.nextElementSibling.remove(); }
    // Suggestions whose section is gone go to the end.
    $('#loose')?.remove();
    const loose = sugs.filter(g => !ids.has(g.after));
    if (loose.length) root.insertAdjacentHTML('beforeend', `<div id="loose">${sugHTML(loose)}</div>`);
  }
  function addBlock(after, type, text = '', extra = {}) {
    const key = $('#script').dataset.key, bs = blocksOf(key), i = bs.findIndex(b => b.id === after);
    const lo = i < 0 ? 0 : bs[i].at, hi = bs[i + 1]?.at ?? lo + 2000, id = newId();
    put('block:' + id, { s: key, type, text, at: (lo + hi) / 2, ...extra });
    drawScript(); return id;
  }
  function takeSug(id) {
    const g = eff('sug:' + id); if (!g || g.state) return;
    const bs = blocksOf(g.s); let i = bs.findIndex(b => b.id === g.after), after = g.after;
    if (i < 0) after = bs[bs.length - 1]?.id || '';
    // Land below anything already added from the same spot, so the order stays as suggested.
    else while (bs[i + 1]?.from === g.after) after = bs[++i].id;
    addBlock(after, g.as, g.text, { from: g.after });
    put('sug:' + id, { ...g, state: 'added' });
  }
  const focusBlock = id => { const t = $(`#script [data-id="${id}"] textarea`); if (t) { t.focus(); t.setSelectionRange(t.value.length, t.value.length); } return t; };
  const asText = () => sessions().map(s => {
    const body = blocksOf(s.key).filter(b => b.text.trim() || b.type === 'players').map(b => b.type === 'scene' ? '## ' + b.text : b.type === 'story' ? b.text : `[${TYPES[b.type]}]\n${b.text}`);
    if (S.notes[s.key]?.trim()) body.push('[After the session]\n' + S.notes[s.key]);
    return `# ${s.label}: ${s.title}${s.date ? ' (' + nice(s.date) + ')' : ''}\n\n${body.join('\n\n')}`;
  }).join('\n\n\n');

  // ---------- Side panel ----------
  let stack = [], lookQ = '';
  function home() {
    const s = sessionNow(); if (!s) return '';
    const bs = blocksOf(s.key), scenes = bs.filter(b => b.type === 'scene' && b.text.trim());
    const count = new Map(); for (const b of bs) for (const f of finds(b.text)) count.set(f.id, (count.get(f.id) || 0) + 1);
    const cast = [...count.keys()].map(entry).filter(e => e && !e.pc && !['Rules', 'Classes'].includes(e.group));
    return `<p class="lbl">Party</p><section class="card tight">${D.party.filter(real).map(c => `
        <div class="track"><a class="nm" data-e="pc-${c.id}" href="#pc/${c.id}">${esc(called(c))}</a>
          ${['hp', 'wp'].map(a => { const v = a === 'hp' ? hp(c) : wp(c), m = a === 'hp' ? maxHp(c) : MAX_WP; return `<span class="step ${a}"><button data-act="${a}" data-id="${c.id}" data-d="-1" aria-label="${called(c)}: ${a === 'hp' ? 'take 1 damage' : 'spend 1 Willpower'}">−</button><span><b>${v}</b>/${m}<small>${a.toUpperCase()}</small></span><button data-act="${a}" data-id="${c.id}" data-d="1" aria-label="${called(c)}: ${a === 'hp' ? 'heal 1' : 'regain 1 Willpower'}">+</button></span>`; }).join('')}</div>`).join('')}</section>
      ${scenes.length ? `<p class="lbl">Scenes</p><nav class="scenes">${scenes.map(b => `<button data-act="goto" data-id="${esc(b.id)}">${esc(b.text)}</button>`).join('')}</nav>` : ''}
      ${cast.length ? `<p class="lbl">In this session</p>${chips(cast)}` : ''}`;
  }
  function results() {
    const q = lookQ.trim(), hits = search(q).slice(0, 12);
    return `<div class="hits">${hits.map(e => `<a class="hit" data-e="${esc(e.id)}" href="${href(esc(e.id))}"><b>${esc(e.name)}</b><span>${esc(e.short || e.group)}</span></a>`).join('')}
      <button class="ghost" data-act="look-new">Make a page for “${esc(q)}”</button></div>`;
  }
  function drawPanel(top) {
    if (!sessionNow()) return;
    const id = stack[stack.length - 1];
    $('#pback').hidden = !stack.length; $('#pfull').hidden = !id || lookQ; if (id) $('#pfull').href = href(id);
    const b = $('#pbody'); b.innerHTML = lookQ.trim() ? results() : id ? pageBody(id) : home();
    paintAll(b); if (top) b.scrollTop = 0;
  }
  const setLook = q => { lookQ = q; if ($('#look').value !== q) $('#look').value = q; };
  function openPanel(id) {
    hideCard(true); setLook('');
    if (id && stack[stack.length - 1] !== id) stack.push(id);
    if (!DOCKED.matches) { document.body.classList.add('sheet'); }
    drawPanel(true);
  }
  function closePanel() { document.body.classList.remove('sheet'); stack = []; setLook(''); drawPanel(true); }
  // In a session, names open beside the script so you never lose your place. Elsewhere they open their page.
  const openName = id => { if (sessionNow()) openPanel(id); else { hideCard(true); location.hash = href(id); } };

  // ---------- Self-destruct countdown ----------
  // Saved as the moment it ends, so every linked device shows the same time.
  const MIN = 60000, HOUR = 60 * MIN;
  // On the ship, time runs slow: the clock shows 10 minutes, but each second lasts 3 (rate), so it takes 30 minutes.
  // left and total are what the clock shows. end is the real moment it hits zero.
  const timerOf = key => {
    const base = key === 's1' ? { left: 10 * MIN, total: 10 * MIN, rate: 3 } : { left: HOUR, total: HOUR, rate: 1 }, t = S.timer[key];
    return { end: null, ...base, ...(t && (t.rate || 1) === base.rate ? t : {}) }; // a countdown saved before the slow clock starts over
  };
  const leftOf = t => Math.max(0, t.end ? (t.end - Date.now()) / t.rate : t.left);
  const running = (t, left) => ({ end: Date.now() + left * t.rate, left });
  const goBtn = (key, t, left, fresh) => !left && key === 's1' ? '<button class="mini go" data-act="loop">Loop back</button>' : `<button class="mini ${t.end ? '' : 'go'}" data-act="tgo" ${left ? '' : 'disabled'}>${t.end ? 'Pause' : !fresh ? 'Resume' : key === 's1' && play.showOf(key).screen === 'power' ? 'Sound alarm' : 'Start'}</button>`;
  const clock = ms => { const s = Math.ceil(ms / 1000); return `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`; };
  const setTimer = change => { const k = sessionNow().key; put('timer:' + k, { ...timerOf(k), ...change }); drawTimer(); };
  function drawTimer() {
    const s = sessionNow(), pill = $('#tpill'); if (!s) { pill.hidden = true; Sync.pace(PHONE.matches ? 2000 : 0); return; }
    const t = timerOf(s.key), left = leftOf(t), fresh = !t.end && left === t.total;
    $('#ptimer').innerHTML = `<div class="trow"><b class="tclock" data-clock></b>${goBtn(s.key, t, left, fresh)}<button class="mini" data-act="game">Game Mode</button></div>${t.rate > 1 ? '<p class="real" data-real></p>' : ''}
      <div class="trow small">${(fresh && t.rate === 1 ? [[-10, '−10 min'], [-1, '−1 min'], [1, '+1 min'], [10, '+10 min']] : [[-5, '−5 min'], [-1, '−1 min'], [1, '+1 min']]).map(([d, l]) => `<button data-act="tadd" data-d="${d}">${l}</button>`).join('')}${fresh ? '' : '<button data-act="treset">Reset</button>'}</div>`;
    pill.hidden = fresh; pill.classList.toggle('paused', !t.end);
    drawStage(s.key); tick();
  }
  let before = null;
  function tick() {
    const s = sessionNow(); if (!s) { before = null; return; }
    const t = timerOf(s.key), left = leftOf(t), text = clock(left);
    $$('[data-clock]').forEach(e => { if (e.textContent !== text) e.textContent = text; });
    const real = $('[data-real]'), rt = left ? `Takes ${Math.ceil(left * t.rate / MIN)} real minutes` : 'Stuck at zero. Loop back when you’re ready.'; if (real && real.textContent !== rt) real.textContent = rt;
    document.body.classList.toggle('late', left <= 5 * MIN);
    const prev = before?.key === s.key ? before : null; before = { key: s.key, left, running: !!t.end };
    play.tick(prev, left, t);
    if (!left && prev?.left) {
      if (t.end && Date.now() - t.end < 30000) { put('timer:' + s.key, { ...t, end: null, left: 0 }); setShow({ screen: 'clock', t: Date.now() }); } // zero takes over the phone
      else drawTimer();
    }
  }

  setInterval(tick, 200);

  // ---------- Game Mode: the phone faces the players, the Mac runs it ----------
  // Door 3 asks the numbered questions in the ship's script. Until there are some, it asks the ones Claude suggested.
  const numbered = t => t.split('\n').filter(l => /^\s*["“]?\d+[.)]\s/.test(l)).map(l => l.replace(/^\s*["“]?\d+[.)]\s*|["”]\s*$/g, ''));
  const quizOf = key => { const q = blocksOf(key).filter(b => b.type === 'story').flatMap(b => numbered(b.text || '')); return q.length ? q : numbered(D.suggest.find(g => g.id === 's1-door3').text); };
  const play = AxisPlay({ get: store.get, put, esc, timerOf, leftOf, quizOf, go: s => goTo(s), changed: () => drawTimer(), whoIs: n => D.party.find(c => dioOf(c) === n) });
  // Shows a screen. Leaving "Power on." for the alarm is what starts the countdown.
  function goTo(k) {
    setShow({ screen: k, t: Date.now() });
    const t = timerOf(sessionNow().key); if (k === 'clock' && !t.end && leftOf(t) === t.total) setTimer(running(t, t.total));
  }
  // What each session can put on the phone. Numbered questions in a session's story become screens too.
  const SHIP = [['power', 'Power on', 'The wake-up'], ['clock', 'Red alert', 'The countdown'], ['door1', 'Door 1', 'Five handprints'], ['classes', 'Class Station', 'Nine jars'], ['door2', 'Door 2', 'The riddle vault'], ['looks', 'Appearance Station', 'Four mirrors'], ['door3', 'Door 3', 'Five questions'], ['bots', 'Door 4', 'Five training bots'], ['window', 'Escape pods', 'Launch to Nak’shi']];
  const asksIn = key => blocksOf(key).filter(b => b.type === 'story' && /^["“]?\d+[.)]\s/.test(b.text.trim())).map(b => b.text.trim());
  const screensFor = key => [...(key === 's1' ? SHIP : key === 's0' ? [] : [SHIP[0]]), ...(key === 's1' ? [] : asksIn(key)).map((t, i) => ['ask', `Question ${i + 1}`, t.replace(/^["“]?\d+[.)]\s*|["”]$/g, ''), i]), ['dark', 'Dark', 'Blank screen']];
  const setShow = change => { const k = sessionNow().key; put('show:' + k, { ...play.showOf(k), ...change }); drawTimer(); play.draw(); };
  // Battle Station: Health for each unit. Its numbers and abilities show only here on the Mac, never in the menu on the table.
  let foeOpen = 0;
  function foes(s, menu) {
    const F = window.AXIS_FOES, sh = F.shift(s.cls), btn = (i, d, l) => `<button data-act="hurt" data-n="${i}" data-d="${d}" aria-label="${F.list[i].name} ${d > 0 ? 'takes ' + d : 'heals 1'}">${l}</button>`;
    return `${s.open4 ? '<p>All five are down. Door 4 is open.</p>' : ''}<div class="foes">${F.list.map((f, i) => {
      const L = s.left[i], M = s.max[i], open = !menu && foeOpen === i;
      return `<section class="foe ${L ? '' : 'out'}"><div class="frow">${menu ? `<b>${f.name}</b>` : `<button class="fname" data-act="foe" data-n="${i}" aria-expanded="${open}">${f.name}</button>`}<span class="fhp">${L}/${M}</span><span class="fbtn">${btn(i, 1, '\u22121')}${btn(i, 2, '\u22122')}${btn(i, 3, '\u22123')}${btn(i, -1, '+1')}</span></div>${
        i === 4 && s.armed ? '<div class="togs"><button class="tog" data-act="boom" data-v="1">It explodes</button><button class="tog" data-act="boom" data-v="2">Disarmed</button></div>' : ''}${
        open ? `<p>Rolls <b>${f.dice} dice</b> at 6+. Hits for 1, plus 1 per extra success.${f.def ? ` <b>DEF ${f.def}.</b>` : ''} Moves ${f.move}.</p><p><b>Turn:</b> ${f.turn}</p><p><b>${f.power}:</b> ${f.text}</p><p><b>Weak spot:</b> ${f.weak}</p>` : ''}</section>`; }).join('')}</div>${menu ? '' : `<p>${sh < 0 ? 'Health is 1 lower each, since this party hits softly. ' : sh > 0 ? 'Health is 1 higher each, since all four hit hard. ' : ''}Take off Bulwark’s DEF before you tap. The Creative can order one unit to stand down in the ship’s voice (Mimic).</p>`}`;
  }
  function drawStage(key) {
    const s = play.state(key), on = (v, label, a, x = '') => `<button class="tog ${v ? 'on' : ''}" data-act="${a}" ${x} aria-pressed="${!!v}">${label}</button>`;
    const extra = menu => ({
      door1: `<p>${s.open1 ? 'Door 1 is open.' : 'Door 1 opens when all five prints are lit.'}</p><div class="togs">${on(s.five, s.five ? 'DIO-5 is here' : 'Bring DIO-5 over', 'five')}${s.open1 ? '' : on(false, 'Open it', 'dopen', 'data-n="1"')}</div>`,
      door2: `${s.open2 ? '<p>Door 2 is open.</p>' : menu ? `<details><summary>Show the answer</summary><p>${play.CODE.join(', ')}</p></details>` : `<p>Answer: ${play.CODE.join(', ')}. Each patch success fills one.</p>`}<div class="togs">${s.open2 ? '' : on(false, `Patch one (${s.patched}/4)`, 'patch') + on(false, 'Open it', 'dopen', 'data-n="2"')}</div>`,
      classes: `<p>${[1, 2, 3, 4, ...(s.chip5 ? [5] : [])].map(n => { const c = Object.keys(s.cls).find(c => s.cls[c] === n); return `DIO-${n}: ${c ? 'The ' + c : n === 5 ? 'no chip' : 'choosing'}`; }).join('<br>')}</p>${menu ? '' : `<p>Only you see this. Tap a chip if they take it with them, and its jar empties.</p><div class="togs">${window.AXIS_JARS.filter(j => !s.cls[j.name]).map(j => on(s.took.includes(j.name), j.name, 'took', `data-c="${j.name}"`)).join('')}</div><div class="togs">${on(s.chip5, s.chip5 ? 'DIO-5 can take a chip' : 'DIO-5 shows an error', 'chip5')}</div>`}`,
      looks: `<p>${[1, 2, 3, 4].map(n => { const L = window.AXIS_LOOKS, c = D.party.find(x => dioOf(x) === n), p = play.pastSelf(c, n), f = play.wornLook(s, n), say = l => esc([l.name, L.describe(l)].filter(Boolean).join('. ')); return `<b>DIO-${n}:</b> ${p ? esc(p.name || c?.player || 'Past self made') : 'no past self yet'}<br><b>Second form:</b> ${f ? say(f) : 'not done'}`; }).join('<br>')}</p>${menu ? '' : '<p>Walking in turns each of them into their past self. Then each mirror makes one second form they can shift into.</p>'}<div class="togs">${[1, 2, 3, 4].filter(n => play.wornLook(s, n)).map(n => on(s.shift[n], `DIO-${n} ${s.shift[n] ? 'is shifted' : 'shifts'}`, 'shift', `data-n="${n}"`)).join('')}${[1, 2, 3, 4].some(n => store.get('look:' + n)?.list?.length) ? on(false, 'Clear all second forms', 'clearlooks') : ''}</div>`,
      door3: `<p>${s.open3 ? 'Door 3 is open.' : `Question ${s.truths + 1} of ${quizOf(key).length}: ${esc(quizOf(key)[s.truths] || '')}`}</p>${s.open3 ? '' : `<p>${s.ans.length ? `<b>${s.lock ? 'Locked in' : 'Picking'}:</b> ${[...s.ans].sort().map(n => 'DIO-' + n).join(', ')}` : 'No answer yet.'}</p>${menu ? '' : `<p>${play.rightOf(key, s.truths) ? 'Right answer. They need exactly these. Tap to change it.' : play.ownPick(key, s.truths) ? 'Personal choice. Any answer opens it. Tap a DIO to make it a real one.' : 'No answer set. Tap a DIO to set one, or judge it yourself.'} Only you see this.</p><div class="togs">${[1, 2, 3, 4, 5].map(n => on((play.rightOf(key, s.truths) || []).includes(n), 'DIO-' + n, 'right5', `data-n="${n}"`)).join('')}</div>`}<div class="togs">${on(false, 'Truth', 'truth')}${on(false, 'Lie', 'lie')}${on(false, 'Open it', 'dopen', 'data-n="3"')}</div>`}`,
      bots: foes(s, menu),
      window: s.jam ? `<p>Every pod is jammed. Loop back when you’re ready, and it all starts over at “Power on.”</p><div class="togs">${on(false, 'Loop back', 'loop')}${on(false, 'Unjam the pods', 'jam')}</div>` : `<div class="togs">${s.sky || s.launch ? '' : on(s.clear, s.clear ? 'Shutters are open' : 'Open the shutters', 'clear')}${s.launch ? '' : on(false, 'Jam the pods', 'jam')}${s.pods.length ? on(false, s.launch ? 'Reset the pods' : 'Empty the pods', 'unload') : ''}${s.launch ? '' : on(s.pod5, s.pod5 ? 'DIO-5 is here' : 'Bring DIO-5 over', 'pod5')}${!s.launch && s.pods.length > 3 ? on(false, 'Launch', 'fire') : ''}</div><p>${s.launch ? 'Launched. The countdown is stopped.' : `${s.pods.length} of 5 pods loaded. The shutters open at four. Four can launch without DIO-5. All five launch on their own.`}</p>`,
    }[s.screen] || '');
    const list = screensFor(key), isOn = (k, i) => s.screen === k && (k !== 'ask' || s.ask === i), used = s.round || s.screen !== 'dark';
    const box = x => x ? `<div class="sx">${x}</div>` : '', reset = used && key === 's1' ? '<button class="linkish" data-act="pzreset">Reset puzzles</button>' : '';
    $('#pstagectl').innerHTML = `<p class="lbl flat">On the phone${reset}</p><div class="togs scr">${list.map(([k, l, , i]) => on(isOn(k, i), ART.icon(k) + l, 'screen', `data-s="${k}" data-i="${i ?? ''}"`)).join('')}</div>${box(extra(false))}`;
    // The same controls inside Game Mode, so the phone can run everything alone.
    const t = timerOf(key), left = leftOf(t), fresh = !t.end && left === t.total, step = fresh && t.rate === 1 ? 10 : 1;
    $('#pmbody').innerHTML = `<header><p class="lbl flat">${sessionNow().label}<span class="resets">${fresh || key === 's0' ? '' : '<button class="linkish" data-act="treset">Reset time</button>'}${reset}</span></p><h2>${esc(sessionNow().title || 'Untitled')}</h2></header>
      ${key === 's0' ? '' : `<div class="trow"><b class="tclock" data-clock></b><button class="mini" data-act="tadd" data-d="${-step}">−${step} min</button><button class="mini" data-act="tadd" data-d="${step}">+${step} min</button>${goBtn(key, t, left, fresh)}</div>`}
      <div class="tiles">${list.map(([k, l, sub, i]) => `<button class="tile ${isOn(k, i) ? 'on' : ''}" data-act="screen" data-s="${k}" data-i="${i ?? ''}">${ART.icon(k)}<b>${l}</b><span>${esc(sub)}</span></button>`).join('')}</div>${box(extra(true))}`;
    Sync.pace(play.on ? 1000 : timerOf(key).end || s.screen !== 'dark' || PHONE.matches ? 2000 : 0);
  }
  const menu = open => { $('#pm').hidden = !open; $('#play').classList.toggle('inmenu', !!open); $('#pmenu').textContent = open ? 'Back to screen' : 'Menu'; if (open) $('#pm').scrollTop = 0; else $('#pmt').blur(); };
  function enterGame(open) {
    const s = sessionNow(); if (!s) return;
    hideCard(true); document.body.classList.remove('sheet'); document.activeElement?.blur();
    sessionStorage.setItem('axis-game', s.key); play.unlock(); play.enter(s.key); play.full(); menu(open === true); drawTimer();
  }
  // The phone lies on the table. Whatever the DM picks on the Mac opens on it by itself, from any page.
  const PHONE = matchMedia('(pointer: coarse), (max-width: 700px)');
  function follow(changed) {
    const k = changed.find(c => c.startsWith('show:')); if (!k || !PHONE.matches || play.on || typing()) return;
    const key = split(k)[1], s = play.showOf(key);
    if (!s.t || Math.abs(Date.now() - s.t) > 20000 || (s.screen === 'dark' && !s.said)) return; // only something picked just now
    if (sessionNow()?.key === key) enterGame(); else { location.hash = '#session/' + key; setTimeout(() => enterGame(), 80); }
  }
  function leaveGame() { sessionStorage.removeItem('axis-game'); play.leave(); if (sessionNow()) drawTimer(); else Sync.pace(PHONE.matches ? 2000 : 0); }
  // On the Mac, leaving full screen (Esc) leaves Game Mode. An iPad drops full screen by itself when someone types, so there it means nothing.
  document.addEventListener('fullscreenchange', () => { if (!document.fullscreenElement && play.on && !PHONE.matches) leaveGame(); });

  // ---------- Hover card ----------
  let cardT, cardId = null;
  function showCard(id, r, wait) {
    clearTimeout(cardT);
    if (cardId === id && !card.hidden) return;
    cardT = setTimeout(() => {
      const e = entry(id); if (!e) return;
      cardId = id;
      card.innerHTML = `${em(e)}<b>${esc(e.name)}</b><small>${esc(e.group)}</small><p>${esc(e.short || 'No quick look yet')}</p>${e.pc ? `<p class="nums">Health ${hp(e.pc)}/${maxHp(e.pc)} · Willpower ${wp(e.pc)}/${MAX_WP}</p>` : ''}`;
      card.dataset.e = id; card.href = href(id); card.hidden = false; addFaces();
      const w = card.offsetWidth, h = card.offsetHeight, x = Math.max(10, Math.min(r.left, innerWidth - w - 10));
      const y = r.bottom + 6 + h > innerHeight ? r.top - h - 6 : r.bottom + 6;
      card.style.transform = `translate(${x}px, ${Math.max(10, y)}px)`;
    }, wait);
  }
  function hideCard(now) { clearTimeout(cardT); const go = () => { card.hidden = true; cardId = null; }; if (now) go(); else cardT = setTimeout(go, 220); }
  document.addEventListener('pointermove', e => {
    if (e.pointerType !== 'mouse' || e.buttons) return;
    const t = e.target; if (t.closest?.('#card')) { clearTimeout(cardT); return; }
    const ta = t.matches?.('.ed textarea') ? t : null, a = !ta && t.closest?.('a.nm, a.chip');
    const hit = ta ? nameAt(ta, e.clientX, e.clientY) : a ? { id: a.dataset.e, rect: a.getBoundingClientRect() } : null;
    if (ta) ta.style.cursor = hit ? 'pointer' : '';
    if (hit) showCard(hit.id, hit.rect, 180); else if (cardId || cardT) hideCard();
  });
  document.addEventListener('scroll', () => { if (!card.hidden) hideCard(true); }, true);
  // Clicking a linked name while reading opens it. While typing in that box, a click still places the cursor.
  document.addEventListener('mousedown', e => {
    if (!e.target.closest('#card')) hideCard(true);
    const ta = e.target.closest('.ed textarea');
    if (e.target.closest('.tools, .who')) e.preventDefault(); // keep the cursor and selection in the box
    if (!ta || e.button || (document.activeElement === ta && !e.metaKey && !e.ctrlKey)) return;
    const hit = nameAt(ta, e.clientX, e.clientY);
    if (hit) { e.preventDefault(); openName(hit.id); }
  });
  let touch = null;
  document.addEventListener('touchstart', e => { const t = e.touches[0]; touch = { x: t.clientX, y: t.clientY }; if (!e.target.closest('#card')) hideCard(true); }, { passive: true });
  document.addEventListener('touchend', e => {
    const ta = e.target.closest?.('.ed textarea'), t = e.changedTouches[0];
    if (!ta || !touch || Math.hypot(t.clientX - touch.x, t.clientY - touch.y) > 10) return;
    const hit = nameAt(ta, t.clientX, t.clientY); if (!hit) return;
    if (document.activeElement === ta) showCard(hit.id, hit.rect, 0); else { e.preventDefault(); openName(hit.id); }
  }, { passive: false });
  document.addEventListener('click', e => {
    const ta = e.target.closest('.ed textarea');
    if (ta && document.activeElement === ta && ta.selectionStart === ta.selectionEnd && DOCKED.matches && sessionNow()) { const hit = nameAt(ta, e.clientX, e.clientY); if (hit) openPanel(hit.id); }
  });

  // ---------- DM ----------
  function dm() {
    const secret = idx().list.filter(e => !e.pc && (Array.isArray(e.dm) ? e.dm.length : e.dm?.trim())), pcs = D.party.filter(c => c.dm?.length);
    const sec = (title, id, items) => `<section class="card"><h2 class="${id ? 'row9' : ''}">${id && entry(id) ? em(entry(id)) : ''}${id ? `<a class="plain" href="${href(esc(id))}">${esc(title)}</a>` : esc(title)}</h2>${Array.isArray(items) ? list(items, id) : rich(items, id)}</section>`;
    return `<span class="badge">${LOCK}DM ONLY</span><h1>Secrets</h1>
      ${D.dm.map(s => sec(s.title, '', s.items)).join('')}${secret.map(e => sec(e.name, e.id, e.dm)).join('')}
      <p class="lbl">Characters</p>${pcs.map(c => sec(fullName(c), 'pc-' + c.id, c.dm)).join('')}`;
  }

  // ---------- Link devices ----------
  const pretty = c => c.slice(0, 5) + '-' + c.slice(5);
  const syncText = () => !Sync.code ? 'Not linked' : Sync.status === 'lost' ? 'Link code not found' : Sync.status === 'offline' ? 'Offline. Will sync later' : Sync.waiting ? 'Syncing' : 'Linked';
  const linkPage = () => `
      <a class="back" href="#party">${LEFT}Party</a>
      <h1>Link devices</h1>
      ${Sync.code ? `
        <section class="card">
          <div class="row2"><p class="lbl flat">Your code</p><span class="pill" data-sync>${syncText()}</span></div>
          <p class="code">${esc(pretty(Sync.code))}</p>
          <p>Enter this code in Axis on your other device.</p>
          <button class="primary" data-act="link-copy">Copy code</button>
          <button class="ghost" data-act="link-off">Unlink this device</button>
        </section>` : `
        <section class="card"><h2>First device</h2><p>Make a code, then enter it on your other device.</p><button class="primary" data-act="link-new">Make a code</button></section>
        <form class="card" id="join"><h2>Second device</h2>
          <label class="f">Code<input class="field code" id="code" autocomplete="off" autocapitalize="characters" autocorrect="off" spellcheck="false" maxlength="13" placeholder="ABCDE-FGHJK"></label>
          <button class="ghost">Link</button></form>`}`;
  document.addEventListener('submit', e => {
    e.preventDefault();
    if (e.target.classList.contains('say')) { const i = $('input', e.target), v = i.value.trim(); if (v) { menu(false); setShow({ msg: v, said: Date.now(), t: Date.now() }); i.value = ''; } return; }
    if (e.target.id !== 'join') return;
    const btn = $('button', e.target), code = $('#code').value;
    if (code.replace(/[^a-z0-9]/gi, '').length !== 10) { toast('The code has 10 characters'); return; }
    btn.disabled = true;
    Sync.join(code).then(() => { toast('Linked'); IDX = null; render(); }, err => { btn.disabled = false; toast(err.status === 404 ? 'That code was not found' : 'No connection. Try again.'); });
  });

  // ---------- moving around ----------
  const spots = new Map(); let goto = null, moves = 0;
  const pageOf = h => h.replace(/^.*#/, '').split('/');
  function render() {
    const [p, arg] = pageOf(location.hash || '#party');
    const tab = { pc: 'party', link: 'party', e: 'lore', session: 'campaign' }[p] || p || 'party';
    $$('#tabs a').forEach(a => { if (a.dataset.tab === tab) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current'); });
    document.body.classList.toggle('dm', p === 'dm');
    view.innerHTML = p === 'pc' ? pc(arg) : p === 'e' ? page(arg) : p === 'lore' ? lore() : p === 'campaign' ? campaign() : p === 'session' ? sessionPage(arg) : p === 'dm' ? dm() : p === 'link' ? linkPage() : party();
    view.dataset.page = p || 'party';
    const inS = !!sessionNow(); document.body.classList.toggle('insession', inS); panel.hidden = !inS;
    drawScript(); paintAll(view); if (inS) drawPanel(); else if (play.on) leaveGame(); drawTimer(); addFaces();
  }
  let was = location.hash;
  if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
  window.addEventListener('hashchange', () => {
    spots.set(was, window.scrollY); moves++;
    const now = location.hash;
    if (pageOf(now)[0] === 'pc' && now !== was) pcTab = 'sheet';
    document.body.classList.remove('sheet'); stack = []; setLook(''); hideCard(true);
    was = now; render();
    if (goto) { showBlock(goto); goto = null; } else window.scrollTo(0, spots.get(now) || 0);
  });
  function showBlock(id) { const el = $(`#script [data-id="${id}"]`); if (el) { el.scrollIntoView({ block: 'start' }); el.classList.add('flash'); setTimeout(() => el.classList.remove('flash'), 1200); } }

  // ---------- clicks ----------
  const removeWithUndo = (k, msg) => { const old = eff(k); put(k, null); toast(msg, () => { put(k, old); refresh(true); }); };
  const sleep = ms => new Promise(r => setTimeout(r, ms));
  const reopen = () => { sessionStorage.setItem('axis-at', JSON.stringify({ h: location.hash, y: window.scrollY })); location.reload(); };
  let updating = false;
  // The Refresh button: send anything unsaved, then get the newest version if there is one.
  async function update(b) {
    if (updating) return; updating = true; b.classList.add('busy');
    const end = msg => { updating = false; b.classList.remove('busy'); if (msg) toast(msg); };
    await Promise.race([Sync.now(), sleep(4000)]).catch(() => {});
    let live = 0;
    try { const r = await Promise.race([fetch('sw.js?now=' + Date.now(), { cache: 'no-store' }), sleep(8000)]); if (r?.ok) live = verOf(await r.text()); } catch {}
    if (!live) return end('No connection. Try again.');
    const reg = await navigator.serviceWorker?.getRegistration().catch(() => null);
    if (!reg) return reopen();
    if (runVer >= live) return end('You have the newest version: ' + runVer);
    if (await savedVer() < live) {
      const swapped = new Promise(r => navigator.serviceWorker.addEventListener('controllerchange', r, { once: true }));
      reg.update().catch(() => {});
      await Promise.race([swapped, sleep(12000)]);
      // Still the old copy? Drop it, so the page loads straight from the internet.
      if (await savedVer() < live) for (const k of await caches.keys()) if (verOf(k)) await caches.delete(k);
    }
    sessionStorage.setItem('axis-new', '1'); reopen();
  }
  const act = {
    update,
    undo: () => { $('#toast').classList.remove('show', 'act'); undoFn?.(); undoFn = null; },
    hp: b => step('hp', b), wp: b => step('wp', b),
    newsession: () => { const id = newId(); put('session:' + id, { title: '', status: 'Planned', date: null, at: Date.now() }); location.hash = '#session/x' + id; },
    status: () => { const s = sessionNow(); putSession(s, { status: s.status === 'Planned' ? 'Played' : 'Planned' }); render(); },
    copy: () => copy(asText(), 'Copied'),
    plus: b => { const row = b.closest('.add'), on = row.classList.toggle('open'); $$('.pick', row).forEach(x => x.remove()); if (on) row.insertAdjacentHTML('beforeend', `<span class="pick">${Object.entries(TYPES).map(([k, v]) => `<button data-act="add" data-type="${k}">${v}</button>`).join('')}</span>`); },
    add: b => { const row = b.closest('.add'); row.classList.remove('open'); $('.pick', row).remove(); focusBlock(addBlock(row.dataset.after, b.dataset.type)); panelSoon(); },
    up: b => move(b, -1), down: b => move(b, 1),
    del: b => { removeWithUndo('block:' + b.closest('.blk').dataset.id, 'Section deleted'); drawScript(); panelSoon(); },
    who: b => { const ta = $('textarea', b.closest('.blk')), v = ta.value; ta.value = v + (v && !v.endsWith('\n') ? '\n' : '') + b.dataset.name + ': '; ta.focus(); ta.setSelectionRange(ta.value.length, ta.value.length); ta.dispatchEvent(new Event('input', { bubbles: true })); },
    mkpage: b => {
      const ta = $('textarea', b.closest('.blk')), name = ta.value.slice(ta.selectionStart, ta.selectionEnd).trim();
      if (!name) { toast('Select a name in the text first'); return; }
      if (name.length > 60 || name.includes('\n')) { toast('Select just the name'); return; }
      const known = finds(name).find(f => f.len === name.length); openPanel(known ? known.id : newEntry(name));
    },
    'sug-yes': b => { takeSug(b.dataset.id); drawScript(); panelSoon(); },
    'sug-all': b => { b.dataset.ids.split(' ').forEach(id => { if (eff('sug:' + id)?.as !== 'comment') takeSug(id); }); drawScript(); panelSoon(); },
    'sug-no': b => { const k = 'sug:' + b.dataset.id, g = eff(k); put(k, { ...g, state: 'dismissed' }); drawScript(); if (g.as !== 'comment') toast('Dismissed', () => { put(k, { ...g, state: '' }); drawScript(); }); },
    'new-entry': () => { location.hash = '#e/' + newEntry('', GROUPS.includes(loreGroup) && loreGroup !== 'Classes' ? loreGroup : 'NPCs'); setTimeout(() => $('.own .name')?.focus(), 60); },
    'look-new': () => openPanel(newEntry(lookQ.trim())),
    'del-entry': b => { removeWithUndo(b.dataset.id, 'Page deleted'); if (sessionNow()) { stack.pop(); drawPanel(true); paintAll(view); } else location.hash = '#lore'; },
    goto: b => { document.body.classList.remove('sheet'); showBlock(b.dataset.id); },
    tgo: () => {
      const t = timerOf(sessionNow().key), left = leftOf(t);
      if (!t.end && left === t.total && sessionNow().key === 's1') { // the ship opens on "Power on." with every door shut. The next tap sets off the alarm.
        const s = play.showOf('s1');
        if (s.screen === 'power') { goTo('clock'); menu(false); return; }
        put('show:s1', { screen: 'power', round: s.round + 1, t: Date.now() }); drawTimer(); play.draw(); if (PHONE.matches) enterGame(); else menu(false); return;
      }
      if (!t.end && left === t.total) { // the first start sets off the alarm
        setShow({ screen: 'clock', t: Date.now() }); if (PHONE.matches) enterGame();
        setTimeout(() => setTimer(running(t, left)), PHONE.matches ? 350 : 0); return;
      }
      setTimer(t.end ? { end: null, left } : running(t, left)); },
    tadd: b => {
      const t = timerOf(sessionNow().key), d = +b.dataset.d * MIN, left = Math.max(0, Math.min(180 * MIN, leftOf(t) + d));
      if (!t.end && t.left === t.total) { const n = Math.max(MIN / 2, left); setTimer({ left: n, total: n }); } // not started yet: this sets the length
      else setTimer(t.end ? running(t, left) : { left });
    },
    treset: () => { const k = 'timer:' + sessionNow().key, old = S.timer[sessionNow().key], t = timerOf(sessionNow().key); setTimer({ left: t.total, end: null }); toast('Countdown reset', () => { put(k, old); drawTimer(); }); },
    loop: () => { // time runs backward, everything resets, and they wake up blank
      const k = sessionNow().key, party = D.party.filter(real), keys = ['timer:' + k, 'show:' + k, ...party.flatMap(c => ['hp:' + c.id, 'wp:' + c.id])], was = keys.map(x => store.get(x)), s = play.showOf(k), t = timerOf(k);
      party.forEach(c => { put('hp:' + c.id, maxHp(c)); put('wp:' + c.id, MAX_WP); });
      put('show:' + k, { screen: 'power', round: s.round + 1, rewind: Date.now(), t: Date.now() }); setTimer({ left: t.total, end: null }); play.draw();
      if (PHONE.matches) enterGame(); else menu(false);
      drawPanel(true);
      toast('Looped back', () => { keys.forEach((x, i) => put(x, was[i])); drawTimer(); play.draw(); drawPanel(true); });
    },
    game: () => enterGame(true), gexit: leaveGame, pmenu: () => { drawTimer(); menu($('#pm').hidden); },
    screen: b => {
      const k = b.dataset.s, i = +b.dataset.i;
      setShow({ screen: k, t: Date.now(), ...(k === 'ask' ? { ask: i, q: asksIn(sessionNow().key)[i].replace(/^["“]?\d+[.)]\s*|["”]$/g, '') } : {}) });
      if (PHONE.matches && k !== 'dark') enterGame(); else menu(false);
    },
    five: () => { setShow({ five: !play.showOf(sessionNow().key).five }); menu(false); },
    dopen: b => { setShow({ ['open' + b.dataset.n]: true }); menu(false); },
    patch: () => { const n = Math.min(4, play.showOf(sessionNow().key).patched + 1); setShow({ patched: n, open2: n === 4 }); menu(false); },
    foe: b => { foeOpen = foeOpen === +b.dataset.n ? -1 : +b.dataset.n; drawTimer(); },
    hurt: b => { const s = play.state(sessionNow().key), i = +b.dataset.n, left = Math.max(0, Math.min(s.max[i], s.left[i] - b.dataset.d)); setShow({ dmg: s.dmg.map((v, n) => n === i ? s.max[i] - left : v), ...(i === 4 && left ? { boom: 0 } : {}) }); },
    boom: b => { setShow({ boom: +b.dataset.v }); menu(false); },
    took: b => { const t = play.showOf(sessionNow().key).took, c = b.dataset.c; setShow({ took: t.includes(c) ? t.filter(x => x !== c) : [...t, c] }); },
    chip5: () => setShow({ chip5: !play.showOf(sessionNow().key).chip5 }),
    chip: b => { play.chip(sessionNow().key, b.dataset.c, +b.dataset.n); drawTimer(); play.draw(); },
    truth: () => { play.answer(sessionNow().key, true); drawTimer(); play.draw(); menu(false); },
    lie: () => { play.answer(sessionNow().key, false); play.draw(); menu(false); },
    right5: b => { const k = sessionNow().key, i = play.state(k).truths, n = +b.dataset.n, had = play.rightOf(k, i) || []; setShow({ right3: { ...play.showOf(k).right3, [i]: had.includes(n) ? had.filter(x => x !== n) : [...had, n] } }); },
    pod5: () => { setShow({ pod5: !play.showOf(sessionNow().key).pod5 }); menu(false); },
    fire: () => { play.fire(sessionNow().key); drawTimer(); play.draw(); menu(false); },
    dio: b => { // tap again to clear. Two players can't be the same robot.
      const n = +b.dataset.n, c = D.party.find(x => x.id === b.dataset.id), y = window.scrollY, m = dios(), had = m[c.id] === n; for (const k in m) if (m[k] === n) m[k] = 0; if (!had) m[c.id] = n; put('play:dio', m); render(); window.scrollTo(0, y);
    },
    shift: b => { const y = window.scrollY, p = play.playOf('s1'), n = b.dataset.n; put('play:s1', { ...p, shift: { ...p.shift, [n]: b.dataset.v === undefined ? !p.shift[n] : !!b.dataset.v } }); drawTimer(); play.draw(); if (!play.on) { render(); window.scrollTo(0, y); } },
    clearlooks: () => { const ks = [1, 2, 3, 4].map(n => 'look:' + n), was = ks.map(k => store.get(k)); ks.forEach(k => put(k, { list: [] })); drawTimer(); play.draw(); toast('All second forms cleared', () => { ks.forEach((k, i) => was[i] && put(k, was[i])); drawTimer(); play.draw(); }); },
    jam: () => { const k = sessionNow().key; play.jam(k, !play.state(k).jam); drawTimer(); play.draw(); menu(false); },
    unload: () => { play.unload(sessionNow().key); drawTimer(); play.draw(); menu(false); },
    clear: () => { setShow({ clear: !play.showOf(sessionNow().key).clear }); menu(false); },
    pzreset: () => { const k = 'show:' + sessionNow().key, old = store.get(k), s = play.showOf(sessionNow().key); put(k, { screen: s.screen, round: s.round + 1 }); drawTimer(); play.draw(); toast('Puzzles reset', () => { put(k, old); drawTimer(); play.draw(); }); },
    panel: () => openPanel(), pclose: closePanel, pback: () => { if (lookQ) setLook(''); else stack.pop(); drawPanel(true); },
    'link-new': b => { b.disabled = true; Sync.create().then(render, () => { b.disabled = false; toast('No connection. Try again.'); }); },
    'link-copy': () => copy(pretty(Sync.code), 'Code copied'),
    'link-off': () => { if (confirm('Unlink this device? Everything stays on it, but it stops syncing.')) { Sync.unlink(); render(); } },
  };
  const copy = (t, msg) => (navigator.clipboard ? navigator.clipboard.writeText(t) : Promise.reject()).then(() => toast(msg), () => toast('Could not copy'));
  function step(kind, b) {
    const c = D.party.find(p => p.id === b.dataset.id), max = kind === 'hp' ? maxHp(c) : MAX_WP, cur = kind === 'hp' ? hp(c) : wp(c);
    const v = Math.max(0, Math.min(max, cur + +b.dataset.d)); put(kind + ':' + c.id, v);
    if (sessionNow()) { const y = $('#pbody').scrollTop; drawPanel(); $('#pbody').scrollTop = y; } else render();
    if (v === 0 && cur) toast(kind === 'hp' ? `${called(c)} is at 0 Health: roll Tolerance + Channel` : `${called(c)} is at 0 Willpower: shut down`);
  }
  function move(b, d) {
    const id = b.closest('.blk').dataset.id, bs = blocksOf($('#script').dataset.key), i = bs.findIndex(x => x.id === id), j = i + d;
    if (j < 0 || j >= bs.length) return;
    const far = bs[j + d]?.at ?? bs[j].at + d * 2000, { id: _, ...rest } = bs[i];
    put('block:' + id, { ...rest, at: (bs[j].at + far) / 2 });
    drawScript(); $(`#script [data-id="${id}"]`).scrollIntoView({ block: 'nearest' }); panelSoon();
  }
  document.addEventListener('click', e => {
    const b = e.target.closest('button');
    if (b) {
      if (b.dataset.pctab) { pcTab = b.dataset.pctab; render(); }
      else if (b.dataset.group) { loreGroup = b.dataset.group; render(); }
      else if (b.dataset.act) act[b.dataset.act]?.(b);
      return;
    }
    const a = e.target.closest('a'); if (!a || e.metaKey || e.ctrlKey) return;
    if (a.dataset.e && sessionNow()) { e.preventDefault(); openPanel(a.dataset.e); }
    else if (a.dataset.e) hideCard(true);
    else if (a.dataset.goto) { goto = a.dataset.goto; if (location.hash === a.getAttribute('href')) { e.preventDefault(); document.body.classList.remove('sheet'); showBlock(goto); goto = null; } }
    else if ('back' in a.dataset && moves) { e.preventDefault(); history.back(); }
  });
  $('#shade').addEventListener('click', closePanel);
  document.addEventListener('toggle', e => { if (e.target.classList?.contains('dmbox') && e.target.isConnected) localStorage.setItem('axis-dm-open', e.target.open ? '1' : '0'); }, true);

  // ---------- typing ----------
  let panelT; const panelSoon = () => { clearTimeout(panelT); panelT = setTimeout(() => { if (sessionNow() && !stack.length && !lookQ) { const y = $('#pbody').scrollTop; drawPanel(); $('#pbody').scrollTop = y; } }, 600); };
  let nameT; const namesSoon = () => { clearTimeout(nameT); nameT = setTimeout(() => paintAll(), 400); };
  document.addEventListener('input', e => {
    const t = e.target;
    if (t.id === 'q') { loreQ = t.value; $('#lorelist').innerHTML = loreList(); return; }
    if (t.id === 'look') { lookQ = t.value; drawPanel(true); return; }
    if (t.dataset.act === 'kind') { const id = t.closest('.blk').dataset.id; put('block:' + id, { ...eff('block:' + id), type: t.value }); drawScript(); panelSoon(); return; }
    if (t.dataset.sess) {
      if (t.dataset.sess === 'date') t.toggleAttribute('data-set', !!t.value);
      putSession(sessionNow(), { [t.dataset.sess]: t.value || (t.dataset.sess === 'date' ? null : '') }); return; }
    if (!t.dataset.k) return;
    const { k, f } = t.dataset;
    put(k, f ? { ...eff(k), [f]: t.value } : t.value);
    if (t.tagName === 'TEXTAREA') paint(t);
    if (k.startsWith('entry:')) namesSoon();
    if (k.startsWith('block:')) panelSoon();
  });
  document.addEventListener('keydown', e => {
    const cmd = e.metaKey || e.ctrlKey;
    if (play.on && !typing() && !cmd && [' ', '-', '+', '='].includes(e.key)) { // quiet controls while the players watch
      e.preventDefault(); if (e.key === ' ') act.tgo(); else act.tadd({ dataset: { d: e.key === '-' ? '-1' : '1' } }); return;
    }
    if (cmd && e.key.toLowerCase() === 'k') { e.preventDefault(); if (sessionNow()) { if (!DOCKED.matches) document.body.classList.add('sheet'); $('#look').focus(); $('#look').select(); } else { location.hash = '#lore'; setTimeout(() => $('#q')?.focus(), 60); } }
    const blk = e.target.closest?.('.blk[data-id]');
    if (blk && e.target.tagName === 'TEXTAREA') {
      if (cmd && e.key === 'Enter') { e.preventDefault(); const id = addBlock(blk.dataset.id, blk.dataset.type === 'players' ? 'story' : 'players'); focusBlock(id)?.scrollIntoView({ block: 'nearest' }); }
      else if (e.key === 'Enter' && blk.dataset.type === 'scene') { e.preventDefault(); focusBlock(addBlock(blk.dataset.id, 'story')); }
    }
    if (e.target.id === 'look' && e.key === 'Enter') { const h = $('.hit'); if (h) openPanel(h.dataset.e); }
    if (e.key === 'Escape') { if (play.on) leaveGame(); else if (!card.hidden) hideCard(true); else if (lookQ || stack.length || document.body.classList.contains('sheet')) closePanel(); }
  });

  // ---------- changes from another device, or from Claude ----------
  const typing = () => { const a = document.activeElement; return a && /^(TEXTAREA|INPUT|SELECT)$/.test(a.tagName) ? a : null; };
  function refresh(force) {
    IDX = null;
    const t = typing();
    if (sessionNow() && $('#script')) {
      const s = sessionNow(), ti = $('.title'), da = $('.date');
      if (ti !== t) ti.value = s.title; if (da !== t) { da.value = iso(s.date); da.toggleAttribute('data-set', !!s.date); }
      const st = $('.smeta .pill'); st.textContent = s.status; st.classList.toggle('amber', s.status === 'Planned');
      drawScript(); $$('[data-k]').forEach(fill); paintAll(); drawTimer(); play.draw();
      if (!t || !panel.contains(t)) { const y = $('#pbody').scrollTop; drawPanel(); $('#pbody').scrollTop = y; }
    } else if (force || !t) { const y = window.scrollY; render(); window.scrollTo(0, y); } else $$('[data-k]').forEach(fill);
  }
  // A small message only when something new came in from Claude.
  const sugCount = () => all('sug').filter(g => !g.state).length;
  render();
  if (sessionStorage.getItem('axis-game') && sessionStorage.getItem('axis-game') === sessionNow()?.key) { play.enter(sessionNow().key); drawTimer(); }
  try { const y = JSON.parse(sessionStorage.getItem('axis-at')); if (y?.h === location.hash) window.scrollTo(0, y.y); sessionStorage.removeItem('axis-at'); } catch {}
  const showVer = async () => { runVer ||= await savedVer(); $$('[data-ver]').forEach(el => { el.textContent = verText(); }); };
  showVer().then(() => { if (runVer && sessionStorage.getItem('axis-new')) toast('Updated to version ' + runVer); sessionStorage.removeItem('axis-new'); });
  let had = sugCount();
  Sync.start(store, changed => { follow(changed); refresh(); const n = sugCount(); if (n > had) toast('New suggestion from Claude'); had = n; },
    () => $$('[data-sync]').forEach(el => { el.textContent = syncText(); }));
  window.addEventListener('storage', e => { if (e.key === KEY) { load(); refresh(); } });
  DOCKED.addEventListener('change', () => { document.body.classList.remove('sheet'); });

  // ---------- app updates: an app left open picks up new versions by itself ----------
  if ('serviceWorker' in navigator && location.protocol === 'https:') {
    const had = !!navigator.serviceWorker.controller; let ready = false;
    const swap = () => { if (ready && !typing() && !play.on && !document.body.classList.contains('sheet')) { reopen(); } };
    navigator.serviceWorker.ready.then(() => sleep(1500)).then(showVer);
    navigator.serviceWorker.addEventListener('controllerchange', () => { if (had) { ready = true; swap(); } });
    document.addEventListener('focusout', () => setTimeout(swap, 200));
    navigator.serviceWorker.register('sw.js').then(reg => {
      const check = () => { if (!document.hidden) reg.update().catch(() => {}); };
      setInterval(check, 120000); document.addEventListener('visibilitychange', check);
    }).catch(() => {});
  }
})();
