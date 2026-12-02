'use strict';

// Shared Zelenograd (Option B) page shell and onml helpers for wavedrom.com.

const onml = require('onml');
const {editorUrl} = require('./samples.js');

const VOID = new Set([
  'area', 'base', 'br', 'col', 'embed', 'hr', 'img', 'input',
  'link', 'meta', 'param', 'source', 'track', 'wbr'
]);

// onml.stringify self-closes empty elements (<div/>); pad non-void leaves
const padEmpty = node => {
  if (!Array.isArray(node)) {
    return node;
  }
  const [tag, ...rest] = node;
  const hasAttrs = rest.length > 0 && rest[0] && typeof rest[0] === 'object' && !Array.isArray(rest[0]);
  const attrs = hasAttrs ? rest[0] : null;
  const children = hasAttrs ? rest.slice(1) : rest;
  if (children.length === 0 && !VOID.has(tag)) {
    return attrs ? [tag, attrs, ''] : [tag, ''];
  }
  const mapped = children.map(padEmpty);
  return attrs ? [tag, attrs, ...mapped] : [tag, ...mapped];
};

const toHtml = tree => onml.stringify(padEmpty(tree));

const escCode = str => String(str)
  .replace(/&/g, '&amp;')
  .replace(/</g, '&lt;')
  .replace(/>/g, '&gt;');

const logoMark = (prefix = '') => ['img', {
  class: 'ds-logo',
  src: prefix + 'images/logo.svg',
  width: '24',
  height: '24',
  alt: '',
  'aria-hidden': 'true'
}];

const NAV = [
  {id: 'home', label: 'Home', href: 'index.html'},
  {id: 'editor', label: 'Editor', href: 'editor.html'},
  {id: 'tutorial', label: 'Timing', href: 'tutorial.html'},
  {id: 'tutorial-reg', label: 'Registers', href: 'tutorial-reg.html'},
  {id: 'tutorial2', label: 'Schematics', href: 'tutorial2.html'},
  {id: 'ecosystem', label: 'Ecosystem', href: 'ecosystem.html'}
];

const header = (activeId, prefix = '') => ['header', {class: 'ds-header'},
  ['a', {class: 'ds-brand', href: prefix + 'index.html'},
    logoMark(prefix),
    ['span', 'WaveDrom']
  ],
  ['nav', {class: 'ds-nav', 'aria-label': 'Primary'},
    ['ul', ...NAV.map(item => ['li',
      ['a', {
        href: prefix + item.href,
        'aria-current': (item.id === activeId) ? 'page' : undefined
      }, item.label]
    ])]
  ],
  ['div', {class: 'ds-header-tools'},
    ['a', {
      class: 'ds-btn ds-btn-ghost',
      href: 'https://www.paypal.com/cgi-bin/webscr?cmd=_donations&business=J6WR5E7TJGSY2&lc=US&item_name=WaveDrom&item_number=website&currency_code=USD&bn=PP%2dDonationsBF%3abtn_donate_SM%2egif%3aNonHosted',
      target: '_blank',
      rel: 'noopener'
    }, 'Donate'],
    ['a', {class: 'ds-btn ds-btn-ghost', href: 'https://github.com/wavedrom/wavedrom', target: '_blank', rel: 'noopener'}, 'GitHub'],
    ['button', {
      type: 'button',
      class: 'ds-btn ds-btn-ghost',
      'data-action': 'theme',
      'aria-label': 'Cycle color theme (auto, light, dark)'
    }, ['span', {class: 'ds-theme-label'}, 'Theme: auto']]
  ]
];

