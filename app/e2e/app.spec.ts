import { expect, test, type Page } from '@playwright/test';

const isPhone = (page: Page) => (page.viewportSize()?.width ?? 1000) < 760;

async function noHorizontalOverflow(page: Page) {
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
  expect(overflow, 'horizontal page overflow (px)').toBeLessThanOrEqual(0);
}

test.describe('layout on every viewport', () => {
  for (const path of ['/', '/source/lead-vocal', '/source/lead-vocal?filter=Compression', '/library', '/console/compressor', '/troubleshoot', '/troubleshoot/feedback', '/festival', '/artists', '/tools/delay', '/glossary', '/saved', '/more', '/settings', '/packs', '/coverage', '/card/kick-eq']) {
    test(`no horizontal overflow: ${path}`, async ({ page }) => {
      await page.goto(path);
      await expect(page.locator('h1, h2').first()).toBeVisible();
      await noHorizontalOverflow(page);
    });
  }

  test('bottom nav is reachable and does not cover the last content (phones)', async ({ page }) => {
    test.skip(!isPhone(page), 'phone only');
    await page.goto('/');
    const nav = page.getByRole('navigation', { name: 'Main navigation' }).last();
    await expect(nav).toBeVisible();
    for (const name of ['Mix', 'Library', 'Console', 'Saved', 'More']) {
      const box = await nav.getByRole('link', { name }).boundingBox();
      expect(box!.height).toBeGreaterThanOrEqual(44);
      expect(box!.width).toBeGreaterThanOrEqual(44);
    }
    await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
    const footer = await page.locator('footer.app-footer').boundingBox();
    const navBox = await nav.boundingBox();
    expect(footer!.y + footer!.height).toBeLessThanOrEqual(navBox!.y + 1);
  });

  test('home opens on the Source Selector with two-column tiles on phones', async ({ page }) => {
    await page.goto('/');
    await expect(page.getByRole('button', { name: 'By source' })).toHaveAttribute('aria-pressed', 'true');
    const tiles = page.locator('.source-tile');
    const a = await tiles.nth(0).boundingBox(), b = await tiles.nth(1).boundingBox();
    if (isPhone(page)) expect(Math.abs(a!.y - b!.y)).toBeLessThan(2); // side by side
  });

  test('touch targets on a card are at least 44px', async ({ page }) => {
    await page.goto('/source/kick');
    for (const el of await page.locator('.graph-ref .mix-star, .graph-ref .graph-more, .source-tabs .chip').all()) {
      const box = await el.boundingBox();
      if (box) expect(box.height).toBeGreaterThanOrEqual(44);
    }
  });
});

