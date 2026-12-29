// Every page that names in the script can link to. Claude updates this from scifi-dnd/BRAIN.md.
//   short = the quick look on hover (never put secrets here), text = the page, dm = secrets.
//   alias = other spellings that link here. cs = only link when the capital letters match (for everyday words).
window.AXIS.entries = [
  // ---- NPCs ----
  { id: 'dio', name: 'Dr. Dio', alias: ['Dio', 'Doctor Dio', 'Dr Dio'], group: 'NPCs',
    short: 'Evil mad genius who built the robots. The voice on the FST-99.',
    text: `Built the PCs' bodies and plucked their minds at death.
- Surprised, and a bit upset, that they kept their memories.
- The ends justify the means: evil methods, and a goal he believes is good for everyone.
- Talks to them over the FST-99's speakers.
- **Look:** mad scientist. Crazy hair, sunken skin, and whited-out eyes.`,
    dm: ['He\'s a Host that has taken over a human. Undecided: who the human was.',
      'Wants an army to take the White Hole Base. The PCs are meant as his generals: five heads better than one.',
      'Wanted them as extensions of himself, with no memories. Sees their kept memories as a failure.',
      'His goal: unlimited power, free the portals for all, and a truly free Universe.',
      'Put a small piece of his own life force in each robot. It makes their telepathic link. He can\'t listen in, at first. Later he may start sending small thoughts.',
      'Life force trackers (leaning yes): he knows they\'re alive, not where.',
      'When a PC dies, that life force returns to him. He grows stronger, can build a new robot, and a new enemy is born, just as strong.',
      'He isn\'t on the ship.'] },
  { id: 'hunter', name: 'Rahol', alias: ['Dio\'s hunter', 'Dios hunter', 'the hunter'], group: 'NPCs',
    short: 'Not met yet.',
    text: 'Not met yet.',
    dm: ['Dio\'s hunter. A DeKatti who shapeshifts. Goes back in time and kills the people Dio wants.',
      'He\'s actively tracking down the escaped party.',
      'He doesn\'t use wormholes. He\'s a master of Balance patching, and patches the space around him to move through time and space.',
      'He physically went to Earth, to each specific location, and moved back in time from there.',
      'The bigger the time you patch, the more likely the God of Time "audits" you. He knew, and did it anyway.',
      'He\'s already been audited, and he\'s living with it. Undecided: what it did to him.',
      'Killed Robert Peck\'s parents to forge him, then killed Robert years later in his barn. Never found, because they weren\'t from 1885.',
      'The voice Robert heard was the hunter checking they had the right man.',
      'Plucking the party from different timelines summoned the God of Time.',
      'Undecided: did he kill every PC, or only some?'] },
  { id: 'elder-froomie', name: 'The Elder Froomie', alias: ['Elder Froomie', 'Elder Froomies'], group: 'NPCs',
    short: 'Ancient Froomie, kept underground.',
    text: 'Not met yet.',
    dm: ['Kept out of sight. Some are over 1,000 years old.',
      'They want to share what they know with the party: a lore dump on the main points of the Universe.',
      'They absorb other Froomie, who choose it. It combines their minds and extends their age.',
      'After about 300, they fuse with their surroundings. They\'re part of the Great Library.',
      'They hold almost infinite knowledge but don\'t act on it. They believe the Froomie\'s place in the cogs of the universe should stay as it is.',
      'They allow the slavery, and were likely the ones who set it in motion. Every Froomie knows.'] },
  { id: 'first-friend', name: 'Kushim', alias: ['The first friend'], group: 'NPCs',
    short: 'A 49-year-old Froomie, about to leave on their first Contract.',
    text: 'Not met yet.\n- **Look:** purple and green, with a big cap. Tendrils hang down the sides like beads or decorations.',
    dm: ['A Froomie on Nak\'shi, and the party\'s first friend.',
      'Their first Contract is very dangerous: hunting illegal AI with the Drakon. They\'re excited about it.',
      'They don\'t know the party counts as illegal AI.'] },
  { id: 'god-of-time', name: 'God of Time', alias: ['The God of Time'], group: 'NPCs',
    short: 'Undecided name and look.',
    text: 'Not met yet.',
    dm: ['Never revealed to the players.',
      'Summoned when Dio\'s hunter plucked the party from different timelines. Thinks they\'re interesting.',
      'On the FST-99, it slows the countdown, sticks it at zero, and loops them back to "Power on." if they don\'t get out.',
      'It "audits" people who patch too much time. Rahol knows about it.',
      '**An audit is weird.** It can cause karmic balancing, and it can hit you in your past or future, not only now.',
      'Audit examples: sudden memories of things that never really happened to you, or being on your deathbed and unable to die, no matter how much you want to.',
      'Undecided: name, look, what it wants, whether Dio knows, and whether the party can get audited.'] },
  { id: 'dio5', name: 'DIO-5', alias: ['DIO 5', 'fifth robot'], group: 'NPCs',
    short: 'The fifth robot. Slouched in its chair, with a red X and ERROR on its face.',
    text: `Lies in the room where the party wakes together.
- Never moves or speaks.
- Scans as living, like the others.
- Whether they take the body off the ship is up to the players.
- Ready for a fifth player if one ever joins.`,
    dm: ['Dio\'s fifth pick. The mind never arrived. Why is left open on purpose.'] },
  { id: 'speaker', name: 'The Speaker', alias: [], group: 'NPCs', cs: 1,
    short: 'SHINE\'s human spokesperson, on giant planetary screens.',
    text: 'Relays the orders of the Council of Seven on giant planetary screens. The Council\'s real identities are unknown.' },

  // ---- Races ----
  { id: 'froomie', name: 'Froomie', alias: ['Froomies'], group: 'Races',
    short: 'Fungal scavengers, seen as laborers. They live on Nak\'shi.',
    text: `Fungal scavengers of all shapes and sizes. One of the oldest races still alive.
- Seen as dull laborers. They never complain, and they take on their duties happily.
- Live about 300 years.
- They share a kind of understanding, like a hive mind.
- Every Froomie owes SHINE three **Contracts** in their life.
- They live on Nak'shi, the closest planet to the FST-99.
- **Language:** Froom.`,
    dm: ['Secret lovers of history and knowledge. They keep massive underground libraries, and consulting them is taboo.',
      'The libraries break SHINE\'s first Tenet: Knowledge is Regulated.',
      'The Elder Froomie live in the Great Library. They likely started the Contracts, and every Froomie knows.',
      'On Contract, they\'re secretly spies for the Elders.'] },
  { id: 'octrax', name: 'Octrax', alias: [], group: 'Races',
    short: 'Ancient, amphibious, many-armed warriors. They regrow lost limbs.',
    text: `Proud and ancient. Amphibious, many-armed warriors who regrow lost limbs.
- From the ocean planet Hyla in the Helix System, now destroyed.
- They drained Hyla hunting the Center of the Universe.
- Now run Outlier, a tourist stop for the cosmic core.
- On the Council of Seven: war and tradition.
- **Language:** Octren.` },
  { id: 'slugula', name: 'Slugula', alias: ['Slugulas'], group: 'Races',
    short: 'Small psychic slug sages. Telekinetic, blunt, and prized as advisors.',
    text: `Small psychic slug sages. Telekinetic, blunt, and prized as advisors.
- Reproduce asexually. A dead Slugula dissolves into offspring.
- On the Council of Seven: strategists.` },
  { id: 'dekatti', name: 'DeKatti', alias: ['De Katti'], group: 'Races',
    short: 'Living clay shapeshifters. Builders and spies.',
    text: `Living clay shapeshifters. Builders and spies. Often mistrusted.
- On the Council of Seven: infrastructure.
- **Language:** Katto.` },
  { id: 'drakon', name: 'Drakon', alias: ['Drakons'], group: 'Races',
    short: 'Reptile warriors. SHINE\'s hunters and enforcers.',
    text: `Reptile warriors, uplifted from a hunter-gatherer stage. Loyal.
- SHINE's hunters and enforcers.
- They track **illegal AI**, which includes the PCs.
- **Language:** Drakonian.` },
  { id: 'humans', name: 'Humans', alias: ['Human'], group: 'Races', cs: 1,
    short: 'Everywhere. Adaptable, curious, and seen as charming or as pests.',
    text: `Everywhere. Adaptable, curious, and seen as charming or as pests.
- All of them descend from Earth, from a long time ago.
- Very nostalgic. They try to make wherever they are feel more like Earth, but many only know it from old movies.
- On the Council of Seven: the most political pull.
- **Language:** Earthen, which covers every Earth language.` },
  { id: 'hosts', name: 'Hosts', alias: ['Host'], group: 'Races', cs: 1,
    short: 'Rice-sized body-snatching parasites.',
    text: `Rice-sized body-snatching parasites. Immortal while they keep finding bodies.
- From Grummlort, in the Sympath System of the Parasitic Galaxy.
- A fixed number exist, born from a one-time mutation.
- Feared and hunted. Secret groups kill them.` },
  { id: 'aetheryl', name: 'Aetheryl', alias: [], group: 'Races',
    short: 'Gas beings. Spies, thieves, and loners.',
    text: `Gas beings. Spies, thieves, and loners. Nobody knows how they reproduce.
- On the Council of Seven: rarely seen.` },
  { id: 'greys', name: 'Greys', alias: ['Grey'], group: 'Races', cs: 1,
    short: 'Tall, beautiful, and hypnotic. They speak in riddles.',
    text: `Tall, beautiful, and hypnotic. Artists and orators who speak in riddles.
- First to contact Earth, many cycles ago.
- On the Council of Seven: diplomacy.
- **Language:** Greyish.` },

  // ---- Places ----
  { id: 'fst99', name: 'FST-99', alias: ['FST 99', 'FST99'], group: 'Places',
    short: 'Dio\'s ship, built for the initiation. Where the game begins.',
    text: `A spacecraft Dio designed for the robots' initiation.
- **Route:** wake-up room, Class Station, Appearance Station, Battle Station, Escape Pods.
- A cheerful **pre-recorded voice** welcomes them to each station.
- Self-destructs at the end of Session 0.`,
    dm: ['Dio isn\'t on board. The players don\'t know that.',
      'The countdown shows 10 minutes but takes 30. At zero it sticks and glitches. If they\'re still aboard, it loops to "Power on." That\'s the God of Time.',
      'The loop resets everything. They wake up blank and can choose new classes.'] },
  { id: 'class-station', name: 'Class Station', alias: ['Class room'], group: 'Places',
    short: '9 microchips in glass jars. Each PC picks one.',
    text: `A room with 9 glass jars on pedestals, each holding a microchip.
- A hologram shows what each chip gives. The voice asks, "Do you choose The ____?"
- The chip shoots into a slot in the forehead.
- **Physical:** The Feisty, The Hidden, and The Charged.
- **Social:** The Creative, The Calm, and The Shooter.
- **Mental:** The Helper, The Hacker, and The Inventor.` },
  { id: 'appearance-station', name: 'Appearance Station', alias: [], group: 'Places',
    short: 'Mirrors that bring back who they were, and give them one more form.',
    text: `Four stools, each in front of a specialized mirror.
- Stepping in turns each PC into **who they most often were**, likely in the clothes they died in.
- Then each mirror makes **one second form**. They can shift between the two. **Shifting costs an Action.**
- After this, they pass as normal people.`,
    dm: ['Anyone without a past self yet is asked who they were, and makes it at the mirror. Any past self can be changed there too.', 'They can shift by tapping Shift at the mirrors, or their face at Door 4. You can shift them from the session panel or their character page.', 'Second forms are saved outside the loop. If time resets, everyone wakes up as a robot, turns back into their past self, and the mirror offers their old form or a fresh start. The ship says, "Welcome back! Have we met?"'] },
  { id: 'battle-station', name: 'Battle Station', alias: [], group: 'Places',
    short: 'The training battle simulator.', text: 'The training battle simulator. Five training bots, and the door to the Escape Pods opens when all five are down.',
    dm: ['The door in is a lie detector. They can pick more than one DIO for each question.',
      'Real answers: **died first** is DIO-1. **Taken a life** is DIO-1, DIO-2, and DIO-5. **Who belongs** is all five. **Most afraid** and **who stays behind** are personal choices, so any answer works.',
      'The five bots: **Bulwark** (5 Health, DEF 1) blocks for the others. **Skitter** (3) latches on. **Echo** (4) copies the last power used. **Fixer** (3) repairs, and revives one unit. **Popper** (3) explodes for 2 a round after it goes down.'] },
  { id: 'escape-pods', name: 'Escape Pods', alias: ['Escape Pod'], group: 'Places',
    short: 'The way off the ship. They lead to Nak\'shi.', text: 'The way off the FST-99. They lead to the closest planet, Nak\'shi. Five pods, one for each DIO.',
    dm: ['Someone holds the release lever while the others climb in, then runs for it (Dexterity + Move).', 'If that roll fails, **every pod jams**, and it all loops back to "Power on."', 'If they leave DIO-5 behind, it\'s gone.'] },
  { id: 'nakshi', name: 'Nak\'shi', alias: ['Nakshi'], group: 'Places',
    short: 'A prehistoric fungal jungle world. Home to Froomie.',
    text: `The closest planet to the FST-99. A prehistoric, wild **fungal jungle**, with SHINE's stations towering out of it.
- Froomie live here.
- **Portal stations:** massive government buildings, run by SHINE. Froomie leave for their Contracts from here.
- The escape pods land here after Session 0.`,
    dm: ['The Great Library is deep underground.',
      'The way out is through a portal station. Getting in is a challenge.'] },
  { id: 'portal-stations', name: 'Portal stations', alias: ['Portal station'], group: 'Places',
    short: 'Massive SHINE buildings on Nak\'shi. Like train stations, but with portals.',
    text: `Massive government buildings on Nak'shi. They work like train stations, with portals run by **SHINE**.
- They tower out of the wild jungle.
- Froomie are shipped off to their Contracts from here.`,
    dm: ['The party\'s way off Nak\'shi. Getting in is a challenge.',
      'They\'ll get access to three portals, and have to choose one.',
      'Undecided: where the three portals lead.'] },
  { id: 'great-library', name: 'The Great Library', alias: ['Great Library'], group: 'Places',
    short: 'Hidden under Nak\'shi.',
    text: 'Not found yet.',
    dm: ['A massive underground library on Nak\'shi, kept secret by the Froomie.',
      'The Elder Froomie are fused into it. They are part of the library, and hold almost infinite knowledge.'] },
  { id: 'radiant-shell', name: 'The Radiant Shell', alias: ['Radiant Shell', 'White Hole Base'], group: 'Places',
    short: 'SHINE\'s Dyson Sphere around the Giver, and its headquarters.',
    text: `SHINE's Dyson Sphere around the Giver, and SHINE's headquarters.
- Enough power for trillions of civilizations, forever.
- Guarded by a shifting wall of plasma, dense matter, and radiation. Only SHINE's wormhole tech gets through.`,
    dm: ['Taken to be Dio\'s "White Hole Base," the thing he wants an army to take. Not confirmed.'] },
  { id: 'outlier', name: 'Outlier', alias: [], group: 'Places', cs: 1,
    short: 'An Octrax-run tourist stop for the cosmic core.', text: 'A tourist stop for the cosmic core, run by the Octrax.' },
  { id: 'onel', name: 'Onel', alias: [], group: 'Places',
    short: 'The lost genesis planet.', text: 'The lost genesis planet. An ancient text was found there: "Find the Mother, and save our Universe."' },
  { id: 'hyla', name: 'Hyla', alias: ['Helix System'], group: 'Places',
    short: 'The destroyed Octrax ocean world.', text: 'The Octrax home world, an ocean planet in the Helix System. Destroyed: they drained it hunting the Center of the Universe.' },
  { id: 'grummlort', name: 'Grummlort', alias: ['Parasitic Galaxy', 'Sympath System'], group: 'Places',
    short: 'The Hosts\' home world.', text: 'The Hosts\' home world, in the Sympath System of the Parasitic Galaxy.' },
  { id: 'earth', name: 'Earth', alias: [], group: 'Places', cs: 1,
    short: 'The human home world. Now a hollowed-out shell.', text: `The human home world, now a hollowed-out shell. It was mined to death for the resources humans needed to escape.
- Many humans only know it from old movies.
- The Greys made first contact many cycles ago.
- Undecided: how far in Earth's future the game takes place.`,
    dm: ['Rahol went there in person, to each specific location, to move back in time and kill the people Dio wanted.'] },

  // ---- Factions ----
  { id: 'shine', name: 'SHINE', alias: [], group: 'Factions', cs: 1,
    short: '"Energy is Infinite. Power is Earned." Controls energy, tech, wormholes, and law.',
    text: `Strategic Hub for Intergalactic Nuclear Engineering. The most powerful group in the Universe.
- **Motto:** "Energy is Infinite. Power is Earned."
- **Price of energy:** sign over your civilization, pay heavy taxes, obey the Tenets, and send troops on request.
- **Polices AI hard:** no machine may gain full self-awareness. The PCs count as illegal AI.
- Peacekeepers to some, a galactic dictatorship to others.
## The Five Tenets
- **Knowledge is Regulated:** only SHINE schools teach advanced subjects.
- **Travel is Tracked:** all interstellar travel must be logged.
- **AI Overseers Provide Stability:** each planet has a SHINE AI governor.
- **Energy is a Privilege:** no independent energy. Breaking this means exile.
- **Speech Must Be Constructive:** "disruptive" speech gets reviewed.` },
  { id: 'council', name: 'The Council of Seven', alias: ['Council of Seven'], group: 'Factions',
    short: 'SHINE\'s secret rulers, never seen in person.',
    text: `SHINE's secret rulers, never seen in person. The Speaker relays their orders.
- **Octrax:** war and tradition.
- **Humans:** the most political pull.
- **Slugula:** strategists.
- **Aetheryl:** rarely seen.
- **DeKatti:** infrastructure.
- **Greys:** diplomacy.
- **Drakon:** hunters and enforcers.` },
  { id: 'eclipse', name: 'The Eclipse', alias: ['Eclipse', 'Members of the Eclipse'], group: 'Factions', cs: 1,
    short: 'The most organized rebels. They hide in rogue wormholes.',
    text: 'The most organized rebels. They hide in rogue wormholes, where SHINE can\'t see. The rebellion isn\'t united: some want free energy, and some want far worse.' },
  { id: 'echoes', name: 'The Echoes of Light', alias: ['Echoes of Light'], group: 'Factions',
    short: 'Ex-SHINE scientists turned rebels.', text: 'Ex-SHINE scientists. They say the Giver is held back on purpose.' },
  { id: 'red-circuit', name: 'The Red Circuit', alias: ['Red Circuit'], group: 'Factions',
    short: 'Rogue Electrists turned rebels.', text: 'Rogue Electrists. They say SHINE blocks AI from reaching godhood.' },
  { id: 'centrality', name: 'Centrality', alias: ['Offspring of the Giver', 'Blind Prophets'], group: 'Factions',
    short: 'Worships the Giver. Sunbathing is sacred.',
    text: `"The Offspring of the Giver." They worship the white hole as a god, and all stars are its children.
- Sunbathing is sacred: followers are tanned, leathery, and often blind.
- Self-blinding is the highest faith. It's said to bring visions.
- **The Blind Prophets** claim to sense energy, hear the Giver, and navigate without sight.
- SHINE denies it. Several famous Offspring have vanished.` },
  { id: 'electrism', name: 'Electrism', alias: ['Electrist', 'Electrists'], group: 'Factions',
    short: 'Worships AI and technology.',
    text: `Worships AI and technology. Electricity is the purest life force.
- All life should merge with machines. Many have heavy cybernetics.
- Creators of AI are gods. AI will become divine in time.` },

  // ---- Setting ----
  { id: 'giver', name: 'The Giver', alias: ['Giver'], group: 'Setting', cs: 1,
    short: 'The white hole at the center of the Universe.',
    text: 'A white hole at the center of the Universe. It spews endless energy, plasma, and unstable matter. SHINE built the Radiant Shell around it.' },
  { id: 'cycles', name: 'Cycles', alias: [], group: 'Setting', cs: 1, nolink: 1,
    short: 'How time is counted.', text: 'Time is counted in cycles. The game takes place in the distant future, in a far-off galaxy.' },
  { id: 'contracts', name: 'Contracts', alias: ['Contract'], group: 'Setting',
    short: 'Slavery under a nicer name. Every Froomie owes three.',
    text: `What SHINE calls Froomie slavery. Every Froomie must do three in their life:
- One before their **50th** birthday.
- One by their **150th**.
- One by their **250th**.
- Each lasts at least 50 years, and is usually unpaid.
- **The work** is always different. A lot of it is farming. Some is armies, bodyguards, and other dangerous jobs, and they don't always survive.
- They leave through the portal stations on Nak'shi, and never complain.
- **Froomie don't refuse.** If one ever did, SHINE would put it down, and no Froomie would bat an eye.`,
    dm: ['The Elder Froomie allow it, and likely set it in motion. Every Froomie knows.',
      'While on Contract, Froomie secretly gather information for the Elders. Friendly spies, hiding it from everyone.'] },
  { id: 'wormholes', name: 'Wormholes', alias: ['Wormhole'], group: 'Setting',
    short: 'The only reliable way across big distances. SHINE owns almost all of them.',
    text: `The only reliable way to cross big distances.
- **SHINE owns almost all of them.** Only authorized ships may use them.
- Making or holding one open takes huge energy, which only SHINE has.
- **Rogue wormholes** are dangerous and often lead to unstable space.` },
  { id: 'phantom-gates', name: 'Phantom Gates', alias: ['Phantom Gate'], group: 'Setting',
    short: 'Legendary forgotten wormholes outside SHINE\'s control.',
    text: 'Legendary forgotten wormholes outside SHINE\'s control. Some seek them to escape SHINE. Others fear something waits beyond.' },
  { id: 'fabric', name: 'The Fabric', alias: ['Fabric'], group: 'Setting', cs: 1,
    short: 'Invisible, and holds reality together. It\'s fraying.', text: 'Invisible, and holds reality together. It\'s fraying, which causes Glitches.' },
  { id: 'glitches', name: 'Glitches', alias: ['Glitch'], group: 'Setting', cs: 1,
    short: 'Holes in the Fabric that bend reality.',
    text: `Holes in the Fabric that bend reality.
- They start small: a creature that shouldn't exist, or a plane that can't land.
- Left alone, they spread: towns lose color, and galaxies vanish.` },
  { id: 'patching', name: 'Patching', alias: ['Patcher', 'Patchers', 'The Grid'], group: 'Setting', cs: 1,
    short: 'Using the Grid to repair or reshape reality.',
    text: `Using the Grid to repair or reshape reality. The Grid was built by an ancient, unknown race that is now gone.
- **Restore:** healing.
- **Balance:** matter, tech, and time. It moves time for things, never the living.
- **Fracture:** harm to living things.
- Failed Patches backfire: distortions, mutations, rifts, or an entity noticing you.` },
  { id: 'robots', name: 'The robots', alias: ['robots', 'robot'], group: 'Setting',
    short: 'Built, but alive. Human minds in white bodies.',
    text: `Human minds, plucked at death into white, smooth bodies: part silicon, part organic, part robotic.
- **They register as biological, not machines.** Scans and Patching read them as living, even DIO-5.
- The only beings in the universe built biologically like this.
- Restore and Fracture work on them. Balance and hacking don't.
- **Faces:** a screen that shows expressions, each in its own unique color.
- They heal, breathe, get sick, and die, just like human bodies.
- They adapt to any planet. They have to breathe, but can breathe almost anything, even water.
- They speak and understand every language. It's part of their code.
- **Telepathic link:** they can talk mind to mind over great distances.
- **Illegal AI** to SHINE, since they blend with real life force.
- Death is final.`,
    dm: ['The first batch, and meant to be the last. They cost huge resources and part of Dio\'s life force.'] },

  // ---- Rules ----
  { id: 'rolling', name: 'Rolling', alias: [], group: 'Rules', nolink: 1, short: 'Aptitude + ability in d10s. Each 6+ is a success.',
    text: `Aptitude + ability in d10s.
- Each **6+** is a success. **5+** with a Specialization, Perk, good gear, or an ally's Help.
- Each **1** cancels a success.
- One success works. More works better.` },
  { id: 'turns', name: 'Turns', alias: [], group: 'Rules', nolink: 1, short: 'Action, Reaction, Free, Roll, and Move.',
    text: `- **Action:** only on your turn.
- **Reaction:** once per round, at any time.
- **Movement:** 10 ft, plus 10 ft per Dexterity dot. Spend your action to double it.
- **Free:** talking, opening doors, hitting buttons, and picking things up.` },
  { id: 'damage', name: 'Damage', alias: [], group: 'Rules', nolink: 1, short: 'Weapon damage, plus 1 per extra success. DEF lowers it.',
    text: 'Weapon damage, plus 1 per extra success past the first. Each point of DEF lowers it by 1.' },
  { id: 'willpower', name: 'Willpower', alias: [], group: 'Rules', short: 'Spend 1 for an automatic success. At 0, you shut down.',
    text: 'Starts at 5. Spend 1 for an automatic success on a roll. At 0 Willpower you shut down and drop to 0 Health.' },
  { id: 'health', name: 'Health', alias: [], group: 'Rules', cs: 1, short: '5, plus 1 per Tolerance dot.', text: '5, plus 1 per Tolerance dot. At 0 Health you shut down.' },
  { id: 'shutdown', name: 'Shutting down', alias: ['shut down', 'shuts down', 'shutdown'], group: 'Rules', short: 'At 0 Health, roll Tolerance + Channel each round.',
    text: `At 0 Health, roll **Tolerance + Channel** each round on your turn.
- **No successes:** you die.
- **1 success:** still down, roll again.
- **2+ successes:** back up with 1 Health.` },
  { id: 'fear', name: 'Fear', alias: [], group: 'Rules', nolink: 1, short: 'Roll your current Willpower in dice.', text: 'Roll your current Willpower in dice. No successes: you lose your next Action. Most enemies just run.' },
  { id: 'backfire', name: 'Backfire', alias: ['backfires'], group: 'Rules', short: 'When a power rolls a 1 with no successes.', text: 'A power backfires when it rolls a 1 with no successes.' },
];
