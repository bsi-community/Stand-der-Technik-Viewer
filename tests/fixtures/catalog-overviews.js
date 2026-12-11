// Synthetic data only: reproduce labels and definition-only groups without user documents.
export const catalogOverviews = {
  catalog: {
    uuid: 'b153e4c2-2521-44a5-b208-36138fe12233',
    metadata: { title: 'Gruppen und Items', version: '1', 'oscal-version': '1.1.3' },
    params: [{ id: 'period', values: ['jährlich'] }],
    groups: [
      {
        id: 'definitions',
        title: 'Begriffsbestimmungen',
        parts: [
          {
            name: 'overview',
            prose:
              '**Beispielbegriff**\n\nEine synthetische Definition.\n\n**Verfügbarkeit**\n\nEin weiterer Absatz.',
          },
          {
            name: 'overview',
            title: 'Weitere Begriffe',
            parts: [
              {
                name: 'item',
                props: [{ name: 'label', value: 'i' }],
                prose: 'Verschachtelte Definition.',
              },
            ],
          },
          { name: 'overview', prose: '   ' },
        ],
      },
      {
        id: 'requirements',
        props: [{ name: 'label', value: 'ANF' }],
        title: 'Anforderungen',
        parts: [{ name: 'overview', prose: 'Einleitung vor den Untergruppen.' }],
        groups: [
          {
            id: 'images',
            props: [{ name: 'label', value: 'ANF.1' }],
            title: 'Bildmarken',
            params: [{ id: 'period', values: ['monatlich'] }],
            parts: [
              {
                name: 'overview',
                title: 'Ablauf',
                prose:
                  'Prüfung {{ insert: param, period }}.\n\n- Erster Schritt\n- Zweiter Schritt\n\n[Dokumentation](https://example.org/docs)\n\n<img src=x onerror="window.overviewInjected=true">',
              },
            ],
            controls: [
              {
                id: 'image-1',
                title: 'Bildmarke übermitteln',
                parts: [
                  {
                    name: 'statement',
                    title: 'Eigener Statement-Titel',
                    parts: [
                      {
                        name: 'item',
                        props: [{ name: 'label', value: 'a' }],
                        prose: 'Erste Alternative.',
                      },
                      {
                        name: 'item',
                        props: [{ name: 'label', value: 'b' }],
                        prose: 'Zweite Alternative.',
                        parts: [
                          {
                            name: 'item',
                            props: [{ name: 'label', value: 'b.1' }],
                            prose: 'Verschachtelte Alternative.',
                          },
                        ],
                      },
                      {
                        name: 'item',
                        props: [{ name: 'label', value: 'Kennzeichen' }],
                        title: 'Eigener Titel',
                        prose: 'Mit Titel.',
                      },
                      {
                        name: 'item',
                        props: [{ name: 'label', value: '   ' }],
                        title: 'Fallback-Titel',
                        prose: 'Ohne nutzbares Label.',
                      },
                      { name: 'item', prose: 'Ohne Label und Titel.' },
                      {
                        name: 'item',
                        props: [
                          {
                            name: 'label',
                            value: '<img src=x onerror="window.labelInjected=true">',
                          },
                        ],
                        prose: 'Sicherer Text.',
                      },
                    ],
                  },
                ],
              },
            ],
          },
        ],
      },
    ],
  },
};
