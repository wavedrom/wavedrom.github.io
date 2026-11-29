'use strict';

// Landing page (index.html) — Specification -> Live Design Views narrative in Zelenograd style.

const {pageShell, sectionHead, liveEditor, toHtml, escCode, htmlDoc} = require('../layout.js');
const samples = require('../samples.js');

const heroSection = ['section', {class: 'ds-hero wd-hero'},
  ['div', {class: 'wd-hero-top'},
    ['p', {class: 'ds-kicker'}, 'WaveJSON & WaveQL · Human · EDA Tool · LLM'],
    ['h1', 'A Visual Language for Hardware Design'],
    ['p', {class: 'wd-hero-lead'},
      ['code', 'WaveJSON'],
      ' and ',
      ['code', 'WaveQL'],
      ' capture timing protocols, register maps, logic netlists, and simulation views in compact plain-text representations. ',
      ['strong', 'Humans'],
      ' author them in Git, ',
      ['strong', 'EDA tools'],
      ' render deterministic SVGs and live RTL/trace views, and ',
      ['strong', 'LLMs'],
      ' generate, query, and review them in pull requests—closing the loop from specification to live design.'
    ],
    ['div', {class: 'ds-actions'},
      ['a', {class: 'ds-btn ds-btn-primary', href: 'editor.html'}, 'Open Live Editor'],
      ['a', {class: 'ds-btn ds-btn-secondary', href: 'tutorial.html'}, 'Read Tutorials'],
      ['a', {class: 'ds-btn ds-btn-ghost', href: 'https://github.com/wavedrom/wavedrom.github.io/releases', target: '_blank', rel: 'noopener'}, 'Desktop App →'],
      ['a', {class: 'ds-btn ds-btn-ghost', href: '#live-views'}, 'Live RTL & Traces →']
    ]
  ]
];

const timingSection = ['section', {class: 'ds-section', id: 'timing'},
  sectionHead('1', ['a', {href: 'tutorial.html'}, 'Tutorial · signal'], 'Timing Diagrams'),
  ['div', {class: 'ds-cols wd-mode-intro'},
    ['div', {class: 'ds-prose'},
      ['p', 'Specify cycle-by-cycle interface behavior without manual vector drawing. Each lane in the ',
        ['code', 'signal'],
        ' array maps one character per clock period, keeping multi-signal bus protocols aligned as you insert wait states, pipeline stages, or burst beats.'
      ],
      ['p', 'Group related channels into nested hierarchies, mark discontinuities with ',
        ['code', '|'],
        ' time gaps, and anchor ',
        ['code', 'node'],
        ' labels on exact cycle transitions to draw curved causal ',
        ['code', 'edge'],
        ' dependencies across clock domains and handshake pairs.'
      ]
    ],
    ['ul', {class: 'wd-spec-list'},
      ['li', ['strong', 'Clocks & Polarity: '], ['code', 'p / n'], ' continuous clocks, ', ['code', 'P / N'], ' active-edge markers, ', ['code', 'period'], ' & ', ['code', 'phase'], ' for DDR interfaces.'],
      ['li', ['strong', 'Colored Bus Beats: '], 'Digits ', ['code', '2..9'], ' render distinct tinted data envelopes populated sequentially from ', ['code', 'data'], '.'],
      ['li', ['strong', 'Protocol Annotations: '], 'Nested ', ['code', '[\'Group\', ...]'], ' brackets, ', ['code', '{}'], ' spacers, ', ['code', 'head / foot'], ' cycle counters, and ', ['code', 'a~>b'], ' spline arrows.']
    ]
  ],
  liveEditor({
    id: 'landingTiming',
    sample: samples.landingTiming,
    modeLabel: 'signal',
    caption: 'Fig. 1 — AXI4 burst read transaction with address/data channel groups, backpressure stall, color-coded beats, and SLVERR tail.',
    eager: true
  })
];

const regSection = ['section', {class: 'ds-section', id: 'register'},
  sectionHead('2', ['a', {href: 'tutorial-reg.html'}, 'Tutorial · reg'], 'Register & Bitfield Maps'),
  ['div', {class: 'ds-cols wd-mode-intro'},
    ['div', {class: 'ds-prose'},
      ['p', 'Document ISA instruction words, memory-mapped control/status registers (CSRs), DMA descriptors, and network packet headers from a declarative ',
        ['code', 'reg'],
        ' list ordered from least-significant bit (LSB) to most-significant bit (MSB).'
      ],
      ['p', 'Bit indices, MSB/LSB boundaries, and multi-lane word splits calculate automatically from field widths—eliminating off-by-one bit numbering errors when register layouts evolve during architecture review.'
      ]
    ],
    ['ul', {class: 'wd-spec-list'},
      ['li', ['strong', 'Multi-Lane Word Split: '], ['code', 'config: {bits: 32, lanes: 2}'], ' stacks wide 32-bit or 64-bit words into readable 16-bit rows.'],
      ['li', ['strong', 'Semantic Color Fills: '], ['code', 'type: 2..7'], ' color-codes control flags, status bits, mux selectors, and reserved ', ['code', 'name: 0'], ' spans.'],
      ['li', ['strong', 'Stacked Attributes: '], ['code', 'attr'], ' accepts strings (', ['code', '\'RW\''], ', ', ['code', '\'W1C\''], ') or arrays to list decoded enum states beneath each field.']
    ]
  ],
  liveEditor({
    id: 'landingReg',
    sample: samples.landingReg,
    modeLabel: 'reg',
    caption: 'Fig. 2 — 32-bit two-lane DMA channel control register with color-coded field types, access modes, and enumerated attributes.'
  })
];

