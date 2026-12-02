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

async function seeText(page, selector, text) {
  await page.waitForFunction(({ selector, text }) => document.querySelector(selector)?.textContent === text, { selector, text });
}

test('Rookie Forest production build in Chromium', { timeout: 90000 }, async t => {
  const server = await preview({ logLevel: 'silent', preview: { host: '127.0.0.1', port: 0 } });
  t.after(() => new Promise((resolve, reject) => server.httpServer.close(error => error ? reject(error) : resolve())));
  const url = `http://127.0.0.1:${server.httpServer.address().port}/`;
  const browser = await chromium.launch(options);
  t.after(() => browser.close());
  t.diagnostic(`Chromium ${browser.version()} on ${process.platform}`);
  await mkdir('test-results', { recursive: true });

  await t.test('desktop lesson, previews, pause/resume, background, completion and replay', async () => {
    const page = await browser.newPage({ viewport: { width: 1280, height: 720 } });
    const errors = recordErrors(page);
    let frameCount = 0;
    try {
      await page.clock.install();
      await page.goto(url);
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
      await page.clock.fastForward(3450);
      await seeText(page, '#cue-title', 'Left hand');
      await seeText(page, '#next-move', 'Pass to your right');
      await page.screenshot({ path: 'test-results/rookie-left.png' });
      await page.keyboard.press('Escape');
      await page.locator('#interruption').waitFor();
      const frozen = await page.locator('#progress').getAttribute('style');
      await page.clock.fastForward(6000);
      assert.equal(await page.locator('#progress').getAttribute('style'), frozen);
      await page.locator('#resume').click();
      await page.clock.fastForward(9500);
      await seeText(page, '#cue-title', 'Pass to your right');
      await seeText(page, '#next-move', 'Right hand');
      await page.clock.fastForward(3100);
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
      await page.clock.fastForward(8900);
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
      await page.clock.fastForward(6200);
      await seeText(page, '#cue-title', 'Switch hands');
      await seeText(page, '#next-move', 'Forest gate');
      await page.clock.fastForward(11900);
      await seeText(page, '#cue-title', 'Hold your ball');
      assert.ok(await page.locator('#closeup').isHidden());
      await page.screenshot({ path: 'test-results/rookie-gate.png' });
      await page.clock.fastForward(4000);
      await page.locator('#finish-title').waitFor();
      assert.match(await page.locator('#result').innerText(), /finished the 45-second lesson/);
      await page.locator('#replay').click();
      await seeText(page, '#cue-title', 'Get ready');
      await seeText(page, '#time', '0:45');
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

  await t.test('phone touch, resize, reduced motion and readable controls', async () => {
    const page = await browser.newPage({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, reducedMotion: 'reduce' });
    const errors = recordErrors(page);
    try {
      await page.goto(url);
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
      assert.deepEqual(errors, []);
    } finally {
      await page.close();
    }
  });

  await t.test('music and bounce sound can play independently using a start gesture', async () => {
    const page = await browser.newPage({ viewport: { width: 1280, height: 720 } });
    const errors = recordErrors(page);
    try {
      await page.addInitScript(() => {
        const create = AudioContext.prototype.createOscillator;
        window.frequencies = [];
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
      await page.locator('.settings summary').click();
      await page.locator('#music').uncheck();
      assert.equal(await page.evaluate(() => window.frequencies.length), 0);
      await page.locator('#start').click();
      await page.waitForFunction(() => window.frequencies.some(pitch => pitch >= 523 && pitch < 650));
      assert.ok(!(await page.evaluate(() => window.frequencies.includes(142))));
      await page.locator('#pause').click();
      const count = await page.evaluate(() => window.frequencies.length);
      await page.waitForTimeout(350);
      assert.equal(await page.evaluate(() => window.frequencies.length), count);
      await page.locator('#exit').click();
      await page.locator('#music').check();
      await page.locator('#effects').uncheck();
      await page.evaluate(() => { window.frequencies.length = 0; });
      await page.locator('#start').click();
      await page.waitForFunction(() => window.frequencies.includes(142));
      assert.ok(!(await page.evaluate(() => window.frequencies.some(pitch => pitch >= 523 && pitch < 650))));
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
