/* =========================================================
   LOOT ROLLER
   Pick creatures (and how many of each), roll their loot, and get
   a table: the players' Investigation roll decides how much of it
   they actually find. Nat 20 = everything + a bonus find.
   ========================================================= */
(function () {
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const d = n => 1 + Math.floor(Math.random() * n);
  const dice = (n, s) => { let t = 0; for (let i = 0; i < n; i++) t += d(s); return t; };
  const pick = a => a[Math.floor(Math.random() * a.length)];
  const crNum = cr => { const s = String(cr || '0'); return s.includes('/') ? Number(s.split('/')[0]) / Number(s.split('/')[1]) : Number(s) || 0; };
  const gpText = cp => {
    const gp = Math.floor(cp / 100), sp = Math.floor((cp % 100) / 10), c = cp % 10;
    return [gp && `${gp.toLocaleString()} gp`, sp && `${sp} sp`, c && `${c} cp`].filter(Boolean).join(' ') || '0 gp';
  };

  // ---------- what the players' roll is worth (you can change these in the table; saved in this browser) ----------
  const DEFAULT_TIERS = [{ dc: 5, pct: 5 }, { dc: 10, pct: 20 }, { dc: 15, pct: 40 }, { dc: 20, pct: 60 }, { dc: 25, pct: 80 }, { dc: 30, pct: 100 }];
  let tiers = DEFAULT_TIERS;
  try { const t = JSON.parse(localStorage.getItem('wk-loot-tiers')); if (Array.isArray(t) && t.length === 6) tiers = t; } catch (e) { /* ignore */ }
  const saveTiers = () => { try { localStorage.setItem('wk-loot-tiers', JSON.stringify(tiers)); } catch (e) { /* ignore */ } };
  const pctFor = roll => { let p = 0; tiers.forEach(t => { if (roll >= t.dc) p = t.pct; }); return p; };

  // ---------- loot tables ----------
  const PARTS = [
    [/devil/, ['Devil horn', 'Vial of infernal ichor', 'Barbed devil-spine', 'Strip of devil hide']],
    [/demon/, ['Vial of abyssal ichor', 'Demon claw', 'Chaos-stained fang', 'Demon eye in a jar']],
    [/fiend/, ['Brimstone-scented horn', 'Vial of fiend blood']],
    [/dragon/, ['Dragon scale', 'Dragon tooth', 'Vial of dragon blood']],
    [/undead/, ['Grave dust', 'Cursed bone', 'Ectoplasm in a jar']],
    [/construct/, ['Arcane core shard', 'Enchanted gears', 'Rune-etched plate']],
    [/elemental/, ['Bottled elemental essence', 'Glowing core stone']],
    [/plant/, ['Potent sap', 'Rare seeds', 'Bark with healing resin']],
    [/fey/, ['Glimmering dust', 'Fey-touched flower']],
    [/celestial/, ['Radiant feather', 'Vial of holy light']],
    [/monstrosity/, ['Venom gland', 'Monster hide', 'Strange heart']],
    [/beast/, ['Pelt', 'Teeth and claws', 'Fresh meat (2 days of rations)']],
    [/humanoid/, ['Weapon in good condition', 'Armour pieces']],
  ];
  const TRINKETS = ['a tarnished locket with a portrait inside', 'a letter in a language nobody in the party reads', 'a scrap of a map', 'a silver ring with a crest',
    'a lucky dice that always rolls 6 (or does it?)', 'a key to an unknown door', 'a small diary with the last page torn out', 'a bag of strange black salt',
    'a tooth on a string', 'an unsigned contract', 'a holy symbol of a forgotten god', 'a music box that plays a sad song', 'a wanted poster with a familiar face'];
  const GEMS = [[10, ['azurite', 'hematite', 'obsidian', 'tiger eye']], [50, ['bloodstone', 'carnelian', 'moonstone', 'onyx']],
    [100, ['amber', 'garnet', 'jade', 'pearl']], [500, ['black pearl', 'topaz', 'alexandrite']], [1000, ['emerald', 'black opal', 'fire opal']]];
  const ART = [[25, 'a silver ewer'], [25, 'a carved bone statuette'], [250, 'a gold ring set with bloodstones'], [250, 'a carved ivory statuette'],
    [750, 'a silver chalice set with moonstones'], [750, 'an obsidian statuette with gold inlay'], [2500, 'a fine gold chain set with a fire opal']];
  const RAR = ['common', 'uncommon', 'rare', 'very rare', 'legendary'];
  const rarityFor = cr => cr <= 4 ? (Math.random() < 0.7 ? 'common' : 'uncommon') : cr <= 10 ? (Math.random() < 0.6 ? 'uncommon' : 'rare')
    : cr <= 16 ? (Math.random() < 0.6 ? 'rare' : 'very rare') : (Math.random() < 0.7 ? 'very rare' : 'legendary');
  const magicChance = cr => cr <= 4 ? 0.06 : cr <= 10 ? 0.15 : cr <= 16 ? 0.3 : 0.45;
  function magicItem(rarity) {
    const all = (window.MAGIC && window.MAGIC.ITEMS) || [];
    const pool = all.filter(i => i.rarity === rarity);
    if (!pool.length) return null;
    const it = pick(pool);
    const price = (window.Market && window.Market.magicPriceNow && window.Market.magicPriceNow(it.name)) || it.price || 0;
    return { name: it.name, note: `${rarity} ${it.type.toLowerCase()}${it.attune ? ', attunement' : ''}`, cp: Math.round(price) * 100, magic: true };
  }
  const gem = cr => { const tier = GEMS[Math.min(GEMS.length - 1, Math.floor(cr / 4))]; return { name: `${pick(tier[1])} gem`, note: 'gemstone', cp: tier[0] * 100 }; };

  // everything one creature carries
  function lootFor(m) {
    const cr = crNum(m.cr), type = String(m.type || '').toLowerCase(), int = (m.abil || [])[3] || 10;
    const out = { cp: 0, items: [] };
    const carries = int >= 6 && !/beast|plant|ooze/.test(type);
    // coins
    let cp = 0;
    if (cr < 1) cp = dice(2, 6) * 10;
    else if (cr <= 4) cp = (dice(2, 6) + Math.round(cr * 2)) * 100;
    else if (cr <= 10) cp = dice(4, 6) * 5 * 100;
    else if (cr <= 16) cp = dice(2, 6) * 40 * 100;
    else cp = dice(4, 6) * 100 * 100;
    if (carries) out.cp += cp;
    else if (Math.random() < 0.25) { out.cp += Math.round(cp / 2); out.items.push({ name: 'Remains of an earlier victim', note: 'the coins above came from them', cp: 0 }); }
    // monster parts
    const parts = (PARTS.find(([re]) => re.test(type)) || [null, ['Trophy (head, horn or claw)']])[1];
    out.items.push({ name: pick(parts), note: 'harvest with a Survival or Medicine check', cp: Math.max(1, Math.round((2 + cr * 6) * (0.6 + Math.random() * 0.8))) * 100 });
    // Hell monsters carry soul coins
    if ((m.tags || []).some(t => /hell monster/i.test(t)) && Math.random() < 0.4) {
      const n = d(Math.ceil(cr / 4) + 1);
      for (let i = 0; i < n; i++) out.items.push({ name: 'Soul coin', note: 'infernal currency — a trapped soul whispers inside', cp: 2500 });
    }
    // trinkets, gems, magic
    if (carries && Math.random() < 0.5) out.items.push({ name: pick(TRINKETS), note: 'trinket', cp: d(25) * 100 });
    if (cr >= 3 && Math.random() < 0.3) out.items.push(gem(cr));
    if (Math.random() < magicChance(cr)) { const it = magicItem(rarityFor(cr)); if (it) out.items.push(it); }
    if (m.boss) { const it = magicItem(rarityFor(Math.max(cr, 11))); if (it) out.items.push(it); out.cp += cp * 2; }
    return out;
  }

  function rollAll(rows, hoard) {
    const pool = { cp: 0, items: [] };
    let maxCr = 0;
    rows.forEach(({ m, n }) => {
      maxCr = Math.max(maxCr, crNum(m.cr));
      for (let i = 0; i < n; i++) { const l = lootFor(m); pool.cp += l.cp; l.items.forEach(x => pool.items.push({ ...x, from: m.name })); }
    });
    if (hoard) { // dungeon / lair treasure pile
      pool.cp += pool.cp * 4 + dice(4, 6) * 100 * Math.max(1, Math.round(maxCr));
      for (let i = 0, k = d(4); i < k; i++) { const it = magicItem(rarityFor(maxCr)); if (it) pool.items.push({ ...it, from: 'the hoard' }); }
      for (let i = 0, k = d(6); i < k; i++) pool.items.push({ ...gem(maxCr), from: 'the hoard' });
      const art = ART.filter(a => a[0] <= 250 + maxCr * 150);
      for (let i = 0, k = d(3); i < k; i++) { const a = pick(art); pool.items.push({ name: a[1], note: 'art object', cp: a[0] * 100, from: 'the hoard' }); }
    }
    // how well hidden each thing is: cheap things are found first, valuable ones need a better roll (with some luck mixed in)
    pool.items.forEach(x => { x.hide = (x.cp + 50) * (0.5 + Math.random()); });
    pool.items.sort((a, b) => a.hide - b.hide);
    // nat 20 bonus: something better than anything they'd normally find
    const best = Math.max(0, ...pool.items.filter(x => x.magic).map(x => RAR.indexOf(x.note.split(' ').slice(0, x.note.startsWith('very') ? 2 : 1).join(' '))));
    const r = RAR[Math.min(RAR.length - 1, Math.max(best + 1, RAR.indexOf(rarityFor(maxCr)) + 1))];
    pool.bonus = magicItem(r) || { name: 'A hidden stash', note: 'extra coins', cp: Math.round(pool.cp / 2) + 1000 };
    pool.bonusClue = pick(['a map to a hidden cache nearby', 'a letter naming who sent these creatures', 'a key that opens something in the next room',
      'a secret door behind where the creatures stood', 'a journal page with a clue to your current quest']);
    return pool;
  }

  function found(pool, pct, nat20) {
    const n = pct >= 100 ? pool.items.length : Math.floor(pool.items.length * pct / 100);
    const items = pool.items.slice(0, n);
    if (nat20) items.push({ ...pool.bonus, from: '⭐ natural 20' });
    return { cp: Math.round(pool.cp * pct / 100) + (nat20 && !pool.bonus.magic ? pool.bonus.cp : 0), items };
  }
  function group(items) { // "Soul coin ×3"
    const g = new Map();
    items.forEach(x => { const k = x.name + '|' + x.note; const o = g.get(k) || { ...x, n: 0, total: 0 }; o.n++; o.total += x.cp; g.set(k, o); });
    return [...g.values()];
  }
  const itemsText = items => group(items).map(x => `${x.n > 1 ? x.n + '× ' : ''}${x.name}${x.cp ? ` (${gpText(x.total)})` : ''}`).join(', ') || '—';
  const worth = f => f.cp + f.items.reduce((s, x) => s + x.cp, 0);

  // ---------- the window ----------
  let cfg = null, rows = [], hoard = false, pool = null, roll = '', nat20 = false;
  function open(prefill, opts) {
    if (!cfg) return;
    rows = (prefill || []).map(r => ({ id: r.id, n: Math.max(1, r.n || 1) }));
    if (!rows.length) rows = [{ id: '', n: 1 }];
    hoard = !!(opts && opts.hoard); pool = null; roll = ''; nat20 = false;
    let m = document.getElementById('lootModal');
    if (!m) { m = document.createElement('div'); m.id = 'lootModal'; m.className = 'modal loot-modal'; document.body.appendChild(m);
      m.onclick = e => { if (e.target === m) close_(); };
      document.addEventListener('keydown', e => { if (e.key === 'Escape' && !m.hidden) close_(); }); }
    m.hidden = false;
    if (rows.every(r => r.id)) doRoll(); else render();
  }
  function close_() { const m = document.getElementById('lootModal'); if (m) m.hidden = true; }
  function doRoll() {
    const mons = cfg.monsters();
    const list = rows.map(r => ({ m: mons.find(x => x.id === r.id), n: r.n })).filter(r => r.m);
    pool = list.length ? rollAll(list, hoard) : null;
    render();
  }
  // redraw a moment later, so a box that is just losing focus isn't pulled out from under the browser
  let pending = false;
  const later = () => { if (pending) return; pending = true; setTimeout(() => { pending = false; render(); }, 0); };
  function render() {
    const m = document.getElementById('lootModal'); if (!m) return;
    const mons = cfg.monsters().slice().sort((a, b) => a.name.localeCompare(b.name));
    const r = parseInt(roll, 10);
    const hasRoll = Number.isFinite(r) || nat20;
    const mine = hasRoll && pool ? found(pool, nat20 ? 100 : pctFor(r), nat20) : null;
    const rowFor = (label, pct, isNat, cls) => { const f = found(pool, pct, isNat);
      return `<tr class="${cls || ''}"><td><b>${label}</b></td><td class="num">${pct}%${isNat ? ' + ⭐' : ''}</td><td class="num">${gpText(f.cp)}</td><td class="small">${esc(itemsText(f.items))}</td><td class="num small">${gpText(worth(f))}</td></tr>`; };
    const hi = i => !hasRoll || nat20 ? '' : (r >= tiers[i].dc && (i === tiers.length - 1 || r < tiers[i + 1].dc) ? 'loot-hi' : '');
    m.innerHTML = `<div class="panel modal-card loot-card">
      <div class="row" style="align-items:center"><h2 style="margin:0">💰 Loot roller</h2><button class="btn small" id="lootClose" style="flex:0" aria-label="Close">✕</button></div>
      <p class="small muted" style="margin:6px 0 10px">Choose what the party defeated and how many. The players' <b>Investigation</b> roll decides how much of the loot they find.</p>
      <div class="stack" id="lootRows">${rows.map((x, i) => `<div class="loot-row">
          <select data-lm="${i}"><option value="">— choose a creature —</option>${mons.map(mm => `<option value="${esc(mm.id)}" ${mm.id === x.id ? 'selected' : ''}>${esc(mm.name)} (CR ${esc(mm.cr)})</option>`).join('')}</select>
          <input type="number" min="1" max="99" value="${x.n}" data-ln="${i}" aria-label="How many">
          <button class="btn small" data-lx="${i}" title="Remove">✕</button></div>`).join('')}</div>
      <div class="loot-opts">
        <button class="btn small" id="lootAdd">+ Add another kind</button>
        <label class="check"><input type="checkbox" id="lootHoard" ${hoard ? 'checked' : ''}> 🏰 Dungeon / lair hoard (a treasure pile on top)</label>
        <button class="btn primary" id="lootRoll">🎲 ${pool ? 'Roll again' : 'Roll loot'}</button>
      </div>
      ${pool ? `
        <div class="loot-total small">Everything there is to find: <b>${gpText(worth({ cp: pool.cp, items: pool.items }))}</b> — ${gpText(pool.cp)} in coins and ${pool.items.length} item${pool.items.length === 1 ? '' : 's'}.</div>
        <div class="loot-roll">
          <label for="lootDc">🔍 Their Investigation roll</label>
          <input type="number" id="lootDc" value="${esc(roll)}" placeholder="e.g. 17">
          <label class="check"><input type="checkbox" id="lootNat" ${nat20 ? 'checked' : ''}> ⭐ Natural 20</label>
        </div>
        ${mine ? `<div class="panel loot-found"><b>${nat20 ? '⭐ Natural 20 — they find everything, plus something extra!' : `They rolled ${r}: they find ${pctFor(r)}% of the loot.`}</b>
          <div style="margin-top:6px">💰 <b>${gpText(mine.cp)}</b> in coins</div>
          <ul class="small">${group(mine.items).map(x => `<li>${x.n > 1 ? x.n + '× ' : ''}<b>${esc(x.name)}</b> <span class="muted">(${esc(x.note)}${x.cp ? ' · ' + gpText(x.total) : ''}${x.from ? ' · from ' + esc(x.from) : ''})</span></li>`).join('') || '<li class="muted">No items — just coins.</li>'}</ul>
          ${nat20 ? `<div class="small">🗝 Also: <b>${esc(pool.bonusClue)}</b>.</div>` : ''}
          <button class="btn small" id="lootCopy" style="margin-top:6px">📋 Copy for the players</button></div>` : ''}
        <div class="table-wrap"><table class="loot-table"><thead><tr><th>Investigation</th><th class="num">Found</th><th class="num">Coins</th><th>Items</th><th class="num">Worth</th></tr></thead><tbody>
          <tr class="${hasRoll && !nat20 && r < tiers[0].dc ? 'loot-hi' : ''}"><td><b>below ${tiers[0].dc}</b></td><td class="num">0%</td><td class="num">—</td><td class="small muted">They find nothing.</td><td class="num small">0 gp</td></tr>
          ${tiers.map((t, i) => rowFor(`DC ${t.dc}${i < tiers.length - 1 ? '–' + (tiers[i + 1].dc - 1) : '+'}`, t.pct, false, hi(i))).join('')}
          ${rowFor('⭐ Natural 20', 100, true, nat20 ? 'loot-hi' : '')}
        </tbody></table></div>
        <details class="small" style="margin-top:8px"><summary>⚙️ Change the percentages</summary>
          <div class="loot-tiers">${tiers.map((t, i) => `<label>DC <input type="number" data-tdc="${i}" value="${t.dc}"></label><label><input type="number" data-tp="${i}" value="${t.pct}" min="0" max="100"> %</label>`).join('')}</div>
          <button class="btn small" id="lootTierReset">↺ Back to normal</button></details>` : '<p class="muted small" style="margin-top:12px">Choose at least one creature, then press 🎲 Roll loot.</p>'}
    </div>`;
    const $ = s => m.querySelector(s);
    $('#lootClose').onclick = close_;
    m.querySelectorAll('[data-lm]').forEach(s => s.onchange = () => { rows[+s.dataset.lm].id = s.value; pool = null; later(); });
    m.querySelectorAll('[data-ln]').forEach(s => s.onchange = () => { rows[+s.dataset.ln].n = Math.max(1, Math.min(99, parseInt(s.value, 10) || 1)); pool = null; later(); });
    m.querySelectorAll('[data-lx]').forEach(b => b.onclick = () => { rows.splice(+b.dataset.lx, 1); if (!rows.length) rows.push({ id: '', n: 1 }); pool = null; render(); });
    $('#lootAdd').onclick = () => { rows.push({ id: '', n: 1 }); render(); };
    $('#lootHoard').onchange = e => { hoard = e.target.checked; if (pool) doRoll(); };
    $('#lootRoll').onclick = doRoll;
    const dc = $('#lootDc'); if (dc) dc.oninput = () => { roll = dc.value; const p = dc.selectionStart; render(); const j = $('#lootDc'); j.focus(); try { j.setSelectionRange(p, p); } catch (e) { /* number inputs */ } };
    const nt = $('#lootNat'); if (nt) nt.onchange = () => { nat20 = nt.checked; render(); };
    const cp = $('#lootCopy'); if (cp) cp.onclick = () => {
      const txt = `You find ${gpText(mine.cp)}${mine.items.length ? ' and: ' + group(mine.items).map(x => `${x.n > 1 ? x.n + '× ' : ''}${x.name}`).join(', ') : ''}.${nat20 ? ' Also: ' + pool.bonusClue + '.' : ''}`;
      (navigator.clipboard ? navigator.clipboard.writeText(txt) : Promise.reject()).then(() => window.toast && window.toast('📋 Copied!'), () => prompt('Copy this:', txt));
    };
    m.querySelectorAll('[data-tdc],[data-tp]').forEach(inp => inp.onchange = () => {
      const i = +(inp.dataset.tdc ?? inp.dataset.tp), v = Math.max(0, parseInt(inp.value, 10) || 0);
      tiers = tiers.map((t, k) => k === i ? { ...t, [inp.dataset.tdc !== undefined ? 'dc' : 'pct']: inp.dataset.tp !== undefined ? Math.min(100, v) : v } : t);
      saveTiers(); later();
    });
    const tr = $('#lootTierReset'); if (tr) tr.onclick = () => { tiers = DEFAULT_TIERS; saveTiers(); render(); };
  }

  window.Loot = { init: c => { cfg = c; }, open, _roll: rollAll, _found: found, _tiers: () => tiers };
})();