const logicSection = ['section', {class: 'ds-section', id: 'schematic'},
  sectionHead('3', ['a', {href: 'tutorial2.html'}, 'Tutorial · assign'], 'Logic Schematics'),
  ['div', {class: 'ds-cols wd-mode-intro'},
    ['div', {class: 'ds-prose'},
      ['p', 'Synthesize clean combinational and registered datapath schematics directly from prefix expression trees in the ',
        ['code', 'assign'],
        ' array. Powered by ',
        ['code', 'logidrom'],
        ', netlists route automatically onto a fixed grid with zero manual wire dragging.'
      ],
      ['p', 'Combine IEEE/ANSI distinctive-shape logic gates with multi-bit vector buses, 2:1 multiplexers, arithmetic operators, reduction trees, and edge-triggered D flip-flops to illustrate RTL microarchitecture blocks.'
      ]
    ],
    ['ul', {class: 'wd-spec-list'},
      ['li', ['strong', 'Gates & Datapath Ops: '], ['code', '& | ^ ~ ~& ~^'], ' logic gates, ', ['code', '+ - *'], ' arithmetic nodes, ', ['code', '^1'], ' reduction, and ', ['code', 'MUX'], ' selectors.'],
      ['li', ['strong', 'Sequential Elements: '], ['code', 'ff / ffe / ffern'], ' D flip-flops with clock wedge, enable (', ['code', 'E'], '), and active-low reset bubbles.'],
      ['li', ['strong', 'Ports & Vector Widths: '], ['code', '{dir: \'in\'|\'out\'}'], ' directional port chevrons and ', ['code', '{width: 8}'], ' thick multi-bit bus routing.']
    ]
  ],
  liveEditor({
    id: 'landingAssign',
    sample: samples.landingAssign,
    modeLabel: 'assign',
    caption: 'Fig. 3 — 8-bit registered add/subtract/XOR datapath slice (alu_q) and parity/overflow interrupt cone (parity_irq).'
  })
];

const sectionBreak = ['div', {class: 'wd-break-steps', 'aria-hidden': 'true'},
  ['div', {class: 'wd-break-step wd-break-step-1'}],
  ['div', {class: 'wd-break-step wd-break-step-2'}],
  ['div', {class: 'wd-break-step wd-break-step-3'}],
  ['div', {class: 'wd-break-step wd-break-step-4'}]
];

