// The Appearance Station: the questions the mirror asks, and the portrait it draws from the answers.
// A look is a plain object like { race: 'Human', gender: 'Woman', age: 34, skin: '#c98d62', ... }.
window.AXIS_LOOKS = (() => {
  const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const SKIN = ['#fbe3d3', '#f0c9a8', '#dfa983', '#c98d62', '#a86d45', '#84502f', '#5e3720', '#3d2417'];
  const HAIR = ['#17130f', '#3b2416', '#6d4326', '#9b4a22', '#d9ae62', '#efe0b4', '#9a9ea4', '#f1f1ee', '#2f6fd6', '#e0529c', '#2f9e63'];
  const EYES = ['#4a2c17', '#7a5a24', '#4f7f45', '#3f7fc4', '#7f8b96', '#8a55c9'];
  const CLOTH = ['#22262d', '#e8e6e0', '#8f3b34', '#c77b2c', '#d8b23c', '#3f6f4b', '#2f5d8f', '#5a4391', '#a8567f', '#7a6248'];

  // ---------- the races a robot this size can pass as, and what the mirror asks each one ----------
  const c = (key, q, colors) => ({ key, q, colors }), o = (key, q, list) => ({ key, q, list });
  const RACES = {
    Human: { line: 'Everywhere, and adaptable.', ask: [c('skin', 'Skin', SKIN), o('jaw', 'Face', ['Balanced', 'Soft', 'Angular', 'Round']), c('eyes', 'Eyes', EYES)], ask2: [o('hair', 'Hair', ['Short', 'Swept', 'Buzzed', 'Bald', 'Wavy', 'Bob', 'Long', 'Curly', 'Afro', 'Bun', 'Braids', 'Mohawk', 'Finger waves', 'Set curls']), c('hairc', 'Hair color', HAIR), o('beard', 'Facial hair', ['None', 'Stubble', 'Mustache', 'Goatee', 'Beard']), o('mark', 'Makeup', ['None', 'Red lips', 'Full glam'])] },
    Grey: { line: 'Tall, beautiful, and hypnotic.', ask: [c('skin', 'Skin', ['#cfd8df', '#a9b7c4', '#7f8fa0', '#b3a3cf', '#98b8b2', '#5d6878', '#d9b8c4']), o('head', 'Head', ['Tall', 'Wide', 'Heart']), c('eyes', 'Eyes', ['#141a30', '#1f3f9a', '#6a2aa0', '#0f6f6a', '#9a1f3c', '#a86a12'])], ask2: [o('mark', 'Markings', ['None', 'Silver lines', 'Star dots', 'Crown', 'Third eye'])] },
    Drakon: { line: 'Reptile warriors.', ask: [c('skin', 'Scales', ['#4f8a45', '#2a7a74', '#a83c2c', '#b8862f', '#3f5590', '#34363d', '#c9bfa6', '#7a3f8a']), c('eyes', 'Eyes', ['#ffc62e', '#ff6a2a', '#9be84a', '#5cd0ff', '#ff3f3f'])], ask2: [o('horns', 'Horns', ['Swept', 'Short', 'Tall', 'Ram', 'None']), o('mark', 'Markings', ['None', 'Stripes', 'Scar', 'War paint'])] },
    Froomie: { line: 'Fungal folk of all shapes.', ask: [o('cap', 'Cap', ['Round', 'Wide', 'Bell', 'Shaggy', 'Tall']), c('capc', 'Cap color', ['#c23a2a', '#d9772f', '#e0b040', '#7d52b0', '#2f8296', '#8a5f42', '#e0d2ba', '#4a9152', '#d9628f'])], ask2: [c('skin', 'Stalk', ['#efe0c4', '#d6b88f', '#c3d1a6', '#cbb0d1', '#a3815f', '#b9d3dc']), o('mark', 'Markings', ['Spots', 'Glowing', 'Rings', 'Moss', 'None'])] },
    Octrax: { line: 'Amphibious and many-armed.', ask: [c('skin', 'Skin', ['#2a8a9c', '#3f62bd', '#8450b0', '#c4553f', '#3f9670', '#d09a4a', '#c75a8f']), o('fins', 'Fins', ['Fanned', 'Small', 'Torn', 'None']), c('eyes', 'Eyes', ['#ffc62e', '#ff8a3a', '#d9f6ff', '#9be84a', '#ff5a6a'])], ask2: [o('mark', 'Markings', ['None', 'Rings', 'Glow spots', 'Battle scars'])] },
  };
  const CLOTHES = ['Traveler', 'Formal', 'Work jacket', 'Hoodie', 'Robes', 'Armor', 'Hemp tunic', 'Suspenders', 'Evening gown', 'Fur coat'], BUILD = ['Slim', 'Average', 'Broad', 'Heavy'], MOOD = ['Calm', 'Smile', 'Smirk', 'Stern'], EXTRA = ['None', 'Glasses', 'Visor', 'Earrings', 'Eye patch', 'Scar'], HATS = [...EXTRA, 'Hat'], SCENE = ['Nebula', 'Ocean', 'Jungle', 'Ember', 'Rose', 'Steel'];
  // Life stages, not years: every race has its own lifespan. The number only tells the drawing how old to look.
  const STAGES = ['Child', 'Teen', 'Adult', 'Elder'], YEARS = { Child: 9, Teen: 16, Adult: 32, Elder: 80 }, stageOf = age => !age ? 'Adult' : age < 13 ? 'Child' : age < 20 ? 'Teen' : age < 60 ? 'Adult' : 'Elder';
  // past = the person they were before. The race is settled, and the questions look back.
  const steps = (l, past) => [
    ...(past ? [] : [{ title: 'What else could you be?', race: true }]),
    { title: past ? 'What was your gender?' : 'What is your gender?', groups: [o('gender', '', ['Woman', 'Man', 'Nonbinary', 'None'])] },
    { title: past ? 'How old were you?' : 'How old do you look?', groups: [o('stage', '', STAGES)] },
    { title: 'Look closely. What do you see?', groups: RACES[l.race].ask },
    { title: 'What else?', groups: RACES[l.race].ask2.filter(g => g.key !== 'beard' || l.stage !== 'Child') },
    { title: past ? 'What was your style?' : 'What is your style?', groups: [o('mood', 'Expression', MOOD), o('extra', 'Extras', l.race === 'Human' ? HATS : EXTRA), o('build', 'Build', BUILD)] },
    { title: past ? 'What did you usually wear?' : 'What are you wearing?', groups: [o('wear', '', CLOTHES), c('wearc', 'Color', CLOTH), o('scene', 'Backdrop', SCENE)] },
    { title: past ? 'What was your name?' : 'What will people call you?', text: true },
  ];
  // How to show each choice as a picture: a close face, the whole head, the clothes, or everything.
  const SHOW = { stage: 'all', jaw: 'face', mood: 'face', beard: 'face', extra: 'face', hair: 'head', head: 'head', horns: 'head', cap: 'head', fins: 'head', mark: 'head', build: 'body', wear: 'body', scene: 'all' };
  // The five faces on the first page.
  const STARS = { Human: { hair: 'Curly', hairc: HAIR[1], skin: SKIN[4], mood: 'Smile', scene: 'Rose', wearc: CLOTH[4] }, Grey: { skin: '#b3a3cf', mark: 'Star dots', eyes: '#6a2aa0', scene: 'Nebula', wearc: CLOTH[0], wear: 'Robes' }, Drakon: { horns: 'Swept', mood: 'Stern', scene: 'Ember', wear: 'Armor', wearc: CLOTH[2] }, Froomie: { mark: 'Spots', mood: 'Smile', scene: 'Jungle', wearc: CLOTH[5] }, Octrax: { mark: 'Glow spots', scene: 'Ocean', wear: 'Hoodie', wearc: CLOTH[3] } };
  const star = race => fill({ race, ...STARS[race] });
  const pick = a => a[Math.floor(Math.random() * a.length)];
  // Fills in anything missing, so changing race always leaves a full face.
  function fill(l, random) {
    const mine = r => [...RACES[r].ask, ...RACES[r].ask2], out = { race: 'Human', gender: '', stage: stageOf(l.age), build: 'Average', mood: 'Calm', extra: 'None', scene: 'Nebula', name: '', wear: 'Traveler', wearc: CLOTH[6], ...l };
    if (random) Object.assign(out, { race: pick(Object.keys(RACES)), stage: pick(['Child', 'Teen', 'Adult', 'Adult', 'Elder']), build: pick(BUILD), mood: pick(MOOD), extra: pick(EXTRA), scene: pick(SCENE), wear: pick(CLOTHES), wearc: pick(CLOTH) });
    if (!RACES[out.race]) out.race = 'Human'; if (!CLOTHES.includes(out.wear)) out.wear = 'Traveler'; if (out.extra === 'Hat' && out.race !== 'Human') out.extra = 'None';
    const keep = mine(out.race).map(a => a.key); Object.keys(RACES).flatMap(mine).forEach(a => { if (!keep.includes(a.key)) delete out[a.key]; });
    mine(out.race).forEach(a => { const opts = a.colors || a.list; if (random || !opts.includes(out[a.key])) out[a.key] = random ? pick(opts) : opts[a.q === 'Skin' && out.race === 'Human' ? 2 : 0]; });
    if (!STAGES.includes(out.stage)) out.stage = 'Adult'; out.age = YEARS[out.stage]; if (out.stage === 'Child' && out.beard) out.beard = 'None';
    return out;
  }
  const describe = l => [l.gender && l.gender !== 'None' ? `${l.race} ${l.gender.toLowerCase()}` : l.race, (l.stage || stageOf(l.age)).toLowerCase()].join(', ');
  // A 3D picture where the device can make one, else the flat drawing.
  const portrait = (l, size = 640) => { const f = fill(l), url = window.AXIS_SCULPT ? window.AXIS_SCULPT.render(f, size) : ''; return url ? `<img class="face3" src="${url}" alt="${esc(describe(l))}">` : window.AXIS_FACE(f, esc(describe(l))); };
  return { RACES, SHOW, star, steps, fill, portrait, describe, esc };
})();
