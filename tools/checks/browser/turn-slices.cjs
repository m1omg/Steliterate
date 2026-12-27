// Browser check: End Turn plays the turn in slices (the new version, part 2a-6). On a slow phone
// the browser gets its turn while the game's turn is under way (a timer runs in the middle of it,
// as the synth's lookahead timer must); meanwhile End Turn is disabled and an order is refused
// (act); when it is done, the turn has advanced once and the game is seen from our side again.
// The slow phone is every slice made to take 4 ms (`__stel.slowSlices`): a breath waits for the
// timers once the turn has run 40 ms (turnflow.ts), and a CPU slowed through the DevTools protocol
// is paused in windows, so one turn there took anything from 4 to 158 ms (14 Oct) and whether a
// timer came in its middle was luck.
// The map is not drawn meanwhile (27 Dec): a frame drawn in software holds the page too, 120 ms in
// one container where another took 40, and one or two may come between two timers. What is measured
// here is the turn.
const { check, start, finish, run } = require('../lib.cjs');
run(async () => {
  const ck = await start('turn-slices', { seed: 8919 });
  const { page } = ck;
  await page.evaluate(() => window.__stel.endTurns(30));
  await page.waitForTimeout(500);
  await page.evaluate(
    () =>
      new Promise((done) => {
        window.__stel.slowSlices(4);
        window.__stel.engine().stop();
        // (the frame under way is done with)
        requestAnimationFrame(() => requestAnimationFrame(() => setTimeout(done, 50)));
      }),
  );
  const r = await page.evaluate(
    () =>
      new Promise((resolve) => {
        const s = window.__stel.state();
        const turn = s.turn;
        const f = Object.values(s.fleets).find((x) => x.owner === s.player && x.at);
        const to = Object.values(s.systems).find((x) => f && x.id !== f.at && s.civ.known[x.id]);
        let ticks = 0;
        let busyTicks = 0;
        let refused = null;
        // the breaths that wait for the timers (a timer of their own); a breath that is only a message
        // can run ahead of the timers due, but does so only under load: so these are counted
        let waits = 0;
        const later = window.setTimeout;
        window.setTimeout = (f, ms, ...rest) => {
          if (!ms && document.querySelector('button.endturn')?.disabled) waits++;
          return later(f, ms, ...rest);
        };
        // the longest the timers waited while the turn was under way
        const t0 = performance.now();
        let last = t0;
        let gap = 0;
        const id = setInterval(() => {
          ticks++;
          const busy = !!document.querySelector('button.endturn')?.disabled;
          const now = performance.now();
          gap = Math.max(gap, now - last);
          last = now;
          if (busy) {
            busyTicks++;
            // an order in the middle of the turn: refused
            if (refused === null && f && to) refused = window.__stel.orderFleet(f.id, to.id, 'move') === false && window.__stel.state().fleets[f.id].at === f.at;
          }
          const g = window.__stel.state();
          if (g.turn > turn && !busy) {
            clearInterval(id);
            window.setTimeout = later;
            resolve({ advanced: g.turn - turn, waits, busyTicks, ticks, refused, ours: g.civ.id === g.player, wall: Math.round(now - t0), gap: Math.round(gap) });
          }
        }, 0);
        document.querySelector('button.endturn').click();
      }),
  );
  const own = await page.evaluate(() => {
    window.__stel.slowSlices(0);
    window.__stel.engine().start();
    return window.__stel.lastTurn();
  });
  console.log('slices', JSON.stringify(r), JSON.stringify(own));
  check((own?.wall ?? 0) >= 80, `the slow phone's turn took long enough to need a breath for the timers (${Math.round(own?.wall ?? 0)} ms; a timer is due after 40)`);
  check(r.busyTicks > 0, `the browser had its turn while ours was under way (${r.busyTicks} timer ticks in the middle of its ${r.wall} ms; the timers waited ${r.gap} ms at most)`);
  check(r.waits >= 2, `some of its breaths wait for the timers that are due (${r.waits}, one every 40 ms or so)`);
  // (every 40 ms of the turn, then the slice under way: about 50 at most; the whole turn without breaths would be one wait)
  check(r.gap < 100, `the timers never waited long (${r.gap} ms at most, in a turn of ${Math.round(own?.wall ?? 0)})`);
  check(r.refused === true, 'an order given in the middle of the turn is refused');
  check(r.advanced === 1 && r.ours, 'when it is done the turn has advanced once, and the game is seen from our side');
  await finish('TURN SLICES', ck);
});
