/* =========================================================
   AVERNUS — the Hell campaign (first layer of the Nine Hells)
   Adds a map, places (with pins), factions and NPCs to the
   starting data. Everything here has campaign: 'Avernus', so the
   app can show it as its own part, separate from Frindeval.
   Pins are "% from the left, % from the top" on the Avernus map.
   ========================================================= */
(function () {
  const F = window.FRINDEVAL; if (!F) return;
  const C = 'Avernus';

  F.maps.push({ id: 'avernus', name: '🔥 Avernus — 1st Layer of the Nine Hells', src: 'maps/avernus.webp', hidden: true, campaign: C });

  // noVillagers: wild places, lairs and battlefields don't get generated villagers
  const L = [
    // ---------- River Styx ----------
    { key: 'elturel', name: 'Elturel', type: 'City', region: 'River Styx', priceMod: 1.6, warExposure: 1.4, pin: [41.7, 14.2],
      notes: 'A mortal city that was torn out of its own world and dragged into Hell. It now hangs above the River Styx on enormous iron chains anchored in the wastes. Every night the chains pull it a little lower.\n\nDistricts: the Upper Lantern (the great temple and the last holy light), the Chain Quarter (where the chains bite into the walls — devils climb up at night), the Old Market (everything is rationed now), the Hellrider barracks.\n\nWhat it gives the campaign: a home base full of desperate people. Weakness: when the holy light dies, the city falls into the Styx and every soul in it belongs to Avernus.' },
    { key: 'stygia', name: 'City of Stygia', type: 'City', region: 'River Styx', priceMod: 1.5, warExposure: 1, pin: [40.7, 35.2],
      notes: 'An iron harbour-fortress on the great bend of the Styx and the paperwork capital of Avernus. Every soul that arrives in the layer is weighed, numbered and written into the Registry of Stygia.\n\nDistricts: the Registry (endless archives of soul-contracts), the Iron Quay (war barges and Styx ferries), the Pens (lemures waiting to be sorted), the Notaries\' Row (devils who will read — and change — any contract for a price).\n\nAnything can be bought here, but only with soul coins or a signature.' },
    { key: 'dock', name: 'Dock of Fallen Cities', type: 'Town', region: 'River Styx', priceMod: 1.3, warExposure: 1, pin: [48.1, 22.8],
      notes: 'A salvage port built from the wreckage of cities that fell into Hell before Elturel — towers lying on their sides, temple domes used as warehouses, streets that end in mid-air. Scavengers, Styx ferrymen and the bankers of the Brass Ledger all work here.\n\nGood place for: hiring a ferry, buying salvage from the mortal world, selling secrets, and hearing which city the devils plan to drag down next.' },
    { key: 'bridge', name: 'Bridge of the Styx', type: 'Other', region: 'River Styx', priceMod: 1.4, warExposure: 1.1, pin: [60.2, 79], noVillagers: true,
      notes: 'The only standing bridge over the southern Styx — a black span of fused bone and iron. A bone devil collects the toll: a coin, a memory or a year of your life. Touching the Styx water makes mortals forget who they are, so most travellers pay.' },
    { key: 'cocytus', name: 'Lake Cocytus', type: 'Wilderness', region: 'The Ashmounts', priceMod: 1, warExposure: 0.8, pin: [26.9, 35.8], noVillagers: true,
      notes: 'A lake of boiling red water fed by the Styx and the lava rivers of the Ashmounts. Bel\'s Forge cools its blades here, so the shore is littered with broken weapons — and the things that eat the scraps.' },

    // ---------- The Ashmounts ----------
    { key: 'belsforge', name: "Bel's Forge", type: 'Castle / Keep', region: 'The Ashmounts', priceMod: 1.5, warExposure: 1.6, pin: [31.9, 27.8],
      notes: 'The great war-forge of Avernus: a fortress of chimneys and furnaces where infernal war machines, hellfire weapons and armour for the legions are made. The furnaces burn soul coins, and the smoke screams.\n\nInside: the Anvil Hall, the Engine Yards (where war machines are tested), the Slave Pits (mortal smiths who were tricked or sold here), the Soul Furnace.\n\nWho holds Bel\'s Forge supplies the Blood War. Sabotage here could change the whole front.' },
    { key: 'arkhan', name: 'Tower of Arkhan', type: 'Castle / Keep', region: 'The Ashmounts', priceMod: 1.4, warExposure: 0.9, pin: [10.5, 31],
      notes: 'A black tower on the edge of the Ashmounts, home of Arkhan the Oathless — a mortal knight who broke his oath and was rewarded with a place in the Legion. His raiders ride out on war machines to hunt deserters, escaped souls and anyone carrying something valuable.\n\nThe tower is full of trophies taken from heroes who came to Hell to win something and never left.' },
    { key: 'ashmounts', name: 'The Ashmounts', type: 'Wilderness', region: 'The Ashmounts', priceMod: 1, warExposure: 0.8, pin: [18.5, 14.8], noVillagers: true,
      notes: 'A range of volcanoes and ash slopes in the north-west of Avernus. Lava rivers run down into Lake Cocytus. The air is so thick with ash that travellers need cloths over their faces, and sometimes the ash itself rises and walks.' },

    // ---------- Wastes of Avernus ----------
    { key: 'knucklebones', name: 'Fort Knucklebones', type: 'Castle / Keep', region: 'Wastes of Avernus', priceMod: 1.2, warExposure: 0.8, pin: [77.8, 15.4],
      notes: 'A mercenary fort built from giant bones in the black mountains of the north-east. The closest thing to a tavern in the wastes: mortals, tieflings and the occasional bored devil come here to drink, fix their war machines and take bounties.\n\nRules of the fort: no fighting inside the walls, no contracts signed at the bar, and nobody asks where you came from.' },
    { key: 'hatchery', name: 'Soul Maggot Hatchery', type: 'Dungeon', region: 'Wastes of Avernus', priceMod: 1, warExposure: 0.6, pin: [67.1, 17.3], noVillagers: true,
      notes: 'A cave-warren of warm, pulsing pits where soul maggots are bred — fat grubs that eat the memories of the dead. Hags harvest the grubs to brew potions of forgetting, and devils use them to "clean" a soul before turning it into a lemure.' },
    { key: 'crater', name: 'Burning Crater', type: 'Wilderness', region: 'Wastes of Avernus', priceMod: 1, warExposure: 1, pin: [78.7, 35.8], noVillagers: true,
      notes: 'A field of craters where something huge fell from the sky long ago. The ground still burns with blue and orange flames that never go out. Scavengers dig here for star-iron — and dig up things that should have stayed buried.' },
    { key: 'wastes', name: 'Wastes of Avernus', type: 'Wilderness', region: 'Wastes of Avernus', priceMod: 1, warExposure: 0.8, pin: [58, 12], noVillagers: true,
      notes: 'Red, cracked plains between the Styx and the mountains. War machines race across them, chasing or being chased. Dust storms carry the voices of the damned.' },

    // ---------- Blood War Front ----------
    { key: 'haruman', name: "Haruman's Hill", type: 'Castle / Keep', region: 'Blood War Front', priceMod: 1.3, warExposure: 1.7, pin: [35.2, 49.4],
      notes: 'A hill covered in ten thousand iron spears, one for every legion soldier who fell holding it. It is the Legion\'s main watch-post over the Blood War Front. Recruiters here sign up desperate mortals as soldiers — the pay is a promise that your soul will not be turned into a lemure.' },
    { key: 'armada', name: 'Hellnaught Armada', type: 'Other', region: 'Blood War Front', priceMod: 1.4, warExposure: 1.6, pin: [9.3, 48.8],
      notes: 'A moving army of giant war machines — the hellnaughts — parked on the western edge of the front between attacks. Red lightning crawls over their hulls. Mechanics, both mortal and devil, work day and night to keep them running.' },
    { key: 'hordes', name: 'The Demon Hordes', type: 'Wilderness', region: 'Blood War Front', priceMod: 1, warExposure: 1.7, pin: [8, 70], noVillagers: true,
      notes: 'Where the demons of the Abyss pour into Avernus through great summoning circles burned into the stone. A churning camp of chaos: demons fight each other as often as they fight devils. Nothing here keeps a promise — which is exactly why some mortals come to make deals.' },
    { key: 'cyst', name: 'The Bloody Cyst', type: 'Dungeon', region: 'Blood War Front', priceMod: 1, warExposure: 1.5, pin: [34.7, 75.3], noVillagers: true,
      notes: 'A crater of pulsing red flesh in the middle of the battlefield, veins spreading through the ground for miles. Demons that die near it are reborn inside it. The Legion has tried to burn it three times.' },
    { key: 'bloodfront', name: 'Blood War Front', type: 'Wilderness', region: 'Blood War Front', priceMod: 1, warExposure: 1.7, pin: [27, 62], noVillagers: true,
      notes: 'The endless battlefield between devils and demons. Trenches, burning wreckage, bone fields and craters. Fighting here never really stops; it only moves.' },

    // ---------- Devilspawn Prominence ----------
    { key: 'skraema', name: 'Skraema Caravanserai', type: 'Tavern / Inn', region: 'Devilspawn Prominence', priceMod: 1.25, warExposure: 0.9, pin: [54.6, 74],
      notes: 'A walled caravan-stop south of the Prominence and one of the few neutral grounds in Avernus. Under an old contract, no one may be harmed or bound to a deal inside its walls — break that and the walls themselves punish you.\n\nTraders, smugglers and travellers rest here before crossing the Bridge of the Styx. Some of its caravan-masters came from Frindeval, and nobody quite knows how.' },
    { key: 'ruined', name: 'Ruined Hellnaught', type: 'Dungeon', region: 'Devilspawn Prominence', priceMod: 1, warExposure: 1, pin: [54.6, 61.7], noVillagers: true,
      notes: 'The burned-out wreck of a hellnaught that crashed here during a great battle. Its soul-engine still hums. Scavengers, demons and devils all want what is left inside — the engine could power a war machine, or a city.' },
    { key: 'devilspawn', name: 'Devilspawn Prominence', type: 'Wilderness', region: 'Devilspawn Prominence', priceMod: 1, warExposure: 1, pin: [54, 51], noVillagers: true,
      notes: 'A high plateau inside the bend of the Styx where new devils are "promoted" — lesser devils are torn apart and remade into stronger forms. Lightning, screaming and the smell of sulphur.' },

    // ---------- Poisoned Plains ----------
    { key: 'battledome', name: "Warlord's Battledome", type: 'Town', region: 'Poisoned Plains', priceMod: 1.2, warExposure: 1.1, pin: [71.8, 69.8],
      notes: 'A gladiator arena built from the rib-cage of a dead titan, with a lawless town of tents and war-machine garages around it. Warlords settle their quarrels here, bets are paid in soul coins, and champions can win their freedom — in theory.' },
    { key: 'tree', name: 'Tree of Torture', type: 'Wilderness', region: 'Poisoned Plains', priceMod: 1, warExposure: 0.7, pin: [90.3, 64.2], noVillagers: true,
      notes: 'A giant black tree whose branches hold thousands of chained souls. Its golden glow can be seen across the Poisoned Plains. The souls on it know many secrets, and will trade them for even a moment of relief.' },
    { key: 'plains', name: 'Poisoned Plains', type: 'Wilderness', region: 'Poisoned Plains', priceMod: 1, warExposure: 0.8, pin: [83, 41], noVillagers: true,
      notes: 'Sickly yellow-brown flats laced with thorny red roots. The air makes mortals cough blood after a day. Small golden fires burn everywhere and never spread.' },

    // ---------- Inferno Rift & Badlands ----------
    { key: 'spire', name: 'Unseen Spire', type: 'Dungeon', region: 'Inferno Rift', priceMod: 1, warExposure: 0.3, pin: [90.3, 85.2], noVillagers: true,
      notes: 'A spire of white glass at the edge of the great black whirlpool of the Inferno Rift. It can only be seen from the corner of your eye. Inside, time runs strangely — and a mortal wizard has been hiding there for centuries.' },
    { key: 'rift', name: 'Inferno Rift', type: 'Wilderness', region: 'Inferno Rift', priceMod: 1, warExposure: 0.4, pin: [80, 78], noVillagers: true,
      notes: 'A huge black whirlpool in the ground in the south-east of Avernus. Things fall into it from other layers of Hell — and sometimes things climb out.' },
    { key: 'badlands', name: 'Badlands', type: 'Wilderness', region: 'Badlands', priceMod: 1, warExposure: 0.6, pin: [62, 93], noVillagers: true,
      notes: 'Broken, empty country south of the Styx. Outlaws, escaped souls and deserters from both armies hide here.' },
    { key: 'styx', name: 'River Styx', type: 'Wilderness', region: 'River Styx', priceMod: 1, warExposure: 1, pin: [60, 40], noVillagers: true,
      notes: 'The river that winds through all the layers of Hell. Anyone who drinks or falls into it starts to forget who they are (Intelligence save, or lose memories). War barges, ferries and things with too many teeth travel its red waters.' },
  ];
  L.forEach(l => { const { pin, ...rest } = l; F.locations.push({ ...rest, campaign: C, pins: { avernus: pin } }); });

  F.factions.push(
    { key: 'h_legion', name: 'The Iron Legion of Avernus', type: 'Army', color: '#b3261e', hq: 'haruman', campaign: C,
      goals: 'Hold Avernus against the demons, keep the soul trade flowing and drag more mortal cities into Hell to feed the war.',
      notes: 'The devils\' army under the Archduchess Zariel. Strict ranks, strict contracts, strict punishments. Mortals can enlist — and many do, because a soldier\'s soul is not turned into a lemure.' },
    { key: 'h_horde', name: 'The Abyssal Horde', type: 'Horde', color: '#6b2fa3', hq: 'hordes', campaign: C,
      goals: 'Break through into the deeper layers of Hell and destroy everything with rules.',
      notes: 'Demons from the Abyss. No leaders for long — whoever is strongest this week commands. They can be bargained with, but nothing they promise lasts.' },
    { key: 'h_hellriders', name: 'The Last Hellriders', type: 'Order of knights', color: '#d6a84a', hq: 'elturel', public: true, campaign: C,
      goals: 'Protect Elturel, find a way to break the chains and bring the city home.',
      notes: 'Elturel\'s knightly cavalry. Fewer than two hundred are left. Brave, tired and badly outnumbered.' },
    { key: 'h_lantern', name: 'The Order of the Lantern', type: 'Religious order', color: '#f2d16b', hq: 'elturel', public: true, campaign: C,
      goals: 'Keep Elturel\'s holy light burning for as long as possible.',
      notes: 'The priests of Elturel. The great light above the city is the only thing keeping devils out of the streets — and it is getting weaker every day.' },
    { key: 'h_ledger', name: 'The Brass Ledger', type: 'Guild', color: '#a67c3d', hq: 'dock', campaign: C,
      goals: 'Own every soul-contract in Avernus — and buy up Elturel\'s before it falls.',
      notes: 'Infernal bankers and notaries who trade in soul coins and contracts. Strictly neutral in the Blood War: they sell to both sides.' },
    { key: 'h_warlords', name: 'The Wasteland Warlords', type: 'Gang', color: '#e0702a', hq: 'battledome', campaign: C,
      goals: 'Freedom, loot and glory — and a ride fast enough to outrun the Legion.',
      notes: 'Loose gangs of mortals, tieflings and outcast fiends who ride infernal war machines across the wastes. They answer to whoever wins at the Battledome.' },
  );

  const N = [
    // ----- Elturel -----
    { key: 'h_maribel', name: 'High Lanternkeeper Maribel Ostrand', race: 'Human', gender: 'Female', age: '58', occupation: 'High priestess of the Lantern', alignment: 'Lawful Good', loc: 'elturel',
      description: 'Grey hair cut short, burn scars on both hands from tending the holy flame. Speaks gently and never sleeps more than two hours at a time.',
      notes: 'By her count the holy light has 40 days left. She has told no one, not even the Hellriders. She has started reading forbidden texts about bargaining with devils.', factions: [['h_lantern', 'High Lanternkeeper']] },
    { key: 'h_daven', name: 'Commander Daven Holt', race: 'Human', gender: 'Male', age: '44', occupation: 'Commander of the Last Hellriders', alignment: 'Lawful Neutral', loc: 'elturel',
      description: 'Broad, scarred, armour never fully off. Rides a horse with burned flanks named Ember. Gives short orders and long silences.',
      notes: 'When the city fell, he signed a contract with a devil to save his daughter\'s life. The contract comes due "when the light goes out". He does not know who holds it now.', factions: [['h_hellriders', 'Commander']] },
    { key: 'h_tamsin', name: 'Tamsin Holt', race: 'Human', gender: 'Female', age: '16', occupation: 'Hellrider squire', alignment: 'Chaotic Good', loc: 'elturel', parents: ['h_daven'],
      description: 'Fierce and quick, with her father\'s jaw. Wears gloves all the time, even when she eats.',
      notes: 'Under the gloves: a glowing infernal sigil on her right palm — the mark of her father\'s contract. It burns when devils are near.', factions: [['h_hellriders', 'Squire']] },
    { key: 'h_edric', name: 'Councillor Edric Vane', race: 'Human', gender: 'Male', age: '61', occupation: 'Speaker of the city council', alignment: 'Lawful Evil', loc: 'elturel',
      description: 'Soft voice, softer hands, a velvet coat that is somehow still clean. Promises everyone exactly what they want to hear.',
      notes: 'Secretly works for the Brass Ledger. He is quietly buying up the "debts" of poor citizens — which really means their soul-contracts — and selling them to Stygia.', factions: [['h_ledger', 'Hidden agent']] },
    { key: 'h_ansel', name: 'Brother Ansel Morrow', race: 'Human', gender: 'Male', age: '33', occupation: 'Chain-cutter monk', alignment: 'Chaotic Good', loc: 'elturel',
      description: 'Shaved head, arms like ropes, always covered in iron dust. Laughs loudly and often, which annoys the other priests.',
      notes: 'Leads nightly climbs down the chains to test them with acid and saws. He has found one chain link with a word engraved in Infernal — a name. He thinks it is the name of the devil who owns the city.', factions: [['h_lantern', 'Brother']] },
    { key: 'h_nell', name: 'Old Nell Farrow', race: 'Human', gender: 'Female', age: '72', occupation: 'Baker who rations the last flour', alignment: 'Neutral Good', loc: 'elturel',
      description: 'Tiny, fierce, flour to her elbows. Knows the name of every child in the Old Market.',
      notes: 'There is less flour than everyone thinks. She has been mixing in ground bone from the Dock of Fallen Cities — and it is making people dream of Hell.' },
    { key: 'h_pip', name: 'Pip Quickfoot', race: 'Halfling', gender: 'Male', age: '29', occupation: 'Smuggler — runs a rope-ladder into the wastes', alignment: 'Chaotic Neutral', loc: 'elturel',
      description: 'Grinning, gap-toothed, with a coat full of pockets. Sells "real mortal apples" (they are not).',
      notes: 'Has a secret route down the chains to the Dock of Fallen Cities and back. The Hellriders would hang him — or hire him.' },
    { key: 'h_rowena', name: 'Sister Rowena Ashby', race: 'Human', gender: 'Female', age: '40', occupation: 'Healer of the burned', alignment: 'Neutral Good', loc: 'elturel',
      description: 'Calm eyes, sleeves rolled up, smells of burn salve. Hums hymns while she works.',
      notes: 'Some of the wounded she treats are healing too fast — and growing tiny horns. She has hidden three of them in the temple cellars.', factions: [['h_lantern', 'Sister']] },

    // ----- City of Stygia -----
    { key: 'h_malzarith', name: 'Malzarith, the Iron Magistrate', race: 'Devil (horned devil)', gender: 'Male', age: '—', occupation: 'Magistrate of Stygia, keeper of the Registry', alignment: 'Lawful Evil', loc: 'stygia',
      description: 'Twelve feet of black iron-scaled devil with great bat wings, reading glasses on a chain, and a voice like a gavel striking.',
      notes: 'Knows exactly who owns every contract in Elturel — including Commander Holt\'s. He is willing to trade that knowledge, but only for a contract of equal value.', factions: [['h_legion', 'Magistrate']] },
    { key: 'h_quillith', name: 'Notary Quillith', race: 'Devil (imp)', gender: 'Female', age: '—', occupation: 'Contract notary on Notaries\' Row', alignment: 'Lawful Evil', loc: 'stygia',
      description: 'A tiny red imp with ink-stained claws and a quill tucked behind one horn. Talks very fast and very politely.',
      notes: 'Keeps secret copies of every contract she has ever witnessed. For the right price she will "find" a loophole in anything.', factions: [['h_ledger', 'Notary']] },
    { key: 'h_seraphine', name: 'Seraphine Duskmantle', race: 'Tiefling', gender: 'Female', age: '35', occupation: 'Harbourmistress of Stygia', alignment: 'Lawful Neutral', loc: 'stygia',
      description: 'Tall, crimson-skinned, curling ram horns capped in brass. Wears a harbour-master\'s coat covered in stamps and seals.',
      notes: 'Was born in Frindeval\'s port of Odeila and was sold into Hell as a child. She still remembers the sea and would help anyone who can get her home.' },
    { key: 'h_corvin', name: 'Corvin Blackwell', race: 'Human', gender: 'Male', age: '50', occupation: 'Damned lawyer (soul-advocate)', alignment: 'True Neutral', loc: 'stygia',
      description: 'Thin, grey, a stack of papers always under one arm. His shadow moves a moment after he does.',
      notes: 'Died 300 years ago and has been arguing his own case ever since. He helps mortals find loopholes in their contracts — because every win shortens his own sentence.' },
    { key: 'h_ixalth', name: 'Ixalth the Weigher', race: 'Devil (bearded devil)', gender: 'Male', age: '—', occupation: 'Customs officer of the Styx gate', alignment: 'Lawful Evil', loc: 'stygia',
      description: 'Bearded devil with a beard of writhing snakes and a set of brass scales that weigh souls instead of goods.',
      notes: 'Takes bribes, but writes every bribe down. His ledger would ruin half the officials in Stygia.', factions: [['h_legion', 'Customs officer']] },

    // ----- Bel's Forge -----
    { key: 'h_grathuul', name: 'Foreman Grathuul', race: 'Devil (barbed devil)', gender: 'Male', age: '—', occupation: 'Overseer of the Slave Pits', alignment: 'Lawful Evil', loc: 'belsforge',
      description: 'Spiked all over, with a whip of barbed chain. Counts everything — strokes of the hammer, minutes of rest, mistakes.',
      notes: 'Is terrified of the forge\'s master. Production is behind by a third, and he is looking for someone to blame.', factions: [['h_legion', 'Forge overseer']] },
    { key: 'h_ketta', name: 'Ketta Ironsoul', race: 'Dwarf', gender: 'Female', age: '140', occupation: 'Enslaved master smith', alignment: 'Neutral Good', loc: 'belsforge',
      description: 'Soot-black braids, arms covered in burn scars and Dwarvish rune tattoos. Never looks a devil in the eye.',
      notes: 'Designs the hellnaughts\' engines — and has built a hidden flaw into every one of them. One word in Dwarvish will make them all explode. She needs someone to carry that word to the front.' },
    { key: 'h_valdrek', name: 'Valdrek Hammerfall', race: 'Dwarf', gender: 'Male', age: '190', occupation: 'Infernal engine-wright', alignment: 'Lawful Evil', loc: 'belsforge',
      description: 'Iron prosthetic arm that steams, gold rings in his beard. Proud, loud and very good at his job.',
      notes: 'Came to Hell willingly, for the forge. He suspects Ketta is sabotaging the engines and is deciding whether to report her or blackmail her.' },
    { key: 'h_smudge', name: 'Smudge', race: 'Devil (imp)', gender: 'Male', age: '—', occupation: 'Messenger imp of the forge', alignment: 'Lawful Evil', loc: 'belsforge',
      description: 'A soot-covered imp who coughs smoke. Constantly complaining about his job.',
      notes: 'Reads every message he carries. Will sell any of them for a sweet — he has never tasted sugar and is obsessed with the idea.' },

    // ----- Fort Knucklebones -----
    { key: 'h_orla', name: 'Captain Orla Bonechain', race: 'Half-Orc', gender: 'Female', age: '47', occupation: 'Master of Fort Knucklebones', alignment: 'Chaotic Neutral', loc: 'knucklebones',
      description: 'Huge, one tusk capped in iron, laughs like a rockslide. Wears a coat made of a devil\'s wing.',
      notes: 'Was once a Legion officer. She deserted with a war machine and a chest of soul coins, and the Legion has never stopped looking for her.', factions: [['h_warlords', 'Warlord of the north']] },
    { key: 'h_grubb', name: 'Grubb', race: 'Goblin', gender: 'Male', age: '19', occupation: 'Cook — serves "mystery stew"', alignment: 'True Neutral', loc: 'knucklebones',
      description: 'Tiny, cheerful, wears a pot as a helmet. Very proud of his stew.',
      notes: 'The stew really is a mystery — even to him. He buys the meat from a "nice lady" from the Soul Maggot Hatchery.' },
    { key: 'h_saska', name: 'Saska Redmane', race: 'Tiefling', gender: 'Female', age: '28', occupation: 'Mercenary and war-machine driver', alignment: 'Chaotic Good', loc: 'knucklebones',
      description: 'Wild red hair, goggles, a tail wrapped around a wrench. Talks to her war machine like it is a horse.',
      notes: 'Her war machine "Lady Grudge" runs on a single soul coin — the soul of her own mother. She is looking for a way to free it without stopping the engine forever.', factions: [['h_warlords', 'Driver']] },
    { key: 'h_hob', name: 'Hob the Tallyman', race: 'Human', gender: 'Male', age: '66', occupation: 'Keeps score of the bounties', alignment: 'Lawful Neutral', loc: 'knucklebones',
      description: 'Bald, ink-stained, a huge bounty board behind his desk made of a door from Elturel.',
      notes: 'There is a bounty on the board right now for "the mortals who just arrived in Avernus". He has not told anyone who posted it.' },

    // ----- Dock of Fallen Cities -----
    { key: 'h_moira', name: 'Moira Wrackwater', race: 'Human', gender: 'Female', age: '52', occupation: 'Salvage-queen of the Dock', alignment: 'Chaotic Neutral', loc: 'dock',
      description: 'Weathered, sharp-eyed, wears a crown made of door-knockers from a dozen fallen cities.',
      notes: 'Her people have found a working portal-arch in the ruins of a fallen city. She does not know where it leads, and is afraid to find out.' },
    { key: 'h_charvus', name: 'Old Charvus', race: 'Yugoloth (merrenoloth)', gender: 'Male', age: '—', occupation: 'Styx ferryman', alignment: 'Neutral Evil', loc: 'dock',
      description: 'A hooded figure with a skull-like face, poling a black boat. Never hurries, never haggles twice.',
      notes: 'Will take anyone anywhere on the Styx — for a price paid at the END of the journey. Those who cannot pay become part of his crew.' },
    { key: 'h_ozzul', name: 'Ozzul Tallowmark', race: 'Tiefling', gender: 'Male', age: '60', occupation: 'Banker of the Brass Ledger', alignment: 'Lawful Evil', loc: 'dock',
      description: 'Plump, purple-skinned, gold-capped horns, perfectly polite. Always offers tea that tastes of ash.',
      notes: 'Holds the Ledger\'s files on Elturel\'s citizens. Councillor Vane reports to him. He secretly wants to buy Elturel itself — the whole city — before it falls.', factions: [['h_ledger', 'Banker']] },
    { key: 'h_lira', name: 'Lira Fen', race: 'Half-Elf', gender: 'Female', age: '23', occupation: 'Fortune-teller from a fallen city', alignment: 'Chaotic Good', loc: 'dock',
      description: 'Bright scarves, mismatched earrings, cards painted on scraps of temple glass.',
      notes: 'Her fortunes are real. She has seen the party in her cards many times — always just before Elturel falls.' },

    // ----- Skraema Caravanserai -----
    { key: 'h_hasib', name: 'Hasib al-Kamir', race: 'Human', gender: 'Male', age: '55', occupation: 'Caravan-master of Skraema', alignment: 'Lawful Neutral', loc: 'skraema', cult: 'desert',
      description: 'Silver beard, desert robes from Tuvar still faintly smelling of spice, a camel-skull lantern.',
      notes: 'Was a caravan trader in Frindeval\'s Wastelands until a sandstorm "took a wrong turn" and brought his whole caravan into Avernus. He thinks the sandstorm was sent by someone in the Sultan\'s court.' },
    { key: 'h_nyx', name: 'Nyx Embervein', race: 'Tiefling', gender: 'Female', age: '31', occupation: 'Innkeeper of the caravanserai', alignment: 'Neutral Good', loc: 'skraema',
      description: 'Warm smile, glowing ember-coloured eyes, keeps a pet hell hound puppy behind the bar.',
      notes: 'She is the living key of the caravanserai\'s neutrality contract. If she ever leaves the walls, the protection ends.' },
    { key: 'h_gorruk', name: 'Gorruk the Chained', race: 'Demon (bound brute)', gender: 'Male', age: '—', occupation: 'Bouncer, bound by contract', alignment: 'Chaotic Evil', loc: 'skraema',
      description: 'A hulking ape-like demon wearing iron chains etched with runes. Sits by the door and stares.',
      notes: 'Bound to protect the caravanserai for 1,000 years. 997 years are done. He is counting the days, and he remembers every insult.' },
    { key: 'h_jeb', name: 'Jeb Ashcroft', race: 'Human', gender: 'Male', age: '38', occupation: 'Soul-coin changer', alignment: 'Neutral Evil', loc: 'skraema',
      description: 'Nervous, twitchy, coins sewn inside his coat that whisper to each other.',
      notes: 'Some of his newest soul coins have faces from Frindeval\'s War Front stamped on them. Someone is selling the dead of that war into Hell.' },

    // ----- Warlord's Battledome -----
    { key: 'h_kordra', name: 'Warlord Kordra Skullgrin', race: 'Half-Orc', gender: 'Female', age: '42', occupation: 'Mistress of the Battledome', alignment: 'Chaotic Evil', loc: 'battledome',
      description: 'Painted skull face, armour made of war-machine plates, a laugh that carries across the whole arena.',
      notes: 'Owes the Legion a tribute of 100 champions a year. She has been sending deserters and travellers instead — and is short this year.', factions: [['h_warlords', 'Warlord of the Battledome']] },
    { key: 'h_ironjaw', name: 'Ironjaw', race: 'Dragonborn', gender: 'Male', age: '30', occupation: 'Champion pit-fighter', alignment: 'Chaotic Neutral', loc: 'battledome',
      description: 'Bronze scales, an iron plate where his lower jaw used to be. Undefeated in 64 fights.',
      notes: 'One more win and he earns his freedom. Kordra has secretly arranged for his next opponent to be something he cannot beat.' },
    { key: 'h_tallis', name: 'Tallis the Bookie', race: 'Tiefling', gender: 'Male', age: '45', occupation: 'Takes bets at the Battledome', alignment: 'Neutral Evil', loc: 'battledome',
      description: 'Striped waistcoat, a tail with a gold ring on it, three ledgers open at once.',
      notes: 'Knows which fights are fixed. Will share for a cut — or sell you out to Kordra for a bigger one.' },
    { key: 'h_raze', name: 'Raze', race: 'Human', gender: 'Male', age: '26', occupation: 'War-machine racer', alignment: 'Chaotic Good', loc: 'battledome',
      description: 'Burn scars, a huge grin, goggles pushed up on his forehead. Talks about speed constantly.',
      notes: 'Is a deserter from Elturel\'s guard who ran when the city fell. He is ashamed and would do anything to make up for it.' },

    // ----- Tower of Arkhan -----
    { key: 'h_arkhan', name: 'Arkhan the Oathless', race: 'Human (blackguard)', gender: 'Male', age: '67', occupation: 'Lord of the Tower, warlord of the Legion', alignment: 'Lawful Evil', loc: 'arkhan',
      description: 'Black plate armour, a face that has not aged in decades, eyes that burn red when he is angry. Polite and utterly cold.',
      notes: 'Was once a paladin who came to Hell to save his order. He broke his oath to survive, and the Legion rewarded him with this tower. Part of him still wants to be forgiven.', factions: [['h_legion', 'Warlord']] },
    { key: 'h_veyla', name: 'Veyla Nightbloom', race: 'Tiefling', gender: 'Female', age: '27', occupation: "Arkhan's spymistress", alignment: 'Neutral Evil', loc: 'arkhan',
      description: 'Dark violet skin, white hair, a different mask for every day of the week.',
      notes: 'Has spies in Elturel, the Battledome and Fort Knucklebones. Her real loyalty is to the Brass Ledger, not to Arkhan.', factions: [['h_legion', 'Spymistress']] },
    { key: 'h_herald', name: 'The Hollow Herald', race: 'Devil (chain devil)', gender: 'Male', age: '—', occupation: 'Gatekeeper of the tower', alignment: 'Lawful Evil', loc: 'arkhan',
      description: 'Wrapped in chains from head to foot, with a face that is only a hollow, singing mouth.',
      notes: 'Announces every visitor by their true name — even names they have forgotten.', factions: [['h_legion', 'Gatekeeper']] },

    // ----- Hellnaught Armada & Haruman's Hill -----
    { key: 'h_thrazzek', name: 'Admiral Thrazzek', race: 'Devil (horned devil)', gender: 'Male', age: '—', occupation: 'Commander of the Hellnaught Armada', alignment: 'Lawful Evil', loc: 'armada',
      description: 'Scarred horned devil with one wing torn away, replaced by an iron frame. Shouts everything.',
      notes: 'Several of his hellnaughts have broken down at the same moment in battle. He suspects sabotage from Bel\'s Forge but cannot prove it.', factions: [['h_legion', 'Admiral']] },
    { key: 'h_wenna', name: 'Wenna Sparks', race: 'Gnome', gender: 'Female', age: '88', occupation: 'Lightning-engine mechanic (damned)', alignment: 'Chaotic Good', loc: 'armada',
      description: 'Hair standing straight up from static, oil on her nose, tools hanging off every belt.',
      notes: 'Has worked out how to steal a hellnaught. She just needs a crew mad enough to try.' },
    { key: 'h_ulmar', name: 'Sergeant Ulmar Gravesend', race: 'Human', gender: 'Male', age: '49', occupation: 'Keeper of the spears', alignment: 'Lawful Neutral', loc: 'haruman',
      description: 'Grey, tired, his armour covered in scratched names. Knows the name of every soldier under every spear.',
      notes: 'Some of the newest spears carry the names of soldiers from Frindeval\'s War Front. He does not understand how they got here.', factions: [['h_legion', 'Sergeant']] },
    { key: 'h_ishra', name: 'Captain Ishra Coldiron', race: 'Tiefling', gender: 'Female', age: '39', occupation: 'Legion recruiter', alignment: 'Lawful Evil', loc: 'haruman',
      description: 'Shining black armour, a recruiting banner and a very good smile. Promises glory, pay and a safe soul.',
      notes: 'Gets a bonus for every Elturian she signs up. She has a quota of 50 this month and is willing to cheat to reach it.', factions: [['h_legion', 'Recruiter']] },

    // ----- The Demon Hordes -----
    { key: 'h_gharzul', name: 'Gharzul the Unbound', race: 'Demon (glabrezu)', gender: 'Male', age: '—', occupation: 'Warlord of the horde — for now', alignment: 'Chaotic Evil', loc: 'hordes',
      description: 'Dog-headed demon with four arms, two of them huge pincers. Grants wishes, twisted ones.',
      notes: 'Wants to capture Elturel\'s holy light — not to destroy it, but to use it to burn a path into the deeper layers of Hell.', factions: [['h_horde', 'Warlord']] },
    { key: 'h_skrit', name: 'Skrit', race: 'Demon (quasit)', gender: 'Male', age: '—', occupation: 'Spy who sells horde secrets', alignment: 'Chaotic Evil', loc: 'hordes',
      description: 'A small green demon with a giggle that never stops. Turns into a centipede when scared.',
      notes: 'Sells the horde\'s plans to Ixalth in Stygia — and sells Ixalth\'s questions back to the horde.', factions: [['h_horde', 'Spy']] },

    // ----- other places -----
    { key: 'h_brannoc', name: 'Tollmaster Brannoc', race: 'Devil (bone devil)', gender: 'Male', age: '—', occupation: 'Keeper of the Bridge of the Styx', alignment: 'Lawful Evil', loc: 'bridge',
      description: 'A skeletal devil with a scorpion tail, wearing a toll-collector\'s cap. Very bored and very strict.',
      notes: 'Collects memories as toll and keeps them in jars. One jar holds the memory of how Elturel was dragged into Hell — and who did it.', factions: [['h_legion', 'Tollmaster']] },
    { key: 'h_weeping', name: 'The Weeping Prisoner', race: 'Human', gender: 'Female', age: '34', occupation: 'Soul chained to the Tree of Torture', alignment: 'Neutral Good', loc: 'tree', status: 'Dead',
      description: 'A pale, translucent woman wrapped in golden chains high in the tree. Her tears fall as small flames.',
      notes: 'Was a Hellrider who died at the fall of Elturel. She knows the true name of the devil who owns the city\'s contract — but she can only say it if freed.' },
    { key: 'h_glass', name: 'The Glass Hermit', race: 'Elf', gender: 'Male', age: '412', occupation: 'Wizard hiding in the Unseen Spire', alignment: 'True Neutral', loc: 'spire',
      description: 'Thin, pale, skin turning slowly to glass. Speaks to people who are not there yet.',
      notes: 'Has been studying the Inferno Rift for 300 years. Claims there is a way out of Avernus through it that does not need a devil\'s permission.' },
    { key: 'h_wrythe', name: 'Mother Wrythe', race: 'Hag (night hag)', gender: 'Female', age: '—', occupation: 'Keeper of the soul-maggot brood', alignment: 'Neutral Evil', loc: 'hatchery',
      description: 'Blue-black skin, a smile with too many teeth, a basket of wriggling white grubs on her hip.',
      notes: 'Brews potions of forgetting and sells them to devils, demons and grieving mortals alike. Supplies Grubb\'s "mystery stew" at Fort Knucklebones.' },
    { key: 'h_zariel', name: 'Zariel, Archduchess of Avernus', race: 'Archdevil (fallen angel)', gender: 'Female', age: '—', occupation: 'Ruler of Avernus', alignment: 'Lawful Evil', loc: null, campaign: C,
      description: 'A towering fallen angel with burning wings and a sword of fire. Seen only from a distance — usually above a battlefield.',
      notes: 'The power behind everything in this layer. Use her far in the background: her orders arrive through Arkhan, Thrazzek and Malzarith, and the party should feel her shadow long before they ever see her.', factions: [['h_legion', 'Archduchess']] },
  ];
  N.forEach(n => F.npcs.push({ ...n, campaign: C }));

  F.bonds.push(
    ['h_daven', 'Rival', 'h_edric', 'argue over every decision in the council'],
    ['h_maribel', 'Ally', 'h_daven', 'the two people holding the city together'],
    ['h_maribel', 'Mentor', 'h_ansel', ''],
    ['h_edric', 'Employee', 'h_ozzul', 'secret'],
    ['h_pip', 'Business partner', 'h_moira', 'smuggling route down the chains'],
    ['h_hasib', 'Friend', 'h_nyx', ''],
    ['h_orla', 'Rival', 'h_kordra', 'both want to rule the warlords'],
    ['h_arkhan', 'Ally', 'h_thrazzek', ''],
    ['h_veyla', 'Employee', 'h_arkhan', ''],
    ['h_veyla', 'Secretly hates', 'h_arkhan', 'she really works for the Brass Ledger'],
    ['h_ketta', 'Enemy', 'h_grathuul', ''],
    ['h_valdrek', 'Rival', 'h_ketta', 'suspects her sabotage'],
    ['h_skrit', 'Business partner', 'h_ixalth', 'sells secrets both ways'],
    ['h_corvin', 'Rival', 'h_quillith', 'they argue contracts for fun'],
    ['h_ironjaw', 'Owes money to them', 'h_tallis', ''],
    ['h_raze', 'Friend', 'h_saska', 'race each other across the wastes'],
    ['h_wrythe', 'Business partner', 'h_grubb', 'the stew'],
    ['h_weeping', 'Friend', 'h_daven', 'rode with him for ten years'],
    ['h_ishra', 'Rival', 'h_ulmar', 'he hates how she recruits'],
  );

  F.roads.push(
    ['elturel', 'dock', 1], ['dock', 'stygia', 1], ['stygia', 'belsforge', 1], ['belsforge', 'arkhan', 2], ['belsforge', 'cocytus', 1],
    ['stygia', 'haruman', 1], ['haruman', 'armada', 2], ['haruman', 'hordes', 3], ['haruman', 'cyst', 2], ['stygia', 'ruined', 2],
    ['ruined', 'skraema', 1], ['skraema', 'bridge', 1], ['skraema', 'cyst', 2], ['bridge', 'battledome', 1], ['battledome', 'tree', 2],
    ['battledome', 'crater', 2], ['crater', 'knucklebones', 2], ['knucklebones', 'hatchery', 1], ['hatchery', 'dock', 2], ['bridge', 'spire', 3],
  );
  Object.assign(F.movers, {
    h_hasib: { kind: 'trader', route: ['skraema', 'bridge', 'battledome', 'crater', 'knucklebones'] },
    h_pip: { kind: 'trader', route: ['elturel', 'dock', 'stygia'] },
    h_saska: { kind: 'trader', route: ['knucklebones', 'crater', 'battledome', 'skraema'] },
    h_arkhan: { kind: 'noble', route: ['arkhan', 'belsforge', 'stygia', 'haruman'] },
    h_ishra: { kind: 'noble', route: ['haruman', 'stygia', 'dock', 'elturel'] },
  });
})();
