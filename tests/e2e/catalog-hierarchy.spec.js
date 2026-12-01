import { test, expect } from '@playwright/test';
import { catalogHierarchy } from '../fixtures/catalog-hierarchy.js';
const file = (json, name = 'hierarchy.json') => ({
  name,
  mimeType: 'application/json',
  buffer: Buffer.from(JSON.stringify(json)),
});
async function filters(page) {
  const section = page.locator('#catalogPanel details[data-section="filters"]');
  if (!(await section.evaluate((el) => el.open))) await section.locator(':scope > summary').click();
}
async function expandGroups(page) {
  for (const summary of await page
    .locator('#listTab .practice-summary, #listTab .topic-summary')
    .all()) {
    if (!(await summary.evaluate((el) => el.parentElement.open))) await summary.click();
  }
}

test.beforeEach(async ({ page }) => {
  await page.route('https://**/*', (route) => route.fulfill({ json: { tree: [] } }));
  await page.goto('./?primary_tab=list');
  await page.locator('#tab-list').click();
  await page.locator('#file').setInputFiles(file(catalogHierarchy));
  // FileReader finishes asynchronously; locator.all() below does not wait for rendering.
  await expect(page.locator('#listTab .control-card')).toHaveCount(6);
});

test('threat dropdown supports exact OR choices, combined search, reset and keyboard', async ({
  page,
}) => {
  await filters(page);
  const summary = page.locator('#threatMS > summary');
  await summary.focus();
  await page.keyboard.press('Enter');
  const menu = page.locator('#threatMS_menu');
  await expect(menu.locator('.ms-label')).toHaveText([
    'Alle auswählen',
    'G 0.2',
    'G 0.18',
    'G 0.37',
    'Ohne elementare Gefährdungen',
  ]);
  await menu.getByLabel('Alle auswählen', { exact: true }).uncheck();
  await expect(page.locator('#listTab .control-card')).toHaveCount(0);
  await menu.getByLabel('G 0.2', { exact: true }).check();
  await expect(page.locator('#listTab .control-card')).toHaveCount(2);
  await expect(page.locator('#card-child')).toBeVisible();
  await expect(page.locator('#card-sibling')).toBeVisible();
  await menu.getByLabel('G 0.37', { exact: true }).check();
  await expect(page.locator('#listTab .control-card')).toHaveCount(4);
  await summary.focus();
  await page.keyboard.press('Escape');
  await expect(page.locator('#threatMS')).not.toHaveAttribute('open', '');
  await expect(summary).toBeFocused();
  await page.locator('#q').fill('Geschäftsprozessprofile');
  await expect(page.locator('#listTab .control-card')).toHaveCount(1);
  await expect(page.locator('#catalogPanel')).toContainText('G 0.2');
  await page.locator('#resetBtn').click();
  await expect(page.locator('#listTab .control-card')).toHaveCount(6);
  await expect(summary).toHaveAttribute(
    'aria-label',
    'Elementare Gefährdungen: 4 von 4 ausgewählt',
  );
  await summary.click();
  await menu.getByLabel('Alle auswählen', { exact: true }).uncheck();
  await menu.getByLabel('Ohne elementare Gefährdungen', { exact: true }).check();
  await expect(page.locator('#listTab .control-card')).toHaveCount(2);
});

