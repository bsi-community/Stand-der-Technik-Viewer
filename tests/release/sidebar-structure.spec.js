import { test, expect } from '@playwright/test';
import { catalog, component, mapping } from '../fixtures/documents.js';

const panels = [
  { id: 'catalogPanel', tab: 'list', fields: ['file', 'urlInput', 'bsiCatalogSelect', 'q'] },
  {
    id: 'componentPanel',
    tab: 'components',
    fields: [
      'compFile',
      'compUrlInput',
      'bsiComponentSelect',
      'componentSourceButton',
      'compQ',
      'compTypeMS',
      'compSourceMS',
      'compNameMS',
      'compCapabilityMS',
      'compResetBtn',
      'compExportPdfBtn',
    ],
  },
  { id: 'mappingPanel', tab: 'mappings', fields: ['mappingFile', 'mappingUrlInput', 'mappingQ'] },
];

async function checkStructure(page) {
  const structure = await page.evaluate(() => {
    const ids = [...document.querySelectorAll('[id]')].map((el) => el.id);
    return {
      duplicates: ids.filter((id, i) => ids.indexOf(id) !== i),
      workbench: [...document.querySelector('.wrap').children].map((el) => el.tagName),
      panels: [...document.querySelectorAll('.side-panel')].map((el) => ({
        id: el.id,
        parent: el.parentElement.matches('.wrap > aside'),
        sections: [...el.children].map((child) => child.dataset.section),
      })),
      orphanSections: [...document.querySelectorAll('.sidebar-section')].filter(
        (el) => !el.parentElement.matches('.wrap > aside > .side-panel'),
      ).length,
    };
  });
  expect(structure).toEqual({
    duplicates: [],
    workbench: ['ASIDE', 'MAIN'],
    panels: panels.map(({ id }) => ({ id, parent: true, sections: ['upload', 'filters'] })),
    orphanSections: 0,
  });
  for (const { id, fields } of panels) {
    for (const field of fields) {
      await expect(page.locator(`[id="${field}"]`)).toHaveCount(1);
      await expect(page.locator(`#${id} [id="${field}"]`)).toHaveCount(1);
    }
  }
}

test('upload and filter markup remains unique and contained before and after initialization', async ({
  page,
}) => {
  let release;
  const gate = new Promise((resolve) => {
    release = resolve;
  });
  await page.route('https://**/*', (route) => route.fulfill({ json: { tree: [] } }));
  await page.route('**/*.js', async (route) => {
    await gate;
    await route.fallback();
  });
  try {
    await page.goto('./', { waitUntil: 'commit' });
    // The closing element is parsed even while the deferred module is withheld.
    await expect(page.locator('#jsonModal')).toBeAttached();
    await checkStructure(page);
    release();
    await expect(page.locator('.registry-hero')).toBeVisible();
    for (const [tab, id, doc] of [
      ['list', 'file', catalog],
      ['components', 'compFile', component],
      ['mappings', 'mappingFile', mapping],
    ]) {
      await page.locator(`#tab-${tab}`).click();
      await page.locator(`#${id}`).setInputFiles({
        name: `${id}.json`,
        mimeType: 'application/json',
        buffer: Buffer.from(JSON.stringify(doc)),
      });
      await expect(page.locator('.wrap > aside')).toBeVisible();
    }
    for (const current of [...panels, ...panels.toReversed()]) {
      await page.locator(`#tab-${current.tab}`).click();
      for (const section of ['upload', 'filters']) {
        const details = page.locator(`#${current.id} > [data-section="${section}"]`);
        if (!(await details.evaluate((el) => el.open)))
          await details.locator(':scope > summary').click();
      }
      await checkStructure(page);
      await expect(
        page.getByText('Inhalte filtern', { exact: true }).filter({ visible: true }),
      ).toHaveCount(1);
      await expect(
        page.getByText('Dateiupload', { exact: true }).filter({ visible: true }),
      ).toHaveCount(1);
      for (const other of panels.filter((item) => item !== current)) {
        // Check every descendant, not just the panel: leaked children must never become visible.
        expect(
          await page
            .locator(`#${other.id} *`)
            .evaluateAll((els) =>
              els.filter((el) => el.getClientRects().length > 0).map((el) => el.id || el.tagName),
            ),
        ).toEqual([]);
      }
      if (current.id === 'catalogPanel') {
        await expect(page.getByText('Suche in Komponenten', { exact: true })).toBeHidden();
        await expect(page.getByText('Suche und 4 Filter', { exact: true })).toBeHidden();
      }
    }
  } finally {
    release();
  }
});
