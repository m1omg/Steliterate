// Browser check: the HUD's parts keep clear of each other in every window (29 Dec, src/ui/hud/fit.ts).
// Laid out for a wide screen, they ran under each other in a narrower one: a side panel hid the end of
// the resource bar on a laptop, and on a tablet the view buttons lay over End Turn and the Record, the
// bar's second row under the rail, and the names of the ages over one another. At eleven sizes, from a
// big screen to a small tablet held upright and a page zoomed to 200%, and at the interface's biggest
// size, in the galaxy and inside a system, with a panel open or none, at the start and in the Dark Era
// with everything the bar can hold: nothing lies over anything else, every number can be seen, every
// button takes its own press, and the rail stays put as a panel opens. What asks something over the map
// (a prompt, the guide, the banner for a destination) and the messages keep clear of all that and of each
// other: a ship's prompt lay over the banner of the destination it had just asked for. The thermal view's
// key shows wherever the view buttons are small tiles, on a phone too (hung outside their panel, it was
// clipped away).
const { check, start, finish, run } = require('../lib.cjs');

/** [name, width, height, interface size] */
const SIZES = [
  ['a big screen', 1920, 1080, 1],
  ['a 1440×900 laptop', 1440, 900, 1],
  ['a small laptop', 1366, 650, 1],
  ['1280×720', 1280, 720, 1],
  ['a tablet sideways', 1180, 820, 1],
  ['a small tablet sideways', 1024, 768, 1],
  ['a page at 200%', 960, 540, 1],
  ['a short window at 200%', 960, 460, 1],
  ['a tablet upright', 820, 1180, 1],
  ['a small tablet upright', 768, 1024, 1],
  ['the narrowest PC layout', 761, 900, 1],
  ['1440×900, interface Huge', 1440, 900, 1.4],
];

/** What lies over what, what cannot be seen or pressed, and where the rail is. */
const look = (page) =>
  page.evaluate(() => {
    const shown = (e) => !!e && e.getClientRects().length > 0 && getComputedStyle(e).visibility !== 'hidden';
    const over = [];
    const parts = ['.resources', '.rail', '.drawer', '.turnbox .pace', '.endturn', '.todo', '.viewswitch', '.thermal-key', '.bl-head', '.forecast-list', '.feed'];
    const rs = parts.map((s) => [s, document.querySelector(s)]).filter(([, e]) => shown(e)).map(([s, e]) => [s, e.getBoundingClientRect()]);
    for (let i = 0; i < rs.length; i++)
      for (let j = i + 1; j < rs.length; j++) {
        const [a, x] = rs[i];
        const [b, y] = rs[j];
        const w = Math.min(x.right, y.right) - Math.max(x.left, y.left);
        const h = Math.min(x.bottom, y.bottom) - Math.max(x.top, y.top);
        if (w > 1 && h > 1) over.push(`${a} and ${b} by ${Math.round(w)}×${Math.round(h)}`);
      }
    for (const [s, r] of rs) if (r.left < -0.5 || r.right > innerWidth + 0.5 || r.bottom > innerHeight + 0.5) over.push(`${s} runs off the window`);
    // (each thing at three points along its middle)
    const hidden = [];
    const seen = (e, name) => {
      const r = e.getBoundingClientRect();
      for (const x of [r.left + 3, r.left + r.width / 2, r.right - 3]) {
        const at = document.elementFromPoint(x, r.top + r.height / 2);
        if (!at || !(e.contains(at) || at.contains(e)) || at === document.body || at === document.documentElement) return hidden.push(name);
      }
    };
    for (const e of document.querySelectorAll('.resources .res .v, .resources .res .mono')) if (shown(e)) seen(e, `the ${e.textContent} of the top bar`);
    for (const e of document.querySelectorAll('.viewswitch > .btn')) seen(e, `the ${e.getAttribute('aria-label') || e.textContent.trim()} button`);
    for (const e of document.querySelectorAll('.pace-opt, .endturn')) if (shown(e)) seen(e, `the ${e.textContent.trim()} button`);
    const keys = [...document.querySelectorAll('.thermal-legend')];
    const key = keys.find(shown);
    if (key) seen(key.querySelector('.tl-bar'), 'the key of the thermal view');
    // the names of the ages, those not wrapped out of sight
    const names = [...document.querySelectorAll('.ruler .eyebrow')].filter(shown).flatMap((e) => {
      const box = e.getBoundingClientRect();
      const words = e.children.length ? [...e.children] : [e];
      const range = document.createRange();
      return words.map((w) => { range.selectNodeContents(w); return [w.textContent.trim(), range.getBoundingClientRect()]; }).filter(([, r]) => r.top < box.bottom - 2 && r.width > 0);
    });
    const run = [];
    for (let i = 0; i < names.length; i++) for (let j = i + 1; j < names.length; j++) if (Math.min(names[i][1].right, names[j][1].right) - Math.max(names[i][1].left, names[j][1].left) > 1) run.push(`${names[i][0]} and ${names[j][0]}`);
    return { over, hidden, run, ages: names.map(([t]) => t).join(' '), rail: Math.round(document.querySelector('.rail').getBoundingClientRect().top), key: keys.length ? !!key : null };
  });

