'use strict';

// Privacy policy page (privacy/index.html).

const {pageShell, sectionHead, toHtml, htmlDoc} = require('../layout.js');

const render = () => {
  const prefix = '../';
  const tree = pageShell({
    activeId: '',
    prefix,
    mainContent: [
      ['section', {class: 'ds-hero'},
        ['div',
          ['p', {class: 'ds-kicker'}, 'Legal · Privacy'],
          ['h1', 'Privacy Policy'],
          ['p', {class: 'ds-lead'},
            'WaveDrom renders all timing diagrams, register maps, and logic schematics locally in your browser. Diagram source code is never transmitted to any server.'
          ]
        ]
      ],

      ['section', {class: 'ds-section', id: 'website'},
        sectionHead('1', 'wavedrom.com', 'Website & Online Editor'),
        ['div', {class: 'ds-prose'},
          ['p', 'The WaveDrom web editor stores your active WaveJSON draft, layout orientation, and theme preference locally in browser localStorage. Clearing browser site data removes all stored drafts.'],
          ['p', 'Optional Google Analytics 4 (GA4) telemetry is disabled by default until you explicitly accept via the consent banner. You may decline or reset your preference at any time.']
        ]
      ],

      ['section', {class: 'ds-section', id: 'chrome-extension'},
        sectionHead('2', 'Browser Extension', 'WaveDrom Chrome Extension'),
        ['div', {class: 'ds-prose'},
          ['p', 'No data or personal information is collected by the ',
            ['a', {
              class: 'ds-link',
              href: 'https://chrome.google.com/webstore/detail/wavedrom/ckplfgniaofnlpelgjkmbeeilfbbnboi',
              target: '_blank',
              rel: 'noopener'
            }, 'WaveDrom Chrome extension →'],
            '.'
          ],
          ['p', 'For questions regarding this privacy policy, contact ',
            ['a', {class: 'ds-link', href: 'mailto:privacy@wavedrom.com'}, 'privacy@wavedrom.com'],
            '.'
          ]
        ]
      ]
    ]
  });

  return htmlDoc({
    title: 'Privacy Policy — WaveDrom',
    description: 'Privacy policy for wavedrom.com, the WaveDrom Editor, and the WaveDrom Chrome Extension.',
    bodyHtml: toHtml(tree),
    prefix
  });
};

module.exports = {render};
