'use strict';

// Standalone WaveDrom Editor page (editor.html).
// Minimal full-viewport layout (no header/footer), bottom-right hamburger menu,
// mouse/touch draggable & rotatable split divider between WaveJSON editor and SVG preview.
// Preserves URL query (?encodedJSON), localStorage.waveform, NW.js dialogs, and PWA SW.

const {toHtml, consentBanner} = require('../layout.js');

const prePaint = '(function(){var d=document.documentElement,q=new URLSearchParams(location.search),' +
  't=q.get("theme");try{t=t||localStorage.getItem("wavedrom-ds-theme")}catch(e){}' +
  'if(t==="light"||t==="dark")d.dataset.theme=t})();';

const render = () => {
  const bodyTree = ['div', {id: 'content', class: 'wd-ed-workspace', 'data-rot': '0'},
    ['div', {id: 'TXT', class: 'wd-ed-txt ds-cm'},
      ['textarea', {id: 'InputJSON_0', 'aria-label': 'WaveJSON editor source'}]
    ],
    ['div', {
      id: 'wd-divider',
      class: 'wd-ed-divider',
      role: 'separator',
      'aria-orientation': 'horizontal',
      'aria-label': 'Resize editor and preview',
      tabindex: '0'
    },
    ['button', {
      type: 'button',
      class: 'wd-ed-rot-grip',
      'data-ed': 'rotate',
      title: 'Rotate split layout',
      'aria-label': 'Rotate split layout'
    }, ['img', {
      class: 'wd-ed-yinyang',
      src: 'images/wave-yinyang.svg',
      width: '24',
      height: '24',
      alt: '',
      'aria-hidden': 'true'
    }]]
    ],
    ['div', {id: 'SVG', class: 'wd-ed-svg'},
      ['div', {id: 'SVGScroll'},
        ['div', {id: 'WaveDrom_Display_0'}]
      ]
    ],
    // Bottom-right hamburger button
    ['button', {
      type: 'button',
      id: 'Menu',
      class: 'wd-ed-menu-btn',
      title: 'Menu',
      'aria-label': 'Open editor menu',
      'aria-expanded': 'false',
      'aria-controls': 'menux'
    }, '≡'],
    // Popup menu above bottom-right hamburger
    ['div', {id: 'menux', class: 'wd-ed-menu', hidden: 'hidden', role: 'menu'},
      ['div', {id: 'version', class: 'wd-ed-menu-ver'}, 'v?.?.?'],
      ['ul', {class: 'wd-ed-menu-list'},
        ['li', ['button', {type: 'button', role: 'menuitem', 'data-ed': 'load'}, 'Load... (Ctrl+O)']],
        ['li', ['button', {type: 'button', role: 'menuitem', 'data-ed': 'save-json'}, 'Save As... (Ctrl+S)']],
        ['li', ['button', {type: 'button', role: 'menuitem', 'data-ed': 'save-svg'}, 'Export SVG...']],
        ['li', ['button', {type: 'button', role: 'menuitem', 'data-ed': 'save-png'}, 'Export PNG...']]
      ],
      ['ul', {class: 'wd-ed-menu-list'},
        ['li', ['button', {type: 'button', role: 'menuitem', 'data-ed': 'rotate'}, 'Rotate Layout']],
        ['li', ['button', {type: 'button', role: 'menuitem', 'data-ed': 'prop'}, 'Proportions']],
        ['li', ['button', {type: 'button', role: 'menuitem', 'data-ed': 'url'}, 'Expand URL']],
        ['li', ['button', {type: 'button', role: 'menuitem', 'data-action': 'theme'},
          ['span', {class: 'ds-theme-label'}, 'Theme: auto']
        ]]
      ],
      ['ul', {class: 'wd-ed-menu-list'},
        ['li', ['a', {role: 'menuitem', href: 'tutorial.html', target: '_blank', rel: 'noopener'}, 'WaveDrom Guide →']],
        ['li', ['a', {role: 'menuitem', href: 'index.html'}, 'WaveDrom Home']],
        ['li', ['a', {role: 'menuitem', href: 'https://github.com/wavedrom/wavedrom', target: '_blank', rel: 'noopener'}, 'on GitHub →']]
      ]
    ],
    // Hidden NW.js file inputs (preserved IDs for desktop compatibility)
    ['input', {style: 'display:none', id: 'fileDialogLoad', type: 'file'}],
    ['input', {style: 'display:none', id: 'fileDialogSave', type: 'file', nwsaveas: 'wavedrom.json'}],
    ['input', {style: 'display:none', id: 'fileDialogSVG', type: 'file', nwsaveas: 'wavedrom.svg'}],
    ['input', {style: 'display:none', id: 'fileDialogPNG', type: 'file', nwsaveas: 'wavedrom.png'}]
  ];

  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>WaveDrom Editor</title>
<meta name="description" content="Real-time WaveJSON editor for digital timing diagrams, register maps, and logic schematics.">
<link rel="shortcut icon" href="images/favicon.ico">
<link rel="icon" type="image/svg+xml" href="images/favicon.svg">
<link rel="manifest" href="./manifest.json">
<script>${prePaint}</script>
<link rel="stylesheet" href="assets/css/zelenograd-fonts.css">
<link rel="stylesheet" href="assets/css/zelenograd.css">
<link rel="stylesheet" href="assets/css/codemirror.css">
<link rel="stylesheet" href="assets/css/zelenograd.style.css">
<link rel="stylesheet" href="assets/css/site.css">
<script src="skins/default.js"></script>
<script src="skins/dark.js"></script>
<script src="skins/narrow.js"></script>
<script src="skins/lowkey.js"></script>
<script src="wavedrom.min.js"></script>
<script defer src="assets/js/editor.js"></script>
</head>
<body class="wd-editor-body">
${toHtml(bodyTree)}
${toHtml(consentBanner())}
</body>
</html>
`;
};

module.exports = {render};
