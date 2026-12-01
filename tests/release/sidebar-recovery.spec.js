import { readFileSync } from 'node:fs';
import { test, expect } from '@playwright/test';
import { catalog, component, mapping } from '../fixtures/documents.js';

const html = readFileSync('dist-release/index.html', 'utf8');
const homeEnd = html.indexOf('</section>', html.indexOf('id="homeTab"')) + '</section>'.length;
const duplicateStart = html.indexOf(
  '<!-- Alternativer Ladeweg fuer Component Definitions per URL. -->',
);
if (duplicateStart < 0 || homeEnd < duplicateStart)
  throw new Error('Sidebar fixture boundaries missing');
// Reproduce the supplied Windows document: the tail starting at component URL
// repeats after homeTab, closes the first main/wrap and creates a second main.
const brokenHtml =
  html.slice(0, homeEnd) + html.slice(duplicateStart, homeEnd) + html.slice(homeEnd);
const file = (doc) => ({
  name: 'recovery.json',
  mimeType: 'application/json',
  buffer: Buffer.from(JSON.stringify(doc)),
});

for (const damaged of [true, false]) {
  test(`${damaged ? 'duplicated' : 'intact'} startup document keeps one complete usable workbench`, async ({
    page,
  }) => {
    await page.route('https://**/*', (route) => route.fulfill({ json: { tree: [] } }));
    await page.route('**/Stand-der-Technik-Viewer/', (route) =>
      route.fulfill({ body: damaged ? brokenHtml : html, contentType: 'text/html' }),
    );
    await page.goto('./');
    await expect(page.locator('.registry-hero').first()).toBeVisible();
    await expect(page.locator('main')).toHaveCount(1);
    await expect(page.locator('.wrap > main')).toHaveCount(1);
    await expect(page.locator('.wrap > aside > .side-panel')).toHaveCount(3);
    await expect(page.locator('.sidebar-section')).toHaveCount(6);
    expect(
      await page.locator('[id]').evaluateAll((els) => {
        const ids = els.map((el) => el.id);
        return ids.filter((id, i) => ids.indexOf(id) !== i);
      }),
    ).toEqual([]);
    if (damaged)
      await expect(page.locator('html')).toHaveAttribute('data-viewer-shell-recovered', 'true');
    else await expect(page.locator('html')).not.toHaveAttribute('data-viewer-shell-recovered');
    await expect(page.locator('.viewer-brand-mark')).toHaveJSProperty('complete', true);
    expect(
      await page.locator('.viewer-brand-mark').evaluate((el) => el.naturalWidth),
    ).toBeGreaterThan(0);
    for (const [tab, panel, input, doc] of [
      ['list', 'catalogPanel', 'file', catalog],
      ['components', 'componentPanel', 'compFile', component],
      ['mappings', 'mappingPanel', 'mappingFile', mapping],
    ]) {
      await page.locator('#tab-' + tab).click();
      await page.locator('#' + input).setInputFiles(file(doc));
      await expect(page.locator('#' + panel)).toBeVisible();
      await expect(
        page.getByText('Inhalte filtern', { exact: true }).filter({ visible: true }),
      ).toHaveCount(1);
    }
    await page.locator('#tab-list').click();
    await expect(page.locator('#listTab .control-card')).toHaveCount(3);
    await page.locator('#catalogPanel [data-section="filters"] > summary').click();
    await page.locator('#q').fill('zz-no-match');
    await expect(page.locator('#listTab .control-card')).toHaveCount(0);
    await page.locator('#resetBtn').click();
    await expect(page.locator('#listTab .control-card')).toHaveCount(3);
    await expect(page.getByText('Suche in Komponenten', { exact: true })).toBeHidden();
    for (const width of [1895, 375]) {
      await page.setViewportSize({ width, height: 945 });
      expect(
        await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1),
      ).toBe(true);
    }
  });
}
