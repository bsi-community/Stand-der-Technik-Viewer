import { test, expect } from 'vitest';
import { parseCatalog } from '../../src/domain/catalog.js';
import { catalogOverviews } from '../fixtures/catalog-overviews.js';

test('groups retain repeated overviews, nested parts and scoped parameters without controls', () => {
  const input = structuredClone(catalogOverviews);
  const before = structuredClone(input);
  const model = parseCatalog(input);
  const definitions = model.groupByKey.get('g0');
  expect(definitions.parts).toHaveLength(3);
  expect(definitions.parts[0]).toMatchObject({
    name: 'overview',
    prose: input.catalog.groups[0].parts[0].prose,
  });
  expect(definitions.parts[1].parts[0]).toMatchObject({
    name: 'item',
    props: [{ name: 'label', value: 'i' }],
    prose: 'Verschachtelte Definition.',
  });
  expect(model.controlsByGroup.g0).toBeUndefined();
  expect(definitions.paramMap.period.value).toBe('jährlich');
  expect(model.groupByKey.get('g1.0').paramMap.period.value).toBe('monatlich');
  expect(model.groupByKey.get('g1.0').parts[0].title).toBe('Ablauf');
  expect(model.controls).toHaveLength(1);
  expect(input).toEqual(before);
});

test('missing or malformed group parts preserve valid siblings and empty groups', () => {
  const model = parseCatalog({
    catalog: {
      groups: [
        { id: 'empty' },
        {
          id: 'malformed',
          parts: [null, false, 'invalid', { name: 'overview', prose: 'Valid', parts: null }],
        },
      ],
    },
  });
  expect(model.groupByKey.get('g0').parts).toEqual([]);
  expect(model.groupByKey.get('g1').parts).toEqual([
    { id: undefined, name: 'overview', title: '', prose: 'Valid', props: [], parts: [] },
  ]);
  expect(model.groupRoots).toHaveLength(2);
});

test('group labels describe each level while filter keys keep equally labelled groups distinct', () => {
  const groups = [
    { id: 'first', title: 'Erste Gruppe', props: [{ name: 'label', value: ' ABC ' }] },
    {
      id: 'second',
      title: 'Zweite Gruppe',
      props: [{ name: 'label', value: 'ABC' }],
      groups: [{ id: 'sub', props: [{ name: 'label', value: '   ' }], controls: [{ id: 'c1' }] }],
    },
  ];
  const model = parseCatalog({ groups });
  expect(model.groupByKey.get('g0')).toMatchObject({ id: 'first', displayId: 'ABC' });
  expect(model.groupByKey.get('g1.0').displayId).toBe('sub');
  expect(model.groupLabelsByLevel).toEqual([
    { first: 'ABC - Erste Gruppe', second: 'ABC - Zweite Gruppe' },
    { sub: 'sub' },
  ]);
  expect(model.controls[0].groupPath).toEqual(['second', 'sub']);
});
