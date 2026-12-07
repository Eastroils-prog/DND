/* =========================================================
   MONSTER MATERIALS & CRAFTING
   - What creatures drop instead of coins (wolves, slimy demons…)
   - Every material is also sold in the market (its own sections:
     "Monster materials" and "🔥 Hell materials"), with live prices.
   - Recipes: what can be crafted from them.
   Prices are in copper (100 cp = 1 gp). Remember: in Frindeval a
   peasant earns about 1 gp a month, so 1 gp is a lot of money.
   Everyday parts (pelts, bones, slime) are worth copper; only rare
   alchemy ingredients (healing blood, hearts) are worth gold.

   drop: which creatures drop it
     types  - creature type must match (e.g. /beast|monstrosity/)
     minCr  - lowest CR that drops it
     hell   - true: only Hell monsters drop it · false: only non-Hell ones
     chance - how often (0–1), qty: [min, max]
   HEALING RULE: Potion of Healing material from CR 2+, Greater from CR 5+
   (3 higher), Superior from CR 8+, Supreme from CR 11+.
   ========================================================= */
(function () {
  const FLESH = /beast|monstrosity|dragon|giant|fey|aberration|plant/;
  const FIEND = /devil|demon|fiend/;
  const M = 'Monster materials', H = 'Hell materials';
  // market fields: base (cp), war (price change in full war), lag, vol
  const items = [
    // ---------------- healing ladder (Frindeval creatures) ----------------
    { id: 'mat-vital-blood', name: 'Vital blood', unit: 'per vial', cat: M, base: 1200, war: 2.2, lag: 3, vol: 0.03,
      drop: { types: FLESH, minCr: 2, hell: false, chance: 0.45, qty: [1, 1] }, note: 'Still-warm blood of a strong creature. The base of every Potion of Healing.' },
    { id: 'mat-heartblood', name: 'Heartblood essence', unit: 'per vial', cat: M, base: 4000, war: 2.0, lag: 4, vol: 0.03,
      drop: { types: FLESH, minCr: 5, hell: false, chance: 0.4, qty: [1, 1] }, note: 'Drawn from the heart of a powerful beast. Needed for Greater Healing.' },
    { id: 'mat-regen-marrow', name: 'Regenerating marrow', unit: 'per jar', cat: M, base: 12000, war: 1.8, lag: 5, vol: 0.03,
      drop: { types: FLESH, minCr: 8, hell: false, chance: 0.35, qty: [1, 1] }, note: 'Marrow that keeps growing after death. Needed for Superior Healing.' },
    { id: 'mat-undying-heart', name: 'Undying heart', unit: 'each', cat: M, base: 40000, war: 1.6, lag: 6, vol: 0.035,
      drop: { types: FLESH, minCr: 11, hell: false, chance: 0.3, qty: [1, 1] }, note: 'A heart that still beats slowly. Needed for Supreme Healing.' },
    // ---------------- everyday monster materials ----------------
    { id: 'mat-pelt', name: 'Pelt / fur', unit: 'each', cat: M, base: 20, war: 1.3, lag: 8, vol: 0.02, season: 0.15, phase: 1.6,
      drop: { types: /beast|monstrosity/, minCr: 0, hell: false, chance: 0.8, qty: [1, 1] }, note: 'Wolf, bear or monster fur. Warm and always wanted in winter.' },
    { id: 'mat-hide', name: 'Thick hide', unit: 'each', cat: M, base: 60, war: 1.6, lag: 6, vol: 0.018,
      drop: { types: /beast|monstrosity|dragon|giant/, minCr: 1, hell: false, chance: 0.6, qty: [1, 2] }, note: 'Tough leather for armour and shields.' },
    { id: 'mat-teeth', name: 'Teeth & claws', unit: 'per handful', cat: M, base: 3, war: 1.1, lag: 8, vol: 0.02,
      drop: { types: /beast|monstrosity|dragon/, minCr: 0, hell: false, chance: 0.7, qty: [1, 3] }, note: 'Arrowheads, charms and trophies.' },
    { id: 'mat-bone', name: 'Monster bone', unit: 'per lb', cat: M, base: 5, war: 1.2, lag: 8, vol: 0.02,
      drop: { types: /beast|monstrosity|dragon|giant|undead|humanoid/, minCr: 1, hell: false, chance: 0.5, qty: [1, 3] }, note: 'Light, strong bone for tools, arrows and handles.' },
    { id: 'mat-venom', name: 'Venom gland', unit: 'each', cat: M, base: 120, war: 1.5, lag: 5, vol: 0.025,
      drop: { types: /beast|monstrosity|plant|aberration/, minCr: 1, hell: false, chance: 0.35, qty: [1, 1] }, note: 'Careful! Used for poisons — and for antitoxin.' },
    { id: 'mat-chitin', name: 'Chitin plates', unit: 'per plate', cat: M, base: 100, war: 1.5, lag: 6, vol: 0.02,
      drop: { types: /monstrosity|aberration/, minCr: 2, hell: false, chance: 0.4, qty: [1, 3] }, note: 'Hard shell plates, light as wood and hard as iron.' },
    { id: 'mat-dragon-scale', name: 'Dragon scale', unit: 'each', cat: M, base: 2500, war: 1.4, lag: 7, vol: 0.025,
      drop: { types: /dragon/, minCr: 2, hell: false, chance: 0.8, qty: [1, 4] }, note: 'Each scale resists the dragon\'s own element.' },
    { id: 'mat-grave-dust', name: 'Grave dust', unit: 'per pinch', cat: M, base: 15, war: 1.2, lag: 8, vol: 0.02,
      drop: { types: /undead/, minCr: 0, hell: false, chance: 0.8, qty: [1, 2] }, note: 'Ash and dust of the walking dead.' },
    { id: 'mat-ectoplasm', name: 'Ectoplasm', unit: 'per jar', cat: M, base: 250, war: 1.1, lag: 8, vol: 0.025,
      drop: { types: /undead/, minCr: 3, hell: false, chance: 0.45, qty: [1, 1] }, note: 'Cold, glowing slime left by spirits.' },
    { id: 'mat-ooze-jelly', name: 'Ooze jelly', unit: 'per jar', cat: M, base: 30, war: 1.2, lag: 7, vol: 0.02,
      drop: { types: /ooze|swarm/, minCr: 0, hell: false, chance: 0.9, qty: [1, 2] }, note: 'Acidic jelly. Do not touch with bare hands.' },
    { id: 'mat-sap', name: 'Living sap', unit: 'per jar', cat: M, base: 10, war: 1.3, lag: 6, vol: 0.02,
      drop: { types: /plant|fey/, minCr: 0, hell: false, chance: 0.8, qty: [1, 2] }, note: 'Sticky sap that slowly moves on its own.' },
    { id: 'mat-fey-dust', name: 'Fey dust', unit: 'per pinch', cat: M, base: 200, war: 1.0, lag: 8, vol: 0.03,
      drop: { types: /fey/, minCr: 1, hell: false, chance: 0.6, qty: [1, 2] }, note: 'Glittering dust that makes people giggle and forget.' },
    { id: 'mat-elemental-essence', name: 'Elemental essence', unit: 'per flask', cat: M, base: 1200, war: 1.4, lag: 6, vol: 0.03,
      drop: { types: /elemental/, minCr: 1, hell: false, chance: 0.8, qty: [1, 1] }, note: 'A bottled spark of fire, storm, water or stone.' },
    { id: 'mat-arcane-core', name: 'Arcane core shard', unit: 'each', cat: M, base: 900, war: 1.5, lag: 6, vol: 0.025,
      drop: { types: /construct/, minCr: 1, hell: false, chance: 0.7, qty: [1, 2] }, note: 'A piece of the magic that moved a construct.' },
    { id: 'mat-radiant-feather', name: 'Radiant feather', unit: 'each', cat: M, base: 2500, war: 1.3, lag: 7, vol: 0.02,
      drop: { types: /celestial/, minCr: 1, hell: false, chance: 0.7, qty: [1, 2] }, note: 'A feather that glows like a candle. Priests pay well.' },
    { id: 'mat-giant-sinew', name: 'Giant sinew', unit: 'per coil', cat: M, base: 150, war: 1.6, lag: 6, vol: 0.02,
      drop: { types: /giant/, minCr: 1, hell: false, chance: 0.7, qty: [1, 2] }, note: 'Makes the strongest bowstrings in the world.' },

    // ---------------- HELL (only Hell monsters drop these) ----------------
    { id: 'hmat-fiend-ichor', name: "Fiend's vital ichor", unit: 'per vial', cat: H, base: 1400, war: 1.0, lag: 5, vol: 0.035,
      drop: { types: FIEND, minCr: 2, hell: true, chance: 0.45, qty: [1, 1] }, note: 'Hot, black blood that closes wounds — and tastes of brimstone. Works for Potions of Healing.' },
    { id: 'hmat-pit-heart', name: 'Pit-heart ember', unit: 'each', cat: H, base: 4500, war: 1.0, lag: 5, vol: 0.035,
      drop: { types: FIEND, minCr: 5, hell: true, chance: 0.4, qty: [1, 1] }, note: 'The glowing heart-coal of a strong fiend. Works for Greater Healing.' },
    { id: 'hmat-infernal-marrow', name: 'Infernal marrow', unit: 'per jar', cat: H, base: 13000, war: 1.0, lag: 5, vol: 0.035,
      drop: { types: FIEND, minCr: 8, hell: true, chance: 0.35, qty: [1, 1] }, note: 'Marrow of a great devil or demon. Works for Superior Healing.' },
    { id: 'hmat-archfiend-heart', name: 'Archfiend heart', unit: 'each', cat: H, base: 45000, war: 1.0, lag: 5, vol: 0.04,
      drop: { types: FIEND, minCr: 11, hell: true, chance: 0.3, qty: [1, 1] }, note: 'Still burning. Works for Supreme Healing.' },
    { id: 'hmat-brimstone', name: 'Brimstone', unit: 'per lump', cat: H, base: 8, war: 1.0, lag: 5, vol: 0.025,
      drop: { types: FIEND, minCr: 0, hell: true, chance: 0.7, qty: [1, 3] }, note: 'Yellow, stinking, burns hot. Everywhere in Avernus.' },
    { id: 'hmat-abyssal-slime', name: 'Abyssal slime', unit: 'per jar', cat: H, base: 5, war: 1.0, lag: 5, vol: 0.025,
      drop: { types: /demon/, minCr: 0, hell: true, chance: 0.9, qty: [1, 3] }, note: 'What is left of the small, slimy demons. Acidic and smelly.' },
    { id: 'hmat-devil-horn', name: 'Devil horn', unit: 'each', cat: H, base: 150, war: 1.0, lag: 5, vol: 0.025,
      drop: { types: /devil/, minCr: 1, hell: true, chance: 0.6, qty: [1, 2] }, note: 'Hard as iron. Carved into hilts, horns and charms.' },
    { id: 'hmat-barbed-hide', name: 'Barbed devil-hide', unit: 'each', cat: H, base: 250, war: 1.0, lag: 5, vol: 0.025,
      drop: { types: /devil/, minCr: 2, hell: true, chance: 0.5, qty: [1, 2] }, note: 'Hide still covered in tiny hooks.' },
    { id: 'hmat-infernal-iron', name: 'Infernal iron shard', unit: 'each', cat: H, base: 500, war: 1.0, lag: 5, vol: 0.03,
      drop: { types: /devil/, minCr: 3, hell: true, chance: 0.45, qty: [1, 2] }, note: 'Iron from Bel\'s Forge, still warm. Takes an edge like nothing else.' },
    { id: 'hmat-demon-ichor', name: 'Demon ichor', unit: 'per vial', cat: H, base: 120, war: 1.0, lag: 5, vol: 0.03,
      drop: { types: /demon/, minCr: 1, hell: true, chance: 0.6, qty: [1, 2] }, note: 'Poisonous, ever-changing blood of the Abyss.' },
    { id: 'hmat-chaos-bone', name: 'Chaos-scarred bone', unit: 'each', cat: H, base: 80, war: 1.0, lag: 5, vol: 0.03,
      drop: { types: /demon/, minCr: 2, hell: true, chance: 0.5, qty: [1, 2] }, note: 'Bone that twists a little when nobody is looking.' },
    { id: 'hmat-hellfire-ember', name: 'Hellfire ember', unit: 'each', cat: H, base: 800, war: 1.0, lag: 5, vol: 0.035,
      drop: { types: FIEND, minCr: 4, hell: true, chance: 0.35, qty: [1, 1] }, note: 'An ember that never goes out, even underwater.' },
    { id: 'hmat-soul-shard', name: 'Soul shard', unit: 'each', cat: H, base: 1200, war: 1.0, lag: 5, vol: 0.04,
      drop: { types: FIEND, minCr: 5, hell: true, chance: 0.3, qty: [1, 1] }, note: 'A splinter of a trapped soul. Whispers.' },
    { id: 'hmat-soul-coin', name: 'Soul coin', unit: 'each', cat: H, base: 600, war: 1.0, lag: 5, vol: 0.03,
      drop: { types: /devil/, minCr: 3, hell: true, chance: 0.25, qty: [1, 2] }, note: 'The money of Avernus: an iron coin with a soul trapped inside.' },
  ];

  // ---------------- crafting ----------------
  // needs: [[material id (or several ids = any of them), how many], …] · tool & DC for the check · value: what the result is worth
  const recipes = [
    { id: 'r-heal', name: 'Potion of Healing', needs: [[['mat-vital-blood', 'hmat-fiend-ichor'], 1], ['herbalism', 2]], tool: "Herbalism kit", dc: 12, time: '1 day', value: { good: 'potion-healing' }, effect: 'Heals 2d4 + 2.' },
    { id: 'r-heal2', name: 'Potion of Greater Healing', needs: [[['mat-heartblood', 'hmat-pit-heart'], 1], ['herbalism', 3]], tool: 'Herbalism kit', dc: 15, time: '3 days', value: { good: 'potion-greater' }, effect: 'Heals 4d4 + 4.' },
    { id: 'r-heal3', name: 'Potion of Superior Healing', needs: [[['mat-regen-marrow', 'hmat-infernal-marrow'], 1], ['herbalism', 4]], tool: 'Herbalism kit', dc: 18, time: '1 week', value: { magic: 'Potion of Superior Healing' }, effect: 'Heals 8d4 + 8.' },
    { id: 'r-heal4', name: 'Potion of Supreme Healing', needs: [[['mat-undying-heart', 'hmat-archfiend-heart'], 1], ['herbalism', 5]], tool: 'Herbalism kit', dc: 21, time: '2 weeks', value: { magic: 'Potion of Supreme Healing' }, effect: 'Heals 10d4 + 20.' },
    { id: 'r-antitoxin', name: 'Antitoxin', needs: [['mat-venom', 1], ['mat-sap', 1]], tool: "Alchemist's supplies", dc: 12, time: '1 day', value: { good: 'antitoxin' }, effect: 'Advantage on saves against poison for 1 hour.' },
    { id: 'r-poison', name: 'Basic poison (vial)', needs: [[['mat-venom', 'hmat-demon-ichor'], 1]], tool: "Poisoner's kit", dc: 12, time: '1 day', value: { gp: 100 }, effect: 'Coat a weapon: +1d4 poison damage for 1 minute.' },
    { id: 'r-acid', name: 'Acid (vial)', needs: [[['mat-ooze-jelly', 'hmat-abyssal-slime'], 2]], tool: "Alchemist's supplies", dc: 10, time: '4 hours', value: { gp: 25 }, effect: 'Thrown: 2d6 acid damage.' },
    { id: 'r-fire', name: "Alchemist's fire", needs: [[['mat-elemental-essence', 'hmat-brimstone'], 1], ['lamp-oil', 1]], tool: "Alchemist's supplies", dc: 12, time: '1 day', value: { gp: 50 }, effect: 'Thrown: the target burns for 1d4 fire damage each turn.' },
    { id: 'r-hellfire', name: 'Hellfire flask', needs: [['hmat-hellfire-ember', 1], ['hmat-brimstone', 2]], tool: "Alchemist's supplies", dc: 15, time: '2 days', value: { gp: 150 }, effect: 'Thrown: 3d6 fire in a 5-ft radius; the fire can\'t be put out with water.' },
    { id: 'r-holy', name: 'Holy water (flask)', needs: [['mat-radiant-feather', 1]], tool: 'Religion check at a temple', dc: 13, time: '1 day', value: { gp: 25 }, effect: '2d6 radiant damage to fiends and undead.' },
    { id: 'r-ghost-oil', name: 'Ghost-oil', needs: [['mat-ectoplasm', 1], ['mat-grave-dust', 1]], tool: "Alchemist's supplies", dc: 14, time: '1 day', value: { gp: 50 }, effect: 'For 1 hour a weapon hits ghosts and other incorporeal things normally.' },
    { id: 'r-fur-cloak', name: 'Fur cloak', needs: [['mat-pelt', 3]], tool: "Leatherworker's tools", dc: 10, time: '2 days', value: { gp: 5 }, effect: 'Advantage on saves against extreme cold.' },
    { id: 'r-hide-armor', name: 'Hide armour', needs: [['mat-hide', 3]], tool: "Leatherworker's tools", dc: 10, time: '3 days', value: { gp: 10 }, effect: 'AC 12 + Dex (max 2).' },
    { id: 'r-chitin-shield', name: 'Chitin shield', needs: [['mat-chitin', 3]], tool: "Leatherworker's tools", dc: 13, time: '3 days', value: { gp: 20 }, effect: '+2 AC and weighs only 3 lb.' },
    { id: 'r-dragon-shield', name: 'Dragonscale shield', needs: [['mat-dragon-scale', 4], ['mat-hide', 1]], tool: "Smith's tools", dc: 16, time: '1 week', value: { gp: 300 }, effect: '+2 AC and resistance to the dragon\'s damage type against breath weapons.' },
    { id: 'r-bone-arrows', name: 'Bone arrows (20)', needs: [['mat-bone', 2], ['mat-teeth', 1]], tool: "Woodcarver's tools", dc: 10, time: '1 day', value: { good: 'arrows' }, effect: 'Normal arrows — cheaper than iron in wartime.' },
    { id: 'r-bowstring', name: 'Giant-sinew longbow', needs: [['mat-giant-sinew', 1]], tool: "Woodcarver's tools", dc: 15, time: '3 days', value: { gp: 150 }, effect: 'Longbow with +1 damage and range 200/800 ft.' },
    { id: 'r-trophy', name: 'Trophy necklace', needs: [[['mat-teeth', 'hmat-devil-horn'], 3]], tool: "Jeweler's tools", dc: 10, time: '4 hours', value: { gp: 2 }, effect: '+1 to Intimidation checks against creatures of that kind.' },
    { id: 'r-fey-charm', name: 'Fey charm', needs: [['mat-fey-dust', 2], ['mat-sap', 1]], tool: 'Arcana check', dc: 14, time: '1 day', value: { gp: 100 }, effect: 'Once a day: reroll a failed save against being charmed.' },
    { id: 'r-core-lamp', name: 'Everburning lamp', needs: [['mat-arcane-core', 1], ['mat-elemental-essence', 1]], tool: "Tinker's tools", dc: 15, time: '2 days', value: { gp: 120 }, effect: 'Gives light like a lantern forever, no oil needed.' },
    { id: 'r-barbed-armor', name: 'Barbed armour', needs: [['hmat-barbed-hide', 3]], tool: "Leatherworker's tools", dc: 14, time: '1 week', value: { gp: 120 }, effect: 'Studded leather (AC 12 + Dex). A creature grappling you takes 1d4 piercing at the start of its turn.' },
    { id: 'r-hellforged', name: 'Hellforged blade', needs: [['hmat-infernal-iron', 3], ['hmat-devil-horn', 1]], tool: "Smith's tools", dc: 17, time: '2 weeks', value: { gp: 500 }, effect: 'Any sword or axe. Deals an extra 1d4 fire damage.' },
    { id: 'r-horn-dagger', name: 'Devil-horn dagger', needs: [['hmat-devil-horn', 2]], tool: "Woodcarver's tools", dc: 12, time: '1 day', value: { gp: 15 }, effect: 'A dagger that counts as silvered.' },
    { id: 'r-chaos-talisman', name: 'Chaos talisman', needs: [['hmat-chaos-bone', 2], ['hmat-demon-ichor', 1]], tool: 'Arcana check', dc: 15, time: '2 days', value: { gp: 150 }, effect: 'Once a day: add 1d4 to a saving throw — or subtract it (roll a d6: odd = subtract).' },
    { id: 'r-soul-lantern', name: 'Soul lantern', needs: [['hmat-soul-shard', 1], ['hmat-soul-coin', 1]], tool: 'Arcana check', dc: 16, time: '3 days', value: { gp: 250 }, effect: 'Its light shows invisible fiends within 30 ft.' },
    { id: 'r-ward-salt', name: 'Brimstone ward-salt', needs: [['hmat-brimstone', 3], ['mat-radiant-feather', 1]], tool: 'Religion check', dc: 14, time: '1 day', value: { gp: 60 }, effect: 'A circle of it keeps lesser fiends (CR 3 or less) out for 8 hours.' },
  ];

  const byId = id => items.find(i => i.id === id);
  const ids = n => Array.isArray(n[0]) ? n[0] : [n[0]];
  const usesOf = id => recipes.filter(r => r.needs.some(n => ids(n).includes(id)));
  // what a creature can drop (used by the loot roller)
  function dropsFor(m) {
    const type = String(m.type || '').toLowerCase(), cr = crNum(m.cr), hell = (m.tags || []).some(t => /hell monster/i.test(t));
    return items.filter(i => i.drop && i.drop.types.test(type) && cr >= i.drop.minCr && i.drop.hell === hell);
  }
  function crNum(cr) { const s = String(cr || '0'); return s.includes('/') ? Number(s.split('/')[0]) / Number(s.split('/')[1]) : Number(s) || 0; }

  window.MATERIALS = { items, recipes, byId, usesOf, dropsFor, ids, CATS: [M, H] };
})();
