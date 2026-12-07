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
  const TRINKETS = ['a tarnished locket with a portrait inside', 'a letter in a language nobody in the party reads', 'a scrap of a map', 'a silver ring with a crest',
    'a lucky dice that always rolls 6 (or does it?)', 'a key to an unknown door', 'a small diary with the last page torn out', 'a bag of strange black salt',
    'a tooth on a string', 'an unsigned contract', 'a holy symbol of a forgotten god', 'a music box that plays a sad song', 'a wanted poster with a familiar face'];
  const GEMS = [[1, ['rough quartz', 'agate', 'hematite']], [5, ['azurite', 'obsidian', 'tiger eye']], [10, ['bloodstone', 'carnelian', 'moonstone']],
    [50, ['amber', 'garnet', 'jade', 'pearl']], [100, ['black pearl', 'topaz']], [500, ['emerald', 'fire opal']]];
  const ART = [[2, 'a pewter cup'], [3, 'a carved bone statuette'], [5, 'a silver ewer'], [10, 'a brass candlestick with gems of glass'], [25, 'a gold ring set with a bloodstone'],
    [75, 'a silver chalice set with moonstones'], [250, 'an obsidian statuette with gold inlay']];
  const RAR = ['common', 'uncommon', 'rare', 'very rare', 'legendary'];
  const rarityFor = cr => cr <= 4 ? (Math.random() < 0.7 ? 'common' : 'uncommon') : cr <= 10 ? (Math.random() < 0.6 ? 'uncommon' : 'rare')
    : cr <= 16 ? (Math.random() < 0.6 ? 'rare' : 'very rare') : (Math.random() < 0.7 ? 'very rare' : 'legendary');
  const magicChance = cr => cr <= 4 ? 0.02 : cr <= 10 ? 0.06 : cr <= 16 ? 0.12 : 0.2;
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
  // ---------- one creature ----------
  // Frindeval money is scarce: a peasant earns about 1 gp a MONTH. So coins are mostly copper and silver,
  // and only creatures that would carry a purse have any. Wolves, slimy demons, oozes etc. drop materials instead.
  const matPrice = it => { const p = window.Market && window.Market.priceNow ? window.Market.priceNow(it.id) : null; return Math.max(1, Math.round(p || it.base)); };
  function lootFor(m) {
    const cr = crNum(m.cr), type = String(m.type || '').toLowerCase(), int = (m.abil || [])[3] || 10;
    const out = { cp: 0, items: [] };
    const carries = /humanoid/.test(type) || (int >= 8 && !/beast|plant|ooze|swarm|construct|elemental/.test(type));
    // coins (in copper: 10 cp = 1 sp, 100 cp = 1 gp)
    let cp;
    if (cr < 1) cp = d(6) - 1;                 // 0–5 cp
    else if (cr <= 2) cp = d(6) + d(4) * 10;   // a few silver
    else if (cr <= 4) cp = dice(2, 6) * 10;    // 2–12 sp
    else if (cr <= 8) cp = dice(3, 6) * 10 + d(2) * 100;
    else if (cr <= 12) cp = dice(2, 4) * 100;  // 2–8 gp
    else if (cr <= 16) cp = dice(3, 6) * 100;
    else cp = dice(5, 6) * 100;
    if (carries) out.cp += cp;
    // materials (instead of gold for beasts and mindless monsters, on top of it for the rest)
    const drops = window.MATERIALS ? window.MATERIALS.dropsFor(m) : [];
    // a body gives only a few useful things: 1 kind under CR 5, 2 kinds up to CR 10, 3 above
    const cap = cr < 5 ? 1 : cr <= 10 ? 2 : 3;
    let taken = 0;
    drops.slice().sort(() => Math.random() - 0.5).forEach(it => {
      if (taken >= cap || Math.random() >= it.drop.chance) return;
      taken++;
      const [lo, hi] = it.drop.qty, n = lo + Math.floor(Math.random() * (hi - lo + 1)) + (/large|huge|gargantuan/i.test(m.size || '') && hi > 1 ? 1 : 0);
      const uses = window.MATERIALS.usesOf(it.id).sort((x, y) => !!x.poison - !!y.poison).map(r => r.name);
      for (let i = 0; i < n; i++) out.items.push({ name: it.name, note: `material${uses.length ? ' — for ' + uses.slice(0, 3).join(', ') : ''} · harvest with Survival or Medicine`, cp: matPrice(it), mat: it.id });
    });
    if (!drops.length && !carries) out.items.push({ name: 'Trophy (head, horn or claw)', note: 'a collector might pay for it', cp: Math.max(5, Math.round((1 + cr) * 20)) });
    // trinkets, gems, magic (all rare)
    if (carries && Math.random() < 0.35) out.items.push({ name: pick(TRINKETS), note: 'trinket', cp: d(6) * 10 });
    // a vial of poison (assassins, cultists, devils…) — Hell creatures carry Hell poisons
    if (carries && window.POISONS && Math.random() < 0.06) {
      const hell = (m.tags || []).some(t => /hell monster/i.test(t));
      const list = window.POISONS.forLoot(cr).filter(p => (p.poison.family === 'infernal') === hell);
      if (list.length) { const p = pick(list); out.items.push({ name: 'Vial of ' + p.name, note: `poison (DC ${p.poison.dc}${p.poison.perm ? ', ☠ permanent' : ''}) — ${p.poison.fail}`, cp: matPrice(p), mat: p.id }); }
    }
    if (carries && cr >= 3 && Math.random() < 0.12) out.items.push(gem(cr));
    if (carries && Math.random() < magicChance(cr)) { const it = magicItem(rarityFor(cr)); if (it) out.items.push(it); } // wolves and slimes don't carry magic items
    if (m.boss) { const it = magicItem(rarityFor(Math.max(cr, 11))); if (it) out.items.push(it); out.cp += cp * 3; }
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
      pool.cp += pool.cp * 2 + dice(2, 6) * 10 * Math.max(1, Math.round(maxCr));
      for (let i = 0, k = d(2); i < k; i++) { const it = magicItem(rarityFor(maxCr)); if (it) pool.items.push({ ...it, from: 'the hoard' }); }
      for (let i = 0, k = d(4); i < k; i++) pool.items.push({ ...gem(maxCr), from: 'the hoard' });
      const art = ART.filter(a => a[0] <= 5 + maxCr * 15);
      for (let i = 0, k = d(3); i < k; i++) { const a = pick(art); pool.items.push({ name: a[1], note: 'art object', cp: a[0] * 100, from: 'the hoard' }); }
    }
    // how well hidden each thing is: cheap things are found first, valuable ones need a better roll (with some luck mixed in)
    pool.items.forEach(x => { x.hide = (x.cp + 50) * (0.5 + Math.random()); });
    pool.items.sort((a, b) => a.hide - b.hide);
    // nat 20 bonus: something better than anything they'd normally find
    // nat 20 bonus: weak fights → a hidden stash or the best material they could drop; strong fights → a magic item
    const mats = rows.flatMap(({ m }) => window.MATERIALS ? window.MATERIALS.dropsFor(m) : []).sort((x, y) => y.base - x.base);
    const stash = { name: 'A hidden stash', note: 'a purse someone hid nearby', cp: Math.max(20, Math.round(pool.cp / 2)) };
    if (maxCr >= 5 && Math.random() < 0.6) pool.bonus = magicItem(rarityFor(maxCr)) || stash;
    else if (mats.length && Math.random() < 0.6) { const it = mats[0]; pool.bonus = { name: it.name, note: 'a perfect, extra-large specimen (worth double)', cp: matPrice(it) * 2, mat: it.id }; }
    else if (maxCr >= 1 && Math.random() < 0.15) pool.bonus = magicItem('common') || stash;
    else pool.bonus = stash;
    pool.bonusClue = pick(['a map to a hidden cache nearby', 'a letter naming who sent these creatures', 'a key that opens something in the next room',
      'a secret door behind where the creatures stood', 'a journal page with a clue to your current quest']);
    return pool;
  }

  function found(pool, pct, nat20) {
    const n = pct >= 100 ? pool.items.length : Math.floor(pool.items.length * pct / 100);
    const items = pool.items.slice(0, n);
    if (nat20 && pool.bonus.name !== 'A hidden stash') items.push({ ...pool.bonus, from: '⭐ natural 20' });
    return { cp: Math.round(pool.cp * pct / 100) + (nat20 && pool.bonus.name === 'A hidden stash' ? pool.bonus.cp : 0), items };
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
          ${nat20 && pool.bonus.name === 'A hidden stash' ? `<div class="small">⭐ Bonus: <b>a hidden stash</b> — ${gpText(pool.bonus.cp)} more in coins (already counted above).</div>` : ''}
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
