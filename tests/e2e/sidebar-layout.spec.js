import { test, expect } from '@playwright/test';
import { catalog, component, mapping } from '../fixtures/documents.js';

const areas = [
  { tab: 'list', panel: 'catalogPanel', url: 'urlInput', file: 'file', doc: catalog },
  {
    tab: 'components',
    panel: 'componentPanel',
    url: 'compUrlInput',
    file: 'compFile',
    doc: component,
  },
  {
    tab: 'mappings',
    panel: 'mappingPanel',
    url: 'mappingUrlInput',
    file: 'mappingFile',
    doc: mapping,
  },
];
const file = (doc) => ({
  name: 'sidebar.json',
  mimeType: 'application/json',
  buffer: Buffer.from(JSON.stringify(doc)),
});

async function checkSidebar(page, current) {
  const active = page.locator(`#${current.panel}`);
  await expect(active).toBeVisible();
  await expect(active).not.toHaveAttribute('hidden');
  for (const other of areas.filter((area) => area !== current)) {
    await expect(page.locator(`#${other.panel}`)).toBeHidden();
    await expect(page.locator(`#${other.panel}`)).toHaveAttribute('hidden', '');
    await expect(page.locator(`#${other.url}`)).toBeHidden();
    expect(await page.locator(`#${other.panel}`).evaluate((el) => el.getClientRects().length)).toBe(
      0,
    );
  }
  expect(
    await page.evaluate(() =>
      [...document.querySelector('.wrap').children].map((el) => el.tagName),
    ),
  ).toEqual(['ASIDE', 'MAIN']);
  const geometry = await page.evaluate(() => {
    const sidebar = document.querySelector('.wrap > aside').getBoundingClientRect();
    const main = document.querySelector('.wrap > main').getBoundingClientRect();
    const rects = [
      ...document.querySelectorAll(
        '.side-panel:not([hidden]) input:not([hidden]), .side-panel:not([hidden]) select:not([hidden]), .side-panel:not([hidden]) .sidebar-section > summary',
      ),
    ]
      .filter((el) =>
        el.checkVisibility
          ? el.checkVisibility({ contentVisibilityAuto: true })
          : el.getClientRects().length,
      )
      .map((el) => el.getBoundingClientRect())
      .filter((r) => r.width && r.height);
    return {
      overlap:
        Math.min(sidebar.right, main.right) - Math.max(sidebar.left, main.left) > 1 &&
        Math.min(sidebar.bottom, main.bottom) - Math.max(sidebar.top, main.top) > 1,
      inside: rects.every((r) => r.left >= sidebar.left - 1 && r.right <= sidebar.right + 1),
      overflow: document.documentElement.scrollWidth > innerWidth + 1,
    };
  });
  expect(geometry).toEqual({ overlap: false, inside: true, overflow: false });
}

test.beforeEach(async ({ page }) => {
  await page.route('https://**/*', (route) => route.fulfill({ json: { tree: [] } }));
  await page.goto('./?primary_tab=list');
  await page.locator('#tab-list').click();
});

test('all workspaces keep uploads and filters contained across repeated switches and resizing', async ({
  page,
}, testInfo) => {
  for (const area of areas) {
    await page.locator(`#tab-${area.tab}`).click();
    await page.locator(`#${area.file}`).setInputFiles(file(area.doc));
  }
  for (const width of [1895, 1024, 801, 800, 600, 375, 320, 1895]) {
    await page.setViewportSize({ width, height: 945 });
    for (const area of areas) {
      await page.locator(`#tab-${area.tab}`).click();
      const panel = page.locator(`#${area.panel}`);
      for (const section of ['upload', 'filters']) {
        const disclosure = panel.locator(`[data-section="${section}"]`);
        if (!(await disclosure.evaluate((el) => el.open)))
          await disclosure.locator(':scope > summary').click();
      }
      await checkSidebar(page, area);
      await expect(panel.locator('.sidebar-section[open]')).toHaveCount(2);
      if (width === 1895 || width === 375)
        await page.screenshot({ path: testInfo.outputPath(`${area.tab}-${width}.png`) });
      for (const section of ['upload', 'filters']) {
        const disclosure = panel.locator(`[data-section="${section}"]`);
        await disclosure.locator(':scope > summary').focus();
        await page.keyboard.press('Space');
        await expect(disclosure.locator('.sidebar-section-body')).toBeHidden();
      }
      await checkSidebar(page, area);
    }
  }
});