const footer = (prefix = '') => ['footer', {class: 'ds-footer'},
  ['div', {class: 'ds-footer-cols'},
    ['div',
      ['h4', 'Specification'],
      ['ul',
        ['li', ['a', {href: prefix + 'editor.html'}, 'Online Editor']],
        ['li', ['a', {href: prefix + 'tutorial.html'}, 'Timing Diagrams Tutorial']],
        ['li', ['a', {href: prefix + 'tutorial-reg.html'}, 'Register & Bitfield Tutorial']],
        ['li', ['a', {href: prefix + 'tutorial2.html'}, 'Logic Schematics Tutorial']],
        ['li', ['a', {href: prefix + 'ecosystem.html'}, 'Ecosystem Directory']],
        ['li', ['a', {href: prefix + 'schema/wavedrom.json'}, 'WaveJSON Schema (JSON)']]
      ]
    ],
    ['div',
      ['h4', 'Live Design Views'],
      ['ul',
        ['li', ['a', {href: 'https://wavedrom.live', target: '_blank', rel: 'noopener'}, 'wavedrom.live (VCD viewer) →']],
        ['li', ['a', {href: 'https://wavedrom.live/docs/#what-is-waveql', target: '_blank', rel: 'noopener'}, 'WaveQL Query Language →']],
        ['li', ['a', {href: 'https://marketplace.visualstudio.com/items?itemName=drom.vcdrom', target: '_blank', rel: 'noopener'}, 'VCDrom (VSCode Marketplace) →']],
        ['li', ['a', {href: 'https://open-vsx.org/extension/drom/vcdrom', target: '_blank', rel: 'noopener'}, 'VCDrom (Open VSX) →']],
        ['li', ['a', {href: 'https://marketplace.visualstudio.com/items?itemName=drom.rtlviz', target: '_blank', rel: 'noopener'}, 'RTL Viz (VSCode Marketplace) →']],
        ['li', ['a', {href: 'https://open-vsx.org/extension/drom/rtlviz', target: '_blank', rel: 'noopener'}, 'RTL Viz (Open VSX) →']],
        ['li', ['a', {href: 'https://github.com/wavedrom/vcd-samples', target: '_blank', rel: 'noopener'}, 'Public VCD Samples →']]
      ]
    ],
    ['div',
      ['h4', 'Project & Community'],
      ['ul',
        ['li', ['a', {href: 'https://github.com/wavedrom/wavedrom', target: '_blank', rel: 'noopener'}, 'Source on GitHub →']],
        ['li', ['a', {href: 'https://github.com/wavedrom/wavedrom.github.io/releases', target: '_blank', rel: 'noopener'}, 'Desktop Releases (NW.js) →']],
        ['li', ['a', {href: prefix + 'images/SNUG2016_WaveDrom.pdf'}, 'SNUG 2016 Paper (PDF)']],
        ['li', ['a', {href: 'https://groups.google.com/group/wavedrom', target: '_blank', rel: 'noopener'}, 'User Group →']],
        ['li', ['a', {
          href: 'https://www.paypal.com/cgi-bin/webscr?cmd=_donations&business=J6WR5E7TJGSY2&lc=US&item_name=WaveDrom&item_number=website&currency_code=USD&bn=PP%2dDonationsBF%3abtn_donate_SM%2egif%3aNonHosted',
          target: '_blank',
          rel: 'noopener'
        }, 'Donate (PayPal) →']],
        ['li', ['a', {href: prefix + 'privacy/index.html'}, 'Privacy Policy']]
      ]
    ]
  ],
  ['div', {class: 'ds-footer-meta'},
    ['span', 'WaveDrom · MIT License · Digital Timing Diagrams & Hardware Documentation'],
    ['span', {class: 'ds-num'}, 'v3.10.0']
  ]
];

const consentBanner = (prefix = '') => ['aside', {
  class: 'wd-consent',
  id: 'wd-consent',
  role: 'region',
  'aria-label': 'Analytics consent',
  hidden: 'hidden'
},
['p', {class: 'wd-consent-text'},
  'Optional analytics (GA4) help measure documentation usage. No diagram data leaves your browser. ',
  ['a', {class: 'ds-link', href: prefix + 'privacy/index.html'}, 'Privacy policy']
],
['div', {class: 'wd-consent-actions'},
  ['button', {type: 'button', class: 'ds-btn ds-btn-primary', 'data-consent': 'accept'}, 'Accept'],
  ['button', {type: 'button', class: 'ds-btn ds-btn-ghost', 'data-consent': 'decline'}, 'Decline']
]
];

const sectionHead = (num, kicker, title) => ['header', {class: 'ds-section-head'},
  ['span', {class: 'ds-section-num'}, num],
  ['p', {class: 'ds-kicker'}, kicker],
  ['h2', title]
];

