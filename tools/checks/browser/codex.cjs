// Browser check: every page of the Codex opens at its title (29 Dec, seen on the live page while The
// Other Side was checked there). The list of pages and the text shared one scroller, and choosing a
// page never moved it: a page low in the list opened partway down (its title 208 px above what is
// seen at 1400×900, 458 px at 1366×650), and on a phone the text stayed under the list. Now, on a
// wide screen, each scrolls on its own and the list stays where it was; in one column (a phone, the
// magnifier mode) the window goes past the list to the title. The focus goes to the title too, so the
// keys scroll the text, and Shift+Tab goes back to the page's place in the list.
const { check, start, finish, run } = require('../lib.cjs');

/** The most a title may stand below the top of what is seen, in the interface's own pixels. */
const NEAR = 30;

/** Where things stand: the title and the lit entry against the top of what is seen, and the focus. */
const at = (page) =>
  page.evaluate(() => {
    const frame = document.querySelector('.modal-body');
    const list = document.querySelector('.codex-nav');
    const text = document.querySelector('.codex-body');
    const lit = list.querySelector('.btn.primary');
    const h = text.querySelector('h2');
    const f = frame.getBoundingClientRect();
    const z = f.height / frame.offsetHeight; // (the interface's size: pixels on the screen to one of its own)
    const l = lit.getBoundingClientRect();
    const on = document.activeElement;
    return {
      page: h.textContent.trim(),
      title: Math.round((h.getBoundingClientRect().top - f.top) / z),
      lit: lit.textContent.trim(),
      litAt: Math.round((l.top - f.top) / z),
      litSeen: l.top >= f.top - 1 && l.bottom <= f.bottom + 1,
      text: Math.round(text.scrollTop),
      list: Math.round(list.scrollTop),
      window: Math.round(frame.scrollTop),
      focus: on === h ? 'the title' : (on?.textContent ?? '').trim().slice(0, 30),
    };
  });
const atTitle = (a) => a.title >= 0 && a.title <= NEAR;

/** Opens the Codex from the title screen, one film seen. The sky behind is not drawn meanwhile: a frame of it in software takes 100 ms and more, and every click waits for two. */
async function open(page) {
  await page.evaluate(() => localStorage.setItem('steliterate2.films', '["dusk"]'));
  await page.locator('.menu .btn', { hasText: /^Codex$/ }).click();
  await page.locator('.codex-nav .btn').first().waitFor();
  await page.evaluate(() => window.__stel.engine()?.stop());
  await page.waitForTimeout(300);
}

/** Every page of the list in turn, each chosen with the one before it read to its end. */
const everyPage = (page) =>
  page.evaluate(async (NEAR) => {
    const frame = document.querySelector('.modal-body');
    const f = frame.getBoundingClientRect();
    const z = f.height / frame.offsetHeight;
    const entries = [...document.querySelectorAll('.codex-nav .btn')];
    const r = { n: entries.length, off: [], moved: [], cut: [], focus: 0 };
    for (const e of entries) {
      e.scrollIntoView({ block: 'nearest' });
      const was = e.getBoundingClientRect().top;
      e.focus({ preventScroll: true }); // (as a click does)
      e.click();
      // (at least one wait: the page already open is lit before it is drawn again)
      for (let i = 0; i < 200 && (!i || !e.classList.contains('primary')); i++) await new Promise((done) => setTimeout(done, 5));
      const text = document.querySelector('.codex-body');
      const h = text.querySelector('h2');
      const name = h.textContent.trim();
      const title = Math.round((h.getBoundingClientRect().top - f.top) / z);
      if (title < 0 || title > NEAR) r.off.push(`${name} at ${title}`);
      if (Math.abs(e.getBoundingClientRect().top - was) > 1) r.moved.push(name);
      if (document.activeElement === h) r.focus++;
      // to its end: its last line above the bottom of what is seen, not cut off
      for (const s of [text, frame]) s.scrollTop = s.scrollHeight;
      if (text.lastElementChild.getBoundingClientRect().bottom > f.bottom + 1) r.cut.push(name);
    }
    return r;
  }, NEAR);
const some = (list) => `${list.slice(0, 3).join(', ')}${list.length > 3 ? ` and ${list.length - 3} more` : ''}`;

/** Plays a film from the Codex and skips it: the Codex comes back, open at the films seen. */
async function afterFilm(page) {
  await page.locator('.codex-nav .btn', { hasText: /^Films seen$/ }).click();
  await page.locator('.codex-body .btn', { hasText: /The Long Dusk/ }).click();
  await page.locator('.film-screen').waitFor({ timeout: 15000 });
  await page.waitForTimeout(500);
  await page.keyboard.press('Escape');
  await page.locator('.codex-nav').waitFor({ timeout: 15000 });
  await page.waitForTimeout(300);
  return at(page);
}

/** Presses a key and waits for what it does (a scroll takes some frames, and they are slow in software). */
async function press(page, key, done) {
  await page.keyboard.press(key);
  let a = await at(page);
  for (let i = 0; i < 40 && !done(a); i++) {
    await page.waitForTimeout(150);
    a = await at(page);
  }
  return a;
}