test('background updates and a large catalog cannot expose inactive upload controls', async ({
  page,
}) => {
  // 1001 controls mirrors the amount of data visible in the reported screenshot.
  const large = {
    catalog: {
      metadata: { title: 'Großer Testkatalog' },
      controls: Array.from({ length: 1001 }, (_, i) => ({
        id: `c-${i}`,
        title: `Anforderung ${i}`,
        props: [{ name: 'threats', value: 'G 0.18' }],
      })),
    },
  };
  await page.locator('#file').setInputFiles(file(large));
  await expect(page.locator('#listTab .control-card')).toHaveCount(1001);
  for (const area of areas.slice(1)) {
    // Update an inactive source through the same file-change path as a background import.
    await page.locator(`#${area.file}`).setInputFiles(file(area.doc));
    await page.locator('#tab-list').click();
    await checkSidebar(page, areas[0]);
  }
  await page.locator('#catalogPanel [data-section="filters"] > summary').click();
  await page.locator('#q').fill('Anforderung 1000');
  await expect(page.locator('#listTab .control-card')).toHaveCount(1);
  await page.locator('#resetBtn').click();
  await expect(page.locator('#listTab .control-card')).toHaveCount(1001);
  await checkSidebar(page, areas[0]);
  await page.evaluate(() => scrollTo(0, document.documentElement.scrollHeight));
  await checkSidebar(page, areas[0]);
  await page.evaluate(() => scrollTo(0, 0));
  await checkSidebar(page, areas[0]);
});

test('opening and closing retains values and excludes closed fields from keyboard focus', async ({
  page,
}) => {
  await page.locator('#file').setInputFiles(file(catalog));
  await expect(page.locator('#listTab .control-card')).toHaveCount(3);
  const panel = page.locator('#catalogPanel');
  const upload = panel.locator('[data-section="upload"]');
  await upload.locator(':scope > summary').click();
  await page.locator('#urlInput').fill('https://example.org/catalog.json');
  await upload.locator(':scope > summary').focus();
  await page.keyboard.press('Enter');
  await expect(upload.locator('.sidebar-section-body')).toBeHidden();
  await page.keyboard.press('Tab');
  await expect(panel.locator('[data-section="filters"] > summary')).toBeFocused();
  await upload.locator(':scope > summary').click();
  await expect(page.locator('#urlInput')).toHaveValue('https://example.org/catalog.json');
  for (const area of [areas[1], areas[0]]) await page.locator(`#tab-${area.tab}`).click();
  await expect(page.locator('#urlInput')).toBeVisible();
  await expect(page.locator('#urlInput')).toHaveValue('https://example.org/catalog.json');
});

for (const scale of [1.25, 1.5]) {
  test.describe(`display scaling ${scale}`, () => {
    test.use({ deviceScaleFactor: scale });
    test('sidebar stays contained with fallback fonts and restored disclosure state', async ({
      page,
    }) => {
      await page.route('**/*.woff2', (route) => route.abort());
      await page.reload();
      await page.locator('#tab-list').click();
      for (const area of areas) {
        await page.locator(`#tab-${area.tab}`).click();
        await page.locator(`#${area.file}`).setInputFiles(file(area.doc));
        await expect(page.locator(`#${area.panel}`)).toBeVisible();
      }
      for (const width of [1536, 1024, 801, 800, 640]) {
        await page.setViewportSize({ width, height: 768 });
        for (const area of areas) {
          await page.locator(`#tab-${area.tab}`).click();
          const upload = page.locator(`#${area.panel} [data-section="upload"]`);
          if (!(await upload.evaluate((el) => el.open)))
            await upload.locator(':scope > summary').click();
          await expect(page.locator(`#${area.url}`)).toBeVisible();
          await checkSidebar(page, area);
        }
      }
    });
  });
}
