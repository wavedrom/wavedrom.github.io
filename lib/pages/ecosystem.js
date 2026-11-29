'use strict';

// Filterable Ecosystem Directory page (ecosystem.html) backed by data/ecosystem.json.

const {pageShell, sectionHead, toHtml, htmlDoc} = require('../layout.js');

const render = items => {
  const categories = ['All', ...new Set(items.map(i => i.category))];

  const tree = pageShell({
    activeId: 'ecosystem',
    mainContent: [
      ['section', {class: 'ds-hero'},
        ['div',
          ['p', {class: 'ds-kicker'}, 'Directory · Tools & Integrations'],
          ['h1', 'WaveDrom Ecosystem'],
          ['p', {class: 'ds-lead'},
            'Official engines, live trace & RTL viewers, documentation plugins, IDE extensions, CLI renderers, and language bindings maintained by the WaveDrom project and community.'
          ]
        ]
      ],

      ['section', {class: 'ds-section', id: 'directory'},
        sectionHead('1', 'Filterable Catalog', 'All Integrations'),
        ['div', {class: 'wd-eco-controls'},
          ['div', {class: 'ds-tabs', role: 'tablist', 'aria-label': 'Filter by category', 'data-eco-cats': '1'},
            ...categories.map((cat, idx) => ['button', {
              type: 'button',
              class: 'ds-tab' + (idx === 0 ? ' is-selected' : ''),
              role: 'tab',
              'aria-selected': idx === 0 ? 'true' : 'false',
              'data-cat': cat
            }, cat])
          ],
          ['input', {
            type: 'search',
            class: 'ds-input wd-eco-search',
            id: 'wd-eco-search',
            placeholder: 'Filter by name, maintainer, or notes...',
            'aria-label': 'Filter ecosystem entries'
          }],
          ['label', {class: 'ds-check'},
            ['input', {type: 'checkbox', id: 'wd-eco-official'}],
            ' Official only'
          ],
          ['span', {class: 'wd-eco-count', id: 'wd-eco-count'}, items.length + ' / ' + items.length + ' shown']
        ],

        ['table', {class: 'ds-table', id: 'wd-eco-table'},
          ['caption', 'Table 1. WaveDrom ecosystem tools, renderers, and plugins'],
          ['thead',
            ['tr',
              ['th', 'Project'],
              ['th', 'Category'],
              ['th', 'Scope'],
              ['th', 'Maintainer'],
              ['th', 'License'],
              ['th', 'Activity'],
              ['th', 'Notes']
            ]
          ],
          ['tbody',
            ...items.map(item => ['tr', {
              class: 'wd-eco-row',
              'data-cat': item.category,
              'data-official': item.official ? '1' : '0',
              'data-search': [item.name, item.category, item.maintainer, item.license, item.notes].join(' ').toLowerCase()
            },
            ['td', ['a', {class: 'ds-link', href: item.url, target: '_blank', rel: 'noopener'}, item.name + ' →']],
            ['td', item.category],
            ['td', ['span', {class: 'ds-pill ' + (item.official ? 'ds-pill-info' : 'ds-pill-ok')}, item.official ? 'Official' : 'Community']],
            ['td', item.maintainer],
            ['td', {class: 'ds-num'}, item.license],
            ['td', {class: 'ds-num'}, item.lastActivity],
            ['td', item.notes]
            ])
          ]
        ]
      ]
    ]
  });

  return htmlDoc({
    title: 'WaveDrom Ecosystem — Plugins, Renderers, IDEs & Integrations',
    description: 'Filterable directory of WaveDrom plugins, CLI tools, Sphinx/Asciidoctor/MkDocs extensions, VSCode integrations, and live RTL & waveform viewers.',
    bodyHtml: toHtml(tree)
  });
};

module.exports = {render};
