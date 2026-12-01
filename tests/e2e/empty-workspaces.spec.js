import { test, expect } from '@playwright/test';
import { catalog, component, mapping } from '../fixtures/documents.js';

const areas = [
  { mode: 'catalog', tab: 'list', view: 'listTab', file: 'file', doc: catalog, search: 'q' },
  {
    mode: 'component',
    tab: 'components',
    view: 'componentTab',
    file: 'compFile',
    doc: component,
    search: 'compQ',
  },
  {
    mode: 'mapping',
    tab: 'mappings',
    view: 'mappingTab',
    file: 'mappingFile',
    doc: mapping,
    search: 'mappingQ',
  },
];
const file = (doc) => ({
  name: 'fixture.json',
  mimeType: 'application/json',
  buffer: Buffer.from(JSON.stringify(doc)),
});
async function empty(page, area) {
  await expect(page.locator('.wrap > aside')).toBeHidden();
  await expect(page.locator('#viewSummary')).toBeHidden();
  await expect(page.locator(`#${area.view} .workspace-empty-state`)).toBeVisible();
  for (const label of ['Dateiupload', 'Inhalte filtern'])
    await expect(page.getByText(label, { exact: true }).filter({ visible: true })).toHaveCount(0);
  const geometry = await page.locator(`#${area.view} .workspace-empty-state`).evaluate((el) => {
    const r = el.getBoundingClientRect();
    // KERN reserves scrollbar-gutter: stable on html. Chromium can include that
    // gutter in innerWidth/clientWidth; the root's layout rectangle excludes it.
    const root = document.documentElement;
    const bounds = root.getBoundingClientRect();
    return {
      centerOffset: Math.abs((r.left + r.right - bounds.left - bounds.right) / 2),
      horizontalOverflow: root.scrollWidth - root.clientWidth,
    };
  });
  expect(geometry.centerOffset).toBeLessThan(2);
  expect(geometry.horizontalOverflow).toBeLessThanOrEqual(1);
}

test.beforeEach(async ({ page }) => {
  page.__errors = [];
  page.on('pageerror', (error) => page.__errors.push(error.message));
  await page.route('https://**/*', (route) => {
    const area = areas.find((a) => route.request().url() === `https://example.org/${a.mode}.json`);
    return route.fulfill(area ? { json: area.doc } : { json: { tree: [] } });
  });
  await page.goto('./');
});

test.afterEach(async ({ page }) => {
  expect(page.__errors).toEqual([]);
});

test('all empty workspaces center their upload options across screen sizes', async ({
  page,
}, testInfo) => {
  for (const width of [1895, 1440, 800, 375, 320]) {
    await page.setViewportSize({ width, height: 1000 });
    for (const area of areas) {
      await page.locator(`#tab-${area.tab}`).click();
      await empty(page, area);
      await expect(page.locator('#tab-graph')).toBeDisabled();
      await expect(page.locator('#tab-sunburst')).toBeDisabled();
      await expect(page.locator('#tab-bar')).toBeDisabled();
      await expect(page.locator(`#workspace-${area.mode}-url`)).toBeVisible();
      await expect(page.locator(`#workspace-${area.mode}-repository`)).toBeVisible();
      if (width === 1440 || width === 375)
        await page.screenshot({
          path: testInfo.outputPath(`${area.mode}-${width}.png`),
          fullPage: true,
        });
    }
  }
});