run(async () => {
  const ck = await start('hud-fit');
  const { page } = ck;
  const wait = (ms = 220) => page.waitForTimeout(ms);
  const begin = () =>
    page.evaluate(() => {
      window.__stel.newGame({ seed: 1000, protonFate: 'decays' });
      window.__stel.endTurns(30);
      window.__stel.engine().stop(); // (the HUD alone: the map would only slow the software renderer)
    });
  await begin();
  /** The interface at this size, as Settings keeps it, and the game begun again. */
  const size = async (ui) => {
    await page.evaluate((u) => localStorage.setItem('steliterate2.settings', JSON.stringify({ ...JSON.parse(localStorage.getItem('steliterate2.settings') || '{}'), uiScale: u })), ui);
    await page.reload();
    await page.waitForFunction(() => window.__stel);
    await begin();
  };

  /** One state of the game at one size: the galaxy and the system view, no panel, then our capital's. */
  const at = async (name, when) => {
    const bad = [];
    const rails = new Set();
    let ages = '';
    const see = async (what) => {
      await wait();
      const r = await look(page);
      rails.add(r.rail);
      ages = r.ages;
      for (const x of [...r.over, ...r.hidden.map((h) => `${h} is covered`), ...r.run.map((n) => `the names ${n} run together`), ...(r.key === false ? ['the thermal view has no key'] : [])]) bad.push(`${what}: ${x}`);
    };
    const views = (l) => page.evaluate((lab) => document.querySelector(`.viewswitch [aria-label="${lab}"]`).click(), l);
    await views('Galaxy');
    await page.evaluate(() => document.querySelector('.drawer-close')?.click());
    await see('the galaxy');
    await page.evaluate(() => { const st = window.__stel; const s = st.state(); st.select('body', s.colonies[s.civ.capitalId].bodyId); });
    await see('the galaxy with a panel');
    await views('System');
    await see('a system with a panel');
    await page.keyboard.press('v');
    await page.keyboard.press('v');
    await see('a system in the thermal view');
    await page.keyboard.press('v');
    const few = [...new Set(bad)];
    check(few.length === 0, `${name}, ${when}: nothing covered or cut${few.length ? ` (${few.length}: ${few.slice(0, 4).join('; ')}${few.length > 4 ? '; …' : ''})` : `; the ages: ${ages}`}`);
    check(rails.size === 1, `${name}, ${when}: the rail stays put as a panel opens (${[...rails].join(', ')} px down)`);
  };

  for (const [name, w, h, ui] of SIZES) {
    await page.setViewportSize({ width: w, height: h });
    if (ui !== 1) await size(ui);
    // the start of a game, something waiting, the longest research name
    await page.evaluate(() => {
      const s = window.__stel.state();
      s.era = 'dusk';
      Object.assign(s.civ, { energy: 1450.6, matter: 2380, accord: 142, taint: 0, researching: 'magnetospherics' });
      s.civ.pending.length = 0;
      window.__stel.refresh();
    });
    await at(name, 'early');
    // the Dark Era: long numbers, Continuity and Taint on the bar as well
    await page.evaluate(() => {
      const s = window.__stel.state();
      window.__kept = { eta: s.eta, years: s.years };
      s.era = 'dark';
      s.eta = 1099;
      s.years = Infinity;
      Object.assign(s.civ, { energy: 1234567.8, matter: 987654, accord: 4321, taint: 45, continuity: 71 });
      window.__stel.refresh();
    });
    await at(name, 'late');
    await ck.shot(`${w}x${h}${ui === 1 ? '' : '-huge'}.png`);
    await page.evaluate(() => Object.assign(window.__stel.state(), window.__kept));
  }

  // what asks something over the map keeps to it, one at a time where two have no room side by side, and
  // the messages come up clear of every button
  const panel = (on) => page.evaluate((on) => { const st = window.__stel; const s = st.state(); if (on) st.select('body', s.colonies[s.civ.capitalId].bodyId); else document.querySelector('.drawer-close')?.click(); }, on);
  /** Which of these can be seen, and what each lies over. */
  const apart = (pg, sels, others) =>
    pg.evaluate(([sels, others]) => {
      const seen = (q) => [...document.querySelectorAll(q)].filter((e) => e.getClientRects().length > 0 && getComputedStyle(e).visibility !== 'hidden');
      const there = sels.filter((q) => seen(q).length);
      const over = [];
      const all = [...sels, ...others];
      for (const q of there)
        for (const e of seen(q))
          for (const o of all)
            for (const x of seen(o)) {
              if (x === e || (sels.includes(o) && sels.indexOf(o) <= sels.indexOf(q))) continue;
              const [a, b] = [e.getBoundingClientRect(), x.getBoundingClientRect()];
              if (Math.min(a.right, b.right) - Math.max(a.left, b.left) > 1 && Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top) > 1) over.push(`${q} over ${o}`);
            }
      return { there, over: [...new Set(over)] };
    }, [sels, others]);
  const FIXED = ['.drawer', '.rail', '.resources', '.bl-head', '.forecast-list', '.feed', '.turnbox', '.viewswitch'];
  /** At every size, with a panel and without: `must` can be seen, and nothing in `sels` lies over anything. */
  const everywhere = async (what, sels, must, before) => {
    const bad = [];
    let both = 0;
    for (const [, w, h] of SIZES.slice(0, -1)) {
      await page.setViewportSize({ width: w, height: h });
      for (const on of [false, true]) {
        await panel(on);
        if (before) await before();
        await wait();
        const r = await apart(page, sels, FIXED);
        const at = `${w}×${h}${on ? ' with a panel' : ''}`;
        if (must.some((q) => !r.there.includes(q))) bad.push(`${at}: ${must.filter((q) => !r.there.includes(q)).join(', ')} not there`);
        if (r.there.length === sels.length) both++;
        for (const o of r.over) bad.push(`${at}: ${o}`);
        if ((w === 1024 || w === 768) && on) await ck.shot(`${what.replace(/[^a-z]+/g, '-')}-${w}.png`);
      }
    }
    check(!bad.length, `${what}: clear of everything at every size${bad.length ? ` (${bad.length}: ${bad.slice(0, 5).join('; ')}${bad.length > 5 ? '; …' : ''})` : ''}`);
    return both;
  };
  await page.setViewportSize({ width: 1400, height: 900 });
  await size(1);
  await page.evaluate(() => {
    const s = window.__stel.state();
    s.civ.researching = 'fusion_drives';
    s.civ.techs = s.civ.techs.filter((t) => t !== 'fusion_drives');
    s.civ.research.fusion_drives = 1e6;
    s.civ.flags.insight_bank = 0;
    s.civ.flags.tut = 1;
    window.__stel.refresh();
  });
  for (let i = 0; i < 3 && !(await page.$('.research-prompt:not(.ship-prompt)')); i++) {
    await page.evaluate(() => document.querySelector('.endturn').click());
    await page.waitForSelector('.research-prompt:not(.ship-prompt)', { timeout: 12000, state: 'attached' }).catch(() => {});
  }
  await page.evaluate(() => { const s = window.__stel.state(); s.civ.pending.length = 0; s.civ.flags.tut = 1; window.__stel.refresh(); });
  const sideBySide = await everywhere('the research prompt, with the guide on', ['.research-prompt', '.tutorial'], ['.research-prompt']);
  check(sideBySide >= 2 && sideBySide < 2 * (SIZES.length - 1), `the guide stays beside it where there is room, and waits where there is none (beside it in ${sideBySide} of ${2 * (SIZES.length - 1)})`);
  await page.evaluate(() => document.querySelector('.research-prompt [aria-label="Close"]').click());
  await page.evaluate(() => { const s = window.__stel.state(); s.civ.researching = 'magnetospherics'; for (const f of Object.values(s.fleets)) if (f.owner === s.player && f.at) { f.order = 'hold'; f.auto = undefined; } window.__stel.refresh(); });
  await everywhere('the guide', ['.tutorial'], ['.tutorial']);
  // (long ones, three at once; one at a time in the two short windows, which have no room for more)
  let n = 0;
  const say = () => page.evaluate((n) => { for (const t of document.querySelectorAll('.toast')) t.click(); for (let i = 0; i < (innerHeight < 600 ? 1 : 3); i++) window.__stel.notify(`Survey complete: Haeesaeio-${n}${i}, 5 worlds, and 1 more system seen from there on the way.`, 'bad'); }, n++);
  await everywhere('the messages', ['.toast'], ['.toast'], say);

  // Choose on map, from the ship's own prompt: the prompt and the guide step aside for the map and the banner
  await page.setViewportSize({ width: 1400, height: 900 });
  await panel(false);
  await page.evaluate(() => { const s = window.__stel.state(); for (const f of Object.values(s.fleets)) if (f.owner === s.player && f.at) { f.order = 'idle'; f.auto = undefined; } window.__stel.refresh(); });
  await wait();
  await page.evaluate(() => [...document.querySelectorAll('.todo-chip')].find((b) => /ships? idle/.test(b.textContent))?.click());
  await wait(400);
  const asked = await apart(page, ['.ship-prompt'], []);
  await page.evaluate(() => [...document.querySelectorAll('.ship-prompt button')].find((b) => /Choose on map/.test(b.textContent))?.click());
  await wait(400);
  const bad = [];
  for (const [, w, h] of SIZES.slice(0, -1)) {
    await page.setViewportSize({ width: w, height: h });
    await wait();
    const r = await apart(page, ['.targeting', '.ship-prompt', '.tutorial'], FIXED);
    if (r.there.join() !== '.targeting' || r.over.length) bad.push(`${w}×${h}: ${r.there.join(', ')}${r.over.length ? `; ${r.over.join(', ')}` : ''}`);
    if (w === 1024) await ck.shot('banner-1024.png');
  }
  await page.keyboard.press('Escape');
  await wait();
  const again = await apart(page, ['.targeting', '.ship-prompt'], []);
  check(asked.there.length === 1 && !bad.length && again.there.join() === '.ship-prompt', `a destination chosen on the map from a ship's prompt: only the banner is over the map, at every size, and the prompt is back if it is cancelled${asked.there.length ? '' : ' (no prompt to begin with)'}${bad.length ? ` (${bad.slice(0, 4).join('; ')})` : ''}${again.there.join() === '.ship-prompt' ? '' : ` (after: ${again.there.join(', ') || 'nothing'})`}`);

  // a window made as narrow as a phone and wide again: the PC layout is back as it was
  await page.setViewportSize({ width: 600, height: 900 });
  await wait(500);
  const narrow = await page.evaluate(() => ({ cls: document.documentElement.className, row: getComputedStyle(document.querySelector('.rail')).flexDirection }));
  await page.setViewportSize({ width: 1180, height: 820 });
  await wait(500);
  const back = await look(page);
  check(!/bar-|vs-tiles/.test(narrow.cls) && narrow.row === 'row' && !back.over.length && !back.hidden.length, `a window made narrow and wide again: the phone layout as it is, then the PC's${back.over.length || back.hidden.length ? ` (${[...back.over, ...back.hidden].slice(0, 3).join('; ')})` : ''}`);

  // a phone, upright and held sideways: the thermal view's key is there, clear of the chips and the buttons
  for (const [name, w, h] of [['a phone upright', 390, 844], ['a narrow phone', 320, 640], ['a phone sideways', 844, 390]]) {
    const phone = await ck.phone(w, h);
    await phone.evaluate(() => { window.__stel.newGame({ seed: 1000 }); window.__stel.engine().stop(); });
    await phone.keyboard.press('v');
    await phone.keyboard.press('v');
    await phone.waitForTimeout(400);
    const r = await look(phone);
    check(r.key === true && !r.hidden.length && !r.over.length, `${name}: the thermal view's key shows, clear of everything${r.over.length || r.hidden.length ? ` (${[...r.over, ...r.hidden].join('; ')})` : ''}`);
    await phone.screenshot({ path: `${ck.out}/thermal-${w}.png` });
    if (w === 390) {
      // the guide waits for a prompt here too
      await phone.evaluate(() => { const s = window.__stel.state(); s.civ.flags.tut = 1; s.civ.researching = 'fusion_drives'; s.civ.techs = s.civ.techs.filter((t) => t !== 'fusion_drives'); s.civ.research.fusion_drives = 1e6; window.__stel.refresh(); });
      await phone.waitForTimeout(300);
      const alone = await apart(phone, ['.research-prompt', '.tutorial'], []);
      await phone.evaluate(() => document.querySelector('.endturn').click());
      await phone.waitForSelector('.research-prompt', { timeout: 12000, state: 'attached' }).catch(() => {});
      await phone.evaluate(() => { const s = window.__stel.state(); s.civ.pending.length = 0; s.civ.flags.tut = 1; window.__stel.refresh(); });
      await phone.waitForTimeout(400);
      const two = await apart(phone, ['.research-prompt', '.tutorial'], []);
      check(alone.there.join() === '.tutorial' && two.there.join() === '.research-prompt', `${name}: the guide waits while a prompt asks something (${alone.there.join(', ')}, then ${two.there.join(', ')})`);
    }
    await phone.context().close();
  }

  await finish('HUD FIT', ck);
});