run(async () => {
  const ck = await start('codex', { width: 1400, height: 900 });

  const desktop = async () => {
    const { page } = ck;
    await open(page);
    const first = await at(page);
    check(atTitle(first) && first.litAt < 60 && first.list === 0 && first.focus === 'Codex', `1400×900: it opens on its first page, the list from its top, the focus on the window's title (${first.page})`);
    const all = await everyPage(page);
    check(all.n >= 25 && !all.off.length, `every page opens at its title${all.off.length ? `: not ${some(all.off)}` : ` (${all.n} pages)`}`);
    check(!all.moved.length, `and the list stays where it was${all.moved.length ? `: not for ${some(all.moved)}` : ''}`);
    check(!all.cut.length, `each can be read to its last line${all.cut.length ? `: not ${some(all.cut)}` : ''}`);
    const back = await afterFilm(page);
    check(back.lit === 'Films seen' && back.litSeen && atTitle(back), `after a film the Codex is back at Films seen, its entry in view (${back.lit} at ${back.litAt}, the title at ${back.title})`);
    await page.locator('.codex-nav .btn', { hasText: /^The vacuum$/ }).click();
    // (the entry left behind fades: 0.15 s to a player, over a second here if its first frame is slow to come)
    await page.waitForFunction(() => !document.getAnimations().some((a) => a.effect?.target?.closest?.('.codex-nav')), null, { timeout: 15000 });
    await ck.shot('codex-desktop.png');
  };

  // as a player does it: the wheel over the list, a click where the page's name then is; then the keys
  const laptop = async () => {
    const page = await ck.another(1366, 650);
    await open(page);
    const entry = page.locator('.codex-nav .btn', { hasText: /^The vacuum$/ });
    await page.mouse.move(250, 400);
    for (let i = 0; i < 30 && !((await entry.boundingBox()).y < 560); i++) {
      await page.mouse.wheel(0, 120);
      await page.waitForTimeout(120);
    }
    await page.waitForTimeout(400);
    const box = await entry.boundingBox();
    await page.mouse.click(box.x + box.width / 2, box.y + box.height / 2);
    await page.waitForTimeout(200);
    const a = await at(page);
    check(a.page === 'The vacuum' && atTitle(a) && a.litSeen, `1366×650, the list turned with the wheel: ${a.page} opens at its title (at ${a.title}), its entry still in view`);
    await page.screenshot({ path: `${ck.out}/codex-laptop.png` });
    const down = await press(page, 'PageDown', (x) => x.text > 100);
    check(down.text > 100 && down.list === a.list && down.window === 0, `Page Down scrolls the text, not the list (text ${down.text}, list ${a.list} to ${down.list})`);
    await page.keyboard.press('Shift+Tab');
    const tab = await at(page);
    check(tab.focus === 'The vacuum', `Shift+Tab goes back to its place in the list (${tab.focus})`);
    await page.keyboard.press('Tab');
    await page.keyboard.press('Enter');
    await page.waitForTimeout(200);
    const next = await at(page);
    check(next.page !== 'The vacuum' && next.page === next.lit && atTitle(next) && next.focus === 'the title', `Tab and Enter open the next page at its title (${next.page} at ${next.title}, focus on ${next.focus})`);
    const all = await everyPage(page);
    check(!all.off.length && !all.moved.length && !all.cut.length, `every page at its title, the list still, all of it readable${all.off.length ? `: not ${some(all.off)}` : ''}${all.cut.length ? `; cut off ${some(all.cut)}` : ''}`);
  };

  // the size a sight-impaired player's enlarged page leaves (a11y.cjs)
  const short = async () => {
    const page = await ck.another(960, 460);
    await open(page);
    const all = await everyPage(page);
    check(!all.off.length && !all.moved.length && !all.cut.length, `960×460: the same${all.off.length ? `: not ${some(all.off)}` : ''}${all.cut.length ? `; cut off ${some(all.cut)}` : ''}`);
    await page.screenshot({ path: `${ck.out}/codex-short.png` });
  };

  const phone = async () => {
    const page = await ck.phone(390, 844);
    await open(page);
    const first = await at(page);
    check(first.window === 0 && first.litSeen && first.litAt < 80, `on a phone it opens on its list (${first.lit} lit at ${first.litAt})`);
    const all = await everyPage(page);
    check(!all.off.length && !all.cut.length, `a page chosen there opens at its title, past the list${all.off.length ? `: not ${some(all.off)}` : ` (${all.n} pages)`}${all.cut.length ? `; cut off ${some(all.cut)}` : ''}`);
    const back = await afterFilm(page);
    check(back.page === 'Films seen' && atTitle(back), `and after a film it is back at its title (${back.page} at ${back.title})`);
    await page.locator('.codex-nav .btn', { hasText: /^The vacuum$/ }).click();
    await page.waitForTimeout(200);
    await page.screenshot({ path: `${ck.out}/codex-phone.png` });
  };

  const magnifier = async () => {
    const page = await ck.another(1280, 720);
    await page.evaluate(() => {
      const st = JSON.parse(localStorage.getItem('steliterate2.settings') || '{}');
      localStorage.setItem('steliterate2.settings', JSON.stringify({ ...st, lowVision: true, uiScale: 2 }));
    });
    await page.reload();
    await page.waitForTimeout(1500);
    await open(page);
    const all = await everyPage(page);
    check(!all.off.length && !all.cut.length && all.focus === all.n, `the magnifier mode, at twice the size: the same, the focus on each title (${all.focus} of ${all.n})${all.off.length ? `: not ${some(all.off)}` : ''}${all.cut.length ? `; cut off ${some(all.cut)}` : ''}`);
    await page.locator('.codex-nav .btn', { hasText: /^The vacuum$/ }).click();
    await page.waitForTimeout(200);
    await page.screenshot({ path: `${ck.out}/codex-magnifier.png` });
  };

  await Promise.all([desktop(), laptop(), short()]);
  await Promise.all([phone(), magnifier()]);
  await finish('CODEX', ck);
});
