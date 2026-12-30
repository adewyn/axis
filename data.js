// Axis campaign content. Claude updates this file from scifi-dnd/BRAIN.md.
// Live table state (Health, Willpower, notes) is saved on the phone, not here.
window.AXIS = {
  updated: 'Dec 29, 2026',

  party: [
    {
      id: 'shuu-tang', alias: ['Shuu', 'Ox-Man', 'Ox Man', 'Henry'], name: 'Shuu-Tang', initials: 'ST', player: 'Henry', robot: 'DIO-1', dio: 1,
      status: 'Stats pending',
      line: '3308 BC China · Hunter and performer',
      facts: [
        ['Era', 'About 3350 to 3308 BC, Yellow River Valley, China'],
        ['Old job', 'Famed hunter, animal handler, and ritual entertainer. Known as the Ox-Man'],
        ['Died by', 'Gored and trampled by a wild aurochs bull, at 42, protecting the elders at a harvest feast'],
        ['Alignment', null],
        ['Class', null],
      ],
      // self = who they were: what the mirror turns them back into at the Appearance Station.
      self: { gender: 'Man', skin: '#a86d45', jaw: 'Angular', eyes: '#4a2c17', hair: 'Bun', hairc: '#17130f', mood: 'Smile', build: 'Broad', wear: 'Hemp tunic', wearc: '#8f3b34', scene: 'Ember' },
      looks: 'Well-built, deeply tanned, agile, and strong. Long dark hair tied back with hemp cord and bone pins. Deerskin leggings, a dyed hemp tunic, and necklaces of river shells and boar tusks. In rituals, he often wore a hooded bull mask, both frightening and entrancing.',
      personality: 'Charismatic, observant, and quick-witted, with a booming laugh. Balances on narrow beams and rolls river stones between his knuckles while he holds court by the fire.',
      past: [
        'The top acrobat and animal handler of the Yellow River settlements. He reads animals by instinct: calms cattle, trains wild birds, and knows the moment a bull will charge.',
        'Led the shows at harvest feasts: leaping over charging aurochs, tumbling through rings of fire, and staging mock hunts.',
        'A guest of honor for chieftains and nobles. Used his charm to broker truces, trade gossip, and earn jade, painted pottery, and furs.',
        'At an autumn feast, a captured bull snapped its tether and charged the seated elders. He stepped in to vault it and draw it away, lost his footing in the mud, and took the horns.',
        'A statue was raised in his honor. Legend says he was reborn as a great Ox spirit that still roams the valley.',
      ],
      threads: [],
      stats: {}, specs: [], perk: null, quirk: null,
      answers: [null, null, null, null, null],
      dm: [
        'Undecided: did Rahol cause the bull to break loose?',
      ],
      todo: 'Alignment, 2 Specializations, Perk, Quirk, and stat dots.',
    },
    {
      id: 'robert', alias: ['Robert', 'Peck', 'Omri'], name: 'Robert Peck', initials: 'RP', player: 'Omri', robot: 'DIO-2', dio: 2,
      status: 'Stats pending',
      line: '1885 Nebraska · Farmer',
      facts: [
        ['Era', '1885, Nebraska'],
        ['Old job', 'Farmer. Army in the Plains Indian Wars before that'],
        ['Died by', 'Shot in the head in his barn, at 35, by someone he never saw'],
        ['Alignment', null],
        ['Class', null],
      ],
      self: { gender: 'Man', skin: '#dfa983', jaw: 'Angular', eyes: '#7f8b96', hair: 'Short', hairc: '#6d4326', beard: 'Beard', mood: 'Stern', extra: 'Hat', build: 'Broad', wear: 'Suspenders', wearc: '#e8e6e0', scene: 'Steel' },
      looks: 'Tall, broad-shouldered, and rugged.',
      personality: 'Opinionated and quick-tempered. A wise man who can be a fool. Goes his own way, come hell or high water.',
      past: [
        "Only child on his parents' farm. Learned to be useful and take initiative, which served him in the military.",
        'Came home from a few years of war a changed man, to find his parents shot dead by an unknown killer.',
        'Took over the farm and kept it alive. Vowed to avenge them one day.',
        'Putting the horses in the barn out of the rain, he thought he heard a voice. He turned, and was shot before he could make out the face.',
      ],
      threads: [["Find his parents' killer", 'Open']],
      stats: {},
      specs: [], perk: null, quirk: null,
      answers: [null, null, null, null, null],
      dm: [
        "The killer was Rahol, Dio's hunter, and the same one killed his parents.",
        'Why the parents: Dio wanted a general, not a farmer. Their deaths forged him with grief and a revenge vow.',
        'The voice he heard was Rahol checking they had the right man. His revenge leads to Dio.',
      ],
      todo: 'Alignment, 2 Specializations, Perk, Quirk, and stat dots.',
    },
    {
      id: 'kota', alias: ['Kota'], name: '[Name TBD]', initials: '?', player: 'Kota', robot: 'DIO-3', dio: 3,
      status: 'Backstory pending',
      line: '1920s · Miss Peregrine vibe',
      facts: [
        ['Era', '1920s'], ['Old job', null], ['Died by', null], ['Alignment', null], ['Class', null],
      ],
      self: { gender: 'Woman', skin: '#f0c9a8', jaw: 'Soft', eyes: '#4a2c17', hair: 'Finger waves', hairc: '#17130f', mark: 'Full glam', mood: 'Stern', build: 'Slim', wear: 'Fur coat', wearc: '#7a6248', scene: 'Ocean' },
      looks: "From Kota's two pictures: short dark finger waves, dark lips, and a cool, sharp look. A long velvet coat with a huge fur collar and cuffs, over a beaded, fringed dress, with T-strap heels. By day, a cloche hat, a high-collared fitted dress with a banded skirt, and fur at the hem.",
      vibe: 'Miss Peregrine vibe. Vibe only: no time or bird powers for now.',
      past: [],
      threads: [],
      stats: {}, specs: [], perk: null, quirk: null,
      answers: [null, null, null, null, null],
      dm: [],
      todo: 'Her name and full backstory.',
    },
    {
      id: 'kaela', alias: ['Kaela'], name: '[Name TBD]', initials: '?', player: 'Kaela', robot: 'DIO-4', dio: 4,
      status: 'Stats pending',
      line: '1950s Hollywood · Movie star',
      facts: [
        ['Era', '1950s, Hollywood'],
        ['Old job', 'Movie star'],
        ['Died by', 'An overdose, maybe on purpose. Found alone, with no makeup and no glamour'],
        ['Alignment', null],
        ['Class', null],
      ],
      self: { gender: 'Woman', skin: '#f0c9a8', jaw: 'Soft', eyes: '#3f7fc4', hair: 'Set curls', hairc: '#efe0b4', mark: 'Full glam', mood: 'Calm', extra: 'Earrings', build: 'Slim', wear: 'Evening gown', wearc: '#8f3b34', scene: 'Rose' },
      personality: 'Deeply narcissistic. Charming and sweet at first, with a dark side that takes over her body: demon mode.',
      past: [
        "She won't think about her death long enough to know if it was suicide. When the memories surface, she chases them away.",
        '"Some things aren\'t adding up."',
        'Tells a different dramatic story about her death every time. A lover who killed her, then himself. A honeypot mission for the president that ended in a parking lot.',
      ],
      threads: [],
      stats: {}, specs: [], perk: null, quirk: null,
      answers: [null, null, null, null, null],
      dm: [
        "Undecided: did Rahol, Dio's hunter, stage her overdose?",
        'Undecided: is demon mode a personality, a Quirk, or a future power?',
      ],
      todo: 'Her name, Alignment, Specializations, Perk, Quirk, and stat dots.',
    },
    { id: 'dio5', error: true, name: 'DIO-5' },
  ],

  questions: [
    'Who are you?',
    'What was your last memory?',
    'What did you want most, and did you get it?',
    'Would you sacrifice one life to save a hundred?',
    'What do you fear most?',
  ],

  dm: [
    { title: 'The seeds', items: [
      'Dio planted many seeds across time and space, then picked the five best by his own judgment.',
    ]},
    { title: 'The opening', items: [
      'This is the first batch of robots, and meant to be the last. They cost huge resources and part of Dio\'s life force.',
      'Dio greets each robot by name: "welcome back to life, DIO-1." Then his 5 questions.',
      'Solo one-shots first. Then all four are shut off and wake together in one room with DIO-5.',
      'Dio says his tests didn\'t go as planned: "Don\'t worry, I\'ll try again. But for now, you\'ll be terminated. Rest well."',
      'Undecided: "I\'ll try again" vs. this batch being the last. A lie, or a new plan?',
      'The ship is the initiation they would have had: class, looks, battle simulator, etc.',
      'The escape pods land on the closest planet, Nak\'shi.',
      'The God of Time slows the countdown, sticks it at zero, and loops them if they don\'t get out. Never tell the players.',
      'They escape on their own. After that, they don\'t work for Dio.',
    ]},
  ],

  sessions: [
    { n: 0, label: 'Before Session 0', title: 'Solo one-shots', status: 'Planned', date: null },
    { n: 1, label: 'Session 0', title: 'The Ship', status: 'Planned', date: null },
  ],
};
