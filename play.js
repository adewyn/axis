// Game Mode: what the players see on the phone. The DM runs it from the side panel on the Mac.
//   "show" items are written by the DM's controls, "play" items by the phone the players touch.
window.AxisPlay = ({ get, put, esc, timerOf, leftOf, quizOf, go }) => {
  const root = document.querySelector('#play'), $ = (s, el = root) => el.querySelector(s), $$ = s => [...root.querySelectorAll(s)];
  const MIN = 60000, stage = $('#pstage'), lineEl = $('#pline');
  let key = null, built = '', seen = {}, stop = null;

  // ---------- what's going on ----------
  const showOf = k => ({ screen: 'dark', five: false, patched: 0, dmg: [0, 0, 0, 0, 0], boom: 0, chip5: false, took: [], open1: false, open2: false, clear: false, msg: '', said: 0, round: 0, ...get('show:' + k) });
  const playOf = k => { const p = get('play:' + k), r = showOf(k).round; return { open1: false, open2: false, picks: [], hands: [], asked: false, cls: {}, peek: [], worn: {}, truths: 0, lie: 0, ...(p && p.round === r ? p : { round: r }) }; };
  const state = k => { const s = showOf(k), p = playOf(k), max = window.AXIS_FOES.health(p.cls), left = max.map((m, i) => Math.max(0, m - (s.dmg[i] || 0))); return { ...s, picks: p.picks, hands: p.hands, cls: p.cls, peek: p.peek, worn: p.worn, asked: p.asked, truths: p.truths, lie: p.lie, open3: !!s.open3 || p.truths >= quizOf(k).length, open1: s.open1 || p.open1, open2: s.open2 || p.open2, max, left, armed: !left[4] && !s.boom, open4: !!s.boom && !left.some(Boolean) }; };
  const setPlay = change => { put('play:' + key, { ...playOf(key), ...change }); draw(); };
  let errT = 0, holo = null;
  const four = cls => Object.values(cls).filter(d => d < 5).length === 4;
  const chip = (k, name, n) => { // class station: one chip each, one robot per chip. Tapping it again takes it back.
    if (n === 5 && !showOf(k).chip5) { // DIO-5 has no mind to give a chip to, unless the DM quietly allows it
      const b = $('.holo [data-n="5"]'); if (!b) return; b.classList.remove('err'); void b.offsetWidth; b.classList.add('err'); b.textContent = 'ERROR'; bad(); navigator.vibrate?.(200); clearTimeout(errT); errT = setTimeout(() => { b.classList.remove('err'); b.textContent = 'DIO-5'; }, 1600); return;
    }
    const was = playOf(k).cls, cls = Object.fromEntries(Object.entries(was).filter(([c, d]) => c !== name && d !== n));
    if (was[name] !== n) cls[name] = n; put('play:' + k, { ...playOf(k), cls });
  };
  const answer = (k, yes) => put('play:' + k, { ...playOf(k), ...(yes ? { truths: playOf(k).truths + 1 } : { lie: Date.now() }) }); // door 3: the DM judges each answer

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
    root.classList.toggle('talking', !!line);
    if (!key || !line) return;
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
  const hand = '<svg viewBox="0 0 100 120" aria-hidden="true"><g stroke-width="14" stroke-linecap="round" stroke="currentColor"><path d="M27 82 11 60M33 60 27 22M48 56V12M63 60 69 20M74 70 88 40"/></g><rect x="22" y="52" width="58" height="60" rx="25" fill="currentColor"/></svg>';
  const G = { // one mark per class
    Feisty: '<path d="M12 3 20 6v6c0 5-3.4 8-8 9-4.6-1-8-4-8-9V6z"/>', Hidden: '<path d="M3 12s3.5-6 9-6 9 6 9 6-3.5 6-9 6-9-6-9-6zM4 20 20 4"/>', Charged: '<path d="M13 3 5 14h6l-1 7 9-12h-6z"/>',
    Creative: '<path d="m12 3 2.7 6 6.3.6-4.8 4.2 1.4 6.4L12 16.800l-5.600 3.400 1.400-6.400L3 9.600 9.300 9z"/>', Calm: '<path d="M3 9c3-3 6-3 9 0s6 3 9 0M3 15c3-3 6-3 9 0s6 3 9 0"/>', Shooter: '<circle cx="12" cy="12" r="7"/><path d="M12 2v6M12 16v6M2 12h6M16 12h6"/>',
    Helper: '<path d="M9 3h6v6h6v6h-6v6H9v-6H3V9h6z"/>', Hacker: '<path d="m8 7-5 5 5 5M16 7l5 5-5 5M14 4l-4 16"/>', Inventor: '<circle cx="12" cy="12" r="4"/><path d="M12 2v4M12 18v4M2 12h4M18 12h4M5 5l3 3M16 16l3 3M19 5l-3 3M8 16l-3 3"/>' };
  const mark = n => `<svg class="mk" viewBox="0 0 24 24" aria-hidden="true">${G[n]}</svg>`;
  const CODE = ['Hidden', 'Calm', 'Charged', 'Inventor'];
  const RIDDLE = ['Nine were offered. Four will open me, in order.', 'The first was in the room before you looked.', 'The second wins the fight that never starts.', 'The third bleeds to hit harder.', 'The fourth walks in alone, and is never alone.'];
  const door = (cls, label, inner) => `<div class="door ${cls}"><div class="beyond"><b>${label}</b><span>Tap to go in</span></div><i class="slab l"></i><i class="slab r"></i><div class="face"><p class="sign">${label}</p>${inner}</div></div>`;

  // ---------- screens ----------
  const SCREENS = {
    dark: () => '<div class="dark"><b>FST-99</b></div>',
    power: () => '<div class="power"><p class="digits"><span class="rm">00</span><i>:</i><span class="rs">00</span></p><p class="on">Power on.</p></div>',
    clock: () => '<div class="alert"><p class="ra">RED ALERT</p><p class="digits"><span data-mm></span><i>:</i><span data-ss></span></p><p class="seq">Self-destruct sequence activated</p><p class="lost"></p></div>',
    door1: () => door('white', 'CLASS STATION', `<div class="hands">${[1, 2, 3, 4, 5].map(n => `<div class="hand" data-n="${n}" role="button" aria-label="Handprint DIO-${n}">${hand}<span>DIO-${n}</span><em>ERROR</em></div>`).join('')}</div><button class="det" data-act="five" hidden></button><div class="scan"><i></i></div>`),
    door3: () => door('steel', 'BATTLE STATION', '<p class="order">Tell the truth to proceed</p><div class="lamps"></div><p class="quiz"></p><div class="judge"><button data-act="truth">TRUTH</button><button data-act="lie">LIE</button></div>'),
    classes: () => `<div class="jars"><header><h2>CLASS STATION</h2><p>Choose your upgrade</p></header><div class="shelf">${window.AXIS_JARS.map(j => `<button class="jar" data-c="${j.name}" aria-label="Microchip" style="--c:${j.light}"><span class="glassjar">${j.chip(G[j.name])}<b class="mine"></b></span><span class="nm"></span></button>`).join('')}</div><button class="exit" hidden>To the Appearance Station</button></div><div class="holo" hidden></div>`,
    looks: () => '<div class="looks"></div>',
    door2: () => door('steel keyed', 'APPEARANCE STATION', `<div class="riddle">${RIDDLE.map(l => `<p>${l}</p>`).join('')}</div><div class="slots">${CODE.map(() => '<span></span>').join('')}</div><div class="keys">${Object.keys(G).map(n => `<button data-key="${n}">${mark(n)}<span>${n}</span></button>`).join('')}</div>`),
    bots: () => door('steel', 'ESCAPE PODS', `<p class="order">Defeat all units to proceed</p><div class="botrow">${window.AXIS_FOES.list.map(f => `<div class="bot">${f.art}<b class="dmg"></b><span>${f.name}</span><i class="pips"></i></div>`).join('')}</div>`),
    window: () => '<div class="glass"><canvas></canvas><i class="shut t"></i><i class="shut b"></i></div>',
    msg: () => '<div class="msg"><p></p></div>',
    ask: () => '<div class="msg"><p></p></div>',
  };

  function draw() {
    if (!key) return;
    const s = state(key), want = `${key}/${s.screen}/${s.round}/${/window|power/.test(s.screen) ? s.t : ''}`, t = timerOf(key), fresh = !t.end && leftOf(t) === t.total;
    const isNew = built !== want;
    if (isNew) {
      stop?.(); stop = null; clearTimeout(nextT); clearInterval(beepT); beepT = 0; stage.classList.remove('blast'); shownAt = performance.now(); openAt = 0; root.classList.remove('leaving'); stage.classList.remove('arrive'); void stage.offsetWidth; stage.classList.add('arrive'); built = want; seen = {}; holdT = 0;
      stage.innerHTML = (SCREENS[s.screen] || SCREENS.dark)(); root.dataset.screen = s.screen;
      if (s.screen === 'window') { // the shutters slide open the moment the DM picks it
        const end = planet($('canvas'), () => true, true), slow = s.clear && Date.now() - s.t < 6000, T = slow && setTimeout(() => { $('.glass')?.classList.add('open'); shutters(); }, 900);
        $('.glass').classList.toggle('open', s.clear && !slow); stop = () => { clearTimeout(T); end(); };
      }
      line = lineEl.textContent = '';
      if (s.screen === 'power') stop = boot(Date.now() - s.rewind < 8000, t.total, Date.now() - s.t < 8000);
      if (s.screen === 'clock' && !leftOf(t)) say(TIMES[TIMES.length - 1][1], 0);
      if (s.screen === 'clock' && t.end) alarm(3); else if (s.screen !== 'clock') hush();
    }
    $('#pclock').hidden = fresh || ['clock', 'dark', 'power'].includes(s.screen);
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
      if (!isNew && s.lie !== was.lie) { bad(); navigator.vibrate?.([80, 60, 80]); const f = $('.lamps'); f.classList.remove('wrong'); void f.offsetWidth; f.classList.add('wrong'); say('Lie detected. Please try being yourself!', 5000); }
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
    if (s.screen === 'looks') { if (isNew) mir = null; mirrors(s, isNew); }
    if (s.screen === 'door2') {
      const got = [...CODE.slice(0, s.patched), ...s.picks.slice(s.patched)].slice(0, 4);
      $$('.slots span').forEach((e, i) => { const n = s.open2 ? CODE[i] : got[i]; e.innerHTML = n ? mark(n) : ''; e.className = !n ? '' : s.open2 || i < s.patched ? 'fixed' : 'on'; });
      $$('.keys button').forEach(b => { b.disabled = s.open2 || got.includes(b.dataset.key); });
      if (!isNew && s.patched > (was.patched || 0) && !s.open2) { good(); say(s.patched < 4 ? 'One part patched. How clever!' : 'Patched!'); }
      opened(2, 'Patch complete. Welcome to the Appearance Station!');
    }
    if (s.screen === 'bots') {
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
    if (s.screen === 'window' && !isNew && !s.clear !== !was.clear) { $('.glass').classList.toggle('open', s.clear); shutters(); }
    if (s.screen === 'msg' || s.screen === 'ask') $('.msg p').textContent = s.screen === 'ask' ? s.q : s.msg;
    if (s.said && was.said !== s.said && (!isNew || Date.now() - s.said < 5000)) { say(s.msg, s.screen === 'msg' ? 0 : 9000); if (s.screen === 'msg') lineEl.textContent = line = ''; }
    seen = { patched: s.patched, clear: s.clear, said: s.said, five: s.five, truths: s.truths, lie: s.lie, cls: s.cls, left: s.left, boom: s.boom };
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

  // One tap moves the ship along: power on, alarm, door 1, jars, door 2, and so on.
  const NEXT = { door1: 'classes', door2: 'looks', door3: 'bots', bots: 'window' };
  let beepT = 0, nextT = 0, shownAt = 0, openAt = 0;
  const upNext = s => !s.open1 ? 'door1' : !four(s.cls) ? 'classes' : !s.open2 ? 'door2' : Object.keys(s.worn).length < 4 ? 'looks' : !s.open3 ? 'door3' : !s.open4 ? 'bots' : 'window';
  function leaveFor(screen) { if (!key || root.classList.contains('leaving')) return; const k = key; root.classList.add('leaving'); setTimeout(() => { root.classList.remove('leaving'); if (key === k) go(screen); }, 480); }
  stage.addEventListener('pointerdown', () => { if (sound && ac?.state !== 'running') unlock(); }); // the first tap also turns the sound on
  // Appearance Station: four mirrors. Each asks a few questions and shows the answers as a face.
  // Finished looks are saved under look:<DIO number>, apart from the puzzles, so a loop resets the bodies but the mirrors remember.
  const LK = window.AXIS_LOOKS, savedLooks = n => get('look:' + n)?.list || [], wornLook = (s, n) => savedLooks(n).find(l => l.id === s.worn[n]);
  let mir = null, mirSig = '', warmed = false, faceF = 0;
  // Gets the portrait studio ready, one race at a time, so the first face appears quickly.
  const warmUp = () => { if (warmed || !window.AXIS_SCULPT) return; warmed = true; Object.keys(LK.RACES).forEach((r, i) => setTimeout(() => window.AXIS_SCULPT.warm(r), 1500 + i * 900)); };
  // While a slider moves, draw a small face at most once a frame; draw the full one when it stops.
  const quickFace = size => { cancelAnimationFrame(faceF); faceF = requestAnimationFrame(() => { const b = $('.big .refl'); if (b && mir?.draft) b.innerHTML = LK.portrait(mir.draft, size); }); };
  function mirrors(s, force) {
    const sig = JSON.stringify([s.worn, [1, 2, 3, 4].map(n => savedLooks(n).map(l => l.id))]); if (!force && (sig === mirSig || mir?.step >= 0)) return; mirSig = sig;
    const box = $('.looks'), all = [1, 2, 3, 4].every(n => wornLook(s, n));
    box.className = `looks ${!mir ? 'room' : mir.step >= 0 ? 'asking' : 'saved'}`;
    if (!mir) {
      box.innerHTML = `<header><h2>APPEARANCE STATION</h2><p>${all ? 'Looking good!' : 'Take a seat at your mirror'}</p></header><div class="wall">${[1, 2, 3, 4].map(n => { const l = wornLook(s, n); return `<button class="mirror ${l ? 'set' : ''}" data-lk="open" data-v="${n}"><span class="refl">${l ? LK.portrait(l) : window.AXIS_ROBOT('#59d0ff')}</span><b>DIO-${n}</b><span class="who">${l ? LK.esc(l.name || LK.describe(l)) : ''}</span></button>`; }).join('')}</div>${all ? '<button class="exit" data-lk="leave">To the Battle Station</button>' : ''}`;
    } else if (mir.step < 0) {
      const list = savedLooks(mir.n);
      box.innerHTML = `<header><h2>DIO-${mir.n}</h2><p>${s.worn[mir.n] ? 'Keep this look, or change it' : 'The mirror remembers you'}</p></header><div class="wall past">${list.map(l => `<button class="mirror ${s.worn[mir.n] === l.id ? 'set' : ''}" data-lk="wear" data-v="${l.id}"><span class="refl">${LK.portrait(l)}</span><b>${LK.esc(l.name || 'No name')}</b><span class="who">${LK.esc(LK.describe(l))}</span></button>`).join('')}</div><div class="acts"><button data-lk="close">Back</button>${s.worn[mir.n] ? '<button data-lk="edit">Change this look</button>' : ''}<button class="go" data-lk="new">Start fresh</button></div>`;
    } else ask(true);
  }
  function ask(whole) {
    const l = mir.draft, st = LK.steps(l), q = st[mir.step], last = mir.step === st.length - 1, box = $('.looks');
    if (whole) box.innerHTML = '<div class="big"><span class="refl"></span><b class="tag3"></b></div><div class="panel3"></div>';
    $('.big .refl').innerHTML = LK.portrait(l); $('.tag3').textContent = l.name || `DIO-${mir.n}`;
    const group = g => `<div class="grp">${g.q ? `<h4>${g.q}</h4>` : ''}<div class="${g.colors ? 'sws' : 'opts'}">${(g.colors || g.list).map((v, i) => g.colors ? `<button class="sw ${l[g.key] === v ? 'on' : ''}" style="background:${v}" data-lk="set" data-k="${g.key}" data-v="${v}" aria-label="${g.q} ${i + 1}" aria-pressed="${l[g.key] === v}"></button>` : `<button class="${l[g.key] === v ? 'on' : ''}" data-lk="set" data-k="${g.key}" data-v="${v}" aria-pressed="${l[g.key] === v}">${v}</button>`).join('')}</div></div>`;
    const body = q.race ? `<div class="races">${Object.entries(LK.RACES).map(([n, r]) => `<button class="${l.race === n ? 'on' : ''}" data-lk="set" data-k="race" data-v="${n}" aria-pressed="${l.race === n}"><b>${n}</b><span>${r.line}</span></button>`).join('')}</div>`
      : q.age ? `<p class="agen">${l.age}</p><input type="range" min="18" max="100" value="${l.age}" data-in="age" aria-label="Age"><div class="ends"><span>18</span><span>100</span></div>`
      : q.text ? `<label>Name<input type="text" data-in="name" maxlength="28" value="${LK.esc(l.name)}" autocomplete="off" autocorrect="off" spellcheck="false" enterkeyhint="done"></label>`
      : q.groups.map(group).join('');
    const p = $('.panel3'), y = p.scrollTop;
    p.innerHTML = `<div class="prog">${st.map((_, i) => `<i class="${i <= mir.step ? 'on' : ''}"></i>`).join('')}</div><h3>${q.title}</h3><div class="qbody">${body}</div><div class="acts"><button data-lk="back">${mir.step ? 'Back' : 'Close'}</button>${q.text ? '' : '<button data-lk="random">Surprise me</button>'}<button class="go" data-lk="next">${last ? 'This is me' : 'Next'}</button></div>`;
    if (!whole) p.scrollTop = y;
  }
  const wear = (n, id) => { setPlay({ worn: { ...playOf(key).worn, [n]: id } }); mir = null; mirrors(state(key), true); good(); navigator.vibrate?.(120); const l = wornLook(state(key), n), all = [1, 2, 3, 4].every(i => wornLook(state(key), i)); say(all ? 'Everyone looks wonderful! Please proceed to the Battle Station.' : `Looking good, ${l.name || 'DIO\u2011' + n}!`, 5000); };
  const LOOK = {
    open: v => { mir = { n: +v, step: savedLooks(+v).length ? -1 : 0, draft: LK.fill({}) }; if (mir.step < 0 && !playOf(key).worn[+v]) say('Welcome back! Have we met?', 4000); mirrors(state(key), true); if (!mir.step) ask(true); },
    close: () => { mir = null; mirrors(state(key), true); },
    wear: v => wear(mir.n, v),
    new: () => { mir = { ...mir, step: 0, draft: LK.fill({}) }; mirrors(state(key), true); },
    edit: () => { const { id, ...l } = wornLook(state(key), mir.n) || {}; mir = { ...mir, step: 0, draft: LK.fill(l) }; mirrors(state(key), true); },
    set: (v, b) => { mir.draft = LK.fill({ ...mir.draft, [b.dataset.k]: v }); ask(); },
    random: () => { const { name, gender } = mir.draft; mir.draft = LK.fill({ name, gender }, true); ask(); whirr(); },
    back: () => { if (mir.step) { mir.step--; ask(true); } else LOOK.close(); },
    next: () => {
      if (mir.step < LK.steps(mir.draft).length - 1) { mir.step++; ask(true); return; }
      const n = mir.n, l = { ...mir.draft, name: mir.draft.name.trim(), id: Date.now().toString(36) };
      put('look:' + n, { list: [l, ...savedLooks(n)].slice(0, 4) }); wear(n, l.id);
    },
    leave: () => leaveFor('door3'),
  };
  let ageT = 0;
  const whirr = () => tone(500, .18, .12, 'triangle', 900);
  stage.addEventListener('click', e => { const b = e.target.closest('[data-lk]'); if (!b || root.dataset.screen !== 'looks') return; if (!/leave|wear/.test(b.dataset.lk)) tone(700, .06, .1, 'triangle'); LOOK[b.dataset.lk](b.dataset.v, b); });
  stage.addEventListener('input', e => {
    const k = e.target.dataset.in; if (!k || !mir) return;
    clearTimeout(ageT); mir.draft[k] = k === 'age' ? +e.target.value : e.target.value;
    if (k === 'age') $('.agen').textContent = e.target.value;
    if (k === 'name') $('.tag3').textContent = e.target.value || `DIO-${mir.n}`; else { quickFace(260); ageT = setTimeout(() => quickFace(), 220); }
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
    const s = state(key), got = [...CODE.slice(0, s.patched), ...s.picks.slice(s.patched), b.dataset.key];
    tone(440 + got.length * 80, .12, .1, 'triangle');
    if (got.length < 4) return setPlay({ picks: got });
    if (got.every((n, i) => n === CODE[i])) return setPlay({ picks: got, open2: true });
    setPlay({ picks: got });
    setTimeout(() => { bad(); navigator.vibrate?.([80, 60, 80]); const f = $('.slots'); if (f) { f.classList.remove('wrong'); void f.offsetWidth; f.classList.add('wrong'); } say('Incorrect. But what a creative guess!', 5000); }, 250);
    setTimeout(() => { $('.slots')?.classList.remove('wrong'); if (key && !state(key).open2) setPlay({ picks: [] }); }, 900);
  });

  const shutters = () => { tone(58, 3.2, .5, 'sawtooth', 74); tone(180, .2, .4, 'square', 90); tone(110, 6, .3, 'sine', 330, 1); tone(165, 6, .2, 'sine', 495, 1.4); };

  // ---------- the clock ----------
  function tick(before, left, t) {
    if (!key) return;
    const secs = Math.ceil(left / 1000), mm = String(Math.floor(secs / 60)).padStart(2, '0'), ss = String(secs % 60).padStart(2, '0');
    const m = left && $('[data-mm]'), c = left && $('[data-ss]'); // at zero, the glitch below draws them
    if (m && m.textContent !== mm) m.textContent = mm; if (c && c.textContent !== ss) c.textContent = ss;
    root.classList.toggle('late', left <= MIN * 5); root.classList.toggle('over', !left); root.classList.toggle('still', !t.end); root.dataset.broken = broken();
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
  function planet(canvas, isClear, already) {
    const gl = canvas.getContext('webgl', { antialias: false, powerPreference: 'low-power' });
    if (!gl) { canvas.parentElement.classList.add('flat'); const i = setInterval(() => canvas.parentElement.classList.toggle('clear', isClear()), 300); return () => clearInterval(i); }
    const FS = `precision highp float; uniform vec2 r; uniform float t, c;
      float h(vec3 p){ p=fract(p*.3183099+.1); p*=17.; return fract(p.x*p.y*p.z*(p.x+p.y+p.z)); }
      float n(vec3 x){ vec3 i=floor(x), f=fract(x); f=f*f*(3.-2.*f);
        return mix(mix(mix(h(i),h(i+vec3(1,0,0)),f.x),mix(h(i+vec3(0,1,0)),h(i+vec3(1,1,0)),f.x),f.y),mix(mix(h(i+vec3(0,0,1)),h(i+vec3(1,0,1)),f.x),mix(h(i+vec3(0,1,1)),h(i+vec3(1,1,1)),f.x),f.y),f.z); }
      float fb(vec3 p){ p+=vec3(41.3,57.1,73.7); float a=.5,s=0.; for(int i=0;i<5;i++){ s+=a*n(p); p=p*2.03+7.1; a*=.5; } return s; }
      void main(){
        vec2 uv=(gl_FragCoord.xy*2.-r)/min(r.x,r.y); vec2 q=(uv-vec2(.1,-.04))/.56; float d=length(q);
        vec2 g=floor(gl_FragCoord.xy/2.5); float st=h(vec3(g,3.)); vec3 col=vec3(.004,.006,.012)+vec3(.8,.9,1.)*smoothstep(.9965,1.,st)*(.35+.65*h(vec3(g,9.)));
        col+=vec3(.16,.5,.32)*exp(-max(d-1.,0.)*9.)*.55*smoothstep(1.6,-.6,q.x-q.y*.9);
        if(d<1.){
          vec3 m=vec3(q,sqrt(1.-d*d)); vec3 L=normalize(vec3(-.55,.5,.68)); float li=max(dot(m,L),0.);
          float a=t*.075-3.2; vec3 p=vec3(m.x*cos(a)+m.z*sin(a),m.y,-m.x*sin(a)+m.z*cos(a));
          float f1=fb(p*3.2+2.), f2=fb(p*9.+f1*2.), f3=fb(p*22.);
          float f4=fb(p*46.+f3*3.); vec3 land=mix(vec3(.006,.045,.02),vec3(.03,.19,.05),smoothstep(.34,.6,f1)); land=mix(land,vec3(.13,.36,.07),smoothstep(.46,.66,f2)*.8); land=mix(land,vec3(.3,.42,.1),smoothstep(.56,.72,f3)*.4);
          land*=.25+1.5*smoothstep(.28,.72,f4*.55+f3*.45); // treetops
          float rv=abs(fb(p*3.6+f1*1.4+11.)-.5); land=mix(land,vec3(.03,.2,.2),smoothstep(.014,.004,rv)*.85); // rivers
          float k=acos(clamp(dot(p,normalize(vec3(-.28,-.12,.9))),-1.,1.))+(fb(p*6.+4.)-.5)*.34; float lake=smoothstep(.3,.275,k);
          vec3 wat=mix(vec3(.02,.17,.2),vec3(.005,.05,.09),smoothstep(.28,.05,k)); wat+=vec3(.9,1.,.9)*pow(max(dot(reflect(-L,m),vec3(0,0,1)),0.),26.)*.55;
          vec3 s=mix(land,wat,lake);
          vec3 w=vec3(fb(p*2.4+t*.008),fb(p*2.4+5.2-t*.006),fb(p*2.4+9.)); float cl=fb(p*2.7+w*3.1+vec3(t*.01,0.,0.)); float cv=smoothstep(.52,.74,cl)*(1.-.8*smoothstep(.42,.24,k));
          float sh=smoothstep(.49,.74,fb(p*2.7+w*3.1+vec3(t*.01,0.,0.)+L*.05)); s*=1.-.45*sh*(1.-cv); s=mix(s,vec3(.9,.97,.93),cv*.9);
          s*=.035+1.25*pow(li,.8); float rim=pow(1.-m.z,3.); s+=vec3(.2,.62,.42)*rim*(.12+li)*.95; col=mix(col,s,smoothstep(1.,.992,d));
        }
        float fr=fb(vec3(uv*1.6,1.)); float o=smoothstep(0.,.35,c*1.5-fr); vec3 dark=vec3(.006,.007,.01)+vec3(.02,.022,.03)*smoothstep(.9,0.,abs(uv.x+uv.y*.6-.5));
        col=mix(dark,col,o)+vec3(.35,.6,.5)*o*(1.-o)*.5; gl_FragColor=vec4(pow(col,vec3(.86)),1.);
      }`;
    const mk = (type, src) => { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) console.error(gl.getShaderInfoLog(s)); return s; };
    const pr = gl.createProgram(); gl.attachShader(pr, mk(gl.VERTEX_SHADER, 'attribute vec2 a; void main(){ gl_Position=vec4(a,0.,1.); }')); gl.attachShader(pr, mk(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(pr); gl.useProgram(pr);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.bindAttribLocation(pr, 0, 'a'); gl.linkProgram(pr); gl.useProgram(pr); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    const U = n => gl.getUniformLocation(pr, n), ur = U('r'), ut = U('t'), uc = U('c'), t0 = performance.now(); let c = already ? 1 : 0, last = 0, id;
    const loop = now => {
      id = requestAnimationFrame(loop); if (now - last < 33) return; const dt = last ? (now - last) / 1000 : 0; last = now;
      const k = Math.min(1.25, devicePixelRatio || 1), w = Math.round(canvas.clientWidth * k), hh = Math.round(canvas.clientHeight * k);
      if (canvas.width !== w || canvas.height !== hh) { canvas.width = w; canvas.height = hh; gl.viewport(0, 0, w, hh); }
      c = Math.max(0, Math.min(1, c + (isClear() ? dt / 6 : -dt / 2)));
      gl.uniform2f(ur, w, hh); gl.uniform1f(ut, (now - t0) / 1000 + 40); gl.uniform1f(uc, c); gl.drawArrays(gl.TRIANGLES, 0, 3);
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
  return { answer, chip, enter, leave, draw, tick, unlock, state, showOf, CODE, full, get on() { return !!key; } };
};
