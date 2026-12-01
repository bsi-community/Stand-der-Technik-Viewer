import { beforeEach, expect, test } from 'vitest';
import { catalogHierarchy } from '../fixtures/catalog-hierarchy.js';
import { parseCatalog } from '../../src/domain/catalog.js';
import { catalogStore } from '../../src/app/store.js';
import { matches, isFilterActive } from '../../src/features/catalog/selectors.js';
import { parseSearchQuery } from '../../src/shared/search.js';

beforeEach(() => {
  for (const key of Object.keys(catalogStore)) if (key.startsWith('all')) catalogStore[key] = [];
  catalogStore.state = parseCatalog(catalogHierarchy);
  catalogStore.allThreats = ['G 0.2', 'G 0.18', 'G 0.37'];
  catalogStore.state.threats = [...catalogStore.allThreats, '__nothreats__'];
});
const ids = () => catalogStore.state.controls.filter(matches).map((control) => control.rawId);

test('comma lists, repeated properties and nested controls preserve exact threat values and depth', () => {
  expect(catalogStore.state.hasThreats).toBe(true);
  expect(catalogStore.state.controls[1].threatsArr).toEqual(['G 0.2', 'G 0.18']);
  expect(
    catalogStore.state.controls.slice(0, 5).map((c) => [c.rawId, c.parentId, c.enhDepth]),
  ).toEqual([
    ['parent', '', 0],
    ['child', 'BES.2.1', 1],
    ['grandchild', 'child', 2],
    ['great-grandchild', 'grandchild', 3],
    ['sibling', 'BES.2.1', 1],
  ]);
  expect(
    parseCatalog({
      catalog: { controls: [{ id: 'empty', props: [{ name: 'threats', value: '' }] }] },
    }).hasThreats,
  ).toBe(true);
  expect(parseCatalog({ catalog: {} }, catalogStore.state).hasThreats).toBe(false);
});

test('all, none, exact matches, multiple choices and controls without threats', () => {
  expect(isFilterActive()).toBe(false);
  expect(ids()).toHaveLength(6);
  catalogStore.state.threats = [];
  expect(isFilterActive()).toBe(true);
  expect(ids()).toEqual([]);
  catalogStore.state.threats = ['G 0.2'];
  expect(ids()).toEqual(['child', 'sibling']);
  catalogStore.state.threats = ['G 0.2', 'G 0.37'];
  expect(ids()).toEqual(['parent', 'child', 'grandchild', 'sibling']);
  catalogStore.state.threats = ['__nothreats__'];
  expect(ids()).toEqual(['great-grandchild', 'ungrouped']);
  catalogStore.state.threats = ['G 0.3'];
  expect(ids()).toEqual([]);
});

test('threats combine with search and other filters without excluding catalogs without values', () => {
  catalogStore.state.threats = ['G 0.2'];
  catalogStore.state.searchQuery = parseSearchQuery('Geschäftsprozessprofile');
  expect(ids()).toEqual(['sibling']);
  catalogStore.allClasses = ['a', 'b'];
  catalogStore.state.classes = ['a'];
  expect(ids()).toEqual([]);
  catalogStore.allClasses = [];
  catalogStore.allThreats = [];
  catalogStore.state.threats = [];
  expect(ids()).toEqual(['sibling']);
});
