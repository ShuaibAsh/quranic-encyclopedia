import { expect, test } from '@playwright/test';

const TOPIC = '/en/topics/1015-prophet-ibrahims-abrahams-call-to-perform-the-hajj/';

test('1. home → chapter → topic in one click, and via a section (en)', async ({ page }) => {
  await page.goto('/en/');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Discover the Qur’an by Topic');
  await page.locator('a[href^="/en/chapters/1"]').first().click();
  await expect(page).toHaveURL(/\/en\/chapters\/1-belief-in-god\/$/);
  // Every topic of the chapter is listed: straight to the verses.
  await page.locator('[data-section] a[href^="/en/topics/"]').first().click();
  await expect(page).toHaveURL(/\/en\/topics\//);
  await expect(page.locator('.verse').first()).toBeVisible();
  // Back to the chapter, then through a section page.
  await page.goBack();
  await page.locator('[data-section] h2 a[href^="/en/categories/"]').first().click();
  await expect(page).toHaveURL(/\/en\/categories\//);
  await page.locator('ol a[href^="/en/topics/"]').first().click();
  await expect(page.locator('.verse').first()).toBeVisible();
});

test('1b. chapter filter narrows the topics (en)', async ({ page }) => {
  await page.goto('/en/chapters/1-belief-in-god/');
  const rows = page.locator('[data-section] li:visible');
  const before = await rows.count();
  await page.locator('[data-filter]').fill('ex nihilo');
  await expect.poll(() => rows.count()).toBeLessThan(before);
  await expect(rows.first()).toContainText('ex nihilo');
  await page.locator('[data-filter]').fill('');
  // Large sections fold; "Show all" reveals every topic card.
  const sec = page.locator('[data-section]').filter({ has: page.locator('[data-more]') }).first();
  const folded = await sec.locator('li:visible').count();
  await sec.locator('[data-more]').click();
  await expect.poll(() => sec.locator('li:visible').count()).toBeGreaterThan(folded);
  await page.locator('[data-filter]').fill('zzzzqqq');
  await expect(page.locator('[data-none]')).toBeVisible();
});

test('1c. topic: next topic and contents sheet (mobile)', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 800 });
  await page.goto(TOPIC);
  await page.locator('[data-toc-open]').click();
  await expect(page.locator('dialog[data-toc]')).toBeVisible();
  await expect(page.locator('dialog[data-toc] [aria-current="page"]')).toBeVisible();
  await page.locator('[data-toc-close]').click();
  await page.locator('nav a[rel="next"]').first().click();
  await expect(page).not.toHaveURL(TOPIC);
  await expect(page.locator('.verse').first()).toBeVisible();
});

test('2–3. language switch keeps the same topic (ur, ar)', async ({ page }) => {
  await page.goto(TOPIC);
  await page.getByRole('navigation', { name: 'Language' }).getByText('اردو').click();
  await expect(page).toHaveURL(TOPIC.replace('/en/', '/ur/'));
  await expect(page.locator('html')).toHaveAttribute('dir', 'rtl');
  await expect(page.getByRole('heading', { level: 1 })).toContainText('حضرت ابراہیم');
  await page.locator('a[hreflang="ar"]').click();
  await expect(page).toHaveURL(TOPIC.replace('/en/', '/ar/'));
  await expect(page.locator('html')).toHaveAttribute('lang', 'ar');
  await expect(page.getByRole('heading', { level: 1 })).toContainText('نداء إبراهيم');
});

for (const [locale, query, expected] of [
  ['en', 'God’s mercy', 'God’s mercy'],
  ['ur', 'صبر', 'صبر'],
  ['ar', 'الصبر', 'الصبر'],
] as const) {
  test(`4–6. title search (${locale}: ${query})`, async ({ page }) => {
    await page.goto(`/${locale}/search/`);
    await page.getByRole('combobox').fill(query);
    await expect(page.getByRole('option').first()).toContainText(expected);
  });
}

