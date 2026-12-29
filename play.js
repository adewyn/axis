// Game Mode: what the players see on the phone. The DM runs it from the side panel on the Mac.
//   "show" items are written by the DM's controls, "play" items by the phone the players touch.
window.AxisPlay = ({ get, put, esc, timerOf, leftOf, quizOf, go, changed, whoIs }) => {
  const root = document.querySelector('#play'), $ = (s, el = root) => el.querySelector(s), $$ = s => [...root.querySelectorAll(s)];
  const MIN = 60000, stage = $('#pstage'), lineEl = $('#pline');
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let key = null, built = '', seen = {}, stop = null;

  // ---------- what's going on ----------
  const showOf = k => ({ screen: 'dark', five: false, patched: 0, dmg: [0, 0, 0, 0, 0], boom: 0, chip5: false, took: [], open1: false, open2: false, clear: false, pod5: false, msg: '', said: 0, right3: {}, round: 0, ...get('show:' + k) });
  const playOf = k => { const p = get('play:' + k), r = showOf(k).round; return { open1: false, open2: false, picks: [], hands: [], asked: false, cls: {}, peek: [], worn: {}, turned: 0, shift: {}, truths: 0, lie: 0, miss: false, ans: [], lock: 0, pods: [], launch: 0, sky: 0, jam: 0, ask5: false, ...(p && p.round === r ? p : { round: r }) }; };
  const state = k => { const s = showOf(k), p = playOf(k), max = window.AXIS_FOES.health(p.cls), left = max.map((m, i) => Math.max(0, m - (s.dmg[i] || 0))); return { ...s, picks: p.picks, hands: p.hands, cls: p.cls, peek: p.peek, worn: p.worn, turned: p.turned, shift: p.shift, asked: p.asked, truths: p.truths, lie: p.lie, miss: p.miss, ans: p.ans, lock: p.lock, pods: p.pods.filter(n => n < 5 || s.pod5 || p.launch), launch: p.launch, sky: p.sky, jam: p.jam, clear: !!(s.clear || p.sky || p.launch), ask5: p.ask5, open3: !!s.open3 || p.truths >= quizOf(k).length, open1: s.open1 || p.open1, open2: s.open2 || p.open2, max, left, armed: !left[4] && !s.boom, open4: !!s.boom && !left.some(Boolean) }; };
  const setPlay = change => { put('play:' + key, { ...playOf(key), ...change }); draw(); changed?.(); };
  let errT = 0, holo = null;
  const four = cls => Object.values(cls).filter(d => d < 5).length === 4;
  const chip = (k, name, n) => { // class station: one chip each, one robot per chip. Tapping it again takes it back.
    if (n === 5 && !showOf(k).chip5) { // DIO-5 has no mind to give a chip to, unless the DM quietly allows it
      const b = $('.holo [data-n="5"]'); if (!b) return; b.classList.remove('err'); void b.offsetWidth; b.classList.add('err'); b.textContent = 'ERROR'; bad(); navigator.vibrate?.(200); clearTimeout(errT); errT = setTimeout(() => { b.classList.remove('err'); b.textContent = 'DIO-5'; }, 1600); return;
    }
    const was = playOf(k).cls, cls = Object.fromEntries(Object.entries(was).filter(([c, d]) => c !== name && d !== n));
    if (was[name] !== n) cls[name] = n; put('play:' + k, { ...playOf(k), cls });
  };
  // Door 3: the players pick one or more DIOs. Some questions have a real answer, the personal ones take any answer, and the DM can change either.
  const REAL = [[/died first/i, [1]], [/taken a life/i, [1, 2, 5]], [/belongs?\b/i, [1, 2, 3, 4, 5]]], OWN = /afraid|stay behind/i;
  const rightOf = (k, i) => { const r = showOf(k).right3[i], q = quizOf(k)[i] || ''; return r ? (r.length ? r : null) : (REAL.find(([x]) => x.test(q)) || [])[1] || null; };
  const ownPick = (k, i) => !rightOf(k, i) && (!!showOf(k).right3[i] || OWN.test(quizOf(k)[i] || '')); // any answer is true
  const answer = (k, yes, q = playOf(k).truths, miss = false) => put('play:' + k, { ...playOf(k), lock: 0, ...(yes ? { ans: [], truths: q + 1 } : { lie: Date.now(), miss }) }); // a lie keeps their picks, so they can fix them
  let judgeT = 0, judging = 0;
  function judge(k) { // runs once an answer is locked in
    const s = state(k), q = s.truths, right = rightOf(k, q); clearTimeout(judgeT); judging = s.lock;
    judgeT = setTimeout(() => { const n = playOf(k); if (n.lock !== s.lock || n.truths !== q || key !== k) return; const yes = !right || (right.length === n.ans.length && right.every(x => n.ans.includes(x))); answer(k, yes, q, !yes && n.ans.every(x => right.includes(x))); draw(); changed?.(); }, Math.max(0, (right || ownPick(k, q) ? 2600 : 4500) - (Date.now() - s.lock)));
  }
  const unload = k => put('play:' + k, { ...playOf(k), pods: [], launch: 0, sky: 0, jam: 0 });
  const jam = (k, y) => put('play:' + k, { ...playOf(k), jam: y ? Date.now() : 0 }); // the lever roll failed: every pod locks up
  const fire = (k, wait = 700) => { const s = state(k), t = timerOf(k); if (s.launch || s.jam || s.pods.length < 4) return; if (t.end) put('timer:' + k, { ...t, end: null, left: leftOf(t) }); put('play:' + k, { ...playOf(k), pods: s.pods, launch: Date.now() + wait }); }; // the launch stops the ship's clock

  // ---------- sound ----------
  let sound = localStorage.getItem('axis-sound') !== '0', ac = null, bus = null, ringing = 0;
  const live = () => key && sound && ac && ac.state === 'running';
  function unlock() { // sound only works on a phone after a tap
    try {
      if (navigator.audioSession) navigator.audioSession.type = 'playback'; // plays even when the iPhone's silent switch is on
      ac ||= new (window.AudioContext || window.webkitAudioContext)(); bus ||= mixer(ac); ac.resume().then(soundBtn, () => {});
    } catch {}
  }
  function hush() { if (bus) { bus.end.disconnect(); bus = mixer(ac); } ringing = 0; }
  function tone(freq, dur, vol = .12, type = 'square', to = 0, wait = 0) {
    if (!live()) return;
    const o = ac.createOscillator(), g = ac.createGain(), n = ac.currentTime + wait;
    o.type = type; o.frequency.setValueAtTime(freq, n); if (to) o.frequency.exponentialRampToValueAtTime(to, n + dur);
    g.gain.setValueAtTime(vol, n); g.gain.exponentialRampToValueAtTime(.001, n + dur);
    o.connect(g).connect(bus.end); o.start(n); o.stop(n + dur);
  }
  const good = () => [523, 659, 784, 1047].forEach((f, i) => tone(f, .22, .2, 'triangle', 0, i * .09));
  const bad = () => { tone(150, .35, .3, 'sawtooth', 90); };
  const whoosh = () => { tone(70, 1.6, .4, 'sawtooth', 38, .5); tone(300, 1.2, .1, 'sine', 900, .5); };

  // The alarm: a ship's horn that goes AHH, AHH, AHH. Two loud peaks near 750 and 1150 Hz make the "ah,"
  // and a long metal-hallway echo makes it boom. It's pushed hard, because phone speakers are small.
  function mixer(c) {
    const end = c.createGain(), horn = c.createGain(), drive = c.createWaveShaper(), low = c.createBiquadFilter(), squash = c.createDynamicsCompressor(), loud = c.createGain(), clip = c.createWaveShaper(), room = c.createConvolver(), wet = c.createGain();
    const curve = k => Float32Array.from({ length: 2049 }, (_, i) => Math.tanh(k * (i / 1024 - 1)));
    drive.curve = curve(3); clip.curve = curve(1.6); clip.oversample = drive.oversample = '2x'; low.type = 'lowpass'; low.frequency.value = 4200;
    const len = Math.round(c.sampleRate * 1.5), ir = c.createBuffer(2, len, c.sampleRate);
    for (let ch = 0; ch < 2; ch++) { const d = ir.getChannelData(ch); for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / len) ** 3; }
    room.buffer = ir; wet.gain.value = .3; squash.threshold.value = -20; squash.ratio.value = 8; squash.attack.value = .004; squash.release.value = .12; loud.gain.value = 2.4;
    for (const [f, q, v] of [[260, .8, .55], [750, 2, 2.4], [1150, 2.4, 2], [2600, 2, .5]]) { const b = c.createBiquadFilter(), g = c.createGain(); b.type = 'bandpass'; b.frequency.value = f; b.Q.value = q; g.gain.value = v; horn.connect(b).connect(g).connect(drive); }
    drive.connect(low); low.connect(squash); low.connect(room).connect(wet).connect(squash); squash.connect(loud).connect(clip).connect(end).connect(c.destination);
    return { horn, end };
  }
  function blast(c, m, at, sag = 0) { // one AHH. sag: 0 to 3, how far gone the ship is
    const g = c.createGain(), top = [1, .94, .84, .7][sag], dur = .62;
    g.gain.setValueAtTime(0, at); g.gain.linearRampToValueAtTime(.5, at + .03); g.gain.setValueAtTime(.5, at + dur - .1); g.gain.linearRampToValueAtTime(0, at + dur); g.connect(m.horn);
    for (const [f, v] of [[116, .7], [233, 1], [236.5, .9], [311, .7], [466, .45]]) {
      const o = c.createOscillator(), a = c.createGain(); o.type = 'sawtooth'; a.gain.value = v * .4;
      o.frequency.setValueAtTime(f * top * .86, at); o.frequency.exponentialRampToValueAtTime(f * top, at + .07); o.frequency.exponentialRampToValueAtTime(f * top * [.97, .93, .85, .7][sag], at + dur);
      o.connect(a).connect(g); o.start(at); o.stop(at + dur + .02);
    }
  }
  const BEAT = .95;
  function alarm(times) {
    if (!live()) return;
    const now = ac.currentTime, from = Math.max(now + .02, ringing), n = Math.min(times, Math.ceil((now + times * BEAT - from) / BEAT)), b = broken();
    for (let i = 0; i < n; i++) blast(ac, bus, from + i * BEAT, b);
    if (n > 0) ringing = from + n * BEAT;
  }

  // The ship falls apart as the clock runs down: 0 is cheerful, 3 is nearly gone.
  function broken() {
    const t = timerOf(key), left = leftOf(t); if (!t.end && left === t.total) return 0;
    const f = left / t.total; return f > .6 ? 0 : f > .3 ? 1 : f > .1 ? 2 : 3;
  }
  let line = '', lineT;
  function say(text, hold = 9000) { // the ship's words, on screen only
    line = text; lineEl.textContent = text; clearTimeout(lineT);
    if (hold) lineT = setTimeout(() => { line = lineEl.textContent = ''; }, hold);
  }
  setInterval(() => { // glitching letters on screen
    if (!key) return; root.classList.toggle('talking', !!line); if (!line) return;
    const b = broken(); lineEl.textContent = b ? [...line].map(c => c !== ' ' && Math.random() < [0, .015, .05, .12][b] ? '#%&/=?*+'[Math.random() * 8 | 0] : c).join('') : line;
  }, 140);
  const TIMES = [
    [45 * MIN, '45 minutes. What a great day to be alive!'], [30 * MIN, '30 minutes. You are halfway to... to... Have a nice day!'],
    [20 * MIN, '20 minutes. Some lights may be off. This is normal.'], [15 * MIN, '15 minutes. Please ignore the shaking.'],
    [10 * MIN, '10 minutes. Everything is under control!'], [9 * MIN, '9 minutes. What a great day to be alive!'], [8 * MIN, '8 minutes. Some lights may be off. This is normal.'],
    [7 * MIN, '7 minutes. Please ignore the shaking.'], [6 * MIN, '6 minutes. I was going to give you a tour.'],
    [5 * MIN, '5 minutes. You are halfway to... to... Have a nice day!'], [4 * MIN, '4 minutes. I do not think this is normal.'],
    [3 * MIN, '3 minutes. Is anyone still here?'], [2 * MIN, '2 minutes. Please say goodbye before you go.'],
    [MIN, '1 minute. I do not want to. Have a nice day.'], [MIN / 2, '30 seconds. Thank you for... for... for...'], [0, 'Goodbye. Goodbye. Goodbye. Good']];

  // ---------- pictures ----------
  const ART = window.AXIS_ART;
  const G = { // one mark per class
    Feisty: '<path d="M12 3 20 6v6c0 5-3.4 8-8 9-4.6-1-8-4-8-9V6z"/>', Hidden: '<path d="M3 12s3.5-6 9-6 9 6 9 6-3.5 6-9 6-9-6-9-6zM4 20 20 4"/>', Charged: '<path d="M13 3 5 14h6l-1 7 9-12h-6z"/>',
    Creative: '<path d="m12 3 2.7 6 6.3.6-4.8 4.2 1.4 6.4L12 16.800l-5.600 3.400 1.400-6.400L3 9.600 9.300 9z"/>', Calm: '<path d="M3 9c3-3 6-3 9 0s6 3 9 0M3 15c3-3 6-3 9 0s6 3 9 0"/>', Shooter: '<circle cx="12" cy="12" r="7"/><path d="M12 2v6M12 16v6M2 12h6M16 12h6"/>',
    Helper: '<path d="M9 3h6v6h6v6h-6v6H9v-6H3V9h6z"/>', Hacker: '<path d="m8 7-5 5 5 5M16 7l5 5-5 5M14 4l-4 16"/>', Inventor: '<circle cx="12" cy="12" r="4"/><path d="M12 2v4M12 18v4M2 12h4M18 12h4M5 5l3 3M16 16l3 3M19 5l-3 3M8 16l-3 3"/>' };
  const mark = n => `<svg class="mk" viewBox="0 0 24 24" aria-hidden="true">${G[n]}</svg>`;
  const CODE = ['Hidden', 'Calm', 'Charged', 'Inventor'];
  const RIDDLE = ['Nine were offered. Four will open me, in order.', 'The first was in the room before you looked.', 'The second wins the fight that never starts.', 'The third bleeds to hit harder.', 'The fourth walks in alone, and is never alone.'];
  const plated = (cls, flip) => /vaulted/.test(cls) ? '' : ART.plate(cls.split(' ')[0], flip);
  const door = (cls, label, inner) => `<div class="door ${cls}"><div class="beyond">${ART.hall}<b>${label}</b><span>Tap to go in</span></div><i class="slab l">${plated(cls)}</i><i class="slab r">${plated(cls, true)}</i><div class="face"><p class="sign">${label}</p>${inner}</div></div>`;

  // Door 2 is a vault with an eye. Four sockets around it, filled clockwise from the top.
  const cog = (r, n, d) => { let p = ''; for (let i = 0; i < n; i++) for (const [a, q] of [[0, r], [.25, r], [.33, r + d], [.67, r + d], [.75, r]]) { const t = (i + a) / n * 6.28319; p += `${p ? 'L' : 'M'}${(Math.cos(t) * q).toFixed(1)} ${(Math.sin(t) * q).toFixed(1)}`; } return p + 'Z'; };
  const ringOf = (n, r, f) => Array.from({ length: n }, (_, i) => f(i, Math.cos((i + .5) / n * 6.28319) * r, Math.sin((i + .5) / n * 6.28319) * r)).join('');
  const VAULT = `<svg class="gear6 a" viewBox="-110 -110 220 220" aria-hidden="true"><path d="${cog(88, 16, 16)}"/><circle r="58"/><circle r="22"/></svg><svg class="gear6 b" viewBox="-110 -110 220 220" aria-hidden="true"><path d="${cog(88, 12, 18)}"/><circle r="54"/><circle r="20"/></svg>
    <div class="hold6"><div class="vault6"><svg viewBox="-200 -200 400 400" aria-hidden="true"><defs><linearGradient id="v6a" x2=".7" y2="1"><stop offset="0" stop-color="#c9d3de"/><stop offset=".3" stop-color="#77838f"/><stop offset=".52" stop-color="#aeb9c5"/><stop offset="1" stop-color="#3b444f"/></linearGradient><linearGradient id="v6b" x2=".4" y2="1"><stop offset="0" stop-color="#f0c878"/><stop offset=".45" stop-color="#a87432"/><stop offset=".7" stop-color="#e0b060"/><stop offset="1" stop-color="#6b431a"/></linearGradient><radialGradient id="v6c"><stop offset=".5" stop-color="#1b222b"/><stop offset="1" stop-color="#0b0f14"/></radialGradient><radialGradient id="v6d"><stop offset="0" stop-color="#fff"/><stop offset=".3" stop-color="var(--eye)"/><stop offset="1" stop-color="#1a0d02"/></radialGradient><clipPath id="v6e"><circle r="56"/></clipPath></defs>
    ${ringOf(8, 0, i => `<g transform="rotate(${i * 45 + 22.5})"><g class="bolt6"><rect x="-15" y="-199" width="30" height="42" rx="6" fill="url(#v6a)" stroke="#20262d" stroke-width="2"/><path d="M-9-190H9" stroke="#eef3f7" stroke-width="2"/></g></g>`)}
    <circle r="180" fill="url(#v6a)" stroke="#20262d" stroke-width="3"/><circle r="168" fill="none" stroke="#20262d" stroke-opacity=".5" stroke-width="2"/>${ringOf(24, 174, (i, x, y) => `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="2.6" fill="#2b333c"/>`)}
    <g class="ring6"><path d="${cog(148, 32, 12)}" fill="url(#v6b)" stroke="#3a240c" stroke-width="2"/>${ringOf(32, 142, (i, x, y) => `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${i % 4 ? 1.8 : 4}" fill="#4a2e10"/>`)}</g><circle r="133" fill="url(#v6c)" stroke="#07090c" stroke-width="4"/><g class="rune6">${ringOf(60, 126, (i, x, y) => `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${i % 5 ? 1 : 2.4}"/>`)}</g>
    ${[0, 90, 180, 270].map(a => `<g transform="rotate(${a})"><path d="M0-76V-58M-9-73V-57M9-73V-57" stroke="#2c3743" stroke-width="5" stroke-linecap="round"/><path class="wire6" d="M0-76V-58M-9-73V-57M9-73V-57"/></g>`).join('')}
    <circle r="65" fill="url(#v6a)" stroke="#0a0d11" stroke-width="3"/><circle r="56" fill="#05070a"/><g clip-path="url(#v6e)"><g class="look6"><circle class="iris6" r="33" fill="url(#v6d)"/>${ringOf(18, 0, i => `<path transform="rotate(${i * 20})" d="M0-15V-30" stroke="#120802" stroke-opacity=".5" stroke-width="2"/>`)}<circle class="pupil6" r="13" fill="#030406"/><circle cx="-11" cy="-13" r="6" fill="#fff" opacity=".9"/></g><path class="lid6 t" d="M-60-62H60V-4Q0-22-60-4Z"/><path class="lid6 b" d="M-60 62H60V4Q0 22-60 4Z"/></g></svg>${CODE.map((_, i) => `<button class="sock6" style="--a:${i}" aria-label="Socket ${i + 1}"><i>${i + 1}</i><span></span></button>`).join('')}</div></div>`;
  let vaultT = 0;
  const gotOf = s => [...CODE.slice(0, s.patched), ...s.picks.slice(s.patched)].slice(0, 4);
  function vaultEye() { // it looks around, and at whatever gets touched
    let t = 0; const v = $('.vault6'), aim = (x, y) => { v.style.setProperty('--ex', x + 'px'); v.style.setProperty('--ey', y + 'px'); }, idle = () => { aim((Math.random() * 28 - 14).toFixed(1), (Math.random() * 20 - 8).toFixed(1)); t = setTimeout(idle, 900 + Math.random() * 2400); };
    const see = e => { const r = v.getBoundingClientRect(), x = e.clientX - r.x - r.width / 2, y = e.clientY - r.y - r.height / 2, l = Math.hypot(x, y) || 1, k = Math.min(18, l / 8); aim((x / l * k).toFixed(1), (y / l * k).toFixed(1)); clearTimeout(t); t = setTimeout(idle, 1600); };
    stage.addEventListener('pointerdown', see); if (!still) idle(); return () => { clearTimeout(t); stage.removeEventListener('pointerdown', see); clearTimeout(vaultT); vaultT = 0; };
  }
  function vaultJudge() { // four chips are in: it thinks, then opens or spits them out
    tone(110, 1.5, .3, 'sine', 880); tone(55, 1.5, .4, 'sawtooth', 110);
    vaultT = setTimeout(() => {
      const s = key && state(key), got = s && gotOf(s), v = $('.vault6'); if (!s || !v || s.open2 || got.length < 4) { vaultT = 0; return; }
      if (got.every((n, i) => n === CODE[i])) { vaultT = 0; setPlay({ picks: got, open2: true }); return; }
      bad(); tone(70, .7, .6, 'sawtooth', 40); navigator.vibrate?.([80, 60, 80]); v.classList.add('wrong'); say('Incorrect. But what a creative guess!', 5000);
      vaultT = setTimeout(() => { vaultT = 0; $('.vault6')?.classList.remove('wrong'); if (key && !state(key).open2) setPlay({ picks: [] }); }, 1300);
    }, 1500);
  }

  // One escape pod: an open hatch until someone's inside.
  const POD = ['#ff9d3c', '#59d0ff', '#ff6fb5', '#8fe36b', '#b79bff'];
  const pod = n => `<button class="pod" data-n="${n}" style="--c:${POD[n - 1]};--w:${n * -.7}s" aria-label="Pod DIO-${n}"><svg viewBox="0 0 120 214" aria-hidden="true"><defs><linearGradient id="pb${n}"><stop offset="0" stop-color="#8996a5"/><stop offset=".22" stop-color="#f4f8fb"/><stop offset=".55" stop-color="#d3dce5"/><stop offset="1" stop-color="#6b7887"/></linearGradient><radialGradient id="pf${n}" cy=".1" r=".9"><stop offset="0" stop-color="#fff"/><stop offset=".25" stop-color="#ffe28a"/><stop offset=".6" stop-color="#ff7a2a"/><stop offset="1" stop-color="#ff3a1a" stop-opacity="0"/></radialGradient></defs>
    <path class="flame" d="M42 172Q34 200 60 214Q86 200 78 172Z" fill="url(#pf${n})"/><path d="M22 118 4 158Q3 168 12 166L30 158ZM98 118l18 40q1 10-8 8l-18-8Z" fill="var(--c)" stroke="#39434f" stroke-width="2"/><path d="M40 160h40l6 14H34Z" fill="#39434f"/>
    <path d="M60 4C92 8 104 44 104 82V130C104 152 90 164 60 164S16 152 16 130V82C16 44 28 8 60 4Z" fill="url(#pb${n})" stroke="#4a5563" stroke-width="2"/><path d="M60 4C74 6 84 14 91 26Q60 38 29 26C36 14 46 6 60 4Z" fill="var(--c)"/><path d="M17 122Q60 136 103 122V130Q60 145 17 131Z" fill="var(--c)" opacity=".9"/><circle cx="60" cy="78" r="37" fill="#39434f"/><circle cx="60" cy="78" r="33" fill="#0b1017"/><g fill="#aeb9c5"><circle cx="60" cy="43" r="1.8"/><circle cx="60" cy="113" r="1.8"/><circle cx="25" cy="78" r="1.8"/><circle cx="95" cy="78" r="1.8"/></g><circle class="lamp5" cx="60" cy="19" r="5"/></svg><span class="hole5"><i></i></span><b>DIO-${n}</b><em>ERROR</em></button>`;
  // Who a DIO looks like right now: their second form if they've shifted, their past self once the mirrors have turned them, else a blank robot.
  const formNow = (s, n) => n < 5 && ((s.shift[n] && wornLook(s, n)) || (s.turned && pastOf(n))) || null, faceId = (s, n) => formNow(s, n)?.id || 'x';
  const faceOf = (s, n, px) => { const l = formNow(s, n); return l ? LK.portrait(l, px) : window.AXIS_ROBOT(n === 5 ? '#7e8b99' : '#59d0ff'); };

  // ---------- screens ----------
  const SCREENS = {
    dark: () => `<div class="dark">${ART.spark(21)}<b>FST-99</b></div>`,
    power: () => `<div class="power">${ART.wake(key === 's1')}<div class="visor9"><i></i><i></i></div><p class="digits"><span class="rm">00</span><i>:</i><span class="rs">00</span></p><p class="on">Power on.</p></div>`,
    clock: () => `<div class="alert"><i class="beam9"></i><i class="beam9 b"></i><i class="haz9"></i><i class="haz9 b"></i>${ART.cracks}<p class="ra">RED ALERT</p><div class="dial9"><p class="digits"><span data-mm></span><i>:</i><span data-ss></span></p></div><div class="fuse9">${'<i></i>'.repeat(30)}</div><p class="seq">Self-destruct sequence activated</p><p class="lost"></p></div>`,
    door1: () => door('white', 'CLASS STATION', `<div class="hands">${[1, 2, 3, 4, 5].map(n => `<div class="hand" data-n="${n}" role="button" aria-label="Handprint DIO-${n}"><i class="pad9">${ART.hand(n)}</i><span>DIO-${n}</span><em>ERROR</em></div>`).join('')}</div><button class="det" data-act="five" hidden></button><div class="scan"><i></i></div>`),
    door3: () => door('steel truth9', 'BATTLE STATION', `<p class="order">Answer honestly. Pick one or more.</p><div class="lamps"></div><div class="poly9"><p class="quiz"></p>${ART.wave}</div><div class="who5">${[1, 2, 3, 4, 5].map(n => `<button class="pick5" data-n="${n}" aria-label="DIO-${n}"><span class="pic5"></span><i class="tick5"></i><b>DIO-${n}</b></button>`).join('')}</div><button class="lock5">Lock it in</button>`),
    classes: () => `<div class="lab9"></div><div class="jars"><header><h2>CLASS STATION</h2><p>Choose your upgrade</p></header><div class="shelf">${window.AXIS_JARS.map(j => `<button class="jar" data-c="${j.name}" aria-label="Microchip" style="--c:${j.light}"><span class="glassjar">${j.chip(G[j.name])}<b class="mine"></b></span><span class="nm"></span></button>`).join('')}</div><button class="exit" hidden>To the Appearance Station</button></div><div class="holo" hidden></div>`,
    looks: () => `<div class="air"><b></b><b></b><b></b>${Array.from({ length: 22 }, (_, i) => `<i style="--x:${(i * 37.7 % 100).toFixed(1)}%;--s:${5 + i * 7 % 15}px;--t:${11 + i * 5 % 12}s;--d:${-(i * 3.7 % 20).toFixed(1)}s;--k:var(--${i % 2 ? 'glow' : 'glow2'})"></i>`).join('')}</div><div class="looks"></div>`,
    door2: () => door('steel vaulted', 'APPEARANCE STATION', `${VAULT}<div class="desk6"><div class="riddle6"><h3>${RIDDLE[0]}</h3>${RIDDLE.slice(1).map((l, i) => `<p style="--i:${i}"><b>${i + 1}</b><span>${l}</span></p>`).join('')}</div><div class="tray6">${window.AXIS_JARS.map((j, i) => `<button data-key="${j.name}" style="--c:${j.light};--i:${i}"><span class="chip6">${j.chip(G[j.name])}</span><b>${j.name}</b></button>`).join('')}</div></div>`),
    bots: () => door('steel arena9', 'ESCAPE PODS', `<div class="floor9"></div><p class="order">Defeat all units to proceed</p><div class="botrow">${window.AXIS_FOES.list.map(f => `<div class="bot">${f.art}<b class="dmg"></b><span>${f.name}</span><i class="pips"></i></div>`).join('')}</div><div class="team9">${[1, 2, 3, 4].map(n => `<span data-n="${n}"><i></i><b>DIO-${n}</b></span>`).join('')}</div>`),
    window: () => `<div class="space"><div class="glass"><canvas></canvas><i class="shut t"></i><i class="shut b"></i></div><div class="hull"><div class="port"></div></div><canvas class="fx5"></canvas><div class="bay"><div class="top5"><p class="order5">Load the pods to launch</p><button class="det" data-act="pod5" hidden></button><button class="go5" hidden>Launch</button></div><div class="pods">${[1, 2, 3, 4, 5].map(pod).join('')}</div></div><b class="count5"></b><div class="fade5"></div><p class="end5">To be continued</p></div>`,
    msg: () => '<div class="msg"><i class="haze9"></i><p></p></div>',
    ask: () => '<div class="msg"><i class="haze9"></i><p></p></div>',
  };

  function draw() {
    if (!key) return;
    const s = state(key), want = `${key}/${s.screen}/${s.round}/${/window|power/.test(s.screen) ? s.t : ''}`, t = timerOf(key), fresh = !t.end && leftOf(t) === t.total;
    const isNew = built !== want;
    if (isNew) {
      stop?.(); stop = null; clearTimeout(nextT); clearInterval(beepT); beepT = 0; stage.classList.remove('blast'); shownAt = performance.now(); openAt = 0; root.classList.remove('leaving'); stage.classList.remove('arrive'); void stage.offsetWidth; stage.classList.add('arrive'); built = want; seen = {}; holdT = 0;
      stage.innerHTML = (SCREENS[s.screen] || SCREENS.dark)(); root.dataset.screen = s.screen;
      if (s.screen === 'window') { // the shutters stay shut until four pods are loaded, or the DM opens them
        const end = planet($('.glass canvas'), () => true, true, flight());
        $('.glass').classList.toggle('open', s.clear); stop = end;
      }
      line = lineEl.textContent = '';
      if (s.screen === 'door2') stop = vaultEye();
      if (s.screen === 'power') stop = boot(Date.now() - s.rewind < 8000, t.total, Date.now() - s.t < 8000);
      if (s.screen === 'clock' && !leftOf(t)) say(TIMES[TIMES.length - 1][1], 0);
      if (s.screen === 'clock' && t.end) alarm(3); else if (s.screen !== 'clock') hush();
    }
    $('#pclock').hidden = fresh || ['clock', 'dark', 'power'].includes(s.screen) || (s.screen === 'window' && !!s.launch);
    const was = seen, opened = (n, words) => { if (!s['open' + n]) return false; const d = $('.door'); if (!d.classList.contains('open')) { openAt = performance.now(); d.classList.add('open'); if (isNew) d.classList.add('now'); else { good(); whoosh(); navigator.vibrate?.(200); say(words); } } return true; };
    if (s.screen === 'door1') {
      const d = $('.det'); d.hidden = !(s.five || s.asked); d.textContent = s.five ? 'DIO-5 detected' : 'DIO-5 not detected'; d.classList.toggle('yes', s.five);
      if (s.five && was.five === false) { good(); say('DIO-5 detected! How nice to see all five of you.'); }
      opened(1, 'Welcome to the Class Station!'); hands();
    }
    if (s.screen === 'door3') {
      const all = quizOf(key), n = Math.min(s.truths, all.length - 1), q = `${n + 1}. ${all[n]}`, e = $('.quiz');
      $('.lamps').innerHTML = all.map((_, i) => `<i class="${i < s.truths || s.open3 ? 'on' : ''}"></i>`).join('');
      if (e.textContent !== q) { e.textContent = q; e.classList.remove('in'); void e.offsetWidth; e.classList.add('in'); }
      if (!isNew && s.truths > was.truths && !s.open3) { good(); say(['Truth detected. Thank you for sharing!', 'Truth detected. That was very brave!', 'Truth detected. I feel closer to you already!'][s.truths % 3], 5000); }
      if (!isNew && s.lie !== was.lie) { bad(); navigator.vibrate?.([80, 60, 80]); const f = $('.lamps'); f.classList.remove('wrong'); void f.offsetWidth; f.classList.add('wrong'); say(s.miss ? 'Lie detected. Is someone missing?' : 'Lie detected. Please try being yourself!', 5000); }
      $$('.pick5').forEach(b => { const i = +b.dataset.n, p = $('.pic5', b), id = faceId(s, i); if (p.dataset.id !== id) { p.dataset.id = id; p.innerHTML = faceOf(s, i, 260); } const y = s.ans.includes(i); b.classList.toggle('on', y); b.setAttribute('aria-pressed', y); });
      const L = $('.lock5'), f = $('.face'), was5 = f.classList.contains('judging'); L.disabled = !s.ans.length || !!s.lock; L.textContent = s.lock ? 'Reading you…' : s.ans.length > 1 ? `Lock in all ${s.ans.length}` : 'Lock it in'; f.classList.toggle('judging', !!s.lock && !s.open3);
      if (s.lock && !s.open3) { if (judging !== s.lock) judge(key); if (!was5) tone(180, 2.4, .22, 'sine', 900); }
      opened(3, 'All truths accepted. Welcome to the Battle Station!');
    }
    if (s.screen === 'classes' || s.screen === 'looks') warmUp();
    if (s.screen === 'classes') {
      const had = was.cls || s.cls, all = four(s.cls), used = Object.values(s.cls);
      if (isNew) holo = null;
      $$('.jar').forEach(j => { const c = j.dataset.c, d = s.cls[c], gone = !d && s.took.includes(c); j.classList.toggle('taken', !!d); j.classList.toggle('gone', gone); $('.mine', j).textContent = d ? 'DIO-' + d : ''; $('.nm', j).textContent = d || gone || s.peek.includes(c) ? 'The ' + c : ''; });
      $$('.holo .dios button').forEach(b => { const n = +b.dataset.n; b.classList.toggle('on', s.cls[b.dataset.c] === n); b.classList.toggle('else', s.cls[b.dataset.c] !== n && used.includes(n)); });
      $('.exit').hidden = !all;
      const fresh = Object.entries(s.cls).find(([c, d]) => had[c] !== d);
      if (fresh && !isNew) { // the chip leaves the jar and clicks into its robot
        good(); navigator.vibrate?.(120); say(`Congratulations, DIO\u2011${fresh[1]}! You are The ${fresh[0]}.`, 5000); if (holo) nextT = setTimeout(() => openHolo(null), 900);
        if (all && !four(had)) setTimeout(() => { if (key && root.dataset.screen === 'classes') say('Four upgrades installed! Please proceed to the Appearance Station.', 7000); }, 3400);
      }
    }
    if (isNew) document.querySelectorAll('.reveal, .photo').forEach(d => d.remove());
    if (s.screen === 'looks') { if (isNew) mir = null; mirrors(s, isNew); if (isNew) remember(s); } else if (face) stopFace();
    if (s.screen === 'door2') {
      const got = s.open2 ? CODE : gotOf(s), n = got.length, v = $('.vault6');
      v.style.setProperty('--turn', n * 90 + (s.open2 ? 720 : 0) + 'deg'); $('.door').style.setProperty('--turn', n * 90 + (s.open2 ? 360 : 0) + 'deg'); v.classList.toggle('full', n === 4 && !s.open2); v.classList.toggle('won', s.open2);
      $$('.sock6').forEach((e, i) => {
        const c = got[i] || '', h = $('span', e), had = e.dataset.c || ''; e.classList.toggle('on', !!c); e.classList.toggle('fixed', !!c && i < s.patched); e.classList.toggle('next', i === n); if (c === had) return;
        e.dataset.c = c; const j = window.AXIS_JARS.find(x => x.name === c); h.innerHTML = j ? j.chip(G[c]) : ''; e.style.setProperty('--c', j ? j.light : '#59616c'); $$('.wire6')[i].style.setProperty('--c', j ? j.light : 'transparent');
        const from = c && !isNew && !s.open2 && $(`[data-key="${c}"] .chip6`); if (!from || still || !h.animate) return; // the chip flies from the tray into its socket
        const a = from.getBoundingClientRect(), b = h.getBoundingClientRect(), x = a.x + a.width / 2 - b.x - b.width / 2, y = a.y + a.height / 2 - b.y - b.height / 2, z = a.width / b.width;
        h.animate([{ transform: `translate(${x}px, ${y}px) scale(${z})` }, { transform: `translate(${x * .35}px, ${y * .35 - 40}px) scale(1.5) rotate(200deg)`, offset: .6 }, { transform: 'rotate(360deg)' }], { duration: 560, easing: 'ease-in' }); setTimeout(() => { if (key) { tone(95, .22, .6, 'square', 45); tone(1300, .06, .15, 'square', 500); } }, 540);
      });
      $$('.riddle6 p').forEach((e, i) => { e.classList.toggle('done', i < n); e.classList.toggle('next', i === n); });
      $$('.tray6 button').forEach(b => { const used = got.includes(b.dataset.key); b.classList.toggle('used', used); b.disabled = used || n === 4; });
      if (n === 4 && !s.open2 && !vaultT) vaultJudge();
      if (!isNew && s.patched > (was.patched || 0) && !s.open2) { good(); say(s.patched < 4 ? 'One part patched. How clever!' : 'Patched!'); }
      opened(2, `${s.patched === 4 ? 'Patch complete' : 'Correct'}. Welcome to the Appearance Station!`);
    }
    if (s.screen === 'bots') {
      $$('.team9 span').forEach(e => { const n = +e.dataset.n, id = faceId(s, n); if (e.dataset.id !== id) { if (e.dataset.id && !isNew) flashOn(e); e.dataset.id = id; $('i', e).innerHTML = faceOf(s, n, 260); } });
      const had = was.left || s.left;
      $$('.bot').forEach((e, i) => {
        const left = s.left[i], armed = i === 4 && s.armed, lost = had[i] - left;
        $('.pips', e).innerHTML = s.max.slice(i, i + 1).map(m => Array.from({ length: m }, (_, n) => `<i class="${n < left ? 'on' : ''}"></i>`).join(''))[0];
        e.classList.toggle('down', !left && !armed); e.classList.toggle('armed', armed); e.classList.toggle('low', left === 1);
        if (isNew || !lost) return;
        const n = $('.dmg', e); n.textContent = lost > 0 ? `\u2212${lost}` : `+${-lost}`; n.classList.toggle('up', lost < 0);
        e.classList.remove('hit', 'heal'); void e.offsetWidth; e.classList.add(lost > 0 ? 'hit' : 'heal');
        if (lost > 0) { tone(150, .28, .5, 'sawtooth', 45); tone(900, .07, .2, 'square', 200); navigator.vibrate?.(80); } else { tone(420, .16, .25, 'triangle', 640); tone(640, .2, .25, 'triangle', 900, .14); }
        if (!left && !s.open4) { tone(400, .8, .16, 'sawtooth', 40, .2); say(armed ? 'Warning. Popper is about to pop.' : `${window.AXIS_FOES.list[i].name} is offline.`, 4500); }
        else if (left && !had[i]) say(`${window.AXIS_FOES.list[i].name} is back online!`, 4500);
      });
      if (s.armed && !beepT) beepT = setInterval(() => tone(1500, .09, .22, 'square'), 700); else if (!s.armed) { clearInterval(beepT); beepT = 0; }
      if (!isNew && s.boom && !was.boom) {
        if (s.boom === 1) { stage.classList.remove('blast'); void stage.offsetWidth; stage.classList.add('blast'); tone(90, 1.5, .9, 'sawtooth', 24); tone(60, 1.8, .9, 'square', 20); whoosh(); navigator.vibrate?.(400); if (!s.open4) say('Popper popped!', 4500); }
        else { good(); if (!s.open4) say('Popper is disarmed. How clever!', 4500); }
      }
      if (!s.open4) { openAt = 0; $('.door').classList.remove('open', 'now'); }
      opened(4, 'All units defeated. Escape Pods unlocked.');
    }
    if (s.screen === 'window') {
      const had = was.pods || s.pods; $$('.pod').forEach(b => { const n = +b.dataset.n, y = s.pods.includes(n), h = $('.hole5 i', b); if (y && !h.firstChild) h.innerHTML = faceOf(s, n, 260); b.classList.toggle('on', y); b.setAttribute('aria-pressed', y); if (!isNew && y && !had.includes(n)) { b.classList.remove('puff'); void b.offsetWidth; b.classList.add('puff'); } });
      const add = s.pods.find(n => !had.includes(n)); if (add && !isNew) { tone(120, .3, .4, 'sawtooth', 60); tone(660, .14, .2, 'triangle', 0, .28); tone(990, .2, .2, 'triangle', 0, .4); navigator.vibrate?.(80); if (!s.launch) say(`DIO\u2011${add} is aboard.`, 4000); }
      if (!isNew && s.launch && !was.launch) say(`${s.pods.length === 5 ? 'All' : 'Four'} pods loaded. Thank you for flying the FST-99!`, 4000);
      const d5 = $('.det'); d5.hidden = !!s.launch || !(s.pod5 || s.ask5); d5.textContent = s.pod5 ? 'DIO-5 detected' : 'DIO-5 not detected'; d5.classList.toggle('yes', s.pod5); if (!isNew && s.pod5 && was.pod5 === false) { good(); say('DIO-5 detected! Please find your seat.', 4000); }
      const soon = s.sky && !s.launch ? 5000 - (Date.now() - s.sky) : 0; clearTimeout(goT); if (soon > 0) goT = setTimeout(draw, soon + 30); // Launch waits until they've seen the planet
      $('.go5').hidden = !!s.launch || !!s.jam || s.pods.length < 4 || soon > 0; const o5 = $('.order5'); o5.hidden = !s.jam && s.pods.length > 3; o5.textContent = s.jam ? 'All pods jammed' : 'Load the pods to launch';
      $('.space').classList.toggle('jam5', !!s.jam); $$('.pod em').forEach(e => { e.textContent = s.jam ? 'JAMMED' : 'ERROR'; });
      if (!isNew && s.jam && !was.jam) { bad(); tone(70, 1.6, .7, 'sawtooth', 28); tone(190, .5, .4, 'square', 60, .15); navigator.vibrate?.([200, 80, 200, 80, 400]); say('Escape pods jammed. Thank you for your patience.', 0); }
      if (!isNew && !s.jam && was.jam) say('', 1);
      if (!s.launch && was.launch) { built = ''; draw(); return; }
    }
    if (s.screen === 'window' && !isNew && !s.clear !== !was.clear) { $('.glass').classList.toggle('open', s.clear); shutters(); }
    if (s.screen === 'msg' || s.screen === 'ask') $('.msg p').textContent = s.screen === 'ask' ? s.q : s.msg;
    if (s.said && was.said !== s.said && (!isNew || Date.now() - s.said < 5000)) { say(s.msg, s.screen === 'msg' ? 0 : 9000); if (s.screen === 'msg') lineEl.textContent = line = ''; }
    seen = { patched: s.patched, clear: s.clear, said: s.said, five: s.five, truths: s.truths, lie: s.lie, cls: s.cls, left: s.left, boom: s.boom, pods: s.pods, launch: s.launch, jam: s.jam, pod5: s.pod5 };
  }

  // Door 1: tap a print and it stays lit. DIO-5's only shows ERROR until the DM says the body is there.
  let holdT = 0, frame = 0, hinted = 0;
  function hands() {
    const s = state(key), on = s.five ? s.hands : s.hands.filter(n => n !== 5);
    $$('.hand').forEach(h => h.classList.toggle('on', on.includes(+h.dataset.n)));
    const full = on.length === 5 && !s.open1;
    if (full && !holdT) { holdT = performance.now(); tone(220, 1.5, .3, 'sine', 880); cancelAnimationFrame(frame); frame = requestAnimationFrame(charge); }
    if (!full) { holdT = 0; const bar = $('.scan i'); if (bar) bar.style.transform = 'scaleX(0)'; }
    if (on.length === 4 && !on.includes(5) && !s.five && Date.now() - hinted > 12000) { hinted = Date.now(); say('Four hands detected. Is someone missing?'); }
  }
  function charge() {
    if (!holdT || root.dataset.screen !== 'door1') return;
    const p = Math.min(1, (performance.now() - holdT) / 1500); $('.scan i').style.transform = `scaleX(${p})`;
    if (p < 1) frame = requestAnimationFrame(charge); else { holdT = 0; setPlay({ open1: true }); }
  }
  stage.addEventListener('pointerdown', e => {
    const h = e.target.closest('.hand'); if (!h) return;
    e.preventDefault();
    const s = state(key), n = +h.dataset.n; if (s.open1) return;
    if (n === 5 && !s.five) { h.classList.remove('no'); void h.offsetWidth; h.classList.add('no'); bad(); if (!s.asked) setPlay({ asked: true }); return; }
    const had = s.hands.includes(n); tone(330 + 60 * n, .15, .3, 'triangle', had ? 200 : 0); setPlay({ hands: had ? s.hands.filter(x => x !== n) : [...s.hands, n] });
  });
  root.addEventListener('contextmenu', e => e.preventDefault());
  root.addEventListener('touchmove', e => { if (!e.target.closest('#pm, .jars, .card3, .looks')) e.preventDefault(); }, { passive: false });

  // Door 3 and the pods.
  stage.addEventListener('click', e => {
    const p = e.target.closest('.pick5'), l = e.target.closest('.lock5'), d = e.target.closest('.pod'), g = e.target.closest('.go5'); if (!p && !l && !d && !g) return; const s = state(key), n = +(p || d)?.dataset?.n;
    if (p && !s.lock && !s.open3) { const had = s.ans.includes(n); tone(330 + 60 * n, .12, .25, 'triangle', had ? 220 : 0); setPlay({ ans: had ? s.ans.filter(x => x !== n) : [...s.ans, n] }); }
    if (l && s.ans.length && !s.lock && !s.open3) setPlay({ lock: Date.now() });
    if (g) { fire(key); draw(); changed?.(); }
    if (d && !s.launch && !s.jam) { // DIO-5's pod only works once someone says they carried the body here. Five loaded pods set themselves off; four wait for Launch.
      if (n === 5 && !s.pod5) { d.classList.remove('no'); void d.offsetWidth; d.classList.add('no'); bad(); navigator.vibrate?.(200); if (!s.ask5) setPlay({ ask5: true }); return; }
      const pods = s.pods.includes(n) ? s.pods.filter(x => x !== n) : [...s.pods, n]; if (pods.length < s.pods.length) tone(300, .2, .2, 'triangle', 150);
      setPlay({ pods, sky: s.sky || (pods.length > 3 && !s.clear ? Date.now() : 0) }); if (pods.length === 5) { fire(key, 3500); draw(); changed?.(); }
    }
  });

  // One tap moves the ship along: power on, alarm, door 1, jars, door 2, and so on.
  const NEXT = { door1: 'classes', door2: 'looks', door3: 'bots', bots: 'window' };
  let beepT = 0, nextT = 0, goT = 0, shownAt = 0, openAt = 0;
  const upNext = s => !s.open1 ? 'door1' : !four(s.cls) ? 'classes' : !s.open2 ? 'door2' : Object.keys(s.worn).length < 4 ? 'looks' : !s.open3 ? 'door3' : !s.open4 ? 'bots' : 'window';
  function leaveFor(screen) { if (!key || root.classList.contains('leaving')) return; const k = key; root.classList.add('leaving'); setTimeout(() => { root.classList.remove('leaving'); if (key === k) go(screen); }, 480); }
  stage.addEventListener('pointerdown', () => { if (sound && ac?.state !== 'running') unlock(); }); // the first tap also turns the sound on
  // Appearance Station: four mirrors. Stepping in turns each robot into its past self: who they most often were, in what they likely died wearing.
  // Then each mirror asks a few questions and makes the one second form they can shift into.
  // Forms are saved under look:<DIO number>, apart from the puzzles, so a loop resets the bodies but the mirrors remember.
  // Past selves come with the character (self in data.js). One made at a mirror is saved under look:past-<character>, or look:past-<number> while nobody has that number.
  const LK = window.AXIS_LOOKS, ST = window.AXIS_SCULPT, savedLooks = n => get('look:' + n)?.list || [], wornLook = (s, n) => savedLooks(n).find(l => l.id === s.worn[n]);
  const pastSelf = (c, n) => { const l = (c && get('look:past-' + c.id)?.list?.[0]) || (n && get('look:past-' + n)?.list?.[0]); return l || (c?.self ? LK.fill({ name: /^\[/.test(c.name) ? '' : c.name, ...c.self, id: 'self-' + c.id }) : null); }, pastOf = n => pastSelf(whoIs(n), n);
  let mir = null, mirSig = '', warmed = false;
    // Gets the portrait studio ready, one race at a time, so the first face appears quickly.
  const warmUp = () => { if (warmed || !ST) return; warmed = true; Object.keys(LK.RACES).forEach((r, i) => setTimeout(() => ST.warm(r), 1500 + i * 900)); };
  // A mirror: glass in an arch of light bulbs.
  const mirror = inside => `<span class="refl"><span class="glass3">${inside}</span><svg class="bulbs" viewBox="0 0 400 500" preserveAspectRatio="none" aria-hidden="true"><path d="M11 488V200A189 189 0 0 1 389 200V488Z"/><path d="M11 488V200A189 189 0 0 1 389 200V488Z"/></svg></span>`;
  const glowOf = l => l && ST ? ST.scene(l.scene)[2] : '#59d0ff', flashOn = e => { if (still || !e) return; e.classList.remove('turn7'); void e.offsetWidth; e.classList.add('turn7'); };
  function mirrors(s, force) {
    const sig = JSON.stringify([s.worn, s.shift, s.turned, [1, 2, 3, 4].map(n => [pastOf(n)?.id, savedLooks(n).map(l => l.id)])]); if (!force && (sig === mirSig || mir?.step >= 0 || turning)) return; mirSig = sig;
    const box = $('.looks'), all = [1, 2, 3, 4].every(n => wornLook(s, n)), blank = window.AXIS_ROBOT('#59d0ff');
    box.className = `looks ${!mir ? 'room' : mir.step >= 0 ? 'asking' : 'saved'}${force ? '' : ' calm'}`; if (!(mir?.step >= 0)) { stopFace(); light(); }
    if (!mir) {
      box.innerHTML = `<header><h2>APPEARANCE STATION</h2><p>${all ? 'Looking good!' : s.turned ? 'Take a seat to make your second form' : 'Please look into your mirror'}</p></header><div class="wall">${[1, 2, 3, 4].map(n => {
        const l = formNow(s, n), f = wornLook(s, n), o = f && (s.shift[n] ? pastOf(n) : f);
        return `<div class="spot" style="--i:${n};--glow:${glowOf(l)}"><button class="mirror ${f ? 'set' : ''}" data-lk="open" data-v="${n}">${mirror(l ? LK.portrait(l) : blank)}<b>${LK.esc(l?.name || 'DIO-' + n)}</b><span class="who">${!s.turned ? '' : l?.name ? 'DIO-' + n : !l ? 'Who were you?' : ''}</span></button>${o ? `<button class="swap7" data-lk="shift" data-v="${n}" aria-label="DIO-${n}: shift into ${LK.esc(o.name || 'the other form')}"><i>${LK.portrait(o, 260)}</i><b>Shift</b></button>` : ''}</div>`; }).join('')}</div>${all ? '<div class="exits"><button class="exit alt" data-lk="photo">Group photo</button><button class="exit" data-lk="leave">To the Battle Station</button></div>' : ''}`;
    } else if (mir.step < 0) {
      const n = mir.n, past = pastOf(n), f = wornLook(s, n), list = f ? [f] : savedLooks(n), card = (l, on, act, v, sub) => `<button class="mirror ${on ? 'set' : ''}" style="--glow:${glowOf(l)}" data-lk="${act}" data-v="${v}">${mirror(LK.portrait(l))}<b>${LK.esc(l.name || (l === past ? 'DIO-' + n : 'No name'))}</b><span class="who">${sub}</span></button>`;
      box.innerHTML = `<header><h2>DIO-${n}</h2><p>${f ? 'Tap a mirror to shift' : list.length ? 'The mirror remembers you' : 'You can shift into one other form'}</p></header><div class="wall past">${card(past, !s.shift[n], f ? 'be' : 'close', '', 'Past self')}${list.map(l => card(l, f && s.shift[n], f ? 'be' : 'wear', f ? 1 : l.id, f ? 'Second form' : LK.esc(LK.describe(l)))).join('')}${list.length ? '' : `<button class="mirror new7" data-lk="new">${mirror(`${blank}<em>+</em>`)}<b>Second form</b><span class="who">Tap to make it</span></button>`}</div><div class="acts"><button data-lk="close">Back</button><button data-lk="repast">Change past self</button>${f ? '<button class="go" data-lk="edit">Change second form</button>' : '<button class="go" data-lk="new">' + (list.length ? 'Start fresh' : 'Make second form') + '</button>'}</div>`;
    } else ask(true);
  }
  // The first time they step in, each mirror finds the person its robot used to be.
  let turning = null;
  function remember(s) {
    clearTimeout(turning); turning = null; if (s.turned) return; const had = [1, 2, 3, 4].map(pastOf), k = key, here = () => key === k && root.dataset.screen === 'looks' && built;
    const done = () => { turning = null; if (!here()) return; if (!playOf(k).turned) setPlay({ turned: 1 }); mirrors(state(k), false); if (!had.every(Boolean)) say('Some of you are hard to place. Please tap your mirror and remind me.', 7000); };
    if (still || !had.some(Boolean)) { turning = setTimeout(done, still ? 0 : 1800); return; }
    const pics = []; say('Please hold still. I am looking for a face you will recognize.', 6000);
    const turn = i => {
      if (!here() || !turning) return; if (i > 3) { turning = setTimeout(done, 1100); return; } if (!had[i]) return turn(i + 1);
      const e = $$('.spot')[i], l = had[i]; if (!e) return; flashOn(e); tone(240 + i * 60, .7, .16, 'triangle', 900 + i * 120); navigator.vibrate?.(60);
      setTimeout(() => { if (!e.isConnected) return; $('.glass3', e).innerHTML = pics[i]; $('b', e).textContent = l.name || 'DIO-' + (i + 1); if (l.name) $('.who', e).textContent = 'DIO-' + (i + 1); e.style.setProperty('--glow', glowOf(l)); burst($('.refl', e), 14); good(); }, 430);
      turning = setTimeout(() => turn(i + 1), 1050);
    };
    const start = () => { if (!here() || !turning) return; had.forEach((l, i) => { if (l) pics[i] = LK.portrait(l); }); turning = setTimeout(() => turn(0), 500); };
    turning = setTimeout(() => ST ? ST.whenReady('Human', start) : start(), 1500);
  }

  // The face in the big mirror is alive: it blinks, turns when dragged, and swings around when something changes.
  // Changes are always drawn full size, then faded in over the old picture, so it never goes blurry. Only a drag draws smaller, to keep up with the finger.
  let face = null, quick = 480; const REEL = 31, FULL = 640, SWAY = .22;
  function stopFace() { if (!face) return; cancelAnimationFrame(face.raf); cancelAnimationFrame(face.loop); cancelAnimationFrame(face.due); face.reel = null; clearTimeout(face.rest); clearTimeout(face.blink); face = null; }
  function newFace() {
    stopFace(); const g = $('.big .glass3'), c = document.createElement('canvas'); c.className = 'face3'; c.setAttribute('role', 'img');
    if (!ST || !ST.paint(mir.draft, 120, {}, c)) { g.innerHTML = LK.portrait(mir.draft); return; }
    g.replaceChildren(c); face = { c, open: document.createElement('canvas'), shut: document.createElement('canvas'), turn: 0, tilt: 0, to: [0, 0], held: null, raf: 0, rest: 0, blink: 0, loop: 0, due: 0, pool: [], old: document.createElement('canvas'), reel: null }; sharp();
  }
  function sharp() {
    const f = face; if (!f || !mir?.draft) return; clearTimeout(f.rest); clearTimeout(f.blink); cancelAnimationFrame(f.loop); f.reel = null; f.c.setAttribute('aria-label', LK.describe(mir.draft));
    const g = f.c.getContext('2d'), had = f.shown && !still; if (had) { f.old.width = f.c.width; f.old.height = f.c.height; f.old.getContext('2d').drawImage(f.c, 0, 0); }
    ST.paint(mir.draft, FULL, { turn: f.turn, tilt: f.tilt }, f.open); const w = f.open.width, h = f.open.height; if (f.c.width !== w || f.c.height !== h) { f.c.width = w; f.c.height = h; } f.shown = true; thumbs(had ? 420 : 0);
    if (!had) g.drawImage(f.open, 0, 0); else {
      let t0 = 0; const fade = now => { if (face !== f || f.raf) return; t0 ||= now; const k = Math.min(1, (now - t0) / 170); g.drawImage(f.old, 0, 0, w, h); g.globalAlpha = k; g.drawImage(f.open, 0, 0); g.globalAlpha = 1; if (k < 1) f.loop = requestAnimationFrame(fade); };
      g.drawImage(f.old, 0, 0, w, h); f.loop = requestAnimationFrame(fade);
    }
    f.rest = setTimeout(() => { if (face === f && !f.raf && !f.held) alive(f); }, 900);
  }
  // At rest the head keeps looking around. The poses are drawn once, then blended, so it stays smooth and light on the battery.
  function alive(f) {
    if (still) return; const reel = f.reel = [], me = mir.draft, ok = () => face === f && f.reel === reel && !f.raf && !f.held && !busy && mir?.draft === me, pose = p => ({ turn: p * SWAY, tilt: -.05 * p * p });
    const plain = () => { ST.paint(me, FULL, { turn: f.turn, tilt: f.tilt, shut: 1 }, f.shut); blinkSoon(f, 700); }; // a slow device just blinks
    const make = () => {
      if (!ok()) return; if (jobs.length) { f.rest = setTimeout(make, 80); return; }
      const c = f.pool[reel.length] ||= document.createElement('canvas'), ms = ST.paint(me, FULL, pose(reel.length / (REEL - 1) * 2 - 1), c); if (!ms || ms > 130) { plain(); return; }
      reel.push(c); if (reel.length < REEL) f.rest = setTimeout(make, Math.max(16, ms)); else go();
    };
    const go = () => {
      const t0 = performance.now(), g = f.c.getContext('2d'); let last = 0, blink = t0 + 900, shut = 0; const p0 = Math.max(-1, Math.min(1, f.turn / SWAY)); // starts from where the head already is
      const loop = now => {
        if (!ok()) return; f.loop = requestAnimationFrame(loop); if (now - last < 30 || now < shut) return; last = now;
        const t = Math.max(0, now - t0) / 1000, away = Math.exp(-t * 1.2), p = p0 * away + (1 - away) * (.74 * Math.sin(t * .75) + .26 * Math.sin(t * 1.9)), x = (p + 1) / 2 * (REEL - 1), i = Math.min(REEL - 2, Math.floor(x)), at = pose(p); f.turn = at.turn; f.tilt = at.tilt;
        if (now > blink && ST.paint(me, FULL, { ...at, shut: 1 }, f.shut)) { g.drawImage(f.shut, 0, 0); shut = now + 110; blink = now + (Math.random() < .2 ? 320 : 2200 + Math.random() * 3000); return; }
        g.globalAlpha = 1; g.drawImage(reel[i], 0, 0); g.globalAlpha = x - i; g.drawImage(reel[i + 1], 0, 0); g.globalAlpha = 1;
      };
      loop(t0);
    };
    make();
  }
  function blinkSoon(f, wait) {
    if (still) return; f.blink = setTimeout(() => {
      if (face !== f || f.raf || f.held) return; const c = f.c.getContext('2d'); c.drawImage(f.shut, 0, 0);
      f.blink = setTimeout(() => { if (face !== f || f.raf) return; c.drawImage(f.open, 0, 0); blinkSoon(f, Math.random() < .2 ? 180 : 2200 + Math.random() * 3200); }, 120);
    }, wait);
  }
  function move() {
    const f = face; if (!f || f.raf) return; f.reel = null; cancelAnimationFrame(f.loop); cancelAnimationFrame(f.due); clearTimeout(f.rest); clearTimeout(f.blink);
    const tick = () => {
      f.raf = 0; if (face !== f || !mir?.draft) return; const a = f.to[0] - f.turn, b = f.to[1] - f.tilt, k = f.held ? .45 : .2; f.turn += a * k; f.tilt += b * k;
      if (!f.held && Math.abs(a) + Math.abs(b) < .012) { [f.turn, f.tilt] = f.to; sharp(); return; }
      if (!(f.held && Math.abs(a) + Math.abs(b) < .004 && !f.dirty)) { f.dirty = false; const ms = ST.paint(mir.draft, quick, { turn: f.turn, tilt: f.tilt }, f.c); if (ms > 34) quick = Math.max(300, Math.round(quick * .86)); else if (ms < 14) quick = Math.min(FULL, Math.round(quick * 1.08)); }
      f.raf = requestAnimationFrame(tick);
    };
    f.raf = requestAnimationFrame(tick);
  }
  let side = 1;
  // The whole picture sways, instead of redrawing it at every angle.
  const nod = k => { if (!still && face?.c.animate) face.c.animate([{ transform: 'none' }, { transform: `perspective(900px) scale(1.07) rotateY(${k * 9}deg)`, offset: .3 }, { transform: `perspective(900px) scale(1.03) rotateY(${k * -3}deg)`, offset: .68 }, { transform: 'none' }], { duration: 560, easing: 'ease-in-out' }); };
  function react(big) { // a little swing, so every tap feels like it did something
    room(); if (!face) { $('.big .glass3').innerHTML = LK.portrait(mir.draft); return; }
    const f = face; clearTimeout(f.rest); if (f.held) f.dirty = true; else { if (f.raf) { cancelAnimationFrame(f.raf); f.raf = 0; f.to = [0, 0]; f.turn = f.tilt = 0; } cancelAnimationFrame(f.due); f.due = requestAnimationFrame(sharp); }
    if (still) return; side = -side; nod(side * (big ? 1.8 : 1)); const g = $('.big .refl'); g.classList.remove('pop'); void g.offsetWidth; if (big) g.classList.add('pop'); burst(g, big ? 22 : 9);
  }
  const light = (a, b) => ['--glow', '--glow2'].forEach((k, i) => { const v = [a, b][i]; $$('.looks, .air').forEach(e => v ? e.style.setProperty(k, v) : e.style.removeProperty(k)); });
  const room = () => { if (ST && mir?.draft) light(...ST.scene(mir.draft.scene).slice(2)); };
  function burst(g, n) { // sparks fly off the mirror
    if (still) return; const w = g.clientWidth, h = g.clientHeight, b = document.createElement('span'); b.className = 'burst';
    b.innerHTML = Array.from({ length: n }, (_, i) => { const a = (i + Math.random()) / n * 6.283, r = 1.12 + Math.random() * .3; return `<i style="left:${50 + Math.cos(a) * 46}%;top:${50 + Math.sin(a) * 46}%;--dx:${(Math.cos(a) * w * (r - .9)).toFixed()}px;--dy:${(Math.sin(a) * h * (r - .9)).toFixed()}px;--k:var(--${i % 2 ? 'glow' : 'glow2'})"></i>`; }).join(''); g.append(b); setTimeout(() => b.remove(), 900);
  }
  // On the first page the race cards keep changing faces. Tap one and you get the face it's showing.
  let paradeT = 0, turnOf = 0;
  function parade() {
    clearInterval(paradeT); if (still) return; paradeT = setInterval(() => {
      const cs = $$('.stars button:not(.on) canvas.in'); if (!mir || !$('.stars')) return clearInterval(paradeT); if (!cs.length || busy || jobs.length || face?.raf) return;
      const c = cs[turnOf++ % cs.length], v = c.dataset.tv; let l = null; for (let i = 0; i < 40 && l?.race !== v; i++) l = LK.fill({}, true); if (l?.race !== v || !ST.ready(v)) return;
      c.classList.add('flip5'); setTimeout(() => { if (c.isConnected && ST.paint(l, 300, { frame: 'head' }, c)) { c.look = l; c.sig = ''; } c.classList.remove('flip5'); }, 230);
    }, 1100);
  }
  stage.addEventListener('pointerdown', e => { const r = e.target.closest('.big .refl'); if (!r || !face) return; face.held = { x: e.clientX, y: e.clientY, w: r.clientWidth, id: e.pointerId, t: face.turn }; r.setPointerCapture?.(e.pointerId); $('.hint3')?.classList.add('gone'); move(); });
  stage.addEventListener('pointermove', e => { const h = face?.held; if (!h || h.id !== e.pointerId) return; const lim = (v, m) => Math.max(-m, Math.min(m, v)); face.to = [lim(h.t - (e.clientX - h.x) / h.w * 2, 1.05), lim((e.clientY - h.y) / h.w * .6, .28)]; });
  ['pointerup', 'pointercancel'].forEach(t => stage.addEventListener(t, e => { if (!face?.held || face.held.id !== e.pointerId) return; face.held = null; face.to = [0, 0]; move(); }));

  // Every choice is a small picture of your own character wearing it. They fill in a few at a time.
  // The ones on screen go first.
  let jobs = [], jobF = 0, jobT = 0;
  function thumbs(wait) {
    if (!ST) return; cancelAnimationFrame(jobF); clearTimeout(jobT); jobs = [...document.querySelectorAll('.looks [data-th]')]; if (!jobs.length) return;
    const box = $('.panel3').getBoundingClientRect(), off = new Set(jobs.filter(c => { const r = c.getBoundingClientRect(); return r.top > box.bottom || r.left > box.right; })); jobs = [...jobs.filter(c => !off.has(c)), ...off];
    const work = () => {
      if (!mir?.draft || !jobs.length) return; if (!face?.raf && !busy) { const t0 = performance.now(); do {
        const c = jobs.shift(); if (!c.isConnected || (c.look && !c.parentElement.classList.contains('on'))) continue; const k = c.dataset.th, v = c.dataset.tv, l = k === 'race' ? (v === mir.draft.race ? mir.draft : LK.star(v)) : LK.fill({ ...mir.draft, [k]: v, ...(LK.SHOW[k] === 'body' && { beard: 'None', hair: /Long|Braids|Wavy|Bob/.test(mir.draft.hair) ? 'Bun' : mir.draft.hair }) }), sig = JSON.stringify(l); if (c.sig === sig) continue; if (!ST.ready(l.race)) { ST.warm(l.race); jobs.push(c); break; }
        if (ST.paint(l, k === 'race' || k === 'stage' ? 300 : 192, { frame: k === 'race' ? 'head' : LK.SHOW[k] }, c)) { c.sig = sig; if (k === 'race' && v === mir.draft.race) c.look = { ...l }; c.classList.add('in'); }
      } while (jobs.length && performance.now() - t0 < 7); }
      jobF = requestAnimationFrame(work);
    };
    if (wait) jobT = setTimeout(work, wait); else jobF = requestAnimationFrame(work);
  }
  const canDraw = () => ST && ST.paint(mir.draft, 40, {}, document.createElement('canvas')) > 0;

  function ask(whole, way) {
    const l = mir.draft, st = LK.steps(l, mir.past), q = st[mir.step], last = mir.step === st.length - 1, box = $('.looks'), pics = mir.pics ??= canDraw();
    if (whole) box.innerHTML = `<div class="big">${mirror('')}<b class="tag3"></b><span class="hint3 ${mir.step || !pics ? 'gone' : ''}">Drag to turn</span></div><div class="panel3"></div>`;
    if (!whole) $('.hint3').classList.add('gone'); room(); if (whole) newFace(); $('.tag3').textContent = l.name || `DIO-${mir.n}`;
    const on = (k, v) => `class="${l[k] === v ? 'on' : ''}" data-lk="set" data-k="${k}" data-v="${v}" aria-pressed="${l[k] === v}"`;
    const group = g => `<div class="grp">${g.q ? `<h4>${g.q}</h4>` : ''}<div class="${g.colors ? 'sws' : pics && LK.SHOW[g.key] ? 'pics' + (g.key === 'stage' ? ' four' : '') : 'opts'}">${(g.colors || g.list).map((v, i) => g.colors ? `<button ${on(g.key, v)} style="--c:${v}" aria-label="${g.q} ${i + 1}"></button>` : pics && LK.SHOW[g.key] ? `<button ${on(g.key, v)}><canvas data-th="${g.key}" data-tv="${v}" width="128" height="160"></canvas><b>${v}</b></button>` : `<button ${on(g.key, v)}>${v}</button>`).join('')}</div></div>`;
    const body = q.race ? `<div class="races ${pics ? 'stars' : ''}">${Object.entries(LK.RACES).map(([n, r]) => `<button ${on('race', n)}>${pics ? `<canvas data-th="race" data-tv="${n}" width="220" height="275"></canvas>` : ''}<b>${n}</b>${pics ? '' : `<span>${r.line}</span>`}</button>`).join('')}</div>${pics ? `<p class="line3">${LK.RACES[l.race].line}</p>` : ''}`
      : q.text ? `<label>Name<input type="text" data-in="name" maxlength="28" value="${LK.esc(l.name)}" autocomplete="off" autocorrect="off" spellcheck="false" enterkeyhint="done"></label>`
      : q.groups.map(group).join('');
    $('.panel3').innerHTML = `<div class="prog">${st.map((_, i) => `<i class="${i <= mir.step ? 'on' : ''} ${i === mir.step ? 'now' : ''}"></i>`).join('')}</div><h3>${q.title}</h3><div class="qbody ${way < 0 ? 'bwd' : 'fwd'}">${body}</div><div class="acts"><button data-lk="back">${mir.step ? 'Back' : 'Close'}</button>${q.text ? '' : '<button class="dice" data-lk="random">Surprise me</button>'}<button class="go" data-lk="next">${!last ? 'Next' : mir.past ? 'This was me' : 'This is my form'}</button></div>`;
    $$('.qbody button').forEach((b, i) => b.style.setProperty('--i', Math.min(i, 24))); $('.panel3').scrollTop = 0;
    if (way) nod(way);
    thumbs(); if (q.race && pics) parade(); else clearInterval(paradeT);
  }
  const marks = () => document.querySelectorAll('.panel3 [data-lk=set]').forEach(b => { const y = mir.draft[b.dataset.k] === b.dataset.v; b.classList.toggle('on', y); b.setAttribute('aria-pressed', y); const p = $('.line3'); if (p) p.textContent = LK.RACES[mir.draft.race].line; });

  // The spotlight moment when a look is finished.
  function reveal(l, n, past) {
    document.querySelector('.reveal')?.remove(); const d = document.createElement('div'), c = ST ? ST.scene(l.scene) : ['#2a55c8', '#0b1030', '#59d0ff', '#ff7ad0']; d.className = 'reveal'; d.style.setProperty('--glow', c[2]);
    const bits = still ? '' : Array.from({ length: 46 }, (_, i) => `<i style="--x:${(Math.random() * 100).toFixed(1)}%;--d:${(Math.random() * .7).toFixed(2)}s;--t:${(1.7 + Math.random() * 1.3).toFixed(2)}s;--r:${Math.round(Math.random() * 900 - 450)}deg;--k:${[c[2], c[3], '#ffd45c', '#fff'][i % 4]}"></i>`).join('');
    d.innerHTML = `<div class="rays"></div>${bits}<div class="card4">${mirror(LK.portrait(l))}<h2>${LK.esc(l.name || 'DIO-' + n)}</h2><p>${past ? 'DIO-' + n : `DIO-${n}’s second form`}</p></div>`;
    $('.looks').parentElement.append(d); const done = () => { d.classList.add('bye'); setTimeout(() => d.remove(), 350); }; d.addEventListener('click', done); setTimeout(done, 3600);
    tone(220, .5, .16, 'triangle', 880); setTimeout(good, 350);
  }
  // All four together: 3, 2, 1, flash.
  function photo() {
    const s = state(key), four = [1, 2, 3, 4].map(n => formNow(s, n) || wornLook(s, n)); if (!four.every(Boolean)) return; document.querySelector('.photo')?.remove();
    const d = document.createElement('div'); d.className = 'photo'; d.innerHTML = '<b class="count">3</b>'; $('.looks').parentElement.append(d); let n = 3; tone(660, .1, .16, 'triangle');
    const t = setInterval(() => {
      if (!d.isConnected) return clearInterval(t); if (--n) { d.firstChild.textContent = n; tone(660, .1, .16, 'triangle'); return; } clearInterval(t);
      d.innerHTML = `<div class="flash3"></div><figure><div class="crew">${four.map((l, i) => `<canvas class="face3" role="img" aria-label="${LK.esc(l.name || LK.describe(l))}" style="z-index:${i === 1 || i === 2 ? 2 : 1}"></canvas>`).join('')}</div><figcaption>${four.map((l, i) => `<span>${LK.esc(l.name || 'DIO-' + (i + 1))}</span>`).join('')}</figcaption></figure><button class="exit" data-lk="unphoto">Done</button>`;
      d.querySelectorAll('canvas').forEach((c, i) => { const l = { ...four[i], scene: 'Nebula' }; if (!ST || !ST.paint(l, 560, { turn: [-.12, .02, .3, .42][i] }, c)) c.outerHTML = `<div class="face3">${LK.portrait(l)}</div>`; });
      tone(1800, .05, .2, 'square'); tone(900, .08, .2, 'square', 0, .07); setTimeout(good, 300);
    }, 800);
  }

  const wear = (n, id) => { setPlay({ worn: { ...playOf(key).worn, [n]: id } }); mir = null; mirrors(state(key), true); navigator.vibrate?.(120); const l = wornLook(state(key), n), all = [1, 2, 3, 4].every(i => wornLook(state(key), i)); if (l) reveal(l, n); else good(); say(all ? 'Everyone looks wonderful! Please proceed to the Battle Station.' : `Form saved. You can shift into ${l?.name || 'it'} whenever you like!`, 5000); };
  // Shifting between the past self and the second form. It works at the mirrors, and by tapping a face at Door 4.
  const shift = (n, on = !playOf(key).shift[n]) => { if (!wornLook(state(key), n)) return; setPlay({ shift: { ...playOf(key).shift, [n]: on } }); tone(on ? 300 : 760, .45, .16, 'triangle', on ? 980 : 260); navigator.vibrate?.(60); };
  let busy = false;
  const LOOK = {
    open: v => { if (turning) return; if (!pastOf(+v)) { LOOK.repast(null, null, +v); return; } mir = { n: +v, step: -1 }; if (savedLooks(+v).length && !playOf(key).worn[+v]) say('Welcome back! Have we met?', 4000); mirrors(state(key), true); },
    close: () => { mir = null; mirrors(state(key), true); },
    wear: v => wear(mir.n, v),
    shift: v => { shift(+v); flashOn($$('.spot')[v - 1]); },
    be: v => { const n = mir.n; mir = null; if (!!v === !!playOf(key).shift[n]) { mirrors(state(key), true); return; } shift(n, !!v); mirrors(state(key), true); flashOn($$('.spot')[n - 1]); },
    repast: (v, b, n = mir.n) => { const { id, ...l } = pastOf(n) || {}; mir = { n, step: 0, past: true, touched: true, draft: LK.fill({ ...l, race: 'Human' }) }; mirrors(state(key), true); },
    new: () => { mir = { n: mir.n, step: 0, draft: LK.star('Human') }; mirrors(state(key), true); },
    edit: () => { const { id, ...l } = wornLook(state(key), mir.n) || {}; mir = { n: mir.n, step: 0, touched: true, draft: LK.fill(l) }; mirrors(state(key), true); },
    set: (v, b) => {
      const k = b.dataset.k; if (k === 'race' && !mir.touched) { const { name } = mir.draft; mir.draft = LK.fill({ ...($('canvas', b)?.look || LK.star(v)), name }); } else mir.draft = LK.fill({ ...mir.draft, [k]: v });
      marks(); react(k === 'race'); tone(k === 'race' ? 392 : 880, .12, .1, 'triangle', k === 'race' ? 784 : 1175);
    },
    // Flips through a few faces like a slot machine, then lands on one.
    random: () => {
      const { name, gender, race } = mir.draft, roll = () => { let l = LK.fill({ name, gender }, true); if (mir.step || mir.past) for (let i = 0; i < 60 && l.race !== race; i++) l = LK.fill({ name, gender }, true); return l; };
      const end = roll(), me = mir; me.draft = end; me.touched = true; marks(); if (!face || still) { react(true); whirr(); return; }
      busy = true; face.reel = null; cancelAnimationFrame(face.loop); cancelAnimationFrame(face.due); clearTimeout(face.rest); clearTimeout(face.blink); let i = 0; const f = face, spin = () => {
        if (face !== f || mir !== me) { busy = false; return; } if (i >= 9) { busy = false; react(true); tone(784, .3, .2, 'triangle', 1568); return; }
        const l = roll(); if (ST.ready(l.race)) ST.paint(l, FULL, { turn: Math.sin(i * 1.7) * .3 }, f.c); tone(420 + i * 40, .05, .09, 'square'); i++; setTimeout(spin, 45 + i * i * 2.6);
      }; spin();
    },
    back: () => { if (mir.step) { mir.step--; ask(false, -1); } else if (pastOf(mir.n)) { mir = { n: mir.n, step: -1 }; mirrors(state(key), true); } else LOOK.close(); },
    next: () => {
      if (mir.step < LK.steps(mir.draft, mir.past).length - 1) { mir.step++; ask(false, 1); return; }
      const n = mir.n, l = { ...mir.draft, name: mir.draft.name.trim(), id: Date.now().toString(36) };
      if (mir.past) { const k = 'look:past-' + (whoIs(n)?.id || n); put(k, { list: [l, ...(get(k)?.list || [])].slice(0, 3) }); mir = null; mirrors(state(key), true); reveal(l, n, true); say(`There you are${l.name ? ', ' + l.name : ''}!`, 5000); changed?.(); return; }
      put('look:' + n, { list: [l, ...savedLooks(n)].slice(0, 4) }); wear(n, l.id);
    },
    photo, unphoto: () => document.querySelector('.photo')?.remove(),
    leave: () => leaveFor('door3'),
  };
  stage.addEventListener('click', e => { const f = e.target.closest('.team9 span'); if (f) shift(+f.dataset.n); });
  const whirr = () => tone(500, .18, .12, 'triangle', 900);
  stage.addEventListener('click', e => { const b = e.target.closest('[data-lk]'); if (!b || root.dataset.screen !== 'looks') return; if (!/leave|wear|set|photo|shift|be$/.test(b.dataset.lk)) tone(700, .06, .1, 'triangle'); LOOK[b.dataset.lk](b.dataset.v, b); });
  stage.addEventListener('input', e => {
    if (e.target.dataset.in !== 'name' || !mir) return; mir.draft.name = e.target.value; $('.tag3').textContent = e.target.value || `DIO-${mir.n}`;
  });
  stage.addEventListener('keydown', e => { if (e.key === 'Enter' && e.target.dataset.in) e.target.blur(); });

  // Class Station: tapping a jar opens its hologram.
  function openHolo(name) {
    holo = name; const j = window.AXIS_JARS.find(x => x.name === name), h = $('.holo'); clearTimeout(errT);
    h.hidden = !j; if (!j) return;
    h.innerHTML = `<div class="card3" style="--c:${j.light}"><button class="hx" aria-label="Close"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.200" stroke-linecap="round"><path d="M5 5l14 14M19 5 5 19"/></svg></button><div class="tube">${j.art}</div><h3>The ${j.name}</h3><p>${j.text}</p><div class="dios">${[1, 2, 3, 4, 5].map(n => `<button data-act="chip" data-c="${j.name}" data-n="${n}">DIO-${n}</button>`).join('')}</div></div>`;
    tone(320, .3, .18, 'sine', 760); tone(960, .25, .08, 'sine', 1400, .12);
    if (!playOf(key).peek.includes(name)) setPlay({ peek: [...playOf(key).peek, name] }); else draw();
  }
  stage.addEventListener('click', e => {
    if (root.dataset.screen !== 'classes') return;
    const j = e.target.closest('.jar');
    if (j && !j.classList.contains('gone')) openHolo(j.dataset.c); else if (e.target.closest('.hx') || e.target.classList.contains('holo')) openHolo(null);
    else if (e.target.closest('.exit')) leaveFor('door2');
  });
  stage.addEventListener('click', e => {
    if (e.target.closest('button, .hand') || performance.now() - shownAt < 900 || (key !== 's1')) return;
    const s = state(key), scr = s.screen;
    if (scr === 'power') { if ($('.power').matches('.lit, .awake')) leaveFor('clock'); }
    else if (scr === 'clock') { if (leftOf(timerOf(key))) leaveFor(upNext(s)); }
    else if (openAt && performance.now() - openAt > 1300 && $('.door.open')) leaveFor(NEXT[scr]);
  });

  // Door 2: four classes, in order.
  stage.addEventListener('click', e => {
    const b = e.target.closest('[data-key]'); if (!b || b.disabled) return;
    const s = state(key), got = gotOf(s); if (s.open2 || got.length > 3) return; tone(440 + got.length * 80, .12, .1, 'triangle'); setPlay({ picks: [...got, b.dataset.key] });
  });
  stage.addEventListener('click', e => { // tap a filled socket to take that chip back, and any after it
    const b = e.target.closest('.sock6'); if (!b) return; const s = state(key), i = $$('.sock6').indexOf(b), got = gotOf(s); if (s.open2 || vaultT || i >= got.length || i < s.patched) return;
    tone(500, .15, .15, 'triangle', 240); setPlay({ picks: got.slice(0, i) });
  });

  const shutters = () => { tone(58, 3.2, .5, 'sawtooth', 74); tone(180, .2, .4, 'square', 90); tone(110, 6, .3, 'sine', 330, 1); tone(165, 6, .2, 'sine', 495, 1.4); };

  // ---------- the clock ----------
  function tick(before, left, t) {
    if (!key) return;
    const secs = Math.ceil(left / 1000), mm = String(Math.floor(secs / 60)).padStart(2, '0'), ss = String(secs % 60).padStart(2, '0');
    const m = left && $('[data-mm]'), c = left && $('[data-ss]'); // at zero, the glitch below draws them
    if (m && m.textContent !== mm) m.textContent = mm; if (c && c.textContent !== ss) c.textContent = ss;
    root.classList.toggle('late', left <= MIN * 5); root.classList.toggle('over', !left); root.classList.toggle('still', !t.end); root.dataset.broken = broken();
    const fu = $('.fuse9'), lit = left ? Math.max(1, Math.ceil(left / t.total * 30)) : 0; if (fu && fu.dataset.n !== String(lit)) { fu.dataset.n = lit; [...fu.children].forEach((e, i) => e.classList.toggle('on', i < lit)); }
    if (!before) return;
    const lost = before.left - left;
    if (lost > 20000 && before.running) { const l = $('.lost'); if (l) l.textContent = `−${Math.round(lost / 1000) >= 60 ? Math.round(lost / MIN) + ' MIN' : Math.round(lost / 1000) + ' SEC'}`; root.classList.remove('timehit'); void root.offsetWidth; root.classList.add('timehit'); tone(110, .7, .5); }
    if (!before.running && t.end && before.left === t.total) { alarm(6); say(`The FST-99 will self-destruct in ${Math.round(t.total / MIN)} minutes. Have a nice sleep!`); }
    else if (t.end || !left) {
      const now = TIMES.filter(([at]) => before.left > at && left <= at).pop();
      if (now) { alarm(3); say(now[0] ? 'The FST-99 will self-destruct in ' + now[1] : now[1], now[0] ? 9000 : 0); }
      else if (left && left * t.rate <= MIN / 2 && root.dataset.screen === 'clock') alarm(2); // the last 30 real seconds never let up
      if (!left && before.left) { hush(); tone(60, 3, .9, 'sawtooth', 25); tone(180, 2.5, .6, 'sawtooth', 40); }
    }
    if (left > before.left + 1000) line = lineEl.textContent = '';
  }

  // Stuck at zero: it holds 00:00, then twitches, and for a moment shows a time that isn't.
  let twitch = 0, calm = 0;
  setInterval(() => {
    const m = key && $('[data-mm]'), c = key && $('[data-ss]'); if (!m || !root.classList.contains('over')) { root.classList.remove('gl'); return; }
    const now = performance.now(), any = (...a) => a[Math.random() * a.length | 0];
    if (now > calm) { twitch = now + 220 + Math.random() * 520; calm = twitch + 700 + Math.random() * 2600; for (let i = 0; i < 2 + Math.random() * 4; i++) tone(any(92, 116, 233), .06, .35, 'sawtooth', 0, i * .09); }
    const on = now < twitch, [a, b] = on ? any(['00', '00'], ['00', '01'], ['0', '000'], ['10', '00'], ['00', '--'], ['60', '00'], ['00', '00']) : ['00', '00'];
    if (m.textContent !== a) m.textContent = a; if (c.textContent !== b) c.textContent = b;
    root.classList.toggle('gl', on); if (on) { root.style.setProperty('--gx', any(-10, -4, 3, 8) + 'px'); root.style.setProperty('--gs', any(-9, -3, 0, 5) + 'deg'); }
  }, 90);

  // "Power on." After a loop, the clock runs backward first, all the way up to where it began.
  function boot(rewind, total, fresh) {
    const box = $('.power'), T = []; let id; const at = (ms, fn) => T.push(setTimeout(fn, ms));
    if (!fresh) { box.classList.add('awake'); return null; }
    const wakeUp = () => { box.classList.add('lit'); tone(58, 2.6, .5, 'sawtooth', 62); tone(660, .12, .2, 'triangle', 0, .1); tone(990, .3, .2, 'triangle', 0, .24); at(2600, () => box.classList.add('awake')); };
    if (!rewind) { at(900, wakeUp); return () => T.forEach(clearTimeout); }
    box.classList.add('rewind'); hush(); const t0 = performance.now(), m = $('.rm'), c = $('.rs'), two = n => String(n).padStart(2, '0');
    tone(40, 4.6, .8, 'sawtooth', 420, .8); tone(90, 4.6, .4, 'sine', 1500, .8);
    const run = now => { const p = Math.max(0, Math.min(1, (now - t0 - 800) / 4600)), s = Math.round(total / 1000 * p ** 2.4); m.textContent = two(s / 60 | 0); c.textContent = two(s % 60); if (p < 1) id = requestAnimationFrame(run); };
    id = requestAnimationFrame(run);
    at(6200, () => { box.classList.remove('rewind'); hush(); }); at(7800, wakeUp);
    return () => { cancelAnimationFrame(id); T.forEach(clearTimeout); };
  }

  // ---------- the window ----------
  // The launch, in seconds after liftoff is set: count down, fire the pods, fly to Nak'shi, burn through the air, end.
  function flight() {
    const box = $('.space'), port = $('.port'), fx = $('.fx5'), cx = fx.getContext('2d'), count = $('.count5'), pods = $$('.pod'); let beat = 0, W = 0, H = 0; const sparks = [];
    const ease = (a, b, x) => { x = Math.max(0, Math.min(1, (x - a) / (b - a))); return x * x * (3 - 2 * x); }, once = (n, f) => { if (beat < n) { beat = n; f(); } };
    return now => {
      const s = state(key), T = s.launch ? (Date.now() - s.launch) / 1000 : -9, r = port.getBoundingClientRect(), b = box.getBoundingClientRect(); W = b.width; H = b.height;
      if (T < 0) { if (r.width) flight.p = { x: r.left - b.left + r.width * .54, y: r.top - b.top + r.height * .58, R: Math.min(r.width * .5, r.height * .62) }; return { ...flight.p, heat: 0 }; }
      const late = T > 17; if (late) beat = 9;
      if (T < 3) { const n = 3 - Math.floor(T); once(4 - n, () => { count.textContent = n; count.classList.remove('hit5'); void count.offsetWidth; count.classList.add('hit5'); tone(n === 1 ? 880 : 587, .3, .3, 'square'); tone(50, 1, .35, 'sawtooth', 60); }); box.classList.add('ready5'); box.style.setProperty('--sh', (T * 1.6).toFixed(1) + 'px'); }
      if (T >= 3) once(4, () => { count.textContent = ''; box.classList.add('fire5'); tone(46, 5, .9, 'sawtooth', 120); tone(200, 3, .4, 'sawtooth', 40); navigator.vibrate?.([300, 80, 500]); });
      pods.forEach((p, i) => { if (!s.pods.includes(i + 1)) return; const d = T - 3 - [2, 0, 1, 3, 4][i] * .2; p.style.transform = d > 0 ? `translateY(${(-d * d * H * .9).toFixed(1)}px)` : ''; });
      const out = ease(3.9, 5.4, T); box.style.setProperty('--out', out.toFixed(3)); box.classList.toggle('gone5', out >= 1);
      const p0 = flight.p || { x: W * .5, y: H * .35, R: Math.min(W, H) * .4 }, m = Math.min(W, H), dive = ease(9.4, 12.8, T), x = p0.x + (W * .5 - p0.x) * ease(3.9, 6.5, T), y = p0.y + (H * .42 - p0.y) * ease(3.9, 6.5, T), R = (p0.R + (m * .36 - p0.R) * ease(3.9, 6, T)) * (1 + .3 * ease(6, 10, T)) * Math.pow(9, dive * dive);
      // Five sparks arcing toward the planet, each with a tail.
      if (T > 4.4 && T < 11.6) {
        const k = Math.min(1.5, devicePixelRatio || 1); if (fx.width !== Math.round(W * k)) { fx.width = Math.round(W * k); fx.height = Math.round(H * k); } cx.setTransform(k, 0, 0, k, 0, 0); cx.clearRect(0, 0, W, H); cx.globalCompositeOperation = 'lighter';
        const at = (i, u) => { const v = 1 - Math.pow(1 - Math.max(0, Math.min(1, u)), 2.1), sx = W * (.1 + .2 * i), sy = H * 1.12, w = Math.sin(v * Math.PI * 1.15 + i * 1.3) * m * .13 * (1 - v), tx = x + (i - 2) * R * .05, ty = y + R * .12; return [sx + (tx - sx) * v + w * .45, sy + (ty - sy) * v, 1 - v]; };
        for (let i = 0; i < 5; i++) {
          if (!s.pods.includes(i + 1)) continue; const u = (T - 4.4 - i * .22) / 5.4; if (u <= 0 || u >= 1) continue; const c = POD[i], [px, py, z] = at(i, u), size = m * .05 * Math.pow(z, 1.1) + 3; let q = [px, py];
          cx.lineCap = 'butt'; for (let n = 1; n < 34; n++) { const g = at(i, u - n * .009), a = 1 - n / 34; cx.strokeStyle = c; cx.globalAlpha = a * a * .42; cx.lineWidth = size * (.7 + n * .055); cx.beginPath(); cx.moveTo(q[0], q[1]); cx.lineTo(g[0], g[1]); cx.stroke(); q = g; }
          const G = cx.createRadialGradient(px, py, 0, px, py, size * 3.4); G.addColorStop(0, '#fff'); G.addColorStop(.18, c); G.addColorStop(1, 'transparent'); cx.globalAlpha = .9; cx.fillStyle = G; cx.fillRect(px - size * 4, py - size * 4, size * 8, size * 8);
          if (Math.random() < .5) sparks.push([px, py, (Math.random() - .5) * 26, 18 + Math.random() * 30, 1, c]);
          const f = at(i, u + .01), an = Math.atan2(f[1] - py, f[0] - px) + Math.PI / 2; { cx.save(); cx.globalCompositeOperation = 'source-over'; cx.globalAlpha = 1; cx.translate(px, py); cx.rotate(an); cx.scale(size / 20, size / 20); const L5 = 22 + Math.random() * 14; for (const [w5, h5, c5] of [[9, L5 + 14, '#ff7a2a'], [5, L5, '#fff0b8']]) { cx.fillStyle = c5; cx.beginPath(); cx.moveTo(-w5, 12); cx.quadraticCurveTo(-w5, 12 + h5 * .5, 0, 12 + h5); cx.quadraticCurveTo(w5, 12 + h5 * .5, w5, 12); cx.fill(); } cx.fillStyle = c; cx.beginPath(); cx.moveTo(-11, -4); cx.lineTo(-21, 18); cx.lineTo(21, 18); cx.lineTo(11, -4); cx.fill(); cx.fillStyle = '#e8eef4'; cx.beginPath(); cx.ellipse(0, -8, 13, 23, 0, 0, 7); cx.fill(); cx.fillStyle = c; cx.beginPath(); cx.ellipse(0, -23, 8.5, 8, 0, 0, 7); cx.fill(); cx.fillStyle = '#10161e'; cx.beginPath(); cx.arc(0, -8, 7.5, 0, 7); cx.fill(); cx.fillStyle = '#7fd8ff'; cx.beginPath(); cx.arc(-2, -10, 2.4, 0, 7); cx.fill(); cx.restore(); }
        }
        for (let n = sparks.length; n--;) { const q = sparks[n]; q[0] += q[2] * .033; q[1] += q[3] * .033; if ((q[4] -= .035) <= 0) { sparks.splice(n, 1); continue; } cx.globalAlpha = q[4] * .7; cx.fillStyle = q[5]; cx.beginPath(); cx.arc(q[0], q[1], 1.6 * q[4], 0, 7); cx.fill(); } cx.globalAlpha = 1;
      } else if (fx.width > 1 && T > 11.6) { fx.width = 1; }
      if (T > 9.6) once(5, () => { tone(60, 4, .7, 'sawtooth', 320); tone(700, 3.4, .12, 'sawtooth', 2400); });
      if (T > 12.7) once(6, () => { tone(40, 2.6, .8, 'sine', 24); }); if (T > 14.6) once(7, () => [262, 392, 523, 784].forEach((f, i) => tone(f, 2.4, .16, 'triangle', 0, i * .28)));
      box.classList.toggle('end', T > 14.4); $('.fade5').style.cssText = T < 12 ? '' : `opacity:1;background:rgba(${T < 13 ? '255,244,222' : [255, 244, 222].map(v => Math.round(v * (1 - ease(13, 14.3, T)))).join()},${ease(12, 12.9, T).toFixed(3)})`;
      return { x, y, R, heat: ease(10, 12.4, T), off: T > 14.4 };
    };
  }
  function planet(canvas, isClear, already, view) {
    const gl = canvas.getContext('webgl', { antialias: false, powerPreference: 'high-performance' });
    if (!gl) { canvas.parentElement.classList.add('flat'); const i = setInterval(() => { canvas.parentElement.classList.toggle('clear', isClear()); view(0); }, 50); return () => clearInterval(i); }
    const FS = `precision highp float; uniform vec2 r, ce; uniform float t, c, R, heat;
      float h(vec3 p){ p=fract(p*.3183099+.1); p*=17.; return fract(p.x*p.y*p.z*(p.x+p.y+p.z)); }
      float n(vec3 x){ vec3 i=floor(x), f=fract(x); f=f*f*(3.-2.*f);
        return mix(mix(mix(h(i),h(i+vec3(1,0,0)),f.x),mix(h(i+vec3(0,1,0)),h(i+vec3(1,1,0)),f.x),f.y),mix(mix(h(i+vec3(0,0,1)),h(i+vec3(1,0,1)),f.x),mix(h(i+vec3(0,1,1)),h(i+vec3(1,1,1)),f.x),f.y),f.z); }
      float fb(vec3 p){ p+=vec3(41.3,57.1,73.7); float a=.5,s=0.; for(int i=0;i<5;i++){ s+=a*n(p); p=p*2.03+7.1; a*=.5; } return s; }
      float f3(vec3 p){ p+=vec3(41.3,57.1,73.7); float a=.55,s=0.; for(int i=0;i<3;i++){ s+=a*n(p); p=p*2.03+7.1; a*=.5; } return s; }
      vec3 space(vec2 u, vec2 L){
        float w=fb(vec3(u*1.1,t*.006)), v=fb(vec3(u*1.9+w*1.6,3.)); vec3 col=vec3(.004,.007,.016)+vec3(.05,.12,.2)*smoothstep(.42,.8,v)*w*1.3+vec3(.22,.06,.2)*smoothstep(.5,.85,fb(vec3(u*1.4-w,9.)))*.55;
        for(int i=0;i<3;i++){ float k=float(i), s=34.+k*30.; vec2 g=u*s+k*17., id=floor(g), f=fract(g)-.5; float q=h(vec3(id,k+2.)); vec2 o=vec2(h(vec3(id,5.)),h(vec3(id,8.)))-.5; float tw=.7+.3*sin(t*(1.+q*3.)+q*40.); float m=step(.93-.02*k,q)*smoothstep(.17-.03*k,0.,length(f-o*.6)); col+=mix(vec3(1.,.8,.6),vec3(.65,.85,1.),fract(q*77.))*m*tw*(1.1-.25*k); }
        float sd=length(u-L); col+=vec3(1.,.86,.6)*(.018/(sd*sd+.012)+.12*exp(-sd*2.4)); return col; }
      void main(){
        vec2 u=(gl_FragCoord.xy*2.-r)/min(r.x,r.y), q=(gl_FragCoord.xy-ce)/R; float d=length(q), px=1.5/R; vec3 L=normalize(vec3(-.62,.5,.5));
        vec3 col=d<1.?vec3(0):space(u+vec2(t*.004,0.),vec2(-1.05,1.0)*max(r/min(r.x,r.y),1.)*.96); float side=dot(q/max(d,.001),normalize(L.xy));
        float lit=smoothstep(-.75,.8,side); col+=(vec3(.12,.62,.5)*exp(-max(d-1.,0.)*13.)*.95+vec3(.25,.75,.95)*exp(-max(d-1.,0.)*46.)*.9)*(.07+lit);
        if(d<1.){
          vec3 m=vec3(q,sqrt(1.-d*d)); float nl=dot(m,L), li=max(nl,0.), a=.2+.15*sin(t*.09); mat2 M=mat2(cos(a),-sin(a),sin(a),cos(a)); vec3 p=m; p.xz=M*p.xz; vec3 lp=L; lp.xz=M*lp.xz;
          float f1=fb(p*3.2+2.), f2=fb(p*9.+f1*2.), hi=f3(p*26.), hl=f3(p*26.+lp*.55), relief=clamp((hi-hl)*3.2,-.55,.8);
          vec3 land=mix(vec3(.008,.06,.035),vec3(.03,.22,.07),smoothstep(.34,.6,f1)); land=mix(land,vec3(.2,.4,.07),smoothstep(.46,.66,f2)*.75); land=mix(land,vec3(.34,.13,.3),smoothstep(.6,.74,fb(p*5.+20.))*.55); land*=.7+1.1*hi; land*=1.+relief*(.5+li);
          float rv=abs(fb(p*3.6+f1*1.4+11.)-.5); land=mix(land,vec3(.03,.24,.26),smoothstep(.016,.004,rv)*.9);
          float k=acos(clamp(dot(p,normalize(vec3(-.28,.2,.9))),-1.,1.))+(f3(p*3.2+4.)-.5)*.16+(fb(p*11.+4.)-.5)*.12, lake=smoothstep(.31,.285,k);
          vec3 wat=mix(vec3(.02,.24,.27),vec3(.006,.05,.12),smoothstep(.28,.05,k)); float sp=max(dot(reflect(-L,normalize(m+.03*(vec3(hi,hl,.5)-.5))),vec3(0,0,1)),0.); wat+=vec3(1.,.95,.75)*(pow(sp,90.)*1.5+pow(sp,14.)*.13);
          vec3 s=mix(land,wat,lake), w=vec3(f3(p*2.4+t*.008),f3(p*2.4+5.2-t*.006),f3(p*2.4+9.)), cp=p*2.7+w*3.1+vec3(t*.01,0.,0.); float cl=fb(cp), cs=fb(cp+lp*.09), cv=smoothstep(.5,.74,cl)*(1.-.7*smoothstep(.42,.24,k));
          s*=1.-.6*smoothstep(.49,.74,fb(cp+lp*.05))*(1.-cv); vec3 cc=vec3(.93,.98,.96)*clamp(.78+(cl-cs)*5.,.3,1.35); s=mix(s,cc,cv*.93);
          vec3 sun=mix(vec3(1.,.42,.16),vec3(1.,.97,.9),smoothstep(0.,.32,nl)); s*=sun*1.35*pow(smoothstep(-.06,1.,nl),.85)+vec3(.006,.012,.022);
          float night=smoothstep(.12,-.2,nl)*(1.-cv*.8)*(1.-lake), gl0=smoothstep(.56,.8,f3(p*17.+f1*3.))*smoothstep(.42,.62,f2); s+=mix(vec3(.05,.95,.65),vec3(.65,.25,1.),smoothstep(.4,.65,f1))*gl0*night*(.55+.2*sin(t*1.3+f1*30.));
          float rim=pow(1.-m.z,2.6); s=mix(s,vec3(.16,.66,.66)*(.04+1.25*smoothstep(-.25,.7,nl)),rim*.78); s+=vec3(1.,.4,.15)*rim*smoothstep(.25,0.,abs(nl))*.35; col=mix(col,s,smoothstep(1.,1.-px,d)+0.);
        }
        if(heat>0.){ vec2 v=u; float l=length(v); vec2 g=v/max(l,.02)*5.; float st=f3(vec3(g,l*1.4-t*5.))*smoothstep(.05,.7,l); col+=vec3(1.,.42,.12)*heat*smoothstep(.45,.95,st+l*.38)*1.5+vec3(1.,.75,.4)*heat*heat*smoothstep(.75,1.15,st+l*.3)*1.5; }
        col=1.-exp(-col*1.5); gl_FragColor=vec4(pow(col*c,vec3(.8)),1.);
      }`;
    const mk = (type, src) => { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) console.error(gl.getShaderInfoLog(s)); return s; };
    const pr = gl.createProgram(); gl.attachShader(pr, mk(gl.VERTEX_SHADER, 'attribute vec2 a; void main(){ gl_Position=vec4(a,0.,1.); }')); gl.attachShader(pr, mk(gl.FRAGMENT_SHADER, FS)); gl.bindAttribLocation(pr, 0, 'a'); gl.linkProgram(pr); gl.useProgram(pr);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    const U = n => gl.getUniformLocation(pr, n), ur = U('r'), ut = U('t'), uc = U('c'), ue = U('ce'), uR = U('R'), uh = U('heat'), t0 = performance.now(), one = new Uint8Array(4); let c = already ? 1 : 0, last = 0, id, q = Math.min(1.25, devicePixelRatio || 1), slow = 0, seen5 = 0;
    const loop = now => {
      id = requestAnimationFrame(loop); if (now - last < 31) return; const dt = last ? (now - last) / 1000 : 0; last = now; const v = view(now); if (v.off) return;
      const w = Math.round(canvas.clientWidth * q), hh = Math.round(canvas.clientHeight * q), k = w / Math.max(1, canvas.clientWidth);
      if (canvas.width !== w || canvas.height !== hh) { canvas.width = w; canvas.height = hh; gl.viewport(0, 0, w, hh); }
      c = Math.max(0, Math.min(1, c + (isClear() ? dt / 6 : -dt / 2))); const a = performance.now();
      gl.uniform2f(ur, w, hh); gl.uniform2f(ue, v.x * k, hh - v.y * k); gl.uniform1f(uR, Math.max(4, v.R * k)); gl.uniform1f(uh, v.heat); gl.uniform1f(ut, (now - t0) / 1000 + 40); gl.uniform1f(uc, c); gl.drawArrays(gl.TRIANGLES, 0, 3);
      gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, one); const ms = performance.now() - a; if (++seen5 > 3 && ms > 24 && ++slow > 2 && q > .5) { q = Math.max(.5, q * .85); slow = 0; } // a slower device draws it a little softer, so it stays smooth
    };
    id = requestAnimationFrame(loop);
    return () => { cancelAnimationFrame(id); gl.getExtension('WEBGL_lose_context')?.loseContext(); };
  }

  // ---------- coming and going ----------
  let wake; const stayOn = () => navigator.wakeLock?.request('screen').then(w => { wake = w; }, () => {});
  document.addEventListener('visibilitychange', () => { if (!document.hidden && key) stayOn(); });
  const sb = $('#psound');
  function soundBtn() { const need = sound && (!ac || ac.state !== 'running'); sb.textContent = need ? 'Tap for sound' : sound ? 'Sound on' : 'Sound off'; sb.classList.toggle('need', need); }
  sb.addEventListener('click', () => { if (sound && ac?.state === 'running') { sound = false; hush(); } else { sound = true; unlock(); } localStorage.setItem('axis-sound', sound ? '1' : '0'); soundBtn(); });
  function enter(k) {
    if (key === k) { draw(); return; }
    key = k; built = ''; root.hidden = false; document.body.classList.add('playing'); soundBtn(); stayOn(); draw();
  }
  function leave() {
    if (!key) return;
    key = null; stop?.(); stop = null; built = ''; stage.innerHTML = ''; line = lineEl.textContent = ''; root.hidden = true; document.body.classList.remove('playing');
    hush(); wake?.release().catch(() => {}); wake = null;
    if (document.fullscreenElement) document.exitFullscreen().catch(() => {});
  }
  const full = () => { if (!matchMedia('(pointer: coarse)').matches) root.requestFullscreen?.().catch(() => {}); }; // Mac only: an iPad's keyboard closes full screen, and the Home Screen app already fills it
  return { G, pastSelf, wornLook, answer, rightOf, ownPick, unload, jam, fire, chip, enter, leave, draw, tick, unlock, state, playOf, showOf, CODE, full, get on() { return !!key; } };
};
