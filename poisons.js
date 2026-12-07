/* =========================================================
   POISONS & ANTIDOTES
   - 50 poisons: weakening (ability scores), paralysing, sleep,
     senses & mind, deadly damage, and PERMANENT ones.
   - 10 antidotes: each cures some poison families, makes you immune
     to them for a while, but makes you weaker for a while too.
   Everything here is also sold in the market (☠️ Poisons page) and
   can be crafted from monster materials (materials.js).
   Prices are in copper (100 cp = 1 gp).

   family: which antidote works on it
     venom (animal & monster venom) · plant · blood · paralytic · sleep
     mind · fey · rot (grave & necrotic) · mineral · infernal (Hell)
   SCORE DAMAGE (📉): the score is lowered, and after each long rest you
     make a Constitution save, DC 15 − the points you have lost in that
     score; on a success you get 1 point back (lost 4 → DC 11).
   perm: true = the damage stays forever unless cured by an
     Elixir of Mending, Greater Restoration or a Wish.
   ========================================================= */
(function () {
  const W = 'Poisons: weakening', P = 'Poisons: paralysing', S = 'Poisons: sleep & knock-out', MND = 'Poisons: senses & mind',
    D = 'Poisons: deadly', PERM = 'Poisons: permanent ☠', A = 'Antidotes';
  const CATS = [W, P, S, MND, D, PERM, A];
  const FAMILIES = { venom: 'animal & monster venom', plant: 'plant poison', blood: 'blood poison', paralytic: 'paralytic', sleep: 'sleep poison',
    mind: 'mind poison', fey: 'fey poison', rot: 'grave rot', mineral: 'mineral poison', infernal: 'infernal (Hell) poison' };

  // [id, name, category, how it gets in, save DC, family, price gp, on a failed save, on a success, needs [[material, n], …], craft DC, time, where found, permanent?]
  const RAW = [
    // ---------------- weakening: lowers ability scores ----------------
    ['p-weakroot', 'Weakroot extract', W, 'Ingested', 11, 'plant', 40, '1d4 Strength damage 📉.', 'No effect.', [['mat-sap', 2]], 11, '4 hours', 'Swamp herb-witches and jealous wrestlers.'],
    ['p-numbing-kiss', "Spider's numbing kiss", W, 'Injury', 12, 'venom', 80, '1d4 Dexterity damage 📉, and poisoned for 1 hour.', 'Poisoned for 1 minute.', [['mat-venom', 1]], 12, '1 day', 'Giant spiders and the people who milk them.'],
    ['p-marsh-adder', 'Marsh-adder venom', W, 'Injury', 13, 'venom', 120, '2d10 poison damage and 1d4 Constitution damage 📉.', 'Half damage, no score damage.', [['mat-venom', 1], ['mat-teeth', 1]], 12, '1 day', 'Snakes of the southern marshes.'],
    ['p-dullwit', 'Dullwit powder', W, 'Inhaled', 12, 'mind', 90, '1d6 Intelligence damage 📉. At 0 Intelligence you fall unconscious.', 'Disadvantage on Intelligence checks for 1 minute.', [['mat-sap', 1], ['mat-fey-dust', 1]], 13, '1 day', 'Used by card-cheats and kidnappers.'],
    ['p-gloomcap', 'Gloomcap spores', W, 'Inhaled', 13, 'plant', 100, '1d4 Wisdom damage 📉, and disadvantage on Perception for 8 hours.', 'Disadvantage on Perception for 1 minute.', [['mat-sap', 1], ['mat-ooze-jelly', 1]], 12, '1 day', 'A grey mushroom that grows in deep caves.'],
    ['p-witch-mumble', "Witch's mumble", W, 'Ingested', 13, 'mind', 110, '1d6 Charisma damage 📉, and your voice cracks like an old crow for a day.', 'No effect.', [['mat-fey-dust', 1], ['mat-grave-dust', 1]], 13, '1 day', 'A favourite of jealous rivals at court.'],
    ['p-crawling-ague', 'Crawling ague', W, 'Ingested', 14, 'rot', 200, '1 Strength damage 📉 every dawn. Repeat the save each long rest: 3 successes end the sickness (then the damage heals as normal).', 'No effect.', [['mat-grave-dust', 2], ['mat-bone', 1]], 14, '2 days', 'Spread by rats from old graveyards.'],
    ['p-bone-thief', 'Bone-thief', W, 'Contact', 15, 'rot', 300, '1d6 Constitution damage 📉. At 0 Constitution you die.', '1 Constitution damage 📉.', [['mat-grave-dust', 2], ['mat-ectoplasm', 1]], 15, '2 days', 'Dust from wraith-haunted tombs.'],
    ['p-deathcap', 'Deathcap stew', W, 'Ingested', 15, 'plant', 250, '4d6 poison damage, 1d4 Strength damage and 1d4 Constitution damage 📉.', 'Half damage, no score damage.', [['mat-sap', 3]], 14, '1 day', 'Looks exactly like a tasty field mushroom.'],
    ['p-leech-moth', 'Leech-moth dust', W, 'Contact', 14, 'blood', 180, '1d4 Strength damage and 1d4 Dexterity damage 📉.', '1 Strength damage 📉.', [['mat-fey-dust', 1], ['mat-chitin', 1]], 13, '1 day', 'Wing-dust of night moths that drink blood.'],
    ['p-mindworm', 'Mindworm eggs', W, 'Ingested', 16, 'mind', 600, '1d4 Intelligence damage 📉 every day for 5 days. A successful save on a day ends it (then the damage heals as normal).', 'No effect.', [['mat-ooze-jelly', 2], ['mat-arcane-core', 1]], 16, '3 days', 'Laid by brain-eating parasites from the Underdark.'],

    // ---------------- paralysing ----------------
    ['p-crawler-mucus', 'Crawler mucus', P, 'Contact', 13, 'paralytic', 200, 'Poisoned for 1 minute and paralysed while poisoned. Repeat the save at the end of each turn.', 'No effect.', [['mat-ooze-jelly', 2], ['mat-venom', 1]], 13, '1 day', 'Scraped from the tentacles of carrion crawlers.'],
    ['p-ghoul-nail', 'Ghoul-nail scrapings', P, 'Injury', 12, 'paralytic', 150, 'Paralysed for 1 minute. Repeat the save at the end of each turn.', 'No effect.', [['mat-grave-dust', 1], ['mat-teeth', 2]], 12, '1 day', 'Filth from under a ghoul\'s claws.'],
    ['p-serpent-still', "Serpent's stillness", P, 'Injury', 15, 'paralytic', 400, 'Paralysed for 1 hour. No repeat save for the first 10 minutes, then once every 10 minutes.', 'Speed halved for 1 minute.', [['mat-venom', 2], ['mat-hide', 1]], 15, '2 days', 'Assassins\' favourite for taking someone alive.'],
    ['p-stoneblood', 'Stoneblood tincture', P, 'Ingested', 16, 'mineral', 700, 'Restrained as your skin turns grey. Fail a second save at the end of your next turn: petrified for 24 hours.', 'No effect.', [['mat-chitin', 1], ['mat-elemental-essence', 1]], 16, '3 days', 'Distilled from basilisk eyes and earth spirits.'],
    ['p-frozen-tongue', 'Frozen-tongue', P, 'Contact', 12, 'paralytic', 90, "Your tongue and lips go numb: you can't speak or cast spells with spoken words for 1 hour.", 'Same, but only for 1 minute.', [['mat-venom', 1], ['mat-sap', 1]], 12, '1 day', 'Used to silence wizards before an arrest.'],
    ['p-spinelock', 'Spinelock', P, 'Injury', 17, 'paralytic', 1200, 'You fall prone, paralysed for 1d4 hours. Repeat the save once every hour.', 'Paralysed until the end of your next turn.', [['mat-venom', 2], ['mat-giant-sinew', 1]], 17, '1 week', 'Made from the spine glands of giant scorpions.'],

    // ---------------- sleep & knock-out ----------------
    ['p-duskweb', 'Duskweb sleep-venom', S, 'Injury', 13, 'sleep', 200, 'Poisoned for 1 hour. If you fail by 5 or more, you are also unconscious while poisoned. Taking damage or being shaken awake wakes you.', 'No effect.', [['mat-venom', 1], ['mat-fey-dust', 1]], 13, '1 day', 'Underground spider-folk coat their crossbow bolts with it.'],
    ['p-poppy-black', 'Poppy-black', S, 'Ingested', 12, 'sleep', 60, 'Unconscious for 1d4 hours. Someone can wake you with an action.', 'Drowsy: disadvantage on Wisdom checks for 1 hour.', [['mat-sap', 2]], 11, '4 hours', 'Sold quietly in every port tavern.'],
    ['p-lullmist', 'Lullmist', S, 'Inhaled', 14, 'sleep', 250, 'Thrown as a puff: everyone in a 10-ft cube falls unconscious for 1 minute. Damage wakes them.', 'No effect.', [['mat-fey-dust', 2], ['mat-sap', 1]], 14, '1 day', 'Burglars throw it into bedrooms.'],
    ['p-coma-moss', 'Coma-moss', S, 'Ingested', 16, 'sleep', 800, "Unconscious for 1d6 days. Damage does NOT wake you; someone must feed you water or you gain exhaustion.", 'Unconscious for 1 minute.', [['mat-sap', 2], ['mat-ectoplasm', 1]], 16, '1 week', 'Used to fake someone\'s death.'],

    // ---------------- senses & mind ----------------
    ['p-blindsalt', 'Blindsalt', MND, 'Contact', 13, 'mineral', 120, 'Thrown in the eyes: blinded for 1 hour.', 'Blinded until the end of your next turn.', [['mat-elemental-essence', 1]], 12, '1 day', 'Desert raiders carry pouches of it.'],
    ['p-truth-serum', 'Truth serum', MND, 'Ingested', 11, 'mind', 150, "For 1 hour you can't knowingly tell a lie, as if under a Zone of Truth.", 'No effect.', [['mat-fey-dust', 1], ['mat-sap', 1]], 13, '1 day', 'Used by interrogators — and by suspicious spouses.'],
    ['p-dreamlotus', 'Dreamlotus', MND, 'Inhaled', 13, 'fey', 200, 'Charmed by the first creature you see, for 1 hour.', 'No effect.', [['mat-fey-dust', 2]], 13, '1 day', 'A flower from the Feywild. Smells of honey.'],
    ['p-madcap', 'Madcap smoke', MND, 'Inhaled', 13, 'mind', 180, 'Confused for 1 minute (as the Confusion spell). Repeat the save at the end of each turn.', 'No effect.', [['mat-fey-dust', 1], ['mat-ooze-jelly', 1]], 14, '1 day', 'Burned at wild festivals — and in ambushes.'],
    ['p-nightmare-ink', 'Nightmare ink', MND, 'Injury', 14, 'mind', 350, 'Frightened of every creature you can see for 1 hour, and your next long rest gives no benefit (bad dreams).', 'Frightened until the end of your next turn.', [['mat-ectoplasm', 1], ['mat-venom', 1]], 15, '2 days', 'Brewed from the shadows of night hags.'],
    ['p-giggle', "Pixie's giggle", MND, 'Ingested', 12, 'fey', 80, "You fall prone laughing and are incapacitated for 1 minute (like Tasha's Hideous Laughter). Repeat the save at the end of each turn.", 'No effect.', [['mat-fey-dust', 1]], 12, '4 hours', 'A prank drink. Sometimes not a prank.'],
    ['p-obedience', 'Obedience oil', MND, 'Contact', 15, 'fey', 900, 'Charmed by the poisoner for 24 hours. Repeat the save every time you take damage.', 'No effect.', [['mat-fey-dust', 2], ['mat-arcane-core', 1]], 16, '3 days', 'Slavers and cult leaders pay a lot for it.'],
    ['p-ash-tongue', 'Ash-tongue', MND, 'Ingested', 14, 'infernal', 300, "Your tongue turns to ash: you can't speak or taste for 1 week. Spells with spoken words fail.", 'Hoarse for 1 hour: spells with spoken words need a DC 10 Constitution save.', [['hmat-brimstone', 2], ['hmat-abyssal-slime', 1]], 14, '2 days', 'Devils use it on witnesses.'],

    // ---------------- deadly (damage, hit points, exhaustion) ----------------
    ['p-deepworm', 'Deepworm venom', D, 'Injury', 19, 'venom', 2000, '12d6 poison damage.', 'Half damage.', [['mat-venom', 3], ['mat-giant-sinew', 1]], 18, '2 weeks', 'Milked from giant burrowing worms. Very rare.'],
    ['p-wyvern', 'Wyvern tail-spike', D, 'Injury', 15, 'venom', 1200, '7d6 poison damage.', 'Half damage.', [['mat-venom', 2], ['mat-dragon-scale', 1]], 16, '1 week', 'From the tail of a wyvern.'],
    ['p-blood-rot', 'Blood-rot', D, 'Injury', 14, 'blood', 400, "You can't regain hit points for 24 hours, and you bleed 1d4 damage at the start of each turn for 1 minute.", 'Bleed 1d4 at the start of your next turn only.', [['mat-vital-blood', 1], ['mat-grave-dust', 1]], 15, '2 days', 'Made by turning healing blood bad.'],
    ['p-thinblood', 'Thinblood', D, 'Injury', 13, 'blood', 250, 'Your wounds won\'t close: every hit against you deals 1d4 extra damage for 1 hour.', 'No effect.', [['mat-venom', 1], ['mat-sap', 1]], 13, '1 day', 'Duellists coat their blades with it.'],
    ['p-malice', 'Malice', D, 'Inhaled', 15, 'rot', 250, 'Poisoned for 1 hour, and your hit point maximum drops by 3d6 until a long rest.', 'Poisoned for 1 minute.', [['mat-grave-dust', 2], ['mat-ooze-jelly', 1]], 15, '2 days', 'Released as a grey cloud from a cracked vial.'],
    ['p-sloth-sweat', 'Sloth-sweat', D, 'Contact', 13, 'plant', 140, 'You gain 1 level of exhaustion.', 'No effect.', [['mat-sap', 2], ['mat-ooze-jelly', 1]], 13, '1 day', 'Smeared on door handles.'],
    ['p-marrowfrost', 'Marrowfrost', D, 'Ingested', 15, 'mineral', 500, 'You gain 2 levels of exhaustion and your speed is halved for 24 hours.', '1 level of exhaustion.', [['mat-elemental-essence', 1], ['mat-bone', 2]], 15, '2 days', 'Cold that gets into the bones. Made from ice spirits.'],
    ['p-starveling', "Starveling's draught", D, 'Ingested', 14, 'blood', 300, 'Food no longer feeds you: you gain 1 level of exhaustion every dawn until cured.', 'No effect.', [['mat-grave-dust', 1], ['mat-vital-blood', 1]], 15, '2 days', 'A slow, cruel poison for rich uncles.'],
    ['p-lemure-sludge', "Lemure's sludge", D, 'Contact', 12, 'infernal', 40, 'Poisoned for 1 hour and disadvantage on saves against being frightened.', 'No effect.', [['hmat-abyssal-slime', 2]], 11, '4 hours', 'The slime lemures leave behind. Cheap in Avernus.'],
    ['p-imp-sting', 'Imp-tail venom', D, 'Injury', 13, 'infernal', 150, '3d6 poison damage and poisoned for 1 hour.', 'Half damage, not poisoned.', [['hmat-demon-ichor', 1], ['hmat-devil-horn', 1]], 13, '1 day', 'Sold in every Hell market, by the jar.'],
    ['p-hellfire-bile', 'Hellfire bile', D, 'Injury', 15, 'infernal', 700, '4d6 fire + 4d6 poison damage, and you burn from the inside for 1d6 fire damage each turn until you pass the save.', 'Half damage, no burning.', [['hmat-hellfire-ember', 1], ['hmat-demon-ichor', 1]], 16, '3 days', 'Brewed in the forges of Avernus.'],
    ['p-pit-gall', 'Pit-fiend gall', D, 'Injury', 18, 'infernal', 2500, "6d6 poison damage, poisoned and you can't regain hit points. Repeat the save each turn: 3 failures and you drop to 0 hit points.", 'Half damage.', [['hmat-archfiend-heart', 1]], 19, '2 weeks', 'From the gall bladder of the greatest devils.'],

    // ---------------- PERMANENT ----------------
    ['p-withering-kiss', 'Withering kiss', PERM, 'Contact', 16, 'rot', 1500, 'Your Strength score drops by 1 FOREVER (each time you fail). Your muscles shrivel.', 'No effect.', [['mat-grave-dust', 3], ['mat-ectoplasm', 2]], 17, '1 week', 'Liches use it on their enemies.', true],
    ['p-hag-cataract', "Hag's cataract", PERM, 'Contact', 15, 'fey', 1200, 'Your eyes cloud over white: blinded FOREVER.', 'Blinded for 1 hour.', [['mat-fey-dust', 2], ['mat-grave-dust', 1]], 16, '1 week', 'Sea hags blow it into sailors\' eyes.', true],
    ['p-soul-rust', 'Soul-coin rust', PERM, 'Ingested', 17, 'infernal', 2000, 'Your Charisma score drops by 1d4 FOREVER, and you hear the whispers of trapped souls.', '1 Charisma damage 📉.', [['hmat-soul-coin', 1], ['hmat-soul-shard', 1]], 17, '1 week', 'Scraped from old soul coins. Devils trade it.', true],
    ['p-grey-years', 'Grey years', PERM, 'Inhaled', 16, 'rot', 1800, 'You age 1d10 × 5 years FOREVER. Hair turns white, skin wrinkles.', 'You age 1 year.', [['mat-grave-dust', 2], ['mat-arcane-core', 1]], 17, '2 weeks', 'A curse-dust made by necromancers.', true],
    ['p-mute-root', 'Mute-root', PERM, 'Ingested', 14, 'plant', 800, "Your voice is gone FOREVER: you can't speak or cast spells with spoken words.", 'Hoarse for 1 day.', [['mat-sap', 3], ['mat-venom', 1]], 15, '3 days', 'Used to silence a prophet or a witness for good.', true],
    ['p-lichsalt', 'Lichsalt', PERM, 'Ingested', 18, 'rot', 2500, 'Your hit point maximum drops by 2d10 FOREVER.', 'Hit point maximum drops by 2d10 until a long rest.', [['mat-grave-dust', 3], ['mat-undying-heart', 1]], 18, '2 weeks', 'White salt from the tomb of a lich.', true],
    ['p-shatterwit', 'Shatterwit', PERM, 'Injury', 17, 'mind', 2200, 'Your Intelligence score drops by 1d4 FOREVER and you forget one language you knew.', '1d4 Intelligence damage 📉.', [['mat-arcane-core', 2], ['mat-venom', 1]], 17, '2 weeks', 'Made from the brains of mind-flayer victims.', true],
    ['p-styx-water', 'Water of the Styx', PERM, 'Ingested', 15, 'infernal', 1000, 'You FOREVER forget the last 1d10 years of your life: friends, oaths, even spells you learned in that time.', 'You forget the last 1d4 hours.', [['hmat-abyssal-slime', 2], ['hmat-soul-shard', 1]], 15, '1 day', 'Bottled from the River Styx in Avernus.', true],
    ['p-crippler-tar', "Crippler's tar", PERM, 'Injury', 16, 'venom', 1400, 'The wounded limb withers FOREVER: speed −10 ft and Dexterity score −2.', 'Speed −10 ft for 1 day.', [['mat-venom', 2], ['mat-ooze-jelly', 2]], 16, '1 week', 'Thieves\' guilds use it to punish traitors.', true],
  ];

  // [id, name, cures (families or 'all'), price gp, immune for, weaker for a while (drawback), restores?, needs, tool, craft DC, time, where]
  const ANTI = [
    ['a-snakeroot', 'Snakeroot draught', ['venom'], 30, '8 hours', 'Muscle cramps: speed −10 ft for 1 hour.', 'Gives back ability score points lost to venom.', [['mat-venom', 1], ['herbalism', 2]], 'Herbalism kit', 12, '1 day', 'Every hunter\'s lodge keeps a bottle.'],
    ['a-bitter-milk', 'Bitter-milk tonic', ['plant', 'blood'], 25, '24 hours', 'You throw up: Strength score −2 for 8 hours.', 'Gives back ability score points lost to plant and blood poisons.', [['mat-sap', 1], ['herbalism', 2]], 'Herbalism kit', 11, '4 hours', 'Village healers make it from goat milk and herbs.'],
    ['a-quickening', 'Quickening salts', ['paralytic'], 60, '1 hour', "Jittery: disadvantage on Wisdom saves and you can't rest for 4 hours.", 'Ends paralysis at once.', [['mat-elemental-essence', 1], ['herbalism', 1]], "Alchemist's supplies", 13, '1 day', 'Sniffed from a little silver box.'],
    ['a-wakeful', 'Wakeful drops', ['sleep'], 40, '12 hours', "You can't take a long rest for 12 hours, then you gain 1 level of exhaustion.", 'Wakes you at once, even from Coma-moss.', [['mat-fey-dust', 1], ['herbalism', 1]], 'Herbalism kit', 12, '4 hours', 'Night watchmen swear by it.'],
    ['a-clear-mind', 'Clear-mind tea', ['mind', 'fey'], 75, '8 hours', 'Your thoughts feel slow: Intelligence and Charisma scores −2 for 4 hours.', 'Gives back ability score points lost to mind and fey poisons.', [['mat-fey-dust', 1], ['herbalism', 2]], 'Herbalism kit', 14, '1 day', 'Brewed in monasteries.'],
    ['a-holy-ash', 'Holy-ash elixir', ['rot'], 120, '24 hours', 'Your skin burns in sunlight: Dexterity score −2 and disadvantage on Perception in bright light for 8 hours.', 'Gives back ability score points and hit point maximum lost to grave rot (not permanent losses).', [['mat-radiant-feather', 1], ['mat-grave-dust', 1]], 'Religion check at a temple', 14, '1 day', 'Only temples sell it — for a donation.'],
    ['a-iron-tonic', 'Iron tonic', ['mineral', 'blood'], 50, '8 hours', 'You feel heavy as lead: speed −10 ft and you sink in water for 8 hours.', 'Ends blindness, deafness and exhaustion caused by mineral poison.', [['mat-elemental-essence', 1], ['mat-bone', 1]], "Alchemist's supplies", 13, '1 day', 'Dwarven miners drink it after bad air.'],
    ['a-angel-tear', 'Angel-tear (Hell antidote)', ['infernal'], 150, '24 hours', 'Holy light in your blood: you are vulnerable to radiant damage and fiends smell you from 60 ft for 24 hours.', 'Gives back ability score points lost to infernal poisons (not permanent losses).', [['mat-radiant-feather', 1], ['hmat-brimstone', 1]], 'Religion check', 15, '2 days', 'Smuggled into Avernus by the Lantern-bearers. Worth more than gold there.'],
    ['a-panacea', 'Panacea of the Old Kings', 'all', 900, '1 hour (all poisons)', 'Your body fights hard: 2 levels of exhaustion and your hit point maximum is halved until a long rest.', 'Ends any poison that is NOT permanent.', [['mat-heartblood', 1], ['mat-fey-dust', 1], ['herbalism', 3]], 'Herbalism kit', 17, '1 week', 'Only royal alchemists know the recipe.'],
    ['a-mending', 'Elixir of Mending', 'all', 2500, 'no immunity', 'You fall unconscious for 1d4 hours while your body rebuilds itself, and wake with 1 level of exhaustion.', 'Heals EVERYTHING poison took — even PERMANENT losses (scores, sight, voice, hit points, memories; not lost years of age).', [[['mat-undying-heart', 'hmat-archfiend-heart'], 1], ['mat-radiant-feather', 1]], 'Herbalism kit', 20, '1 month', 'There are maybe a dozen bottles in all of Frindeval.'],
  ];

  const items = [], recipes = [];
  RAW.forEach(([id, name, cat, kind, dc, family, gp, fail, ok, needs, cdc, time, where, perm]) => {
    items.push({ id, name, unit: 'per dose', cat, base: gp * 100, war: perm ? 1.3 : 1.5, lag: 6, vol: perm ? 0.03 : 0.022,
      poison: { kind, dc, family, fail, ok, where, perm: !!perm } });
    recipes.push({ id: 'r-' + id, name, needs, tool: "Poisoner's kit", dc: cdc, time, value: { good: id }, effect: `DC ${dc} Con save. Fail: ${fail}`, poison: true });
  });
  ANTI.forEach(([id, name, cures, gp, immune, drawback, restores, needs, tool, cdc, time, where]) => {
    items.push({ id, name, unit: 'per dose', cat: A, base: gp * 100, war: 1.8, lag: 5, vol: 0.025,
      antidote: { cures, immune, drawback, restores, where } });
    recipes.push({ id: 'r-' + id, name, needs, tool, dc: cdc, time, value: { good: id }, effect: `Cures ${cures === 'all' ? 'every poison' : cures.map(f => FAMILIES[f]).join(' and ')}. Weaker: ${drawback}`, poison: true });
  });

  // ability score damage: comes back 1 point per long rest on a Con save of DC 15 − points lost
  const SCORE_RULE = '📉 Score damage: the score is lowered. After each long rest, make a Constitution save, DC 15 − the points you have lost in that score (lost 4 → DC 11). On a success you get 1 point back. Track each score separately.';
  items.forEach(i => { if (i.poison) i.poison.scoreDmg = /damage 📉/.test(i.poison.fail + i.poison.ok); });
  const recoverDc = lost => Math.max(1, 15 - lost);
  const byId = id => items.find(i => i.id === id);
  // which antidotes cure a poison (permanent ones: only the Elixir of Mending)
  const curesFor = p => items.filter(a => a.antidote && (p.poison.perm ? a.id === 'a-mending' : (a.antidote.cures === 'all' || a.antidote.cures.includes(p.poison.family))));
  const curedBy = a => items.filter(p => p.poison && curesFor(p).includes(a));
  // poisons a creature might carry (loot): weak creatures only carry cheap ones (CR 1 → up to 80 gp, CR 8 → 360 gp);
  // permanent poisons only from CR 11
  const forLoot = cr => items.filter(p => p.poison && (p.poison.perm ? cr >= 11 : p.base <= (cr + 1) * 4000));

  window.POISONS = { SCORE_RULE, recoverDc, items, recipes, byId, curesFor, curedBy, forLoot, FAMILIES, CATS };
  if (window.MATERIALS) window.MATERIALS.recipes.push(...recipes);
})();
