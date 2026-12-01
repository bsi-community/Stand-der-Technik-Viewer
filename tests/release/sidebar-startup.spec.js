import { test, expect } from '@playwright/test';
import { component } from '../fixtures/documents.js';

for (const resource of ['stylesheet', 'script', 'font']) {
  test(`inactive sidebars stay hidden while ${resource} is delayed`, async ({ page }) => {
    let release;
    const gate = new Promise((resolve) => {
      release = resolve;
    });
    let intercepted = false;
    await page.route('https://**/*', (route) => route.fulfill({ json: { tree: [] } }));
    await page.route('**/*', async (route) => {
      if (route.request().resourceType() === resource) {
        intercepted = true;
        await gate;
      }
      await route.fallback();
    });
    try {
      await page.goto('./?primary_tab=list', { waitUntil: 'commit' });
      await expect.poll(() => intercepted).toBe(true);
      await expect(page.locator('#mappingPanel')).toBeAttached();
      for (const id of ['componentPanel', 'mappingPanel']) {
        await expect(page.locator(`#${id}`)).toBeHidden();
        await expect(page.locator(`#${id} [data-section="upload"] > summary`)).toBeHidden();
        await expect(page.locator(`#${id} input[type="url"]`)).toBeHidden();
      }
      release();
      await expect(page.locator('.registry-hero')).toBeVisible();
      await page.locator('#tab-list').click();
      await expect(page.locator('#tab-records')).toBeVisible();
      await page.locator('#tab-components').click();
      await expect(page.locator('#componentPanel')).toBeHidden();
      await expect(page.locator('#componentTab .workspace-empty-state')).toBeVisible();
      await page.locator('#compFile').setInputFiles({
        name: 'component.json',
        mimeType: 'application/json',
        buffer: Buffer.from(JSON.stringify(component)),
      });
      await expect(page.locator('#componentPanel')).toBeVisible();
      await expect(page.locator('#catalogPanel')).toBeHidden();
      await page.locator('#componentPanel [data-section="upload"] > summary').click();
      await expect(page.locator('#compUrlInput')).toBeVisible();
      await page.locator('#tab-list').click();
      await expect(page.locator('#compUrlInput')).toBeHidden();
      expect(
        await page.evaluate(() =>
          [...document.querySelector('.wrap').children].map((el) => el.tagName),
        ),
      ).toEqual(['ASIDE', 'MAIN']);
    } finally {
      release();
    }
  });
}