// Split live WaveJSON editor + rendered SVG diagram (Zelenograd zero-gap 2-pane figure).
// Renders static SVG on load; mounts CodeMirror 5 lazily when the user clicks/focuses the code pane
// (or immediately if eager=true).
const liveEditor = ({id, sample, modeLabel, caption, eager = false, prefix = ''}) => {
  const modeClass = modeLabel === 'reg'
    ? 'ds-diagram-reg'
    : (modeLabel === 'assign' ? 'ds-diagram-assign' : 'ds-diagram-wave');

  return ['figure', {class: 'ds-editor ds-split', 'data-live': id},
    ['div', {class: 'ds-panel ds-editor-src'},
      ['div', {
        class: 'ds-cm wd-lazy-cm',
        'data-editor': id,
        'data-eager': eager ? '1' : '0',
        tabindex: '0',
        role: 'region',
        'aria-label': 'WaveJSON source editor: ' + id
      },
      ['pre', {class: 'wd-code-preview'}, ['code', escCode(sample)]]
      ],
      ['div', {class: 'wd-ed-foot'},
        ['span', {class: 'ds-readout wd-status', 'data-readout': id},
          ['span', {class: 'ds-readout-v'}, 'ok']
        ],
        ['a', {
          class: 'wd-open-link',
          href: editorUrl(sample, prefix),
          title: 'Open this snippet in the full WaveDrom Editor'
        }, 'Open in Editor →']
      ]
    ],
    ['div', {class: 'ds-panel ds-editor-out ' + modeClass},
      ['div', {class: 'ds-diagram-body', 'data-diagram': id}]
    ],
    ['figcaption', caption]
  ];
};

const pageShell = ({activeId, mainContent, prefix = '', pageAttrs = {}}) => ['div', {
  class: 'ds-page',
  'data-proto': 'zelenograd',
  ...pageAttrs
},
['a', {class: 'ds-skip', href: '#main'}, 'Skip to content'],
header(activeId, prefix),
['main', {class: 'ds-main', id: 'main'}, ...mainContent],
footer(prefix),
consentBanner(prefix)
];

const prePaintScript = '(function(){var d=document.documentElement,q=new URLSearchParams(location.search),' +
  't=q.get("theme");try{t=t||localStorage.getItem("wavedrom-ds-theme")}catch(e){}' +
  'if(t==="light"||t==="dark")d.dataset.theme=t})();';

const htmlDoc = ({title, description, bodyHtml, prefix = '', script = 'assets/js/site.js', manifest = false}) => `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${title}</title>
<meta name="description" content="${description}">
<link rel="shortcut icon" href="${prefix}images/favicon.ico">
<link rel="icon" type="image/svg+xml" href="${prefix}images/favicon.svg">
${manifest ? `<link rel="manifest" href="${prefix}manifest.json">` : ''}
<script>${prePaintScript}</script>
<link rel="preload" href="${prefix}assets/fonts/jura-latin-700-normal.woff2" as="font" type="font/woff2" crossorigin>
<link rel="preload" href="${prefix}assets/fonts/pt-sans-latin-400-normal.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="${prefix}assets/css/zelenograd-fonts.css">
<link rel="stylesheet" href="${prefix}assets/css/zelenograd.css">
<link rel="stylesheet" href="${prefix}assets/css/codemirror.css">
<link rel="stylesheet" href="${prefix}assets/css/zelenograd.style.css">
<link rel="stylesheet" href="${prefix}assets/css/site.css">
<script src="${prefix}skins/default.js"></script>
<script src="${prefix}skins/dark.js"></script>
<script src="${prefix}skins/narrow.js"></script>
<script src="${prefix}skins/lowkey.js"></script>
<script src="${prefix}wavedrom.min.js"></script>
<script defer src="${prefix}${script}"></script>
</head>
<body>
${bodyHtml}
</body>
</html>
`;

module.exports = {
  toHtml,
  escCode,
  logoMark,
  header,
  footer,
  consentBanner,
  sectionHead,
  liveEditor,
  pageShell,
  htmlDoc
};
