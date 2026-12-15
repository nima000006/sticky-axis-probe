import { existsSync, readdirSync } from 'node:fs';
import { dirname } from 'node:path';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { chromium, firefox } from 'playwright';
const file = new URL('./sticky-axis-probe.html', import.meta.url).href;
for (const engine of [chromium, firefox]) {
  const sys = engine.name() === 'chromium' ? process.env.CHROMIUM_EXECUTABLE || (existsSync('/usr/lib/chromium/chromium') ? '/usr/bin/chromium' : undefined) : undefined;
  const cache = dirname(dirname(dirname(engine.executablePath())));
  const shell = engine.name() === 'chromium' && existsSync(cache) && readdirSync(cache).some(x => x.startsWith('chromium_headless_shell-'));
  test(engine.name() + ' offline fixture: layout, x/y movement, RTL, and keyboard reset at 320px', {
    skip: !sys && !shell && !existsSync(engine.executablePath()) ? 'Browser installation unavailable' : false,
  }, async () => {
    const browser = await engine.launch({executablePath:sys});
    try {
      const page = await browser.newPage({viewport:{width:320,height:760},offline:true});
      await page.goto(file);
      const read = async (id) => parseFloat(await page.getByTestId(id).innerText());
      const run = async () => {
        await page.getByRole('button',{name:'Run probe'}).click();
        await page.waitForFunction(() => document.querySelector('[data-testid="outer"]')?.textContent === '160 px');
      };
      assert.equal(await page.evaluate(() => document.documentElement.scrollWidth), 320);
      await run();
      const auto = [await read('header'), await read('column')];
      assert.equal(await read('inner'),180);
      assert.ok(Math.abs(auto[1]) <= 1, 'Pinned column should stay at logical start');
      await page.getByLabel('Table direction').selectOption('rtl');
      await run();
      assert.equal(await read('inner'),180);
      assert.ok(Math.abs(await read('column')) <= 1);
      const reset = page.getByRole('button',{name:'Reset scroll'});
      await reset.focus();
      await page.keyboard.press('Enter');
      await page.waitForFunction(() => document.querySelector('[data-testid="outer"]')?.textContent === '0 px');
      assert.equal(await read('inner'),0);
      assert.equal(await reset.evaluate(x => x === document.activeElement),true);
      await page.getByLabel('Inner overflow').selectOption('clip');
      await run();
      const clip = [await read('header'), await read('column')];
      assert.equal(await read('inner'),0);
      assert.ok(Math.abs(clip[0]) <= 1, 'Header should align with outer edge in clip fixture');
      console.log(engine.name(), browser.version(), {auto,clip});
    } finally { await browser.close(); }
  });
}