test.describe('core flows', () => {
  test('Lead vocals → Compression in ≤3 taps with readable 3:1, timing and GR', async ({ page }) => {
    await page.goto('/');
    await page.getByRole('link', { name: /Lead vocals/ }).click(); // tap 1
    await page.getByRole('button', { name: 'Compression', exact: true }).click(); // tap 2
    const card = page.getByRole('article', { name: 'Vocal compression' });
    await expect(card.getByText('3:1')).toBeVisible();
    await expect(card.getByText('10–20 ms')).toBeVisible();
    await expect(card.getByText('3–6 dB')).toBeVisible();
    const size = await card.getByText('3:1').evaluate((el) => parseFloat(getComputedStyle(el).fontSize));
    expect(size).toBeGreaterThanOrEqual(16);
  });

  test('EQ card shows chart and text; FX tab works in processing view', async ({ page }) => {
    await page.goto('/source/lead-vocal?filter=EQ');
    await expect(page.getByRole('img', { name: /Lead vocal clarity — illustrative EQ chart/ })).toBeVisible();
    await expect(page.getByText('80–120 Hz').first()).toBeVisible();
    await page.goto('/?view=processing');
    await page.getByRole('tab', { name: 'FX' }).click();
    await expect(page.getByRole('article', { name: 'Vocal reverb in a live room' })).toBeVisible();
  });

  test('card detail: back restores the filtered list and scroll position', async ({ page }) => {
    await page.goto('/source/lead-vocal');
    await page.getByRole('button', { name: 'FX' }).click();
    const link = page.getByRole('link', { name: 'View guide: Slapback vocal delay' });
    await link.scrollIntoViewIfNeeded();
    await link.click({ trial: true }); // let Playwright do any actionability scrolling before we measure
    const y = await page.evaluate(() => window.scrollY);
    if (test.info().project.name !== 'desktop') expect(y).toBeGreaterThan(0); // desktop list fits on screen
    await link.click();
    await expect(page.getByRole('dialog', { name: 'Slapback vocal delay' })).toBeVisible();
    await page.goBack();
    await expect(page.getByRole('dialog')).toHaveCount(0);
    await expect(page.getByRole('button', { name: 'FX' })).toHaveAttribute('aria-pressed', 'true');
    expect(Math.abs((await page.evaluate(() => window.scrollY)) - y)).toBeLessThan(5);
  });

  test('back from source page restores home scroll', async ({ page }) => {
    await page.goto('/');
    await page.getByRole('link', { name: /Bass guitar/ }).scrollIntoViewIfNeeded();
    const y = await page.evaluate(() => window.scrollY);
    await page.getByRole('link', { name: /Bass guitar/ }).click();
    await expect(page.getByRole('heading', { name: 'Bass guitar' })).toBeVisible();
    await page.goBack();
    await expect(page.getByRole('heading', { name: 'Mix reference' })).toBeVisible();
    await expect.poll(() => page.evaluate(() => window.scrollY)).toBeGreaterThan(y - 5);
  });

  test('modal: close button, Escape and focus return', async ({ page }) => {
    await page.goto('/source/kick');
    const link = page.getByRole('link', { name: 'View guide: Kick drum punch' });
    await link.focus();
    await page.keyboard.press('Enter');
    const dialog = page.getByRole('dialog', { name: 'Kick drum punch' });
    await expect(dialog).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(dialog).toHaveCount(0);
    await expect(link).toBeFocused();
    await link.click();
    await page.getByRole('button', { name: 'Close card' }).click();
    await expect(page.getByRole('dialog')).toHaveCount(0);
  });

  test('saved toggle persists across reload and appears in Saved', async ({ page }) => {
    await page.goto('/source/bass');
    await page.getByRole('button', { name: 'Save Bass guitar definition' }).click();
    await page.reload();
    await expect(page.getByRole('button', { name: 'Remove Bass guitar definition from saved' })).toBeVisible();
    await page.goto('/saved');
    await expect(page.getByRole('article', { name: 'Bass guitar definition' })).toBeVisible();
  });

  for (const [q, expected] of [['muddy vocal', 'Lead vocal clarity'], ['breathing', 'Loud breaths & spill'], ['kick', 'Kick drum punch'], ['pre-fader', 'Pre/post-fader sends']]) {
    test(`search "${q}" from home`, async ({ page }) => {
      await page.goto('/');
      await page.getByRole('searchbox', { name: 'Search the sound library' }).fill(q);
      await page.keyboard.press('Enter');
      await expect(page.getByRole('article', { name: expected })).toBeVisible();
    });
  }

  test('console selection persists globally and changes the guide', async ({ page }) => {
    await page.goto('/console/compressor');
    await page.getByLabel('Console', { exact: true }).selectOption('midas-m32');
    await expect(page.getByText('✓ Checked against manufacturer manual').first()).toBeVisible();
    await expect(page.getByRole('link', { name: /Selected console: Midas M32/ })).toBeVisible();
    await page.getByLabel('Console', { exact: true }).selectOption('ah-dlive');
    await expect(page.getByText(/has not been verified for this task/)).toBeVisible();
    await page.reload();
    await expect(page.getByRole('link', { name: /Selected console: Allen & Heath dLive/ })).toBeVisible();
  });

  test('calculator shows known values and validates input', async ({ page }) => {
    await page.goto('/tools/delay');
    await page.getByLabel('Tempo (BPM)').fill('120');
    await expect(page.getByText('500.0 ms')).toBeVisible();
    await expect(page.getByText('375.0 ms')).toBeVisible();
    await page.getByLabel('Tempo (BPM)').fill('0');
    await expect(page.getByRole('alert')).toContainText('greater than 0');
  });

  test('desktop shows side navigation', async ({ page }) => {
    test.skip(isPhone(page), 'desktop only');
    await page.goto('/');
    await expect(page.getByRole('complementary', { name: 'Main navigation' })).toBeVisible();
    await expect(page.locator('.mobile-nav')).toBeHidden();
  });
});