test('filter visibility and selections follow source changes including empty threats and removal', async ({
  page,
}) => {
  await filters(page);
  await expect(page.locator('#threatMS')).toBeVisible();
  await expect(page.locator('#catalogFilterCount')).toHaveText('Suche und 12 Filter');
  await page.locator('#file').setInputFiles(
    file(
      {
        catalog: {
          metadata: { title: 'Ohne Gefährdungen' },
          controls: [{ id: 'plain', title: 'Normal' }],
        },
      },
      'plain.json',
    ),
  );
  await expect(page.locator('#threatMS')).toBeHidden();
  await expect(page.locator('#card-plain')).toBeVisible();
  await expect(page.locator('#catalogFilterCount')).toHaveText('Suche und 9 Filter');
  await page.locator('#file').setInputFiles(
    file(
      {
        catalog: {
          controls: [{ id: 'empty', title: 'Leer', props: [{ name: 'threats', value: '' }] }],
        },
      },
      'empty.json',
    ),
  );
  await expect(page.locator('#threatMS')).toBeVisible();
  await expect(page.locator('#threatMS > summary')).toContainText('Keine Werte');
  await expect(page.locator('#card-empty')).toBeVisible();
  await page.locator('#file').setInputFiles(file(catalogHierarchy, 'again.json'));
  await expect(page.locator('#threatMS > summary')).toContainText('4 / 4');
  await page.locator('#catalogPanel [data-section="upload"] > summary').click();
  await page.locator('#catalogSourceButton').click();
  await page
    .locator('#catalogSourceMenu .source-item-button')
    .filter({ hasText: 'Ohne Gefährdungen' })
    .click();
  await expect(page.locator('#threatMS')).toBeHidden();
  await page.locator('#catalogSourceButton').click();
  await page.locator('#catalogSourceMenu .source-item-button').last().click();
  await expect(page.locator('#threatMS')).toBeVisible();
  await page.locator('#catalogSourceButton').click();
  while (await page.locator('#catalogSourceMenu .source-item-remove').count()) {
    await page.locator('#catalogSourceMenu .source-item-remove').last().click();
  }
  await expect(page.locator('#threatMS')).toBeHidden();
  await expect(page.locator('#listTab .control-card')).toHaveCount(0);
});

for (const grouped of [true, false]) {
  test(`nested requirements keep increasing indentation and aligned right edges (${grouped ? 'grouped' : 'ungrouped'})`, async ({
    page,
  }, testInfo) => {
    if (!grouped) {
      const doc = structuredClone(catalogHierarchy);
      doc.catalog.controls = doc.catalog.groups[0].groups[0].controls;
      delete doc.catalog.groups;
      await page.locator('#file').setInputFiles(file(doc));
      await expect(page.locator('#listTab .practice-summary')).toHaveCount(0);
    }
    await expandGroups(page);
    for (const width of [1440, 820, 375, 320]) {
      await page.setViewportSize({ width, height: 1000 });
      const ids = ['BES_2_1', 'child', 'grandchild', 'great-grandchild', 'sibling'];
      const boxes = [];
      for (const id of ids) {
        const card = page.locator(`[id="card-${id}"]`);
        await expect(card).toBeVisible();
        boxes.push(await card.boundingBox());
      }
      for (let i = 1; i < 4; i++) expect(boxes[i].x).toBeGreaterThan(boxes[i - 1].x + 2);
      expect(boxes[4].x).toBeCloseTo(boxes[1].x, 0);
      for (const box of boxes)
        expect(Math.abs(box.x + box.width - boxes[0].x - boxes[0].width)).toBeLessThan(2);
      await expect
        .poll(() => page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1))
        .toBe(true);
      await page.screenshot({
        path: testInfo.outputPath(`hierarchy-${grouped}-${width}.png`),
        fullPage: true,
      });
    }
  });
}

test('accordion headers reserve space for IDs, long titles, UUIDs and the icon', async ({
  page,
}) => {
  const doc = structuredClone(catalogHierarchy);
  doc.catalog.groups[0].title = 'Praktik ' + 'LangerTitel'.repeat(25);
  doc.catalog.groups[0].groups[0].title = 'Thema ' + 'LangerTitel'.repeat(25);
  await page.locator('#file').setInputFiles(file(doc));
  for (const width of [1440, 375, 320]) {
    await page.setViewportSize({ width, height: 1000 });
    await expandGroups(page);
    const measurements = await page
      .locator('#listTab .practice-summary, #listTab .topic-summary')
      .evaluateAll((headers) =>
        headers.map((header) => {
          const box = header.getBoundingClientRect();
          const mark = header.querySelector('mark').getBoundingClientRect();
          const style = getComputedStyle(header);
          const icon = getComputedStyle(header, '::after');
          return {
            left: mark.left - box.left,
            right: parseFloat(style.paddingRight),
            icon: parseFloat(icon.right),
            overflow: header.scrollWidth - header.clientWidth,
          };
        }),
      );
    for (const m of measurements) {
      expect(m.left).toBeGreaterThanOrEqual(15);
      expect(m.right).toBeGreaterThanOrEqual(40);
      expect(m.icon).toBeGreaterThanOrEqual(15);
      expect(m.overflow).toBeLessThanOrEqual(1);
    }
    await expect
      .poll(() => page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1))
      .toBe(true);
  }
  const summary = page.locator('#listTab .practice-summary').first();
  await summary.focus();
  await page.keyboard.press('Space');
  await expect(summary.locator('..')).not.toHaveAttribute('open', '');
  await page.keyboard.press('Enter');
  await expect(summary.locator('..')).toHaveAttribute('open', '');
});

