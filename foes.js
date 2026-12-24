// The five training bots in the Battle Station: numbers and abilities (only the DM's side panel shows them) and pictures.
// Health and dice come from thousands of simulated fights with every mix of classes. Aim: about 3 rounds, with a real scare.
window.AXIS_FOES = (() => {
  const eye = (x, y, r = 8) => `<g class="eye"><circle cx="${x}" cy="${y}" r="${r}" fill="#ff3b28"/><circle cx="${x}" cy="${y}" r="${r * .42}" fill="#ffd7d0"/></g><path class="dead" d="M${x - r * .7} ${y - r * .7}l${r * 1.4} ${r * 1.4}m0-${r * 1.4}l-${r * 1.4} ${r * 1.4}" stroke="#7b8490" stroke-width="4" stroke-linecap="round"/>`;
  const svg = art => `<svg viewBox="0 0 120 110" aria-hidden="true"><ellipse cx="60" cy="104" rx="40" ry="4" fill="#000" opacity=".35"/><g class="body">${art}</g></svg>`;
  const list = [
    { name: 'Bulwark', hp: 5, def: 1, dice: 4, move: '20 ft',
      turn: 'Walks at the closest robot and hits it with its shield.',
      power: 'Shield Wall', text: 'Reaction, once a round. It takes a hit meant for a unit within 10 ft.',
      weak: 'No DEF from behind. Shockwave goes right through it.',
      art: '<path d="M44 84v18M76 84v18" stroke="#4a515c" stroke-width="12" stroke-linecap="round"/><rect x="30" y="26" width="60" height="62" rx="22" fill="#8c95a1"/><path d="M42 22h36q8 0 8 9v11H34V31q0-9 8-9Z" fill="#b9c0c9"/><rect x="40" y="26" width="40" height="17" rx="8" fill="#12151a"/>' + eye(60, 34.5, 6) + '<path d="M22 46Q60 34 98 46V74Q98 94 60 101 22 94 22 74Z" fill="#5e6773" stroke="#c9ced6" stroke-width="4" stroke-linejoin="round"/><path d="M60 44v54M26 66q34-10 68 0" stroke="#7d8794" stroke-width="3" fill="none"/>' },
    { name: 'Skitter', hp: 3, def: 0, dice: 4, move: '40 ft, walls and ceilings too',
      turn: 'Runs past everyone and jumps on whoever is farthest back.',
      power: 'Latch', text: 'If it hits with 2+ successes, it holds on: -1 die to that robot until someone pulls it off (Grab / Shove).',
      weak: 'While it’s latched on, attacks on it succeed at 5+.',
      art: '<g fill="none" stroke="#7d8794" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"><path d="M42 66 20 44 8 100M46 74 28 64 26 102M78 66l22-22 12 56M74 74l18-10 2 38"/></g><ellipse cx="60" cy="68" rx="27" ry="20" fill="#aab2bc"/><path d="M34 66q26-24 52 0-4-19-26-19T34 66Z" fill="#dfe4e9"/>' + eye(60, 70, 8) + '<g class="eye" fill="#ff3b28"><circle cx="43" cy="66" r="3"/><circle cx="77" cy="66" r="3"/></g>' },
    { name: 'Echo', hp: 4, def: 0, dice: 4, move: '30 ft',
      turn: 'Yells “I learned that!” and copies a player.',
      power: 'Copycat', text: 'It uses the last power a player used, with its own 4 dice. If it backfires, it takes 1 damage.',
      weak: 'Feed it a harmless power. It copied feelings too, so the Calm can Soothe it.',
      art: '<path d="M50 84v18M70 84v18" stroke="#5e6773" stroke-width="8" stroke-linecap="round"/><path d="M42 56h36l-5 32H47Z" fill="#8c95a1"/><path d="M40 62 22 78M80 62l18 16" stroke="#8c95a1" stroke-width="7" stroke-linecap="round"/><circle cx="60" cy="34" r="25" fill="#c9ced6"/><path d="M60 13a21 21 0 0 1 0 42Z" fill="#12151a"/><path d="M60 13a21 21 0 0 0 0 42Z" fill="#eef2f5"/><g class="eye"><circle cx="69" cy="33" r="5.500" fill="#ff3b28"/><circle cx="51" cy="33" r="5.500" fill="#ff3b28"/></g><path class="dead" d="m47 29 8 8m0-8-8 8M65 29l8 8m0-8-8 8" stroke="#7b8490" stroke-width="3" stroke-linecap="round"/><path d="M28 18q-8 16 0 32M92 18q8 16 0 32" stroke="#ff8d7e" stroke-width="3" stroke-linecap="round" fill="none"/>' },
    { name: 'Fixer', hp: 3, def: 0, dice: 2, move: '30 ft',
      turn: 'Stays behind Bulwark. It only attacks if no one needs repairs.',
      power: 'Repair', text: 'Instead of attacking, it heals a unit for 1. Once per fight, it stands a defeated unit back up with 2 Health.',
      weak: 'Take it out first. Overridden, it takes a unit apart instead: 2 damage.',
      art: '<path d="M60 26V10" stroke="#5e6773" stroke-width="5"/><circle cx="60" cy="9" r="5" fill="#6fe3a1"/><path d="M36 58Q22 44 24 28M84 58q14-14 12-30" stroke="#8c95a1" stroke-width="7" stroke-linecap="round" fill="none"/><path d="M16 14v10q0 7 8 7t8-7V14M88 22l8-10 8 10-8 9Z" fill="none" stroke="#c9ced6" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/><rect x="34" y="28" width="52" height="58" rx="24" fill="#b9c0c9"/><rect x="42" y="36" width="36" height="22" rx="11" fill="#12151a"/>' + eye(60, 47, 7) + '<path d="M60 65v13M53.500 71.500h13" stroke="#2f9e63" stroke-width="5" stroke-linecap="round"/><circle cx="46" cy="95" r="8" fill="#4a515c"/><circle cx="74" cy="95" r="8" fill="#4a515c"/>' },
    { name: 'Popper', hp: 3, def: 0, dice: 3, move: '30 ft',
      turn: 'Rolls straight at the biggest group, giggling.',
      power: 'Last Laugh', text: 'At 0 Health it starts beeping. At the end of the next round it explodes: 2 damage to everyone within 10 ft, units too.',
      weak: 'Shove it at the other units, get away, or disarm it (Intellect + Craft).',
      art: '<path d="M66 24q2-12 14-12" stroke="#8c95a1" stroke-width="5" fill="none" stroke-linecap="round"/><circle class="fuse" cx="84" cy="12" r="6" fill="#ffb02e"/><rect x="50" y="20" width="22" height="13" rx="4" fill="#5e6773"/><circle cx="60" cy="64" r="37" fill="#3d444e"/><path d="M30 54q6-18 24-22" stroke="#7d8794" stroke-width="5" stroke-linecap="round" fill="none"/><path d="M23.500 70q36.500 18 73 0" stroke="#ffb02e" stroke-width="6" fill="none"/>' + eye(60, 58, 12) },
  ];
  // Classes that hit hard. With one or none of them, every unit has 1 less Health. With four, 1 more.
  const HITTERS = ['Feisty', 'Hidden', 'Charged', 'Shooter', 'Inventor'];
  const shift = cls => { const c = Object.keys(cls || {}).filter(x => cls[x] < 5), n = c.filter(x => HITTERS.includes(x)).length; return c.length < 4 ? 0 : n < 2 ? -1 : n === 4 ? 1 : 0; };
  return { list: list.map(f => ({ ...f, art: svg(f.art) })), shift, health: cls => list.map(f => f.hp + shift(cls)) };
})();
