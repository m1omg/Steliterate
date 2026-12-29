// Browser check: a panel or a window opens at its top (29 Dec, the player: "Fix all the faults").
// The side panel is one component whatever is chosen, and so are the event dialog and the Systems
// window, and each kept its scroller where the last thing in it had been left: Overview opened as
// far down as the Build list was scrolled, another settlement or star partway down, and the next
// event with its title out of sight. A question about to be answered at one settlement (Really
// begin the Passage? Take it apart?) stood open at the next one too.
//   Now another settlement, star or event opens at its top; Overview and Build are each found where
// they were left; a question asked at one settlement is not asked at another; and the keyboard's
// focus goes on from panel to panel, where it was lost with the one that closed.
const { check, start, finish, run } = require('../lib.cjs');

/** Where the side panel stands: its title, the tab lit, how far down its scroller is and can go. */
const panel = (page) =>
  page.evaluate(() => {
    const b = document.querySelector('.drawer.whole') ?? document.querySelector('.drawer .drawer-body');
    return { title: document.querySelector('.drawer h2')?.textContent ?? '', tab: document.querySelector('.drawer .drawer-head .btn.primary')?.textContent.trim() ?? '', top: Math.round(b.scrollTop), max: Math.round(b.scrollHeight - b.clientHeight) };
  });
const scroll = (page, to) => page.evaluate((n) => { (document.querySelector('.drawer.whole') ?? document.querySelector('.drawer .drawer-body')).scrollTop = n; }, to);
const select = async (page, kind, id) => {
  await page.evaluate(([k, i]) => window.__stel.select(k, i), [kind, id]);
  await page.waitForTimeout(200);
};
const press = async (page, sel, text) => {
  await page.evaluate(([s, t]) => [...document.querySelectorAll(s)].find((b) => b.textContent.trim().startsWith(t)).click(), [sel, text]);
  await page.waitForTimeout(200);
};

/** A second settlement of ours like the capital, at another star (and `more` besides, for a long list). */
const setUp = (page, more = 0) =>
  page.evaluate((more) => {
    window.__stel.newGame({ seed: 1000, protonFate: 'decays' });
    window.__stel.endTurns(20);
    const s = window.__stel.state();
    const cap = s.colonies[s.civ.capitalId];
    const free = (sys) => sys.bodies.map((id) => s.bodies[id]).find((b) => b && b.kind !== 'deep' && !b.colonyId && !b.dissolved);
    Object.assign(cap.structures, { reserve_vault: 1, solar_array: 2, substrate_core: 2 });
    s.civ.techs.push('leptonic_computation');
    const home = s.systems[cap.systemId];
    const other = Object.values(s.systems).find((x) => x.id !== home.id && !x.gone && free(x));
    const settle = (id, sys) => {
      const b = free(sys);
      s.colonies[id] = { ...structuredClone(cap), id, name: `${b.name} test`, bodyId: b.id, systemId: sys.id, queue: [] };
      b.colonyId = id;
      s.civ.known[sys.id] = 2;
      return b;
    };
    const b = settle('two', other);
    Object.values(s.systems).filter((x) => x !== home && x !== other && !x.gone && free(x)).slice(0, more).forEach((x, i) => settle(`more${i}`, x));
    s.civ.energy = 1000;
    s.civ.matter = 500;
    s.civ.pending.length = 0;
    window.__stel.refresh();
    window.__stel.engine().stop(); // (a frame of the map in software takes 100 ms and more, and nothing here looks at it)
    return { cap: cap.bodyId, two: b.id, home: home.id, other: other.id };
  }, more);