test.describe('offline', () => {
  test('after the service worker installs, an offline cold reload still works', async ({ page, context, browserName }) => {
    test.skip(browserName !== 'chromium');
    await page.goto('/');
    await page.evaluate(async () => {
      const reg = await navigator.serviceWorker.ready;
      return !!reg.active;
    });
    await expect.poll(() => page.evaluate(async () => (await caches.keys()).some((k) => k.includes('precache'))), { timeout: 15000 }).toBe(true);
    await page.reload(); // now controlled by the SW
    await context.setOffline(true);
    await page.goto('/source/lead-vocal');
    await expect(page.getByRole('heading', { name: 'Lead vocals' })).toBeVisible();
    await expect(page.getByText('Offline · local reference')).toBeVisible();
    await page.goto('/library?q=feedback');
    await expect(page.getByRole('article', { name: 'Ring out a wedge' })).toBeVisible();
    await page.goto('/tools/distance');
    await expect(page.getByText('29.15 ms')).toBeVisible();
    await page.goto('/console/compressor');
    await page.getByLabel('Console', { exact: true }).selectOption('midas-m32');
    await expect(page.getByText(/Press VIEW in the DYNAMICS section/)).toBeVisible();
    await page.goto('/packs');
    await expect(page.getByText(/Offline ready/)).toBeVisible();
    await context.setOffline(false);
  });
});

test.describe('install help', () => {
  test('first visit shows add-to-home-screen steps; dismissing remembers it; More reopens them', async ({ page }) => {
    await page.goto('/');
    const panel = page.getByRole('region', { name: 'Add SoundCheck to your home screen' });
    await expect(panel).toBeVisible();
    await panel.getByRole('tab', { name: 'iPhone' }).click();
    await expect(panel.getByText('Add to Home Screen')).toBeVisible();
    await panel.getByRole('tab', { name: 'Android' }).click();
    await expect(panel.getByText(/Install app/)).toBeVisible();
    await panel.getByRole('button', { name: 'Got it' }).click();
    await expect(panel).toHaveCount(0);
    await page.reload();
    await expect(page.getByRole('heading', { name: 'Mix reference' })).toBeVisible();
    await expect(page.getByRole('region', { name: 'Add SoundCheck to your home screen' })).toHaveCount(0);
    await page.goto('/install');
    await expect(page.getByRole('region', { name: 'Add SoundCheck to your home screen' })).toBeVisible();
  });
});

test('reference mix: MRD drums', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('link', { name: /MRD reggae drum settings/ }).click();
  await expect(page.getByRole('tab', { name: 'Kick' })).toHaveAttribute('aria-selected', 'true');
  await expect(page.getByRole('tabpanel')).toContainText('30 Hz');
  await page.getByRole('tab', { name: 'Snare top' }).click();
  await expect(page).toHaveURL(/ch=snare-top/);
  const panel = page.getByRole('tabpanel');
  await expect(panel.getByRole('row', { name: /HPF/ })).toContainText('150 Hz');
  await expect(panel.getByRole('row', { name: /^2 / })).toContainText('+8 dB');
  await page.goto('/source/toms');
  await page.getByRole('link', { name: /MRD drums: Tom low/ }).click();
  await expect(page.getByRole('tab', { name: 'Tom low' })).toHaveAttribute('aria-selected', 'true');
  await page.goto('/reference/mrd-drums#hihat');
  await expect(page.getByRole('tab', { name: 'Hi-hat' })).toHaveAttribute('aria-selected', 'true');
  await page.getByRole('tab', { name: 'Vocal bus' }).click();
  await expect(page.locator('.ref-panel')).toContainText('attack 0.1 ms');
  const width = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
  expect(width).toBeLessThanOrEqual(0);
});
