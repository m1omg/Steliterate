// Browser check: the map's buttons say what the map shows (29 Dec, found in the playtest's own
// screenshots). A system lost while we looked into it sent the map back to the galaxy, as it should,
// but the buttons went on saying "System", "Whole system" and "Pause" stayed on the bar, and the next
// star's panel had no "Look inside" until Galaxy was pressed. Now the engine says what it shows
// (EngineEvents.onView); a star the galaxy has lost cannot be looked into from anywhere; and a system
// asked for and taken back at once (System, then Galaxy) is not entered after all.
const { check, start, finish, run } = require('../lib.cjs');

/** What the map shows, and what the buttons and the panel say of it. */
const at = (page) =>
  page.evaluate(() => {
    const e = window.__stel.engine();
    const btn = (l) => document.querySelector(`.viewswitch [aria-label="${l}"]`);
    return {
      map: e.view,
      inside: e.view === 'system' ? window.__stel.state().systems[e.system.systemId]?.name : null,
      lit: [...document.querySelectorAll('.viewswitch .btn.primary')].map((b) => b.getAttribute('aria-label')).join(' '),
      whole: !!btn('See the whole system'),
      system: !btn('System').disabled,
      panel: document.querySelector('.drawer h2')?.textContent ?? '',
      look: !!document.querySelector('.drawer .enter-system'),
    };
  });
const press = (page, label) => page.evaluate((l) => document.querySelector(`.viewswitch [aria-label="${l}"]`).click(), label);
/** Until the view has faded over to it (by the clock, however few frames a second are drawn), or a while has passed. */
const settles = async (page, view) => {
  await page.waitForFunction((v) => window.__stel.engine().view === v, view, { timeout: 15000 }).catch(() => {});
  await page.waitForTimeout(500);
  return at(page);
};
const say = (a) => `the map ${a.inside ? `inside ${a.inside}` : a.map}, lit: ${a.lit}, whole system ${a.whole ? 'offered' : 'not offered'}`;

run(async () => {
  const ck = await start('lost-star');
  const { page } = ck;
  const ids = await page.evaluate(() => {
    window.__stel.newGame({ seed: 1000, protonFate: 'decays' });
    const s = window.__stel.state();
    const some = Object.values(s.systems).filter((x) => x.id !== s.civ.homeSystemId && !x.special && !x.gone && x.bodies.length > 2).slice(0, 3);
    for (const x of some) s.civ.known[x.id] = 2;
    window.__stel.refresh();
    return some.map((x) => x.id);
  });
  await page.waitForTimeout(500);
  const select = async (id) => {
    await page.evaluate((i) => window.__stel.select('system', i), id);
    await page.waitForTimeout(300);
  };
  await select(ids[0]);
  await press(page, 'System');
  const inside = await settles(page, 'system');
  check(inside.map === 'system' && inside.lit === 'System' && inside.whole, `looking into a system: ${say(inside)}`);

  // the turn takes it (the galaxy evaporates, a supernova: whatever the way, the store hands the engine a state without it)
  await page.evaluate((i) => { window.__stel.state().systems[i].gone = true; window.__stel.refresh(); }, ids[0]);
  const lost = await settles(page, 'galaxy');
  check(lost.map === 'galaxy' && lost.lit === 'Galaxy' && !lost.whole, `it is lost: ${say(lost)}`);
  check(!lost.look && !lost.system, `its own panel (${lost.panel}) offers no way in, nor does System (${lost.look || lost.system ? 'offered' : 'greyed'})`);
  await ck.shot('lost.png');
  await select(ids[1]);
  const next = await at(page);
  check(next.look && next.system, `the next star’s panel (${next.panel}) has ${next.look ? '“Look inside”' : 'no “Look inside”'}`);

  // inside another, something names the lost one (a battle’s report does): the galaxy, not an empty system
  await press(page, 'System');
  await settles(page, 'system');
  await page.evaluate((i) => window.__stel.engine().showSystem(i), ids[0]);
  const named = await settles(page, 'galaxy');
  check(named.map === 'galaxy' && named.lit === 'Galaxy', `sent to the lost star from inside another: ${say(named)}`);

  // System, then Galaxy before the view has faded over (in one go: a frame between them would be enough to enter)
  await press(page, 'Galaxy');
  await settles(page, 'galaxy');
  await select(ids[2]);
  await page.evaluate(() => { for (const l of ['System', 'Galaxy']) document.querySelector(`.viewswitch [aria-label="${l}"]`).click(); });
  await page.waitForTimeout(1500);
  const back = await at(page);
  check(back.map === 'galaxy' && back.lit === 'Galaxy', `System, then Galaxy at once: ${say(back)}`);
  // and both ways again, each let finish
  await press(page, 'System');
  const into = await settles(page, 'system');
  await press(page, 'Galaxy');
  const out = await settles(page, 'galaxy');
  check(into.map === 'system' && into.lit === 'System' && out.map === 'galaxy' && out.lit === 'Galaxy', `in and out as ever: ${say(into)}; ${say(out)}`);
  await finish('LOST STAR', ck);
});