run(async () => {
  const ck = await start('panel-tops', { width: 1400, height: 760 });

  // ---- the side panel
  const drawer = async () => {
    const { page } = ck;
    const ids = await setUp(page);
    await page.waitForTimeout(400);
    await select(page, 'body', ids.cap);
    await scroll(page, 300);
    const over = await panel(page);
    await press(page, '.drawer .drawer-head .btn', 'Build');
    const build = await panel(page);
    check(over.top > 200 && build.tab.startsWith('Build') && build.top === 0, `Overview scrolled down (${over.top} of ${over.max}), Build opens at its top (${build.top})`);
    await scroll(page, 520);
    const deep = await panel(page);
    await press(page, '.drawer .drawer-head .btn', 'Overview');
    const back = await panel(page);
    check(deep.top > 400 && back.tab === 'Overview' && back.top === over.top, `Build scrolled down (${deep.top}), Overview is found where it was left (${back.top}, left at ${over.top})`);
    await press(page, '.drawer .drawer-head .btn', 'Build');
    const again = await panel(page);
    check(again.top === deep.top, `and Build where it was left (${again.top}, left at ${deep.top})`);
    await ck.shot('build-as-left.png');
    await select(page, 'body', ids.two);
    const two = await panel(page);
    check(two.title !== again.title && two.tab.startsWith('Build') && two.top === 0, `another settlement keeps the tab, from its top (${two.title}: ${two.tab}, at ${two.top})`);
    await press(page, '.drawer .drawer-head .btn', 'Overview');
    check((await panel(page)).top === 0, 'and its Overview is at its own top, not where the first one’s was');

    // the strip of worlds, by the keyboard: from our settlement to a world without one and on to the
    // next, each from its top, the focus still on the strip
    const along = [];
    for (let i = 0; i < 3; i++) {
      await scroll(page, 200);
      const was = (await panel(page)).top;
      const kept = await page.evaluate(() => {
        const all = [...document.querySelectorAll('.drawer .world-strip .ws-item:not(.ws-sys)')];
        const b = all[(all.findIndex((x) => x.classList.contains('on')) + 1) % all.length];
        b.focus();
        b.click();
        return new Promise((done) => setTimeout(() => done(document.activeElement?.closest('.world-strip') ? document.activeElement.getAttribute('data-tip')?.split(' · ')[0] ?? '' : null), 250));
      });
      const w = await panel(page);
      along.push({ was, kept, ...w });
    }
    check(along.every((w) => w.top === 0 && w.kept), `along the strip of worlds: each opens at its top, the focus still on the strip (${along.map((w) => `${w.title}: ${w.was} → ${w.top}, focus ${w.kept === null ? 'lost' : `on ${w.kept}`}`).join('; ')})`);

    // the whole system, chosen in the strip: that panel has no strip, so the focus goes to its title
    await page.evaluate(() => { const b = document.querySelector('.drawer .world-strip .ws-sys'); b.focus(); b.click(); });
    await page.waitForTimeout(250);
    const whole = { ...(await panel(page)), on: await page.evaluate(() => (document.activeElement === document.body ? '' : document.activeElement.textContent.trim())) };
    check(whole.top === 0 && whole.on === whole.title, `the whole system chosen there: ${whole.title} from its top, the focus on ${whole.on ? `“${whole.on}”` : 'nothing: lost'}`);
    // by the mouse the same, and no ring drawn round the title
    await select(page, 'body', ids.cap);
    await page.click('.drawer .world-strip .ws-sys');
    await page.waitForTimeout(250);
    const ring = await page.evaluate(() => { const h = document.querySelector('.drawer h2'); return { focus: document.activeElement === h, ring: getComputedStyle(h).outlineStyle !== 'none' && parseFloat(getComputedStyle(h).outlineWidth) > 0 }; });
    check(!ring.ring, `chosen with the mouse: no ring round the title (${ring.ring ? 'one is drawn' : 'none'}; the focus ${ring.focus ? 'on it' : 'elsewhere'})`);

    // a star, then another
    await select(page, 'system', ids.home);
    await scroll(page, 10000);
    const s1 = await panel(page);
    await select(page, 'system', ids.other);
    const s2 = await panel(page);
    check(s1.top > 0 && s2.title !== s1.title && s2.top === 0, `a star’s panel scrolled down (${s1.top}), another star’s opens at its top (${s2.title}, at ${s2.top})`);

    // questions: asked of one settlement, not of the next
    await select(page, 'body', ids.cap);
    const passage = () => page.evaluate(() => document.querySelector('.drawer .section.passage button')?.textContent.trim() ?? '');
    const p0 = await passage();
    await page.evaluate(() => document.querySelector('.drawer .section.passage button').click());
    await page.waitForTimeout(150);
    const p1 = await passage();
    await select(page, 'body', ids.two);
    const p2 = await passage();
    check(p0 && p1 !== p0 && /\?/.test(p1) && p2 === p0, `the Passage: “${p0}”, pressed “${p1}”; at the next settlement “${p2}”`);
    await select(page, 'body', ids.cap);
    check((await passage()) === p0, 'and back at the first it is asked afresh');
    await page.evaluate(() => document.querySelector('.drawer button.dismantle[aria-label="Take apart Solar Arrays"]').click());
    await page.waitForTimeout(150);
    const asked = await page.evaluate(() => document.querySelector('.drawer .dismantle-confirm')?.textContent.trim().slice(0, 40) ?? '');
    await select(page, 'body', ids.two);
    const still = await page.evaluate(() => document.querySelector('.drawer .dismantle-confirm')?.textContent.trim().slice(0, 40) ?? '');
    check(asked !== '' && still === '', `taking apart: asked at one (“${asked}…”), not at the next (${still ? `“${still}…”` : 'nothing asked'})`);
  };

  // ---- events one after another, and the Systems window's keys, on a laptop, a phone and in the magnifier mode
  const dialogs = async (name, page) => {
    await setUp(page, 12);
    await page.evaluate(() => {
      const s = window.__stel.state();
      s.civ.pending.push({ uid: 'e1', defId: 'prophet_of_stillness', turn: s.turn, data: {} }, { uid: 'e2', defId: 'who_sleeps_first', turn: s.turn, data: { colonyId: s.civ.capitalId } }, { uid: 'e3', defId: 'echo_drift', turn: s.turn, data: {} });
      window.__stel.refresh();
    });
    await page.waitForTimeout(400);
    const at = () =>
      page.evaluate(() => {
        const m = document.querySelector('.modal.event');
        const h = document.querySelector('.event-title');
        const r = h.getBoundingClientRect();
        return { h: h.textContent, seen: r.top >= -1 && r.bottom <= innerHeight + 1, top: Math.round(m.scrollTop + m.querySelector('.modal-body').scrollTop) };
      });
    let ok = 0;
    let far = 0;
    const last = [];
    for (let i = 0; i < 2; i++) {
      const was = await page.evaluate(() => {
        const m = document.querySelector('.modal.event');
        for (const e of [m, m.querySelector('.modal-body')]) e.scrollTop = e.scrollHeight;
        return Math.round(m.scrollTop + m.querySelector('.modal-body').scrollTop);
      });
      far = Math.max(far, was);
      // (the last choice that can be made: these go straight on to the next event)
      await page.evaluate(() => [...document.querySelectorAll('.btn.choice')].filter((x) => !x.disabled).at(-1).click());
      await page.waitForTimeout(300);
      const now = await at();
      last.push(`${now.h} at ${now.top}`);
      if (now.seen && now.top === 0) ok++;
    }
    check(far > 40 && ok === 2, `${name}: each event opens at its top, its title in sight, the one before read to its end (${far} px down; ${last.join(', ')})`);
    await page.screenshot({ path: `${ck.out}/event-${name.split(' ')[0]}.png` });
    // the Systems window: S, read far down, then W for the surveyed worlds
    await page.evaluate(() => { window.__stel.state().civ.pending.length = 0; window.__stel.refresh(); });
    await page.waitForTimeout(200);
    await page.keyboard.press('s');
    await page.waitForTimeout(400);
    const deep = await page.evaluate(() => { const b = document.querySelector('.modal-body'); b.scrollTop = b.scrollHeight; return Math.round(b.scrollTop); });
    await page.keyboard.press('w');
    await page.waitForTimeout(400);
    const w = await page.evaluate(() => { const b = document.querySelector('.modal-body'); return { top: Math.round(b.scrollTop), tab: document.querySelector('.modal-body .btn.primary')?.textContent.trim() }; });
    check(deep > 60 && /^Surveyed worlds/.test(w.tab) && w.top === 0, `${name}: Systems read down to ${deep}, then W: ${w.tab} from the top (${w.top})`);
  };

  await Promise.all([drawer(), ck.another(1366, 560).then((p) => dialogs('laptop 1366×560', p)), ck.phone(360, 560).then((p) => dialogs('phone 360×560', p)), ck.phone(900, 340, '?lowvision').then((p) => dialogs('magnifier 900×340', p))]);
  await finish('PANEL TOPS', ck);
});