test('very deep hierarchies and long IDs remain readable without horizontal overflow', async ({
  page,
}) => {
  let control = { id: 'level-24', title: 'Tiefste Anforderung' };
  for (let depth = 23; depth >= 0; depth--)
    control = { id: `level-${depth}`, title: 'Verschachtelte Anforderung', controls: [control] };
  control.controls[0].props = [{ name: 'label', value: 'LangeID'.repeat(30) }];
  await page.locator('#file').setInputFiles(file({ catalog: { controls: [control] } }));
  for (const width of [1440, 320]) {
    await page.setViewportSize({ width, height: 1000 });
    const boxes = await page.locator('#listTab .control-card').evaluateAll((cards) =>
      cards.map((card) => {
        const { x, width } = card.getBoundingClientRect();
        return { x, width, overflow: card.scrollWidth - card.clientWidth };
      }),
    );
    for (let i = 1; i < boxes.length; i++) {
      expect(boxes[i].x).toBeGreaterThan(boxes[i - 1].x);
      expect(boxes[i].width).toBeGreaterThan(boxes[0].width * 0.55);
      expect(boxes[i].overflow).toBeLessThanOrEqual(1);
    }
    await expect
      .poll(() => page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1))
      .toBe(true);
  }
});

test('many threats can be searched safely and used at narrow widths', async ({ page }) => {
  const values = Array.from({ length: 15 }, (_, i) => `G 0.${i + 1}`);
  values.push('<img src=x onerror=alert(1)>');
  await page.locator('#file').setInputFiles(
    file({
      catalog: {
        controls: values.map((value, i) => ({
          id: `c-${i}`,
          title: value,
          props: [{ name: 'threats', value }],
        })),
      },
    }),
  );
  await page.setViewportSize({ width: 320, height: 900 });
  await filters(page);
  await page.locator('#threatMS > summary').click();
  const menu = page.locator('#threatMS_menu');
  await expect(menu.locator('img')).toHaveCount(0);
  await menu.getByLabel('Filterwerte suchen', { exact: true }).fill('G 0.15');
  await expect(menu.locator('.ms-item:visible')).toHaveCount(2);
  await menu.getByLabel('Alle auswählen', { exact: true }).uncheck();
  await menu.getByLabel('G 0.15', { exact: true }).check();
  await expect(page.locator('#listTab .control-card')).toHaveCount(1);
  await expect(page.locator('#card-c-14')).toBeVisible();
  await expect
    .poll(() => page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1))
    .toBe(true);
});

test('print copy retains hierarchy and restores the reading view', async ({ page }) => {
  await expandGroups(page);
  await page.locator('#card-child > summary').click();
  const before = await page
    .locator('#listTab details')
    .evaluateAll((els) => els.map((el) => el.open));
  await page.evaluate(() => {
    window.print = () => {};
  });
  await page.getByRole('button', { name: 'Als PDF exportieren', exact: true }).click();
  await page.emulateMedia({ media: 'print' });
  const copy = page.locator('#viewerPrintDocument');
  await expect(copy.locator('.control-card')).toHaveCount(6);
  const boxes = await copy
    .locator('.control-card')
    .evaluateAll((els) => els.slice(0, 4).map((el) => el.getBoundingClientRect().x));
  for (let i = 1; i < boxes.length; i++) expect(boxes[i]).toBeGreaterThan(boxes[i - 1]);
  await page.evaluate(() => window.dispatchEvent(new Event('afterprint')));
  await page.emulateMedia({ media: 'screen' });
  await expect(copy).toHaveCount(0);
  expect(
    await page.locator('#listTab details').evaluateAll((els) => els.map((el) => el.open)),
  ).toEqual(before);
});
