import { test, expect } from '@playwright/test';
import { catalogOverviews } from '../fixtures/catalog-overviews.js';

const file = (json) => ({
  name: 'overviews.json',
  mimeType: 'application/json',
  buffer: Buffer.from(JSON.stringify(json)),
});
const labels = [
  'Anforderung',
  'a',
  'b',
  'b.1',
  'Kennzeichen – Eigener Titel',
  'Fallback-Titel',
  'item',
  '<img src=x onerror="window.labelInjected=true">',
];

test.beforeEach(async ({ page }) => {
  await page.route('https://**/*', (route) => route.fulfill({ json: { tree: [] } }));
  await page.goto('./?primary_tab=list');
  await page.locator('#tab-list').click();
  await page.locator('#file').setInputFiles(file(catalogOverviews));
  await page.getByRole('button', { name: 'Alles aufklappen', exact: true }).click();
});

test('item labels replace the technical name, preserve titles and support nested keyboard interaction', async ({
  page,
}) => {
  const card = page.locator('#card-image-1');
  await expect(card.locator('.catalog-part > summary')).toHaveText(labels);
  const a = card.locator('.catalog-part > summary').filter({ hasText: /^a$/ });
  await a.focus();
  await page.keyboard.press('Enter');
  await expect(card.getByText('Erste Alternative.', { exact: true })).toBeVisible();
  await expect(a).toBeFocused();
  await page.keyboard.press('Space');
  await expect(card.getByText('Erste Alternative.', { exact: true })).not.toBeVisible();
  await card.locator('.catalog-part > summary').filter({ hasText: /^b$/ }).click();
  await card
    .locator('.catalog-part > summary')
    .filter({ hasText: /^b\.1$/ })
    .click();
  await expect(card.getByText('Verschachtelte Alternative.', { exact: true })).toBeVisible();
  await expect(card.locator('img, script')).toHaveCount(0);
  expect(await page.evaluate(() => window.labelInjected)).toBeUndefined();
});

test('group overviews show formatted definitions, repeated and nested content before controls', async ({
  page,
}) => {
  await expect(page.locator('#listTab .practice-title mark')).toHaveText(['definitions', 'ANF']);
  await expect(page.locator('#listTab .topic-title mark')).toHaveText('ANF.1');
  const overviews = page.locator('#listTab .catalog-group-overview');
  await expect(overviews).toHaveCount(3);
  await expect(overviews.locator('.catalog-part > summary')).toHaveText([
    'Überblick',
    'Weitere Begriffe',
    'i',
    'Überblick',
    'Ablauf',
  ]);
  await expect(overviews.locator('strong').filter({ hasText: /^Beispielbegriff$/ })).toBeVisible();
  await expect(overviews.getByText('Verschachtelte Definition.', { exact: true })).toBeVisible();
  await expect(overviews.locator('li')).toHaveText(['Erster Schritt', 'Zweiter Schritt']);
  await expect(overviews.locator('.param-value')).toContainText('monatlich');
  await expect(overviews.getByRole('link', { name: 'Dokumentation' })).toHaveAttribute(
    'href',
    'https://example.org/docs',
  );
  await expect(overviews.locator('img, script')).toHaveCount(0);
  expect(await page.evaluate(() => window.overviewInjected)).toBeUndefined();
  expect(
    await page.locator('#listTab').evaluate((list) => {
      const group = list.querySelector('.topic-group');
      return !!(
        group
          .querySelector('.catalog-group-overview')
          .compareDocumentPosition(group.querySelector('.control-card')) &
        Node.DOCUMENT_POSITION_FOLLOWING
      );
    }),
  ).toBe(true);
  await expect(
    page.locator('#listTab > .practice-group').first().locator(':scope > summary .badge'),
  ).toHaveText('0 Anforderungen');
});

test('labels participate in control search and group overviews respect existing filtering', async ({
  page,
}) => {
  await page.locator('#catalogPanel details[data-section="filters"] > summary').click();
  await page.locator('#q').fill('Kennzeichen');
  await expect(page.locator('.control-card')).toHaveCount(1);
  await expect(
    page.locator('#card-image-1 .catalog-part[open] > summary').filter({ hasText: /^Kennzeichen/ }),
  ).toHaveCount(1);
  await expect(page.locator('#listTab .catalog-group-overview')).toHaveCount(2);
  await page.locator('#q').fill('KeinTrefferImKatalog');
  await expect(
    page.locator('#listTab .catalog-group-overview, #listTab .control-card'),
  ).toHaveCount(0);
  await expect(page.locator('#listTab')).toContainText('Keine Ergebnisse');
  await page.locator('#q').fill('');
  await expect(page.locator('#listTab .catalog-group-overview')).toHaveCount(3);
});