for (const area of areas) {
  test(`${area.mode}: file chooser, independent workspace, zero matches and last removal`, async ({
    page,
  }) => {
    await page.locator(`#tab-${area.tab}`).click();
    const chooser = page.waitForEvent('filechooser');
    await page.locator(`#${area.view} .workspace-upload-dropzone`).focus();
    await page.keyboard.press('Enter');
    await (await chooser).setFiles(file(area.doc));
    await expect(page.locator(`#${area.mode}Panel`)).toBeVisible();
    await expect(page.locator(`#${area.view} .workspace-empty-state`)).toHaveCount(0);
    await page.locator('#homeBtn').click();
    await expect(page.locator('.wrap > aside')).toBeHidden();
    await page.locator(`#tab-${area.tab}`).click();
    await expect(page.locator(`#${area.mode}Panel`)).toBeVisible();
    for (const other of areas.filter((a) => a !== area)) {
      await page.locator(`#tab-${other.tab}`).click();
      await empty(page, other);
    }
    await page.locator(`#tab-${area.tab}`).click();
    const panel = page.locator(`#${area.mode}Panel`);
    await panel.locator('[data-section="filters"] > summary').click();
    await page.locator(`#${area.search}`).fill('not-a-match-987654');
    await expect(page.locator('#viewSummary')).toContainText('Keine Treffer');
    await expect(page.locator('#viewSummary')).toBeVisible();
    await expect(panel).toBeVisible();
    await expect(page.locator(`#${area.view} .workspace-empty-state`)).toHaveCount(0);
    await page.locator(`#${area.search}`).fill('');
    await page.locator('#tab-graph').click();
    await panel.locator('[data-section="upload"] > summary').click();
    await page.locator(`#${area.mode}SourceButton`).click();
    await panel.locator('.source-item-remove').click();
    await empty(page, area);
    await expect(page.locator(`#${area.view} .workspace-empty-state h3`)).toBeFocused();
  });

  test(`${area.mode}: central URL import shows sidebar only after success`, async ({ page }) => {
    await page.locator(`#tab-${area.tab}`).click();
    await page.locator(`#workspace-${area.mode}-url`).fill(`https://example.org/${area.mode}.json`);
    await page.locator(`#${area.view} .workspace-upload-url-row button`).click();
    await expect(page.locator(`#${area.mode}Panel`)).toBeVisible();
    await expect(page.locator('body')).not.toHaveClass(/empty-workspace/);
  });

  test(`${area.mode}: loaded document without records retains its source management`, async ({
    page,
  }) => {
    await page.locator(`#tab-${area.tab}`).click();
    const root = Object.keys(area.doc)[0];
    const minimal = {
      [root]: {
        uuid: '33333333-3333-4333-8333-333333333333',
        metadata: { title: 'Leeres Dokument' },
      },
    };
    await page.locator(`#${area.file}`).setInputFiles(file(minimal));
    await expect(page.locator(`#${area.mode}Panel`)).toBeVisible();
    await expect(page.locator(`#${area.view} .workspace-empty-state`)).toHaveCount(0);
  });
}

for (const area of areas) {
  test(`${area.mode}: invalid upload, drag-and-drop recovery and removal of multiple sources`, async ({
    page,
  }) => {
    await page.locator(`#tab-${area.tab}`).click();
    const invalid = {
      name: 'invalid.json',
      mimeType: 'application/json',
      buffer: Buffer.from('{'),
    };
    await page.locator(`#${area.file}`).setInputFiles(invalid);
    await expect(page.locator('#viewerImportStatus')).toHaveAttribute('data-state', 'error');
    await expect(page.locator('#viewerImportStatus')).toBeVisible();
    await empty(page, area);
    const second = structuredClone(area.doc);
    const root = Object.keys(second)[0];
    second[root].uuid = '22222222-2222-4222-8222-222222222222';
    second[root].metadata.title = 'Zweites Dokument';
    await page.locator(`#${area.view} .workspace-upload-dropzone`).evaluate(
      (el, docs) => {
        const transfer = new DataTransfer();
        docs.forEach((doc, i) =>
          transfer.items.add(
            new File([JSON.stringify(doc)], `document-${i}.json`, { type: 'application/json' }),
          ),
        );
        el.dispatchEvent(
          new DragEvent('drop', { bubbles: true, cancelable: true, dataTransfer: transfer }),
        );
      },
      [area.doc, second],
    );
    await expect(page.locator('#viewerImportStatus')).toHaveText('2 Dokumente geladen.');
    const panel = page.locator(`#${area.mode}Panel`);
    await expect(panel).toBeVisible();
    await page.locator(`#${area.file}`).setInputFiles(invalid);
    await expect(page.locator('#viewerImportStatus')).toHaveAttribute('data-state', 'error');
    await expect(panel).toBeVisible();
    await expect(page.locator(`#${area.view} .workspace-empty-state`)).toHaveCount(0);
    await panel.locator('[data-section="upload"] > summary').click();
    await page.locator(`#${area.mode}SourceButton`).click();
    await expect(panel.locator('.source-item-remove')).toHaveCount(2);
    await panel.locator('.source-item-remove').first().click();
    await expect(panel).toBeVisible();
    await expect(panel.locator('.source-item-remove')).toHaveCount(1);
    await panel.locator('.source-item-remove').click();
    await empty(page, area);
  });
}
