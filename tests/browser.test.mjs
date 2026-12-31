import assert from 'node:assert/strict';
import { mkdir } from 'node:fs/promises';
import { test } from 'node:test';
import { chromium } from 'playwright-core';
import { preview } from 'vite';

const options = {
  headless: true,
  args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'],
  ...(process.env.BROWSER_EXECUTABLE
    ? { executablePath: process.env.BROWSER_EXECUTABLE }
    : { channel: 'msedge' }),
};

function recordErrors(page) {
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  page.on('console', entry => { if (entry.type() === 'error') errors.push(entry.text()); });
  page.on('requestfailed', request => errors.push(request.url()));
  page.on('response', response => { if (!response.ok() && response.status() >= 400) errors.push(response.url()); });
  return errors;
}

async function enterPlayer(page, username) {
  await page.locator('#username').fill(username);
  await page.getByRole('button', { name: 'Continue', exact: true }).click();
}

async function seeText(page, selector, text) {
  await page.waitForFunction(({ selector, text }) => document.querySelector(selector)?.textContent === text, { selector, text });
}

async function freezeClock(page) {
  await page.clock.install({ time: new Date('2030-01-01T00:00:00Z') });
  await page.clock.pauseAt(new Date('2030-01-01T00:00:10Z'));
}

test('Dribble Quest production build in Chromium', { timeout: 90000 }, async t => {
  const server = await preview({ logLevel: 'silent', preview: { host: '127.0.0.1', port: 0 } });
  t.after(() => new Promise((resolve, reject) => server.httpServer.close(error => error ? reject(error) : resolve())));
  const url = `http://127.0.0.1:${server.httpServer.address().port}/`;
  const browser = await chromium.launch(options);
  t.after(() => browser.close());
  t.diagnostic(`Chromium ${browser.version()} on ${process.platform}`);
  await mkdir('test-results', { recursive: true });

  await t.test('PIG hands off a tapped spot, locks it for copies and restores it after rotation and reload', async () => {
    const page = await browser.newPage({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
    const errors = recordErrors(page);
    try {
      await page.goto(url);
      await enterPlayer(page, 'Rocket');
      await page.locator('#open-shot-board').tap();
      await page.locator('#shot-new').tap();
      await page.locator('#shot-setup button[type=submit]').tap();
      const map = page.locator('#shot-map');
      const spot = () => page.evaluate(() => JSON.parse(localStorage.getItem('dq.shot-game.v1'))[0].game.spot);
      await map.press('ArrowLeft');
      assert.deepEqual(await spot(), { x: 376, y: 304 });
      await page.locator('#shot-clear-spot').tap();
      assert.equal(await spot(), undefined);
      const box = await map.boundingBox();
      await map.tap({ position: { x: box.width * .1, y: box.height * .2 } });
      const picked = await spot();
      assert.ok(Math.abs(picked.x - 80) < 4 && Math.abs(picked.y - 120) < 4);
      await page.locator('#shot-made').tap();
      await seeText(page, '#shot-turn', 'Player 2 shoots');
      await seeText(page, '#shot-direction', 'Left corner · Copy the shot from the gold ring.');
      assert.equal(await map.getAttribute('aria-disabled'), 'true');
      await map.tap({ force: true });
      assert.deepEqual(await spot(), picked);
      await page.screenshot({ path: 'test-results/pig-spot.png' });
      await page.locator('#shot-save').tap();
      await page.setViewportSize({ width: 844, height: 390 });
      await page.reload();
      await enterPlayer(page, 'Rocket');
      await page.locator('#open-shot-board').tap();
      await page.locator('#shot-saves button').tap();
      assert.deepEqual(await spot(), picked);
      await page.locator('#shot-missed').tap();
      assert.equal(await spot(), undefined);
      await page.locator('#shot-undo').tap();
      assert.deepEqual(await spot(), picked);
      await page.locator('#shot-undo').tap();
      await map.tap();
      assert.notDeepEqual(await spot(), picked);
      await page.locator('#shot-missed').tap();
      assert.equal(await spot(), undefined);
      await seeText(page, '#shot-turn', 'Player 2 shoots');
      assert.deepEqual(errors, []);
    } finally { await page.close(); }
  });

  await t.test('PIG imports the original single save with its undo and paused clocks', async () => {
    const page = await browser.newPage({ viewport: { width: 844, height: 390 }, isMobile: true, hasTouch: true });
    const errors = recordErrors(page);
    try {
      await page.goto(url);
      await page.evaluate(() => {
        const initial = { word: 'PIG', names: ['Sky', 'Grandpa'], letters: [0, 0], rule: 'prove',
          setter: 0, shooter: 0, phase: 'set', winner: null };
        localStorage.setItem('dq.shot-game.v1', JSON.stringify({
          game: { ...initial, shooter: 1, phase: 'match' }, history: [initial],
          clock: { limit: 15, elapsed: 4 }, gameClock: { limit: 0, elapsed: 42 },
        }));
      });
      await page.reload();
      await enterPlayer(page, 'Rocket');
      await page.locator('#open-shot-board').tap();
      await page.locator('#shot-saves button').tap();
      await seeText(page, '#shot-turn', 'Grandpa shoots');
      await seeText(page, '#shot-clock-time', '11');
      await seeText(page, '#pig-game-time', '0:42');
      await page.locator('#shot-undo').tap();
      await seeText(page, '#shot-turn', 'Sky shoots');
      await page.locator('#shot-save').tap();
      await page.locator('#open-shot-board').tap();
      await page.locator('#shot-new').tap();
      await page.locator('#shot-setup button[type=submit]').tap();
      await page.locator('#shot-games').tap();
      assert.equal(await page.locator('#shot-saves button').count(), 2);
      assert.deepEqual(errors, []);
    } finally { await page.close(); }
  });

  await t.test('PIG touch scrolling, multiple saves, finished results and clearing history', async () => {
    const page = await browser.newPage({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
    const errors = recordErrors(page);
    try {
      await page.goto(url);
      await enterPlayer(page, 'Rocket');
      await page.locator('#open-shot-board').tap();
      await page.locator('#shot-new').tap();
      const board = page.locator('#shot-board');
      assert.equal((await board.boundingBox()).height, 844);
      const startScroll = await page.evaluate(() => window.scrollY);
      const touch = await page.context().newCDPSession(page);
      async function swipe(from, to) {
        await touch.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: 175, y: from }] });
        for (let i = 1; i <= 10; i++) {
          await touch.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x: 175, y: from + (to - from) * i / 10 }] });
        }
        await touch.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
      }
      await swipe(710, 230);
      await page.waitForFunction(() => document.querySelector('#shot-board').scrollTop > 0);
      await board.evaluate(el => { el.scrollTop = el.scrollHeight; });
      await swipe(710, 230);
      assert.equal(await page.evaluate(() => window.scrollY), startScroll);
      await page.locator('#shot-word').fill('GO');
      await page.locator('#shot-rule').selectOption('straight');
      await page.locator('#shot-setup button[type=submit]').tap();
      await page.locator('#shot-made').tap();
      await page.locator('#shot-games').tap();
      await page.locator('#shot-new').tap();
      await page.locator('#shot-word').fill('HORSE');
      await page.locator('#shot-setup button[type=submit]').tap();
      await page.locator('#shot-games').tap();
      assert.equal(await page.locator('#shot-saves button').count(), 2);
      await page.locator('#shot-saves button').filter({ hasText: 'GO' }).tap();
      await seeText(page, '#shot-turn', 'Player 2 shoots');
      await page.locator('#shot-missed').tap();
      await page.locator('#shot-made').tap();
      await page.locator('#shot-missed').tap();
      await page.locator('#shot-save').tap();
      await page.reload();
      await enterPlayer(page, 'Rocket');
      await page.locator('#open-shot-board').tap();
      assert.match(await page.locator('#shot-results button').innerText(), /Player 1 wins!/);
      assert.match(await page.locator('#shot-results button').innerText(), /Player 2 GO/);
      await page.locator('#shot-clear').tap();
      await page.locator('#shot-keep').tap();
      await page.locator('#shot-clear').tap();
      await page.locator('#shot-delete').tap();
      await page.reload();
      await enterPlayer(page, 'Rocket');
      await page.locator('#open-shot-board').tap();
      assert.equal(await page.locator('#shot-results button').count(), 0);
      await page.locator('#shot-saves button').tap();
      await page.locator('[aria-label="0 of 5 letters"]').first().waitFor();
      assert.deepEqual(errors, []);
    } finally { await page.close(); }
  });

  await t.test('Free Throw Challenge counts full sets, resumes, and allows undo across turns and results', async () => {
    const page = await browser.newPage({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
    const errors = recordErrors(page);
    try {
      await page.goto(url);
      await enterPlayer(page, 'Rocket');
      await page.locator('#open-free-game').tap();
      const limit = page.locator('#free-limit');
      assert.equal(await limit.inputValue(), '10');
      await limit.selectOption('25');
      await limit.selectOption('50');
      await limit.selectOption('5');
      await page.locator('#court-game-names input').first().fill('Rocket');
      await page.locator('#court-game-names input').last().fill('Grandpa');
      await page.locator('#court-game-setup button[type=submit]').tap();
      const make = page.locator('[data-court-shot=make][data-lane="0"]');
      const miss = page.locator('[data-court-shot=miss][data-lane="0"]');
      const undo = page.locator('#court-game-undo');
      const map = page.locator('#world-map');
      assert.equal(await map.getAttribute('aria-label'), 'Rocket at the center of the free-throw line');
      await page.screenshot({ path: 'test-results/free-throw.png' });
      assert.equal(await page.locator('[data-court-shot]:visible').count(), 2);
      await make.tap();
      await miss.tap();
      await seeText(page, '#court-game-info', 'Shot 3 of 5 · 1 made');
      await page.locator('#court-game-save').tap();
      await page.reload();
      await enterPlayer(page, 'Rocket');
      await page.locator('#open-free-game').tap();
      await seeText(page, '#court-game-info', 'Shot 3 of 5 · 1 made');
      for (let i = 0; i < 3; i++) await make.tap();
      await seeText(page, '#court-game-turn', 'Grandpa shoots');
      assert.equal(await map.getAttribute('aria-label'), 'Grandpa at the center of the free-throw line');
      await undo.tap();
      assert.equal(await map.getAttribute('aria-label'), 'Rocket at the center of the free-throw line');
      await seeText(page, '#court-game-info', 'Shot 5 of 5 · 3 made');
      await make.tap();
      for (let i = 0; i < 4; i++) await make.tap();
      await miss.tap();
      await seeText(page, '#court-game-turn', 'Tie! Rocket · Grandpa');
      assert.ok(await map.isHidden());
      assert.ok(await make.isDisabled() && await miss.isDisabled());
      await undo.tap();
      await make.tap();
      await seeText(page, '#court-game-turn', 'Grandpa wins!');
      await seeText(page, '#court-game-info', '5 of 5 made');
      await page.locator('#court-game-new').tap();
      assert.equal(await limit.inputValue(), '5');
      await page.locator('#court-game-count').selectOption('1');
      await limit.selectOption('10');
      await page.locator('#court-game-setup button[type=submit]').tap();
      await seeText(page, '#court-game-info', 'Shot 1 of 10 · 0 made');
      await page.locator('#court-game-save').tap();
      await page.locator('#open-skill-board').tap();
      await page.locator('#skill-picker').selectOption({ label: 'Free Throw Challenge' });
      await page.locator('#play-coached-skill').tap();
      await seeText(page, '#court-game-info', 'Shot 1 of 10 · 0 made');
      assert.deepEqual(errors, []);
    } finally { await page.close(); }
  });

  await t.test('Around the World shows the active spot and restores the return route and second try', async () => {
    const page = await browser.newPage({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
    const errors = recordErrors(page);
    try {
      await page.goto(url);
      await enterPlayer(page, 'Rocket');
      await page.locator('#open-world-game').tap();
      await page.locator('#world-distance').selectOption('3');
      await page.locator('#world-lay-ins').check();
      await page.locator('#world-direction').selectOption('back');
      await page.locator('#world-miss-rule').selectOption('retry');
      await page.locator('#court-game-count').selectOption('6');
      await page.locator('#court-game-setup button[type=submit]').tap();
      await seeText(page, '#court-game-info', 'Left lay-in · 1 of 13');
      assert.equal(await page.locator('#court-game-scores .court-player').count(), 6);
      assert.match(await page.locator('#world-map').getAttribute('aria-label'), /Player 6 at Left lay-in/);
      await page.screenshot({ path: 'test-results/world-group.png' });
      const make = page.locator('[data-court-shot=make][data-lane="0"]');
      const miss = page.locator('[data-court-shot=miss][data-lane="0"]');
      for (let i = 0; i < 7; i++) await make.tap();
      await miss.tap();
      const prompt = 'Right corner · 8 of 13 · On the way back · Second try!';
      await seeText(page, '#court-game-info', prompt);
      await page.screenshot({ path: 'test-results/world-return.png' });
      await page.locator('#court-game-save').tap();
      await page.reload();
      await enterPlayer(page, 'Rocket');
      await page.locator('#open-world-game').tap();
      await seeText(page, '#court-game-info', prompt);
      assert.match(await page.locator('#world-map').getAttribute('aria-label'), /Player 1 at Right corner/);
      await miss.tap();
      await seeText(page, '#court-game-turn', 'Player 2 shoots');
      await page.locator('#court-game-undo').tap();
      await seeText(page, '#court-game-info', prompt);
      assert.deepEqual(errors, []);
    } finally { await page.close(); }
  });

  await t.test('desktop lesson, previews, pause/resume, background, completion and replay', async () => {
    const page = await browser.newPage({ viewport: { width: 1280, height: 720 } });
    const errors = recordErrors(page);
    let frameCount = 0;
    try {
      await freezeClock(page);
      await page.goto(url);
      await enterPlayer(page, 'Rookie');
      await page.locator('#start:enabled').waitFor();
      await page.screenshot({ path: 'test-results/rookie-setup.png' });
      await page.locator('.settings summary').click();
      assert.equal(await page.locator('#voice').isChecked(), false);
      await page.locator('#music').uncheck();
      await page.locator('#effects').uncheck();
      await page.locator('#start').focus();
      await page.keyboard.press('Enter');
      await seeText(page, '#cue-title', 'Get ready');
      await seeText(page, '#next-move', 'Left hand');
      await page.clock.fastForward(2800);
      await seeText(page, '#cue-title', 'Left hand');
      await seeText(page, '#next-move', 'Pass to your right');
      await page.screenshot({ path: 'test-results/rookie-left.png' });
      await page.keyboard.press('Escape');
      await page.locator('#interruption').waitFor();
      const frozen = await page.locator('#progress').getAttribute('style');
      await page.clock.fastForward(6000);
      assert.equal(await page.locator('#progress').getAttribute('style'), frozen);
      await page.locator('#resume').click();
      await page.clock.fastForward(7600);
      await seeText(page, '#cue-title', 'Pass to your right');
      await seeText(page, '#next-move', 'Right hand');
      await page.clock.fastForward(2300);
      await seeText(page, '#cue-title', 'Right hand');
      await seeText(page, '#next-move', 'Watch the switch');
      await page.evaluate(() => {
        // Exercise the browser's visibility handler without relying on desktop focus.
        Object.defineProperty(document, 'hidden', { configurable: true, get: () => true });
        document.dispatchEvent(new Event('visibilitychange'));
      });
      await page.locator('#interruption').waitFor();
      await page.evaluate(() => {
        Reflect.deleteProperty(document, 'hidden');
        document.dispatchEvent(new Event('visibilitychange'));
      });
      assert.ok(await page.locator('#interruption').isVisible());
      await page.locator('#resume').click();
      await page.clock.fastForward(6900);
      await seeText(page, '#cue-title', 'Watch the switch');
      await seeText(page, '#next-move', 'Try the switch');
      assert.ok(await page.locator('#closeup').isVisible());
      const crossover = await page.screenshot({ path: 'test-results/rookie-crossover.png' });
      const [forestPixel, demoPixel] = await page.evaluate(async encoded => {
        const blob = await (await fetch(`data:image/png;base64,${encoded}`)).blob();
        const image = await createImageBitmap(blob);
        const ctx = new OffscreenCanvas(image.width, image.height).getContext('2d');
        ctx.drawImage(image, 0, 0);
        return [[500, 430], [1000, 255]].map(([x, y]) => [...ctx.getImageData(x, y, 1, 1).data.slice(0, 3)]);
      }, crossover.toString('base64'));
      assert.ok(forestPixel.some(value => value > 45), 'the 3D forest still renders during the crossover');
      assert.ok(demoPixel.some(value => value > 60), 'the mirrored coach view renders during the crossover');
      await page.clock.fastForward(4900);
      await seeText(page, '#cue-title', 'Switch hands');
      await seeText(page, '#next-move', 'Forest gate');
      await page.clock.fastForward(9400);
      await seeText(page, '#cue-title', 'Hold your ball');
      assert.ok(await page.locator('#closeup').isHidden());
      await page.screenshot({ path: 'test-results/rookie-gate.png' });
      await page.clock.fastForward(2400);
      await page.locator('#finish-title').waitFor();
      assert.match(await page.locator('#result').innerText(), /finished the 36-second lesson/);
      await page.locator('#replay').click();
      await seeText(page, '#cue-title', 'Get ready');
      await seeText(page, '#time', '0:36');
      await page.locator('#pause').click();
      await page.locator('#restart').click();
      await seeText(page, '#cue-title', 'Get ready');
      await page.locator('#pause').click();
      await page.locator('#exit').click();
      assert.ok(await page.locator('#start').isVisible());
      assert.deepEqual(errors, []);
    } finally {
      await page.close();
    }
  });

  await t.test('Crystal Canyon selection, stationary and small-step cues, and finish', async () => {
    const page = await browser.newPage({ viewport: { width: 1280, height: 720 } });
    const errors = recordErrors(page);
    try {
      await freezeClock(page);
      await page.goto(url);
      await enterPlayer(page, 'Rookie');
      await page.locator('#start:enabled').waitFor();
      await page.locator('.settings summary').click();
      await page.locator('#music').uncheck();
      await page.locator('#effects').uncheck();
      await page.locator('.settings summary').click();
      await page.locator('#level').selectOption('canyon');
      await seeText(page, '#scene-label', 'Crystal Canyon');
      await seeText(page, '#lesson-time', '40 seconds');
      assert.equal(await page.locator('#step').isChecked(), false);
      await page.screenshot({ path: 'test-results/canyon-setup.png' });
      await page.locator('#start').click();
      await page.clock.fastForward(8200);
      await seeText(page, '#cue-title', 'Bounce ahead');
      await seeText(page, '#next-move', 'Bounce beside knee');
      await seeText(page, '#detail-caption', 'Side view · Ahead →');
      assert.ok(await page.locator('#closeup[data-angle="side"][data-mirrored="false"]').isVisible());
      await page.clock.fastForward(260);
      await page.screenshot({ path: 'test-results/canyon-bounce-ahead.png' });
      await page.clock.fastForward(1300);
      await seeText(page, '#cue-title', 'Bounce beside knee');
      await page.screenshot({ path: 'test-results/canyon-bounce-beside.png' });
      await page.locator('#pause').click();
      await page.locator('#exit').click();

      await page.locator('#step').check();
      await seeText(page, '#lesson-stance', 'Small steps');
      await page.locator('#start').click();
      await page.clock.fastForward(8250);
      await seeText(page, '#cue-title', 'Two forward');
      await seeText(page, '#next-move', 'Two back');
      assert.match(await page.locator('#step-count').innerText(), /^[12] \/ 2$/);
      await page.screenshot({ path: 'test-results/canyon-steps.png' });
      await page.clock.fastForward(1550);
      await seeText(page, '#cue-title', 'Two back');
      await page.clock.fastForward(9300);
      await seeText(page, '#cue-title', 'Pass to your left');
      await page.clock.fastForward(22000);
      await page.locator('#finish-title').waitFor();
      assert.equal(await page.locator('#finish-title').innerText(), 'Crystal arch reached!');
      assert.match(await page.locator('#result').innerText(), /finished the 40-second lesson/);
      await page.locator('#back').click();
      await page.locator('#level').selectOption('forest');
      await seeText(page, '#scene-label', 'Rookie Forest');
      assert.ok(await page.locator('#step').isHidden());
      await page.locator('#level').selectOption('canyon');
      assert.equal(await page.locator('#step').isChecked(), false);
      assert.deepEqual(errors, []);
    } finally {
      await page.close();
    }
  });

  await t.test('the practice court teaches repeatable jump stops and fakes', async () => {
    const page = await browser.newPage({ viewport: { width: 1280, height: 720 } });
    const errors = recordErrors(page);
    try {
      await freezeClock(page);
      await page.goto(url);
      await enterPlayer(page, 'Rookie');
      await page.locator('#start:enabled').waitFor();
      await page.locator('.settings summary').click();
      await page.locator('#music').uncheck();
      await page.locator('#effects').uncheck();
      await page.locator('.settings summary').click();
      await page.locator('#level').selectOption('jump');
      await seeText(page, '#scene-label', 'Jump Stop');
      await page.locator('#start').click();
      await page.clock.fastForward(3200);
      await seeText(page, '#cue-title', 'Right hand');
      await page.clock.fastForward(750);
      await seeText(page, '#cue-title', 'Gather');
      await page.clock.fastForward(1080);
      await seeText(page, '#cue-title', 'Jump stop');
      assert.ok(await page.locator('#closeup').isVisible());
      await page.screenshot({ path: 'test-results/jump-stop.png' });
      await page.clock.fastForward(390);
      await seeText(page, '#cue-title', 'Hold the landing');
      await page.clock.fastForward(800);
      await seeText(page, '#cue-title', 'New rep');
      await page.clock.fastForward(18000);
      await seeText(page, '#finish-title', 'Jump-stop practice finished!');
      assert.ok(await page.locator('#result').isVisible());
      assert.ok(await page.locator('#reward-card').isHidden());
      await page.locator('#back').click();
      await page.locator('#level').selectOption('fakes');
      await page.locator('#start').click();
      await page.clock.fastForward(4300);
      await seeText(page, '#cue-title', 'Fake pass left');
      await page.screenshot({ path: 'test-results/fake-pass.png' });
      await page.clock.fastForward(1750);
      await seeText(page, '#cue-title', 'Drive right');
      await page.screenshot({ path: 'test-results/drive-right.png' });
      await page.clock.fastForward(1450);
      await seeText(page, '#cue-title', 'Gather and reset');
      await page.clock.fastForward(3500);
      await seeText(page, '#cue-title', 'Fake a shot');
      await page.screenshot({ path: 'test-results/pump-fake.png' });
      await page.clock.fastForward(1950);
      await seeText(page, '#cue-title', 'Dribble left');
      await page.clock.fastForward(800);
      await seeText(page, '#cue-title', 'Dribble right');
      assert.deepEqual(errors, []);
    } finally {
      await page.close();
    }
  });

  await t.test('shooting adventures, wall practice, and the gem shop share a playable flow', async () => {
    const page = await browser.newPage({ viewport: { width: 1280, height: 720 } });
    const errors = recordErrors(page);
    try {
      await freezeClock(page);
      await page.goto(url);
      await enterPlayer(page, 'Rookie');
      await page.locator('#start:enabled').waitFor();
      await page.locator('#open-shop').click();
      assert.ok(await page.locator('#gem-shop').isVisible());
      assert.ok(await page.locator('#shop-bounce-hat').isDisabled());
      await page.locator('#gem-shop button[type="submit"]').click();
      await page.locator('.settings summary').click();
      await page.locator('#music').uncheck();
      await page.locator('#effects').uncheck();
      await page.locator('.settings summary').click();
      await page.locator('#level').selectOption('harbor');
      await seeText(page, '#scene-label', 'Hoop Harbor');
      await page.locator('#start').click();
      await seeText(page, '#rhythm-mode', 'Adventure · Match the coach');
      await page.clock.fastForward(3700);
      await seeText(page, '#cue-title', 'Jump stop');
      await page.clock.fastForward(1300);
      await seeText(page, '#cue-title', 'Shoot');
      assert.match(await page.locator('#cue-hint').innerText(), /rim/);
      assert.ok(await page.locator('#hud.release-now').isVisible());
      await page.clock.fastForward(550);
      await seeText(page, '#cue-title', 'Hold your reach');
      await page.screenshot({ path: 'test-results/hoop-harbor.png' });
      await page.clock.fastForward(31000);
      assert.ok(await page.locator('#finish-gems').isVisible());
      await seeText(page, '#gem-balance', '5 gems');
      await page.locator('#replay').click();
      await page.clock.fastForward(35000);
      await seeText(page, '#gem-balance', '10 gems');
      await page.locator('#back').click();
      await page.locator('#open-shop').click();
      await page.locator('#shop-bounce-hat').click();
      await seeText(page, '#shop-balance', '0 gems');
      assert.equal(await page.locator('#world').getAttribute('data-gear'), 'bounce-hat');
      await page.screenshot({ path: 'test-results/gem-shop.png' });
      await page.locator('#gem-shop button[type="submit"]').click();
      await page.locator('#level').selectOption('rooftop');
      await page.locator('#wall-mode').check();
      await page.locator('#start').click();
      await page.clock.fastForward(2600);
      await seeText(page, '#cue-title', 'Fake pass left');
      await page.clock.fastForward(2200);
      await seeText(page, '#cue-title', 'Set both feet');
      await page.clock.fastForward(1200);
      await seeText(page, '#cue-title', 'Shoot');
      assert.match(await page.locator('#cue-hint').innerText(), /foam ball/);
      await page.screenshot({ path: 'test-results/rooftop-wall.png' });
      await page.locator('#pause').click();
      await page.locator('#exit').click();
      await page.locator('#level').selectOption('wall');
      assert.ok(await page.locator('#wall-option').isHidden());
      await page.locator('#start').click();
      await page.clock.fastForward(39000);
      assert.ok(await page.locator('#finish-gems').isHidden());
      await seeText(page, '#gem-balance', '0 gems');
      await page.reload();
      await enterPlayer(page, 'Rookie');
      await page.locator('#start:enabled').waitFor();
      assert.equal(await page.locator('#world').getAttribute('data-gear'), 'bounce-hat');
      await page.locator('#open-shop').click();
      await seeText(page, '#shop-bounce-hat', 'Remove');
      assert.ok(await page.locator('#shop-cloud-crown').isDisabled());
      await page.locator('#gem-shop button[type="submit"]').click();
      await page.locator('#level').selectOption('form');
      await seeText(page, '#lesson-tempo', 'Slow demo');
      await page.locator('#start').click();
      await seeText(page, '#rhythm-mode', 'Practice · Learn the steps');
      await page.clock.fastForward(7000);
      await seeText(page, '#cue-title', 'Lift the ball');
      await page.clock.fastForward(900);
      await seeText(page, '#cue-title', 'Shoot');
      await page.locator('#pause').click();
      await page.locator('#exit').click();
      await page.locator('#level').selectOption('drive');
      await seeText(page, '#scene-label', 'Drive and Shoot');
      await page.locator('#level').selectOption('garden');
      await page.locator('#start').click();
      await page.clock.fastForward(24500);
      await seeText(page, '#finish-title', 'Garden court cleared!');
      await seeText(page, '#gem-balance', '5 gems');
      await page.locator('#replay').click();
      await page.clock.fastForward(35000);
      await seeText(page, '#gem-balance', '10 gems');
      await page.locator('#next-level').click();
      await seeText(page, '#scene-label', 'Neon Switch');
      await page.locator('#start').click();
      await page.clock.fastForward(2600);
      await seeText(page, '#cue-title', 'Fake pass right');
      await page.clock.fastForward(850);
      await seeText(page, '#cue-title', 'Drive left');
      assert.match(await page.locator('#cue-hint').innerText(), /left foot/);
      await page.screenshot({ path: 'test-results/neon-switch.png' });
      await page.clock.fastForward(21000);
      await seeText(page, '#finish-title', 'Neon court cleared!');
      await page.locator('#replay').click();
      await page.clock.fastForward(26000);
      await page.locator('#back').click();
      await page.locator('#open-shop').click();
      await seeText(page, '#shop-balance', '20 gems');
      await page.locator('#shop-cloud-crown').click();
      await seeText(page, '#shop-balance', '0 gems');
      assert.equal(await page.locator('#world').getAttribute('data-gear'), 'cloud-crown');
      assert.deepEqual(errors, []);
    } finally {
      await page.close();
    }
  });

  await t.test('family playbook opens Eyes Up and chosen courts follow the player into an adventure', async () => {
    const page = await browser.newPage({ viewport: { width: 1280, height: 720 } });
    const errors = recordErrors(page);
    try {
      await freezeClock(page);
      await page.goto(url);
      await enterPlayer(page, 'Rookie');
      await page.locator('#start:enabled').waitFor();
      await page.getByRole('radio', { name: 'Creature Cove' }).check();
      await page.reload();
      await enterPlayer(page, 'Rookie');
      await page.locator('#start:enabled').waitFor();
      assert.ok(await page.getByRole('radio', { name: 'Creature Cove' }).isChecked());
      await page.getByText('Practice with a grown-up', { exact: true }).click();
      await page.locator('#play-look').click();
      assert.ok(await page.locator('#numbers-prize').isVisible());
      await page.locator('#preview-number-prize').click();
      assert.ok(await page.locator('#try-buy').isDisabled());
      await page.locator('#gem-shop button[type=submit]').click();
      await page.locator('#start').click();
      await page.clock.fastForward(6200);
      await seeText(page, '#cue-title', 'Say the number');
      assert.match(await page.locator('#cue-mark').innerText(), /^[1-5]$/);
      assert.ok(await page.locator('#look-signal').isVisible());
      await page.screenshot({ path: 'test-results/creature-cove.png' });
      await page.clock.fastForward(13000);
      assert.match(await page.locator('#cue-mark').innerText(), /^[1-5]$/);
      assert.match(await page.locator('#cue-hint').innerText(), /left/);
      await page.clock.fastForward(10000);
      assert.ok(await page.locator('#numbers-earned').isVisible());
      await page.locator('#wear-number-prize').click();
      assert.equal(await page.locator('#world').getAttribute('data-gear'), 'number-jersey');
      await page.locator('#next-level').click();
      await seeText(page, '#scene-label', 'Rookie Forest');
      await page.getByRole('radio', { name: 'Starlight Stage' }).check();
      await page.locator('#level').selectOption('harbor');
      await page.locator('#start').click();
      await page.clock.fastForward(5000);
      await seeText(page, '#cue-title', 'Shoot');
      await page.screenshot({ path: 'test-results/starlight-stage.png' });
      assert.deepEqual(errors, []);
    } finally {
      await page.close();
    }
  });

  await t.test('custom shooting game uses Prove It and Skills Lab counts observed reps', async () => {
    const page = await browser.newPage({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
    const errors = recordErrors(page);
    try {
      await page.addInitScript(() => {
        window.letterAudio = [];
        window.SpeechSynthesisUtterance = class { constructor(text) { this.text = text; } };
        speechSynthesis.getVoices = () => [{ localService: true, lang: 'en-US' }];
        speechSynthesis.speak = utterance => window.letterAudio.push(utterance.text);
      });
      await page.goto(url);
      await enterPlayer(page, 'Rocket');
      await page.locator('#open-shot-board').click();
      await page.locator('#shot-new').click();
      await page.locator('#shot-word').fill('GO');
      await page.locator('#shot-names input').nth(0).fill('Grandpa');
      await page.locator('#shot-names input').nth(1).fill('Rocket');
      await page.locator('#shot-setup button[type=submit]').click();
      await page.locator('#shot-music').click();
      await seeText(page, '#shot-music', '♫ Music on');
      for (let i = 0; i < 2; i++) {
        await page.locator('#shot-made').click();
        await page.locator('#shot-missed').click();
      }
      await seeText(page, '#shot-letter-call', '');
      await seeText(page, '#shot-turn', 'Grandpa shoots');
      assert.match(await page.locator('#shot-direction').innerText(), /Prove it/);
      await page.locator('#shot-made').click();
      await seeText(page, '#shot-turn', 'Grandpa wins!');
      await seeText(page, '#shot-letter-call', 'Rocket gets O · G O');
      assert.deepEqual(await page.evaluate(() => window.letterAudio), ['Rocket gets G.', 'Rocket gets O. They have G, O. Grandpa wins!']);
      await page.reload();
      await enterPlayer(page, 'Rocket');
      await page.locator('#open-shot-board').click();
      await page.locator('#shot-results button').click();
      await seeText(page, '#shot-turn', 'Grandpa wins!');
      await page.locator('#shot-undo').click();
      await seeText(page, '#shot-letter-call', '');
      assert.match(await page.locator('#shot-direction').innerText(), /Prove it/);
      await page.locator('#shot-board header button').click();
      await page.locator('#open-skill-board').click();
      await seeText(page, '#skill-name', 'Tunnel Challenge');
      assert.match(await page.locator('#skill-video').getAttribute('href'), /stationary-under-the-leg/);
      await page.locator('#skill-point').click();
      await seeText(page, '#skill-points', '1 / 6 reps');
      assert.deepEqual(errors, []);
    } finally { await page.close(); }
  });

  await t.test('both coached dribbles show a preview, a slow demo, and a playable prize', async () => {
    const page = await browser.newPage({ viewport: { width: 1100, height: 758 } });
    const errors = recordErrors(page);
    try {
      await freezeClock(page);
      await page.goto(url);
      await enterPlayer(page, 'Rocket');
      await page.locator('#open-skill-board').click();
      await page.locator('#play-coached-skill').click();
      await seeText(page, '#drill-prize-title', 'Tunnel Bolt Jersey');
      await page.locator('#preview-number-prize').click();
      assert.ok(await page.locator('#try-buy').isDisabled());
      await page.locator('#gem-shop button[type=submit]').click();
      for (const [level, hint, jersey] of [
        ['between', /through the gap/, 'tunnel-jersey'],
        ['behind', /behind your hips/, 'wrap-jersey'],
      ]) {
        await page.locator('#level').selectOption(level);
        await page.locator('#start').click();
        await page.clock.fastForward(7500);
        await seeText(page, '#cue-title', 'Watch one slow bounce');
        assert.match(await page.locator('#cue-hint').innerText(), hint);
        assert.ok(await page.locator('#closeup[data-angle=trick]').isVisible());
        await page.screenshot({ path: 'test-results/' + level + '-demo.png' });
        await page.clock.fastForward(16750);
        await seeText(page, '#cue-title', 'Your turn · Bounce');
        await page.clock.fastForward(31000);
        assert.ok(await page.locator('#numbers-earned').isVisible());
        await page.locator('#wear-number-prize').click();
        assert.equal(await page.locator('#world').getAttribute('data-gear'), jersey);
        await page.locator('#back').click();
      }
      assert.deepEqual(errors, []);
    } finally { await page.close(); }
  });

  await t.test('four coached passing lessons show their demo, practice, and prize', async () => {
    const page = await browser.newPage({ viewport: { width: 1100, height: 758 } });
    const errors = recordErrors(page);
    try {
      await freezeClock(page);
      await page.goto(url);
      await enterPlayer(page, 'Rocket');
      await page.locator('#open-skill-board').click();
      await page.locator('#skill-picker').selectOption({ label: 'Wall Bounce Target' });
      await page.locator('#play-coached-skill').click();
      await seeText(page, '#drill-prize-title', 'Wall Rally Jersey');
      for (const [lesson, jersey] of [
        ['wallBounce', 'rebound-jersey'], ['chestPass', 'assist-jersey'],
        ['overheadPass', 'skyline-jersey'], ['oneHandPass', 'precision-jersey'],
      ]) {
        await page.locator('#level').selectOption(lesson);
        assert.ok(await page.locator('#preview-number-prize').isVisible());
        await page.locator('#start').click();
        await page.clock.fastForward(7600);
        await seeText(page, '#cue-title', 'Watch one slow pass');
        assert.ok(await page.locator('#closeup[data-angle=pass]').isVisible());
        await page.screenshot({ path: 'test-results/' + lesson + '-court.png' });
        await page.clock.fastForward(lesson === 'oneHandPass' ? 15000 : 6600);
        await seeText(page, '#cue-title', 'Your turn · Pass');
        await page.clock.fastForward(45000);
        assert.ok(await page.locator('#numbers-earned').isVisible());
        await page.locator('#wear-number-prize').click();
        assert.equal(await page.locator('#world').getAttribute('data-gear'), jersey);
        await page.locator('#back').click();
      }
      assert.deepEqual(errors, []);
    } finally { await page.close(); }
  });

  await t.test('cone practice shows both the turn and the shot and unlocks a jersey', async () => {
    const page = await browser.newPage({ viewport: { width: 1100, height: 758 } });
    const errors = recordErrors(page);
    try {
      await freezeClock(page);
      await page.goto(url);
      await enterPlayer(page, 'Rocket');
      await page.locator('#level').selectOption('coneShot');
      await seeText(page, '#drill-prize-title', 'Corner Cutter Jersey');
      await page.locator('#start').click();
      await page.clock.fastForward(4300);
      await seeText(page, '#cue-title', 'Watch the turn');
      await page.screenshot({ path: 'test-results/cone-turn.png' });
      await page.clock.fastForward(2600);
      await seeText(page, '#cue-title', 'Stop and gather');
      await page.clock.fastForward(2000);
      await seeText(page, '#cue-title', 'Shoot');
      await page.clock.fastForward(52000);
      assert.ok(await page.locator('#numbers-earned').isVisible());
      await page.locator('#wear-number-prize').click();
      assert.equal(await page.locator('#world').getAttribute('data-gear'), 'cone-jersey');
      assert.deepEqual(errors, []);
    } finally { await page.close(); }
  });

  await t.test('three new cone lessons show their routes and award their own prizes', async () => {
    const page = await browser.newPage({ viewport: { width: 1100, height: 758 } });
    const errors = recordErrors(page);
    try {
      await freezeClock(page);
      await page.goto(url);
      await enterPlayer(page, 'Rocket');
      await page.locator('#open-skill-board').click();
      await page.locator('#skill-picker').selectOption({ label: 'Curl, Catch & Shoot' });
      await page.locator('#play-coached-skill').click();
      await seeText(page, '#drill-prize-title', 'Quick Catch Jersey');
      for (const [lesson, jersey] of [
        ['coneCurlShot', 'curl-jersey'], ['coneLine', 'line-jersey'], ['coneGates', 'gates-jersey'],
      ]) {
        await page.locator('#level').selectOption(lesson);
        await page.locator('#start').click();
        await page.clock.fastForward(4200);
        await seeText(page, '#cue-title', lesson === 'coneCurlShot' ? 'Watch the curl' : 'Watch the route');
        await page.clock.fastForward(3600);
        await seeText(page, '#cue-title', lesson === 'coneCurlShot' ? 'Catch the pass' : lesson === 'coneLine' ? 'Stop and turn' : 'Gather');
        await page.screenshot({ path: 'test-results/' + lesson + '-route.png' });
        await page.clock.fastForward(65000);
        await page.locator('#wear-number-prize').click();
        assert.equal(await page.locator('#world').getAttribute('data-gear'), jersey);
        await page.locator('#back').click();
      }
      assert.deepEqual(errors, []);
    } finally { await page.close(); }
  });

  await t.test('PIG shot clock pauses, expires without scoring, and resets after a shot', async () => {
    const page = await browser.newPage({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
    const errors = recordErrors(page);
    try {
      await page.addInitScript(() => {
        window.clockAudio = [];
        window.SpeechSynthesisUtterance = class { constructor(text) { this.text = text; } };
        speechSynthesis.getVoices = () => [];
        speechSynthesis.speak = utterance => window.clockAudio.push(utterance.text);
      });
      await freezeClock(page);
      await page.goto(url);
      await enterPlayer(page, 'Rocket');
      await page.locator('#open-shot-board').click();
      await page.locator('#shot-new').click();
      await page.locator('#shot-setup button[type=submit]').click();
      assert.ok(await page.locator('#shot-clock').isHidden());
      await page.locator('#shot-clock-limit').selectOption('10');
      await page.clock.fastForward(3200);
      await seeText(page, '#shot-clock-time', '07');
      await page.locator('#shot-clock-toggle').click();
      await page.clock.fastForward(15000);
      await seeText(page, '#shot-clock-time', '07');
      await page.locator('#shot-clock-toggle').click();
      await page.clock.runFor(8000);
      await seeText(page, '#shot-clock-status', 'Time’s up');
      assert.deepEqual(await page.evaluate(() => window.clockAudio), ['Three', 'Two', 'One', "Time's up!"]);
      await seeText(page, '#shot-turn', 'Player 1 shoots');
      await seeText(page, '#shot-letter-call', '');
      await page.locator('#shot-clock-reset').click();
      await seeText(page, '#shot-clock-time', '10');
      await page.locator('#shot-made').click();
      await seeText(page, '#shot-turn', 'Player 2 shoots');
      await seeText(page, '#shot-clock-time', '10');
      await page.clock.fastForward(2300);
      await seeText(page, '#shot-clock-time', '08');
      await page.locator('#shot-save').click();
      await seeText(page, '#open-shot-board', 'Play PIG / HORSE');
      assert.match(await page.locator('#shot-save-state').innerText(), /Game saved/);
      await page.clock.fastForward(15000);
      await page.reload();
      await enterPlayer(page, 'Rocket');
      await page.locator('#open-shot-board').click();
      await page.locator('#shot-saves button').click();
      assert.equal(await page.locator('#shot-clock-limit').inputValue(), '10');
      await seeText(page, '#shot-turn', 'Player 2 shoots');
      await seeText(page, '#shot-clock-time', '08');
      await seeText(page, '#shot-clock-toggle', 'Resume clock');
      await page.clock.fastForward(15000);
      await seeText(page, '#shot-clock-time', '08');
      assert.deepEqual(errors, []);
    } finally { await page.close(); }
  });

  await t.test('PIG offers visible word presets and keeps custom words available', async () => {
    const page = await browser.newPage({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
    const errors = recordErrors(page);
    try {
      await page.goto(url);
      await enterPlayer(page, 'Rocket');
      await page.locator('#open-shot-board').click();
      await page.locator('#shot-new').click();
      const presets = page.getByRole('group', { name: 'Pick a built-in word' });
      const pig = presets.getByRole('button', { name: 'PIG', exact: true });
      const horse = presets.getByRole('button', { name: 'HORSE', exact: true });
      const minecraft = presets.getByRole('button', { name: 'MINECRAFT', exact: true });
      const word = page.getByRole('textbox', { name: 'Game word (or type your own)' });
      assert.deepEqual(await presets.getByRole('group', { name: 'Pokémon' }).getByRole('button').allTextContents(),
        ['PIKACHU', 'EEVEE', 'GRENINJA', 'CHARMANDER', 'MEW']);
      assert.deepEqual(await presets.getByRole('group', { name: 'Basketball' }).getByRole('button').allTextContents(),
        ['DAME', 'JORDAN', 'JAMES', 'CURRY']);
      assert.ok(await presets.getByRole('button', { name: 'BLUEY', exact: true }).isVisible());
      assert.equal(await pig.getAttribute('aria-pressed'), 'true');
      await horse.tap();
      assert.equal(await word.inputValue(), 'HORSE');
      assert.equal(await horse.getAttribute('aria-pressed'), 'true');
      await word.fill('GO');
      assert.equal(await presets.locator('[aria-pressed="true"]').count(), 0);
      const start = page.getByRole('button', { name: 'Start new game' });
      await start.click();
      assert.equal(await page.getByLabel('0 of 2 letters').count(), 2);
      await page.getByRole('button', { name: 'New game', exact: true }).click();
      await minecraft.tap();
      await start.click();
      assert.equal(await page.getByLabel('0 of 9 letters').count(), 2);
      await page.locator('#shot-save').click();
      await page.reload();
      await enterPlayer(page, 'Rocket');
      await page.locator('#open-shot-board').click();
      await page.locator('#shot-saves button').filter({ hasText: 'MINECRAFT' }).click();
      await page.getByRole('button', { name: 'New game', exact: true }).click();
      assert.equal(await minecraft.getAttribute('aria-pressed'), 'true');
      assert.deepEqual(errors, []);
    } finally { await page.close(); }
  });

  await t.test('PIG game clock runs across turns, saves paused, and supports a game limit', async () => {
    const page = await browser.newPage({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
    const errors = recordErrors(page);
    try {
      await freezeClock(page);
      await page.goto(url);
      await enterPlayer(page, 'Coach J');
      await page.locator('#open-shot-board').click();
      await page.locator('#shot-new').click();
      await page.locator('#shot-setup button[type=submit]').click();
      await page.clock.fastForward(6100);
      await seeText(page, '#pig-game-time', '0:06');
      await page.locator('#shot-made').click();
      await page.clock.fastForward(4100);
      await seeText(page, '#pig-game-time', '0:10');
      assert.ok(await page.locator('#shot-clock').isHidden());
      await page.locator('#shot-save').click();
      await page.reload();
      await enterPlayer(page, 'Coach J');
      await page.locator('#open-shot-board').click();
      await page.locator('#shot-saves button').click();
      await seeText(page, '#pig-game-time', '0:10');
      await seeText(page, '#pig-game-time-note', 'Game paused');
      await seeText(page, '#shot-turn', 'Player 2 shoots');
      await page.locator('#pig-game-time-limit').selectOption('180');
      await seeText(page, '#pig-game-time', '2:50');
      await page.locator('#pig-game-time-toggle').click();
      await page.clock.fastForward(171000);
      await seeText(page, '#pig-game-time-note', 'Game time’s up');
      await seeText(page, '#shot-turn', 'Player 2 shoots');
      assert.deepEqual(errors, []);
    } finally { await page.close(); }
  });

  await t.test('Court Critters and Quarry Crew have distinct previews and save customization', async () => {
    const page = await browser.newPage({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
    const errors = recordErrors(page);
    try {
      await page.goto(url);
      await enterPlayer(page, 'Rocket');
      await page.locator('#open-character').click();
      const picker = page.locator('#character-model');
      const preview = page.locator('#character-view');
      const capture = () => preview.evaluate(canvas => canvas.toDataURL());
      const portraits = new Set([await capture()]);
      for (const model of ['skipper-hound', 'fizz-squirrel', 'ripple-frog', 'moss-golem', 'lantern-miner']) {
        await picker.selectOption(model);
        const portrait = await capture();
        assert.ok(!portraits.has(portrait), model + ' draws a unique preview');
        portraits.add(portrait);
        await preview.screenshot({ path: 'test-results/character-' + model + '.png' });
      }
      await page.locator('#character-nickname').fill('Glow');
      await page.locator('#character-custom-trim').check();
      const defaultTrim = await capture();
      await page.locator('#character-trim').fill('#9eff71');
      assert.notEqual(await capture(), defaultTrim);
      await page.getByRole('button', { name: 'Save character' }).click();
      await seeText(page, '#character-active-name', 'Glow');
      assert.equal(await page.locator('#world').getAttribute('data-coach'), 'lantern-miner');
      await page.reload();
      await enterPlayer(page, 'Rocket');
      await page.locator('#open-character').click();
      assert.equal(await picker.inputValue(), 'lantern-miner');
      assert.equal(await page.locator('#character-nickname').inputValue(), 'Glow');
      assert.equal(await page.locator('#character-trim').inputValue(), '#9eff71');
      assert.deepEqual(errors, []);
    } finally { await page.close(); }
  });

  await t.test('court games resume independently and custom characters stay with each username', async () => {
    const page = await browser.newPage({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
    const errors = recordErrors(page);
    try {
      await page.goto(url);
      await enterPlayer(page, 'Rocket');
      await page.locator('#open-character').click();
      await page.locator('#character-model').selectOption('dame-tribute');
      await page.locator('#character-nickname').fill('Blue Bounce');
      await page.locator('#character-custom-trim').check();
      await page.locator('#character-trim').fill('#9eff71');
      await page.locator('#character-form button[type=submit]').click();
      await seeText(page, '#character-active-name', 'Blue Bounce');
      assert.equal(await page.locator('#world').getAttribute('data-coach'), 'dame-tribute');
      await page.locator('#open-world-game').click();
      await page.locator('#court-game-names input').nth(0).fill('Rocket');
      await page.locator('#court-game-names input').nth(1).fill('Grandpa');
      await page.locator('#court-game-setup button[type=submit]').click();
      await page.locator('[data-court-shot=make][data-lane="0"]').click();
      await page.locator('[data-court-shot=miss][data-lane="0"]').click();
      await seeText(page, '#court-game-turn', 'Grandpa shoots');
      await page.locator('#court-game-save').click();
      await page.locator('#open-bump-game').click();
      assert.ok(await page.locator('#world-map').isHidden());
      assert.equal(await page.locator('#court-game-count').inputValue(), '3');
      await page.locator('#court-game-setup button[type=submit]').click();
      await page.locator('[data-court-shot=make][data-lane="1"]').click();
      await seeText(page, '#court-game-status', 'Player 1 is out.');
      await page.locator('#court-game-save').click();
      await page.reload();
      await enterPlayer(page, 'Rocket');
      await seeText(page, '#character-active-name', 'Blue Bounce');
      await page.locator('#open-world-game').click();
      await seeText(page, '#court-game-turn', 'Grandpa shoots');
      await page.locator('#court-game-save').click();
      await page.locator('#open-bump-game').click();
      await seeText(page, '#court-game-turn', 'Player 3 leads · Player 2 follows');
      await page.locator('#court-game-save').click();
      await page.locator('#edition').click();
      await enterPlayer(page, 'Piper');
      await seeText(page, '#character-active-name', 'Rookie');
      assert.deepEqual(errors, []);
    } finally { await page.close(); }
  });

  await t.test('player wallets, fitting room, personal music and shooting challenge', async () => {
    const page = await browser.newPage({ viewport: { width: 1280, height: 720 } });
    const errors = recordErrors(page);
    try {
      await freezeClock(page);
      await page.goto(url);
      await enterPlayer(page, 'Rookie');
      await page.locator('#start:enabled').waitFor();
      await page.setViewportSize({ width: 805, height: 920 });
      await page.locator('#level').selectOption('wall');
      await page.clock.fastForward(32);
      const shopButton = await page.locator('#open-shop').boundingBox();
      const stage = await page.locator('#stage').boundingBox();
      assert.ok(shopButton.x + shopButton.width <= stage.x);
      await page.screenshot({ path: 'test-results/shop-width.png', fullPage: true });
      await page.locator('#quick-jam').click();
      await page.clock.fastForward(5800);
      await seeText(page, '#cue-title', 'Stop! Freeze');
      await page.clock.fastForward(31000);
      await seeText(page, '#wallet', 'Rookie · ◆ 5 gems');
      await page.locator('#replay').click();
      await page.clock.fastForward(31000);
      await seeText(page, '#wallet', 'Rookie · ◆ 10 gems');
      await page.locator('#back').click();
      await page.locator('#open-shop').click();
      await page.getByRole('button',{name:'Try on Aurora All-Star Kit'}).click();
      assert.ok(await page.locator('#outfit-view').isVisible());
      await page.locator('#turn-player').click();
      await seeText(page, '#turn-player','See front');
      assert.equal(await page.locator('#world').getAttribute('data-gear'), '');
      await page.screenshot({path:'test-results/fitting-room.png'});
      await page.locator('#shop-lava').click();
      await seeText(page,'#shop-balance','0 gems');
      await page.locator('#gem-shop button[type=submit]').click();
      await page.locator('#edition').click();
      await page.locator('#username').fill('rocket@example.test');
      await page.getByRole('button', { name: 'Continue', exact: true }).click();
      assert.ok(await page.locator('#player-error').isVisible());
      await enterPlayer(page, 'Rocket');
      assert.equal(await page.locator('#world').getAttribute('data-gear'), '');
      await page.reload();
      assert.equal(await page.locator('#username').inputValue(), 'Rocket');
      await enterPlayer(page, 'rocket');
      await seeText(page, '#wallet', 'rocket · ◆ 0 gems');
      await page.evaluate(() => {
        localStorage.setItem('dq.nickname.comet', 'Coach J');
        localStorage.setItem('dq.player.comet.dribblequest.finish.old', '1');
      });
      await page.reload();
      await enterPlayer(page, 'Coach J');
      await seeText(page, '#wallet', 'Coach J · ◆ 10 gems');
      await page.locator('#edition').click();
      await enterPlayer(page, 'rookie');
      assert.equal(await page.locator('#world').getAttribute('data-gear'), 'lava');
      await page.locator('.settings summary').click();
      await page.locator('#song-file').setInputFiles('src/assets/shiny-tech.mp3');
      await seeText(page,'#song-status','shiny-tech.mp3');
      assert.equal(await page.locator('#track').inputValue(),'personal');
      await page.getByText('Practice with a grown-up', { exact: true }).click();
      await page.locator('#play-freeze').click();
      await page.clock.fastForward(3500);
      assert.match(await page.locator('#cue-hint').innerText(), /shoulder-width/);
      await page.clock.fastForward(12000);
      assert.match(await page.locator('#cue-hint').innerText(), /Guide hand/);
      assert.deepEqual(errors, []);
    } finally { await page.close(); }
  });

  await t.test('phone touch, resize, reduced motion and readable controls', async () => {
    const page = await browser.newPage({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, reducedMotion: 'reduce' });
    const errors = recordErrors(page);
    try {
      await freezeClock(page);
      await page.goto(url);
      await enterPlayer(page, 'Rookie');
      await page.locator('#start:enabled').waitFor();
      assert.ok(await page.locator('#reduced').isChecked());
      await page.locator('.settings summary').tap();
      await page.locator('#music').uncheck();
      await page.locator('#effects').uncheck();
      await page.locator('#start').tap();
      await page.locator('#pause').waitFor();
      for (const selector of ['#pause', '#world', '#cue-title', '#next-move']) {
        const rect = await page.locator(selector).boundingBox();
        assert.ok(rect.y >= 0 && rect.y + rect.height <= 844, selector);
        assert.ok(rect.x >= 0 && rect.x + rect.width <= 390, selector);
      }
      await page.setViewportSize({ width: 844, height: 390 });
      await page.clock.fastForward(32);
      await page.waitForFunction(() => {
        const canvas = document.querySelector('#world');
        return Math.abs(canvas.width / canvas.height - canvas.clientWidth / canvas.clientHeight) < .02
          && canvas.clientWidth > 700;
      });
      for (const selector of ['#pause', '#world', '#cue-title', '#next-move']) {
        const rect = await page.locator(selector).boundingBox();
        assert.ok(rect.y >= 0 && rect.y + rect.height <= 390, selector);
        assert.ok(rect.x >= 0 && rect.x + rect.width <= 844, selector);
      }
      await page.screenshot({ path: 'test-results/rookie-phone-landscape.png' });
      await page.locator('#pause').tap();
      await page.locator('#resume').tap();
      assert.ok(await page.locator('#interruption').isHidden());
      await page.locator('#pause').tap();
      await page.locator('#exit').tap();
      await page.locator('#level').selectOption('canyon');
      await page.locator('#start').tap();
      await page.clock.fastForward(8300);
      await seeText(page, '#cue-title', 'Bounce ahead');
      assert.ok(await page.locator('#closeup[data-angle="side"]').isVisible());
      for (const selector of ['#pause', '#cue-title', '#cue-hint', '#step-count', '#next-move']) {
        const rect = await page.locator(selector).boundingBox();
        assert.ok(rect.y >= 0 && rect.y + rect.height <= 390, selector);
        assert.ok(rect.x >= 0 && rect.x + rect.width <= 844, selector);
      }
      await page.screenshot({ path: 'test-results/canyon-phone-landscape.png' });
      await page.clock.fastForward(34000);
      await page.locator('#reward-card').waitFor();
      for (const selector of ['#wear-reward', '#replay']) {
        const rect = await page.locator(selector).boundingBox();
        assert.ok(rect.y >= 0 && rect.y + rect.height <= 390, selector);
      }
      await page.locator('#wear-reward').tap();
      assert.equal(await page.locator('#world').getAttribute('data-jersey'), 'neon');
      await page.locator('#replay').tap();
      await page.clock.fastForward(42000);
      await page.locator('#back').tap();
      await page.locator('#open-shop').tap();
      const shopBounds = await page.locator('#gem-shop').boundingBox();
      assert.ok(shopBounds.y >= 0 && shopBounds.y + shopBounds.height <= 390);
      await page.locator('#shop-bounce-hat').tap();
      await seeText(page, '#shop-balance', '0 gems');
      assert.equal(await page.locator('#world').getAttribute('data-gear'), 'bounce-hat');
      assert.deepEqual(errors, []);
    } finally {
      await page.close();
    }
  });

  await t.test('jerseys reward a finish, never an exit, and equip after reload', async () => {
    const page = await browser.newPage({ viewport: { width: 1280, height: 720 } });
    const errors = recordErrors(page);
    try {
      await page.clock.install();
      await page.goto(url);
      await enterPlayer(page, 'Rookie');
      await page.locator('#start:enabled').waitFor();
      await page.locator('.settings summary').click();
      await page.locator('#music').uncheck();
      await page.locator('#effects').uncheck();
      await page.locator('.settings summary').click();
      await page.locator('#jersey-toggle').click();
      assert.ok(await page.getByRole('button', { name: 'Neon 1 finish' }).isDisabled());
      await page.locator('#start').click();
      await page.clock.fastForward(9500);
      await page.locator('#pause').click();
      await page.locator('#restart').click();
      await page.clock.fastForward(1000);
      await page.locator('#pause').click();
      await page.locator('#exit').click();
      await seeText(page, '#finish-count', '0 rounds finished');
      await page.locator('#start').click();
      await page.clock.fastForward(46000);
      await page.locator('#reward-card').waitFor();
      await seeText(page, '#reward-title', 'Neon jersey unlocked!');
      await page.screenshot({ path: 'test-results/neon-unlock.png' });
      await page.locator('#wear-reward').click();
      assert.equal(await page.locator('#world').getAttribute('data-jersey'), 'neon');

      await page.reload();
      await enterPlayer(page, 'Rookie');
      await page.locator('#start:enabled').waitFor();
      assert.equal(await page.locator('#world').getAttribute('data-jersey'), 'neon');
      await page.locator('#jersey-toggle').click();
      await seeText(page, '#finish-count', '1 round finished');
      assert.equal(await page.getByRole('button', { name: 'Neon Wearing' }).getAttribute('aria-pressed'), 'true');
      assert.ok(await page.getByRole('button', { name: 'Sunburst 3 finishes' }).isDisabled());
      await page.screenshot({ path: 'test-results/wardrobe.png' });
      await page.getByRole('button', { name: 'Starter Ready to wear' }).click();
      assert.equal(await page.locator('#world').getAttribute('data-jersey'), 'starter');
      await page.locator('.settings summary').click();
      await page.locator('#music').uncheck();
      await page.locator('#effects').uncheck();
      await page.locator('.settings summary').click();
      await page.locator('#level').selectOption('summit');
      await seeText(page, '#scene-label', 'Lantern Summit');
      await page.locator('#jersey-toggle').click();
      await page.evaluate(() => window.scrollTo(0, 0));
      await page.screenshot({ path: 'test-results/lantern-summit.png' });
      await page.locator('#start').click();
      await page.clock.fastForward(7600);
      await seeText(page, '#cue-title', 'Switch hands');
      await page.clock.fastForward(30000);
      await seeText(page, '#reward-title', 'Coach Sky unlocked!');
      await page.locator('#wear-reward').click();
      assert.equal(await page.locator('#world').getAttribute('data-coach'), 'sky');
      await page.reload();
      await enterPlayer(page, 'Rookie');
      await page.locator('#start:enabled').waitFor();
      assert.equal(await page.locator('#world').getAttribute('data-coach'), 'sky');
      assert.deepEqual(errors, []);
    } finally {
      await page.close();
    }
  });

  await t.test('music preview, soundtrack choice, and independent effect settings', async () => {
    const page = await browser.newPage({ viewport: { width: 1280, height: 720 } });
    const errors = recordErrors(page);
    try {
      await page.addInitScript(() => {
        const create = AudioContext.prototype.createOscillator;
        const startAudio = AudioScheduledSourceNode.prototype.start;
        const startBuffer = AudioBufferSourceNode.prototype.start;
        const stopAudio = AudioScheduledSourceNode.prototype.stop;
        window.frequencies = [];
        window.waves = [];
        window.cancellations = 0;
        window.recordings = [];
        AudioScheduledSourceNode.prototype.start = function (...args) {
          if (this instanceof OscillatorNode) window.waves.push(this.type);
          return startAudio.apply(this, args);
        };
        AudioBufferSourceNode.prototype.start = function (...args) {
          if (this.buffer?.duration > 10) {
            const data = this.buffer.getChannelData(0);
            window.recordings.push({ offset: args[1], rate: this.playbackRate.value,
              audible: data.subarray(0, 44100).some(sample => Math.abs(sample) > .05) });
          }
          return startBuffer.apply(this, args);
        };
        AudioScheduledSourceNode.prototype.stop = function (...args) {
          if (!args.length) window.cancellations++;
          return stopAudio.apply(this, args);
        };
        AudioContext.prototype.createOscillator = function () {
          const oscillator = create.call(this);
          const set = oscillator.frequency.setValueAtTime.bind(oscillator.frequency);
          oscillator.frequency.setValueAtTime = (value, time) => {
            window.frequencies.push(value);
            return set(value, time);
          };
          return oscillator;
        };
      });
      await page.goto(url);
      await enterPlayer(page, 'Rookie');
      await page.locator('.settings summary').click();
      assert.equal(await page.locator('#track').inputValue(), 'shiny');
      await page.locator('#track').selectOption('cipher');
      assert.equal(await page.evaluate(() => window.frequencies.length), 0);
      await page.locator('#music-preview').click();
      await page.waitForFunction(() => window.recordings.length === 1);
      const sample = await page.evaluate(() => window.recordings[0]);
      assert.equal(sample.offset, 0);
      assert.ok(Math.abs(sample.rate - 1) < .0001);
      assert.equal(sample.audible, true);
      await page.locator('#music-preview').click();
      assert.ok(await page.evaluate(() => window.cancellations > 0));
      await seeText(page, '#music-preview', '♪ Preview music');
      await page.locator('#track').selectOption('trail');
      await page.evaluate(() => { window.waves.length = 0; });
      await page.locator('#music-preview').click();
      await page.waitForFunction(() => window.waves.includes('triangle'));
      assert.equal(await page.evaluate(() => window.recordings.length), 1);
      await page.locator('#music-preview').click();
      await page.locator('#track').selectOption('shiny');
      const shinyAsset = page.waitForResponse(response => response.url().includes('shiny-tech-') && response.ok());
      await page.locator('#music-preview').click();
      await shinyAsset;
      await page.waitForFunction(() => window.recordings.length === 2);
      assert.ok(await page.evaluate(() => Math.abs(window.recordings[1].rate - 150 / 138) < .0001 && window.recordings[1].audible));
      await page.locator('#music-preview').click();
      for (const [track, filename, count] of [['sequel', 'shiny-tech-ii-', 3], ['realizer', 'realizer-', 4]]) {
        await page.locator('#track').selectOption(track);
        const response = page.waitForResponse(item => item.url().includes(filename) && item.ok());
        await page.locator('#music-preview').click();
        await response;
        await page.waitForFunction(n => window.recordings.length === n && window.recordings[n - 1].audible, count);
        await page.locator('#music-preview').click();
      }
      await page.locator('#track').selectOption('cipher');
      await page.locator('#music').uncheck();
      await page.evaluate(() => { window.frequencies.length = 0; });
      assert.equal(await page.evaluate(() => window.frequencies.length), 0);
      await page.locator('#start').click();
      await page.waitForFunction(() => window.frequencies.includes(523.25));
      assert.ok(!(await page.evaluate(() => window.frequencies.includes(142))));
      assert.equal(await page.evaluate(() => window.recordings.length), 4);
      await page.locator('#pause').click();
      const count = await page.evaluate(() => window.frequencies.length);
      await page.waitForTimeout(350);
      assert.equal(await page.evaluate(() => window.frequencies.length), count);
      await page.locator('#exit').click();
      await page.locator('#music').check();
      await page.locator('#effects').uncheck();
      await page.evaluate(() => { window.frequencies.length = 0; });
      await page.locator('#start').click();
      await page.waitForFunction(() => window.recordings.length === 5);
      assert.ok(!(await page.evaluate(() => window.frequencies.includes(523.25))));
      await page.waitForTimeout(500);
      await page.locator('#pause').click();
      const canceled = await page.evaluate(() => window.cancellations);
      await page.waitForTimeout(350);
      assert.equal(await page.evaluate(() => window.recordings.length), 5);
      await page.locator('#resume').click();
      await page.waitForFunction(() => window.recordings.length === 6);
      assert.ok(await page.evaluate(() => window.recordings[5].offset - window.recordings[4].offset > .4));
      await page.locator('#pause').click();
      assert.ok(await page.evaluate(count => window.cancellations > count, canceled));
      assert.deepEqual(errors, []);
    } finally {
      await page.close();
    }
  });

  await t.test('missing WebGL produces an actionable screen', async () => {
    const page = await browser.newPage({ viewport: { width: 1280, height: 720 } });
    const errors = recordErrors(page);
    try {
      await page.addInitScript(() => {
        const getContext = HTMLCanvasElement.prototype.getContext;
        HTMLCanvasElement.prototype.getContext = function (type, ...options) {
          return type === 'webgl2' ? null : getContext.call(this, type, ...options);
        };
      });
      await page.goto(url);
      await page.locator('#error-title').waitFor();
      assert.ok(await page.locator('#start').isDisabled());
      assert.match(await page.locator('#error-message').innerText(), /WebGL 2/);
      assert.deepEqual(errors, []);
    } finally {
      await page.close();
    }
  });
});