test('definition-only catalogs render and print without controls and preserve workspace state', async ({
  page,
}) => {
  const doc = structuredClone(catalogOverviews);
  doc.catalog.groups = [doc.catalog.groups[0]];
  await page.locator('#file').setInputFiles(file(doc));
  const group = page.locator('#listTab > .practice-group');
  await expect(group).toHaveCount(1);
  await expect(group).not.toHaveAttribute('open', '');
  await expect(
    page.getByRole('heading', { name: 'Keine Treffer im Katalog', exact: true }),
  ).toHaveCount(0);
  await group.locator(':scope > summary').focus();
  await page.keyboard.press('Enter');
  await expect(group.getByText('Eine synthetische Definition.', { exact: true })).toBeVisible();
  await expect(page.locator('#listTab .control-card')).toHaveCount(0);
  await expect(page.locator('#listTab')).not.toContainText('Keine Ergebnisse');
  const summary = group.locator('.catalog-part > summary').first();
  await summary.focus();
  await page.keyboard.press('Space');
  await expect(summary.locator('..')).not.toHaveAttribute('open', '');
  const before = await group.locator('details').evaluateAll((els) => els.map((el) => el.open));
  await page.evaluate(() => {
    window.print = () => {};
  });
  await page.getByRole('button', { name: 'Als PDF exportieren', exact: true }).click();
  const copy = page.locator('#viewerPrintDocument');
  await page.emulateMedia({ media: 'print' });
  await expect(copy.getByText('Eine synthetische Definition.', { exact: true })).toBeVisible();
  await page.emulateMedia({ media: 'screen' });
  await expect(copy.getByText('Verschachtelte Definition.', { exact: true })).toHaveCount(1);
  await expect(copy.locator('.catalog-part:not([open])')).toHaveCount(0);
  await page.evaluate(() => window.dispatchEvent(new Event('afterprint')));
  await expect(copy).toHaveCount(0);
  expect(await group.locator('details').evaluateAll((els) => els.map((el) => el.open))).toEqual(
    before,
  );
});

test('labels and group overviews survive printing and wrap on narrow screens', async ({
  page,
}, testInfo) => {
  const doc = structuredClone(catalogOverviews);
  doc.catalog.groups[1].groups[0].controls[0].parts[0].parts[0].props[0].value = 'Langlabel'.repeat(
    30,
  );
  await page.locator('#file').setInputFiles(file(doc));
  await expect(page.locator('#card-image-1 .catalog-part > summary').nth(1)).toHaveText(
    'Langlabel'.repeat(30),
  );
  await page.getByRole('button', { name: 'Alles aufklappen', exact: true }).click();
  for (const width of [1440, 820, 375, 320]) {
    await page.setViewportSize({ width, height: 950 });
    await expect
      .poll(() => page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1))
      .toBe(true);
    const label = page.locator('#card-image-1 .catalog-part > summary').nth(1);
    await label.scrollIntoViewIfNeeded();
    expect((await label.boundingBox()).width).toBeLessThan(width);
    await page.screenshot({
      path: testInfo.outputPath(`labels-overviews-${width}.png`),
      fullPage: true,
    });
  }
  await page.evaluate(() => {
    window.print = () => {};
  });
  await page.getByRole('button', { name: 'Als PDF exportieren', exact: true }).click();
  const copy = page.locator('#viewerPrintDocument');
  await expect(copy.locator('.control-card .catalog-part > summary')).toHaveText([
    labels[0],
    'Langlabel'.repeat(30),
    ...labels.slice(2),
  ]);
  await expect(copy.locator('.catalog-group-overview')).toHaveCount(3);
  await expect(copy.getByText('Zweite Alternative.', { exact: true })).toHaveCount(1);
  await page.evaluate(() => window.dispatchEvent(new Event('afterprint')));
});