test('7. verse reference search opens the verse', async ({ page }) => {
  await page.goto('/en/');
  const box = page.getByRole('combobox');
  await box.fill('2:153');
  await expect(page.getByRole('option').first()).toContainText('2:153');
  await box.press('Enter');
  await expect(page).toHaveURL('/en/verses/2/153/');
});

test('7b. valid but non-indexed verse is reported transparently', async ({ page }) => {
  await page.goto('/en/search/');
  await page.getByRole('combobox').fill('106:1');
  await expect(page.locator('.qe-results')).toContainText('not cited in any topic');
});

test('7c. full-text verse search ignores Arabic diacritics', async ({ page }) => {
  await page.goto('/ar/search/');
  await page.getByRole('combobox').fill('استعينوا بالصبر');
  await expect(page.locator('.qe-results')).toContainText('2:153');
});

test('7d. search knows equivalents, typing errors and the word index', async ({ page }) => {
  await page.goto('/en/search/');
  const box = page.getByRole('combobox');
  const results = page.locator('.qe-results');
  await box.fill('riba');
  await expect(page.getByRole('option').first()).toContainText(/usury/i);
  await expect(results).not.toContainText('tribal');
  await box.fill('pateince');
  await expect(results).toContainText('Showing results for “patience”');
  await expect(page.getByRole('option').first()).toContainText('Patience');
  const word = results.locator('a[href*="/words/"]').first();
  await word.click();
  await expect(page).toHaveURL(/\/en\/words\/\d+\/#w-\d+$/);
});

test('8. verse page lists every linked topic', async ({ page }) => {
  await page.goto('/en/verses/2/153/');
  const items = page.locator('section[aria-labelledby="linked"] li');
  expect(await items.count()).toBeGreaterThan(1);
});

test('9. bookmark a topic and find it on the bookmarks page', async ({ page }) => {
  await page.goto(TOPIC);
  const btn = page.locator('.qe-bookmark-page');
  await btn.click();
  await expect(btn).toHaveAttribute('aria-pressed', 'true');
  await page.goto('/ur/bookmarks/');
  await expect(page.locator('#bm-list')).toContainText('حضرت ابراہیم');
});

test('10. copy a verse with its translation and reference', async ({ page }) => {
  await page.goto(TOPIC);
  const arabic = (await page.locator('.verse .quran').first().textContent())!;
  await page.locator('[data-copy-card]').first().click();
  const text = await page.evaluate(() => navigator.clipboard.readText());
  expect(text.startsWith(arabic)).toBe(true);
  const translation = (await page.locator('.verse .translation').first().textContent())!;
  expect(text).toContain(`\n\n${translation}\n\n— `);
  expect(text).toContain('22:26');
});

test('11. mobile navigation menu @mobile', async ({ page, isMobile }) => {
  test.skip(!isMobile, 'mobile only');
  await page.goto('/en/');
  await page.getByLabel('Menu').first().click();
  await page.getByRole('navigation', { name: 'Menu' }).getByText('Browse').click();
  await expect(page).toHaveURL('/en/chapters/');
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth);
  expect(overflow).toBe(false);
});

test('12. dark mode toggle persists', async ({ page }) => {
  await page.emulateMedia({ colorScheme: 'light' });
  await page.goto('/en/');
  await page.getByRole('button', { name: 'Toggle dark mode' }).click();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
  await page.reload();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
});

test('SEO: hreflang alternates and noindex while unpublished', async ({ page }) => {
  await page.goto(TOPIC);
  await expect(page.locator('link[rel="alternate"][hreflang]')).toHaveCount(4);
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', /noindex/);
});

test('word index: opening a headword loads its verses with the word marked', async ({ page }) => {
  await page.goto('/en/words/21/');
  await page.locator('[data-word-filter]').fill('قانتين');
  const entry = page.locator('[data-words] > li:visible').first();
  await expect(entry).toBeVisible();
  await entry.locator('summary').click();
  await expect(entry.locator('.word-verse mark').first()).toBeVisible();
  await expect(entry.locator('[data-word-body]')).toHaveAttribute('data-state', 'ready');
});

