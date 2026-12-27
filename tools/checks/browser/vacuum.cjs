// Browser check: the vacuum as a hidden fate (7 Nov; vacuum.ts). New Game asks "What of the
// vacuum?": Stable (the default, the game as it was), Unknown, Metastable or Landscape, each with
// its tip. An unknown vacuum puts the Vacuum Question in the research grid (none where it was
// chosen); a known metastable one in the Dark Era gives a forecast of its chance this turn. And
// (27 Dec; the player: "vacuum bubble endings should be defeat, but also make a new ending where one
// seeds the new vacuum with the pattern of one civilization"): Reading the Wall and the Great Work
// The Writing on the Wall only where the vacuum is known to fall ("???" while that is unknown, and
// not there where it is stable); while a Work is under way, Pause research puts all insight into it;
// finished, the Work waits; and the fall is a defeat on the ending screen, or, with the wall written
// and Continuity at 50 or more, the victory The Other Side.
const { check, start, finish, run } = require('../lib.cjs');

run(async () => {
  const ck = await start('vacuum', { width: 1400, height: 900 });
  const { page } = ck;
  await page.locator('.menu .btn', { hasText: /^New game$/ }).click();
  await page.waitForTimeout(500);
  const field = page.locator('.field', { hasText: /^What of the vacuum\?/ });
  const text = (await field.count()) ? await field.textContent() : '';
  check(/Stable/.test(text) && /Unknown/.test(text) && /Metastable/.test(text) && /Landscape/.test(text), `New Game asks what of the vacuum: ${text.replace(/\s+/g, ' ').slice(0, 80)}`);
  const dflt = await field.locator('.btn.primary').textContent();
  check(/Stable/.test(dflt), `Stable is the default (${dflt})`);
  const tip = await field.locator('.btn', { hasText: 'Metastable' }).getAttribute('data-tip');
  check(/no warning and no defence/.test(tip ?? ''), `its tips say what each means ("${(tip ?? '').slice(0, 70)}…")`);
  await field.locator('.btn', { hasText: 'Unknown' }).click();
  await page.locator('.field', { hasText: /^Guide/ }).locator('.btn', { hasText: 'No guide' }).click();
  await ck.shot('vacuum-setup.png');
  await page.locator('.btn', { hasText: /^Begin$/ }).first().click();
  await page.waitForTimeout(1500);
  await page.locator('.crossing .btn', { hasText: /^Begin$/ }).click().catch(() => {});
  await page.waitForTimeout(800);
  check((await page.evaluate(() => window.__stel.state().settings.vacuum)) === 'unknown', 'the game holds the choice');
  // the research grid: the Vacuum Question while it is unknown
  const names = async () => {
    await page.keyboard.press('Escape');
    await page.locator('.rail button[aria-label^="Research"]').click();
    await page.waitForTimeout(500);
    return page.evaluate(() => [...document.querySelectorAll('.techgrid .tech .nm')].map((x) => x.textContent.trim()));
  };
  check((await names()).includes('The Vacuum Question'), 'unknown: the Vacuum Question is in the grid');
  await page.keyboard.press('Escape');
  await page.evaluate(() => window.__stel.newGame({ seed: 1000 }));
  await page.waitForTimeout(800);
  check(!(await names()).includes('The Vacuum Question'), 'chosen stable: nothing to find out, no Vacuum Question');
  await page.keyboard.press('Escape');
  // a known metastable vacuum in the Dark Era: its forecast, the chance this turn
  await page.evaluate(() => {
    window.__stel.newGame({ seed: 1000, vacuum: 'higgs' });
    const s = window.__stel.state();
    s.era = 'dark';
    s.years = Math.pow(10, 100.5);
    s.eta = Math.pow(10, 2.6);
    window.__stel.endTurns(1);
  });
  await page.waitForTimeout(800);
  const f = await page.evaluate(() => window.__stel.state().civ.forecasts.find((x) => x.kind === 'vacuum') ?? null);
  check(!!f && /^The vacuum may fall: \d+% this turn$/.test(f.title) && /within five turns/.test(f.text), `its forecast: "${f?.title}"`);
  const shown = await page.evaluate(() => document.querySelector('.forecast-list')?.textContent ?? '');
  check(/The vacuum may fall/.test(shown), 'and it is shown among the forecasts');
  await ck.shot('vacuum-forecast.png');

  // ------------------------------------------------ what can be written on the wall
  const web = async (opts) => {
    await page.evaluate((o) => window.__stel.newGame(o), opts);
    await page.waitForTimeout(600);
    const all = await names();
    const tips = await page.evaluate(() => [...document.querySelectorAll('.techgrid .tech')].filter((c) => c.querySelector('.nm')?.textContent.trim() === '???').map((c) => c.getAttribute('data-tip') ?? ''));
    const works = await page.evaluate(() => [...document.querySelectorAll('.modal .cards .card h4')].map((x) => x.textContent.trim()));
    return { wall: all.includes('Reading the Wall'), asks: tips.filter((t) => /Vacuum Question/.test(t)).length, work: works.includes('The Writing on the Wall'), works: works.length };
  };
  const stable = await web({ seed: 1000 });
  const unknown = await web({ seed: 1000, vacuum: 'unknown' });
  const higgs = await web({ seed: 1000, vacuum: 'higgs' });
  check(!stable.wall && !stable.asks && !stable.work, `chosen stable: no Reading the Wall, no "???" for it, no Writing on the Wall (${stable.works} Great Works)`);
  check(!unknown.wall && unknown.asks === 1 && !unknown.work, `unknown: "???", which the Vacuum Question would answer, and no Writing on the Wall yet (${unknown.works} Great Works)`);
  check(higgs.wall && !higgs.asks && higgs.work && higgs.works === stable.works + 1, `chosen metastable: Reading the Wall and The Writing on the Wall are there (${higgs.works} Great Works)`);

  // in the Dark Era, its research known: begun from its card, then nothing studied beside it
  /** A game in the Dark Era whose vacuum falls, with the means to write on the wall (its matter decayed: stable matter would collapse, and its settlement with it, before a landscape vacuum falls). */
  const dark = (vacuum, written) =>
    page.evaluate(
      ([vacuum, written]) => {
        window.__stel.newGame({ seed: 1000, vacuum, protonFate: 'decays' });
        const s = window.__stel.state();
        s.era = 'dark';
        s.years = Math.pow(10, 100.5);
        s.eta = Math.pow(10, 2.05);
        s.civ.techs.push('reading_the_wall', 'vacuum_question', 'leptonic_computation');
        s.civ.energy = 4000;
        s.civ.continuity = 100;
        s.civ.pending.length = 0;
        // (its one settlement as it would be by then: no matter left, and minds that need none)
        const c = Object.values(s.colonies).find((x) => x.owner === undefined || x.owner === s.player);
        c.form = 'leptonic';
        c.structures = { lepton_substrate: 2 };
        c.queue = [];
        c.cryo = 0;
        Object.assign(c.pops, { kin: 0, echoes: 6, chorus: 0, lattice: 0, coldminds: 4 });
        if (written) s.civ.works.writing_on_the_wall = 100000;
        window.__stel.refresh();
      },
      [vacuum, written],
    );
  await dark('higgs', false);
  await page.waitForTimeout(500);
  await names();
  const card = page.locator('.modal .cards .card', { hasText: 'The Writing on the Wall' });
  const begin = card.locator('button');
  check((await begin.textContent()).trim() === 'Begin (200 energy)' && (await begin.isEnabled()), `its card begins it (${(await begin.textContent()).trim()})`);
  await begin.click();
  await page.waitForTimeout(300);
  await page.locator('.modal .techgrid .tech:not([disabled]):not(.done)').first().click();
  await page.waitForTimeout(300);
  const share = () => page.evaluate(() => ({ head: document.querySelector('.modal')?.textContent.match(/(half|all of it) goes to the Great Work/)?.[0] ?? '', studying: window.__stel.state().civ.researching, turns: document.querySelector('.modal .cards .card.enacted .mono')?.textContent ?? '' }));
  const beside = await share();
  await ck.shot('vacuum-writing.png');
  await page.locator('.modal .research-top .btn', { hasText: 'Pause research' }).click();
  await page.waitForTimeout(300);
  const alone = await share();
  const left = (x) => Number(/· (\d+) turns?/.exec(x.turns)?.[1] ?? NaN);
  check(!!beside.studying && /^half/.test(beside.head) && !alone.studying && /^all of it/.test(alone.head) && left(alone) < left(beside), `Pause research puts all insight into the Work (${beside.head}, ${left(beside)} turns; then ${alone.head}, ${left(alone)})`);
  await page.keyboard.press('Escape');

  // the fall itself, played to its turn and ended with the button: which ending the screen gives
  const fall = async (vacuum, written, continuity) => {
    await dark(vacuum, written);
    // (the same game twice: once to count its turns to the fall, once to stand before the last)
    const step = (n, c) =>
      page.evaluate(
        ([n, c]) => {
          const s = window.__stel.state();
          // (kept as they are until the fall: what is checked is how it ends)
          const hold = () => {
            s.civ.energy = 4000;
            s.civ.resolve = 70;
            s.civ.continuity = c;
            for (const x of Object.values(s.colonies)) if (x.form === 'leptonic') Object.assign(x.pops, { echoes: 6, coldminds: 4 });
          };
          let i = 0;
          for (; i < n && !s.civ.outcome; i++) {
            hold();
            s.civ.crossing = null;
            window.__stel.endTurns(1, false);
          }
          hold();
          window.__stel.refresh();
          return i;
        },
        [n, c],
      );
    const turns = await step(90, continuity);
    await dark(vacuum, written);
    await step(turns - 1, continuity);
    await page.waitForTimeout(400);
    const waits = await page.evaluate(() => window.__stel.state().civ.forecasts.find((x) => x.kind === 'vacuum')?.text ?? '');
    for (let i = 0; i < 3 && (await page.locator('.modal').count()) > 0; i++) await page.keyboard.press('Escape');
    await page.locator('button.endturn').click({ timeout: 8000 });
    await page.waitForFunction(() => !!document.querySelector('.crossing[role="dialog"] h1'), null, { timeout: 15000 }).catch(() => {});
    await page.waitForTimeout(400);
    const end = await page.evaluate(() => {
      const d = document.querySelector('.crossing[role="dialog"]');
      const h = d?.querySelector('h1');
      return { title: h?.textContent.trim() ?? '', bad: !!h && getComputedStyle(h).color === getComputedStyle(document.querySelector('.btn')).getPropertyValue('--bad').trim().replace(/^#(..)(..)(..)$/, (_, r, g, b) => `rgb(${[r, g, b].map((v) => parseInt(v, 16)).join(', ')})`), from: d?.querySelector('.from')?.textContent ?? '', text: d?.textContent ?? '', kind: window.__stel.state().civ.outcome?.kind };
    });
    await ck.shot(`vacuum-end-${vacuum}${written ? `-written-${continuity}` : ''}.png`);
    return { ...end, waits, turns };
  };
  const bubble = await fall('higgs', false, 100);
  check(bubble.kind === 'defeat' && bubble.title === 'The True Vacuum' && bubble.bad && /^Defeat/.test(bubble.from), `metastable, nothing finished: a defeat (${bubble.from.split(' ·')[0]}: ${bubble.title})`);
  check(/as the vacuum fell/.test(bubble.text) && !/of you remain/.test(bubble.text), 'and no one is said to remain');
  const final = await fall('landscape', false, 100);
  check(final.kind === 'defeat' && final.title === 'The Final State' && final.bad && /^Defeat/.test(final.from), `landscape, nothing finished: a defeat (${final.title}, turn ${final.turns} of the Dark Era)`);
  const other = await fall('higgs', true, 80);
  check(/is finished, and waits/.test(other.waits), `the wall written, the forecast says it waits ("${other.waits.slice(-120)}")`);
  check(other.kind === 'victory' && other.title === 'The Other Side' && !other.bad && /^Victory/.test(other.from), `and the fall is a victory (${other.from.split(' ·')[0]}: ${other.title})`);
  const thin = await fall('landscape', true, 30);
  check(/worn too thin/.test(thin.waits) && thin.kind === 'defeat' && thin.title === 'The Final State', `at Continuity 30 it is worn too thin, the forecast says, and the fall a defeat (${thin.title})`);
  const flat = await fall('landscape', true, 80);
  check(flat.kind === 'victory' && flat.title === 'The Other Side' && /flat and quiet/.test(flat.text) && !/flat and quiet/.test(other.text), 'a landscape vacuum has its own words for it');
  await finish('VACUUM', ck);
});