const liveViewsSection = ['section', {class: 'ds-section wd-live-views', id: 'live-views'},
  sectionHead('4', 'Live Views · WaveQL & RTL', 'Same Visual Language — Driven by Live RTL & Traces'),
  ['div', {class: 'ds-prose'},
    ['p',
      'Static specifications define architectural intent; live design views close the loop against implementation. ',
      ['strong', 'VCDrom'],
      ' pairs simulation dumps with ',
      ['a', {class: 'ds-link', href: 'https://wavedrom.live/docs/#what-is-waveql', target: '_blank', rel: 'noopener'}, 'WaveQL'],
      '—a plain-text query language that organizes ',
      ['code', '.vcd'],
      ' and ',
      ['code', '.lst'],
      ' traces into handshakes, CPU pipelines, and flame charts—while ',
      ['strong', 'RTL Viz'],
      ' turns ',
      ['code', 'logidrom'],
      ' schematic rendering onto live Verilog and SystemVerilog source.'
    ]
  ],
  ['div', {class: 'ds-cards wd-verify-grid'},
    ['article', {class: 'ds-card'},
      ['div', {class: 'ds-shot'},
        ['img', {
          class: 'wd-shot-img',
          src: 'images/vcdrom-vscode.gif',
          alt: 'VCDrom opening VCD traces, editing WaveQL queries, and viewing waveforms live',
          loading: 'lazy'
        }]
      ],
      ['div', {class: 'ds-card-body'},
        ['div', {class: 'wd-tool-head'},
          ['img', {
            class: 'wd-tool-logo',
            src: 'images/vcdrom-logo.png',
            width: '48',
            height: '48',
            alt: 'VCDrom logo'
          }],
          ['div', {class: 'wd-tool-title'},
            ['div', {class: 'ds-card-meta'},
              ['span', {class: 'ds-pill ds-pill-ok'}, 'Free · Browser & VSCode'],
              ['span', {class: 'ds-num'}, 'WaveQL · VCD / LST']
            ],
            ['h3', 'VCDrom — Trace Viewer & WaveQL']
          ]
        ],
        ['p', 'Navigate hierarchy, format buses, measure ',
          ['code', '@time'],
          ' deltas, and decode ',
          ['code', 'valid/ready'],
          ' handshakes, CPU pipelines, and flame charts in plain-text ',
          ['a', {class: 'ds-link', href: 'https://wavedrom.live/docs/#what-is-waveql', target: '_blank', rel: 'noopener'}, 'WaveQL'],
          ' (',
          ['a', {class: 'ds-link', href: 'https://github.com/wavedrom/vcd-samples', target: '_blank', rel: 'noopener'}, 'VCD samples →'],
          '):'
        ],
        ['pre', {class: 'wd-card-code'}, ['code', escCode([
          'tb dut aclk :clock @120ns.g:req @260ns.c:ack',
          '/(?<valid>arvalid)|(?<ready>arready)|araddr/',
          '/(?<pipe>\\w\\w)_((?<go>go)|(?<pc>pc))/s'
        ].join('\n'))]],
        ['div', {class: 'wd-card-links'},
          ['a', {class: 'ds-btn ds-btn-primary', href: 'https://wavedrom.live', target: '_blank', rel: 'noopener'}, 'wavedrom.live →'],
          ['a', {class: 'ds-btn ds-btn-ghost', href: 'https://marketplace.visualstudio.com/items?itemName=drom.vcdrom', target: '_blank', rel: 'noopener'}, 'VSCode Marketplace →'],
          ['a', {class: 'ds-btn ds-btn-ghost', href: 'https://open-vsx.org/extension/drom/vcdrom', target: '_blank', rel: 'noopener'}, 'Open VSX →']
        ]
      ]
    ],
    ['article', {class: 'ds-card'},
      ['div', {class: 'ds-shot'},
        ['img', {
          class: 'wd-shot-img',
          src: 'images/rtlviz-screenshot.gif',
          alt: 'RTL Viz in VSCode turning Verilog and SystemVerilog into live interactive RTL schematics',
          loading: 'lazy'
        }]
      ],
      ['div', {class: 'ds-card-body'},
        ['div', {class: 'wd-tool-head'},
          ['img', {
            class: 'wd-tool-logo',
            src: 'images/rtlviz-logo.png',
            width: '48',
            height: '48',
            alt: 'RTL Viz logo'
          }],
          ['div', {class: 'wd-tool-title'},
            ['div', {class: 'ds-card-meta'},
              ['span', {class: 'ds-pill ds-pill-ok'}, 'Free · VSCode'],
              ['span', {class: 'ds-num'}, 'Verilog / SystemVerilog']
            ],
            ['h3', 'RTL Viz — Live Schematic Viewer']
          ]
        ],
        ['p', 'Bundled WebAssembly Verilator extracts live ',
          ['code', 'logidrom'],
          ' schematics as you save (or uses native Verilator on large SoCs). Click any net in RTL or graph to cross-probe:'
        ],
        ['pre', {class: 'wd-card-code'}, ['code', escCode([
          'assign alu_y = op_sel ? (src_a ^ mask) : sum_ab;',
          'assign parity_irq = irq_en & (ovf | (~^(^src_a)));',
          'always_ff @(posedge clk) if (en) alu_q <= alu_y;'
        ].join('\n'))]],
        ['div', {class: 'wd-card-links'},
          ['a', {class: 'ds-btn ds-btn-primary', href: 'https://marketplace.visualstudio.com/items?itemName=drom.rtlviz', target: '_blank', rel: 'noopener'}, 'VSCode Marketplace →'],
          ['a', {class: 'ds-btn ds-btn-ghost', href: 'https://open-vsx.org/extension/drom/rtlviz', target: '_blank', rel: 'noopener'}, 'Open VSX →']
        ]
      ]
    ]
  ]
];

const render = () => {
  const tree = pageShell({
    activeId: 'home',
    mainContent: [
      heroSection,
      timingSection,
      regSection,
      logicSection,
      sectionBreak,
      liveViewsSection
    ]
  });
  return htmlDoc({
    title: 'WaveDrom — A Visual Language for Hardware Design',
    description: 'WaveJSON and WaveQL: plain-text representations for timing diagrams, register maps, logic schematics, and live VCD/RTL views across humans, EDA tools, and LLMs.',
    bodyHtml: toHtml(tree),
    manifest: true
  });
};

module.exports = {render};