test('word index: a word with hundreds of verses loads them in steps', async ({ page }) => {
  await page.goto('/en/words/1/');
  const entry = page.locator('[data-words] > li').filter({ has: page.locator('[data-last]') }).first();
  await entry.locator('summary').click();
  const verses = entry.locator('[data-word-verses] > li');
  await expect(verses).toHaveCount(60);
  await entry.locator('.word-more').click();
  await expect.poll(() => verses.count()).toBeGreaterThan(60);
});

test('word index: references remain when the verses cannot be loaded', async ({ page }) => {
  await page.route(/\/words\/21\/\d+\/$/, (r) => r.abort());
  await page.goto('/en/words/21/#w-40');
  await expect(page.locator('#w-40 [data-word-body] a').first()).toBeVisible();
});

test('words of a verse: tap a word, read its card, go to all its verses @mobile', async ({ page }) => {
  await page.goto('/en/verses/2/153/');
  const verse = page.locator('.verse .quran');
  const before = await verse.textContent();
  await expect(page.locator('[data-word-tip]')).toBeVisible();
  const word = verse.locator('.w').first();
  await word.click();
  expect(await verse.textContent()).toBe(before); // the text itself never changes
  const card = page.locator('[data-word-sheet]');
  await expect(card.locator('.ws-meaning').first()).not.toBeEmpty();
  await expect(card.locator('.ws-count').first()).toContainText(/Occurs/);
  await page.keyboard.press('Escape');
  await expect(page.locator('[data-word-tip]')).toBeHidden(); // understood: not shown again
  await word.click();
  await card.locator('.btn').first().click();
  await expect(page).toHaveURL(/\/en\/words\/\d+\/#w-\d+$/);
  await expect(page.locator('.word[open] .word-verse mark').first()).toBeVisible({ timeout: 15_000 });
});

test('words of a verse: the Words button lists them, Escape closes', async ({ page }) => {
  await page.goto(TOPIC);
  await page.locator('.verse [data-words-of]').first().click();
  const card = page.locator('[data-word-sheet]');
  await expect.poll(() => card.locator('.ws-list li').count()).toBeGreaterThan(5);
  await card.locator('.ws-list button').first().click();
  await expect(card.locator('.ws-count')).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(card).toBeHidden();
});

test('tab bar leads to the main sections without overflow @mobile', async ({ page, isMobile }) => {
  test.skip(!isMobile, 'mobile only');
  for (const l of ['en', 'ur', 'ar']) {
    await page.setViewportSize({ width: 320, height: 640 });
    await page.goto(`/${l}/`);
    await page.locator('.tab-bar a').nth(3).click();
    await expect(page).toHaveURL(`/${l}/words/`);
    await expect(page.locator('.tab-bar [aria-current="page"]')).toHaveCount(1);
    expect(await page.evaluate(() => document.documentElement.scrollWidth > innerWidth)).toBe(false);
  }
});

test.describe('installed app', () => {
  test.use({ serviceWorkers: 'allow' });
  test('manifest, and pages already read open offline', async ({ page, context }) => {
    await page.goto('/ur/verses/2/153/');
    const manifest = await page.evaluate(async () => (await fetch(document.querySelector<HTMLLinkElement>('link[rel=manifest]')!.href)).json());
    expect(manifest).toMatchObject({ display: 'standalone', start_url: '/ur/', dir: 'rtl' });
    await page.evaluate(() => navigator.serviceWorker.ready);
    await page.reload();
    await context.setOffline(true);
    await page.reload();
    await expect(page.locator('.verse .quran')).toBeVisible();
    await page.goto('/ur/verses/3/3/');
    await expect(page.locator('[data-retry]')).toBeVisible();
  });
});
