// Synthetic nested controls with labels independent of their OSCAL IDs.
const threat = (value) => ({
  name: 'threats',
  value,
  ns: 'https://github.com/BSI-Bund/Stand-der-Technik-Bibliothek/tree/main/documentation/namespaces/basethreats.csv',
});
export const catalogHierarchy = {
  catalog: {
    uuid: 'hierarchy-catalog',
    metadata: { title: 'Hierarchie und Gefährdungen' },
    groups: [
      {
        id: 'BES',
        title: 'Beschaffung',
        groups: [
          {
            id: 'BES.2',
            title: 'Bedarfserfassung',
            props: [{ name: 'alt-identifier', value: '47a13147-f7c8-47cf-ab97-1ba09b52a759' }],
            controls: [
              {
                id: 'parent',
                title: 'Erfassung des Bedarfes',
                props: [{ name: 'label', value: 'BES.2.1' }, threat('G 0.18, G 0.37')],
                parts: [{ name: 'statement', prose: 'Übergeordnete Anforderung.' }],
                controls: [
                  {
                    id: 'child',
                    title: 'Verwendungszweck',
                    props: [threat('G 0.2'), threat('G 0.18, G 0.18')],
                    controls: [
                      {
                        id: 'grandchild',
                        title: 'Kompatibilität',
                        props: [threat('G 0.37')],
                        controls: [
                          { id: 'great-grandchild', title: 'Schnittstellen ohne Zuordnung' },
                        ],
                      },
                    ],
                  },
                  { id: 'sibling', title: 'Geschäftsprozessprofile', props: [threat('G 0.2')] },
                ],
              },
            ],
          },
        ],
      },
    ],
    controls: [{ id: 'ungrouped', title: 'Weitere Anforderung ohne Zuordnung' }],
  },
};
