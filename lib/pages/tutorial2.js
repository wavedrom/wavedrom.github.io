'use strict';

// Logic Circuit Schematics Tutorial (tutorial2.html) — assign / logidrom mode.

const {pageShell, sectionHead, liveEditor, toHtml, htmlDoc} = require('../layout.js');
const samples = require('../samples.js');

const ops = [
  ['~  buf1', 'NOT (inverter) / buffer', '1'],
  ['&  |  ^  ~&  ~|  ~^', 'ANSI gates: AND, OR, XOR, NAND, NOR, XNOR', '2+'],
  ['&1  |1  ^1  ~&1  ~|1  ~^1', '1-input reduction gates (AND/OR/XOR & inverted)', '1'],
  ['+  -  *  /  %', 'Arithmetic operators (add, sub, mul, div, mod)', '2'],
  ['eq  ne  slt  sle  sgt  sge  ult  ule  ugt  uge', 'IEC comparator boxes (==, !=, <, <=, >, >=)', '2'],
  ['BUF  INV  AND  NAND  OR  NOR  XOR  XNOR', 'IEC rectangular logic boxes', '1–2+'],
  ['CONCAT  case  casez  casex  box', 'Bus concatenation (}), case mux, generic box', '1+'],
  ['MUX', '2-to-1 multiplexer (inputs: in0, in1, sel)', '3'],
  ['[7:0]  [3]', 'Bit-slice label (any operator starting with [)', '1'],
  ['ff[n][e][c|p[n]][r|s[n]]', 'D flip-flop (clock edge, enable, sync/async reset/set)', '2–8'],
  ['=', 'Inline net label / port wrapper: [\'=\', {attrs}?, \'net\', expr]', '2']
];

const dffFlags = [
  ['ff', 'Positive-edge D flip-flop (inputs: D, CLK)'],
  ['n', 'Negative-edge clock (adds clock inversion bubble)'],
  ['e', 'Clock enable pin E (adds EN input)'],
  ['c / cn', 'Synchronous clear C (cn = active-low C̅)'],
  ['p / pn', 'Synchronous preset P + value V (pn = active-low P̅)'],
  ['r / rn', 'Asynchronous reset R (rn = active-low R̅ bubble)'],
  ['s / sn', 'Asynchronous set S + INI value (sn = active-low S̅ bubble)']
];

const render = () => {
  const tree = pageShell({
    activeId: 'tutorial2',
    mainContent: [
      ['section', {class: 'ds-hero'},
        ['div',
          ['p', {class: 'ds-kicker'}, 'Documentation · Logic Schematics'],
          ['h1', 'Logic Circuit Diagrams (Part 2)'],
          ['p', {class: 'ds-lead'},
            'Describe combinational and sequential RTL schematics using the assign array. Each entry pairs an output net name with a prefix operator tree—covering ANSI/IEC gates, arithmetic, MUXes, bit-slices, bus widths, and D flip-flops—rendered by logidrom.'
          ],
          ['div', {class: 'ds-actions'},
            ['a', {class: 'ds-btn ds-btn-primary', href: 'editor.html'}, 'Open Editor'],
            ['a', {class: 'ds-btn ds-btn-ghost', href: 'tutorial.html'}, '← Main Tutorial']
          ]
        ]
      ],

      ['section', {class: 'ds-section', id: 'operators'},
        sectionHead('1', 'Reference', 'Supported Gate Operators'),
        ['table', {class: 'ds-table'},
          ['caption', 'Table 1. Prefix operators for assign expression trees'],
          ['thead',
            ['tr', ['th', 'Operator'], ['th', 'Gate'], ['th', 'Inputs']]
          ],
          ['tbody',
            ...ops.map(([op, gate, arity]) => ['tr',
              ['td', {class: 'ds-num'}, op],
              ['td', gate],
              ['td', {class: 'ds-num'}, arity]
            ])
          ]
        ]
      ],

      ['section', {class: 'ds-section', id: 'xor-gate'},
        sectionHead('2', 'Example', 'XOR Gate'),
        liveEditor({
          id: 'assignXor',
          sample: samples.assignXor,
          modeLabel: 'assign',
          caption: 'Fig. 2.1 — Two-input XOR synthesized from NOT, AND, and OR primitives.',
          eager: true
        })
      ],

      ['section', {class: 'ds-section', id: 'binary-to-gray'},
        sectionHead('3', 'Example', 'Binary to Gray & Gray to Binary'),
        ['div', {class: 'wd-stack'},
          liveEditor({
            id: 'assignBin2Gray',
            sample: samples.assignBin2Gray,
            modeLabel: 'assign',
            caption: 'Fig. 3.1 — 4-bit binary-to-Gray encoder.'
          }),
          liveEditor({
            id: 'assignGray2Bin',
            sample: samples.assignGray2Bin,
            modeLabel: 'assign',
            caption: 'Fig. 3.2 — 4-bit Gray-to-binary decoder chain.'
          })
        ]
      ],

      ['section', {class: 'ds-section', id: '74ls688'},
        sectionHead('4', 'Example', '74LS688 8-bit Identity Comparator'),
        liveEditor({
          id: 'assign74ls688',
          sample: samples.assign74ls688,
          modeLabel: 'assign',
          caption: 'Fig. 4.1 — 74LS688 comparator with ellipsis (...) shorthand for repeated inputs.'
        })
      ],

      ['section', {class: 'ds-section', id: 'arith-mux'},
        sectionHead('5', 'Datapath', 'Arithmetic, Comparators, Bit-Slices & MUX'),
        ['div', {class: 'ds-prose'},
          ['p', 'Attach an optional attributes object as the second element of any node: ', ['code', '{width: 8}'], ' draws a thick vector bus wire, ', ['code', '{dir: \'in\' | \'out\'}'], ' draws chevron port boxes, and any operator starting with ', ['code', '['], ' renders as a bit-slice label.']
        ],
        liveEditor({
          id: 'assignArithMux',
          sample: samples.assignArithMux,
          modeLabel: 'assign',
          caption: 'Fig. 5.1 — 8-bit add/sub datapath with [3:0] bit-slice, eq comparator, MUX, and directional ports.'
        })
      ],

      ['section', {class: 'ds-section', id: 'dff'},
        sectionHead('6', 'Sequential', 'Flip-Flops (DFF), Clock, Enable & Reset/Set'),
        ['div', {class: 'ds-prose'},
          ['p', 'Sequential elements use the composable ', ['code', 'ff[n][e][c|p[n]][r|s[n]]'], ' naming grammar. Combine suffixes in order to add a negedge clock bubble, enable pin, synchronous clear/preset, and asynchronous reset/set with active-high or active-low polarity.']
        ],
        ['table', {class: 'ds-table'},
          ['caption', 'Table 2. Composable DFF suffix flags (ff[n][e][c|p[n]][r|s[n]])'],
          ['thead',
            ['tr', ['th', 'Suffix'], ['th', 'Behavior & Added Pins']]
          ],
          ['tbody',
            ...dffFlags.map(([flag, desc]) => ['tr',
              ['td', {class: 'ds-num'}, flag],
              ['td', desc]
            ])
          ]
        ],
        ['div', {class: 'wd-stack'},
          liveEditor({
            id: 'assignDff',
            sample: samples.assignDff,
            modeLabel: 'assign',
            caption: 'Fig. 6.1 — Basic DFF (ff), negedge clock (ffn), enable + active-low async reset (ffern), and enable + sync clear (ffec).'
          }),
          liveEditor({
            id: 'assignDffPreset',
            sample: samples.assignDffPreset,
            modeLabel: 'assign',
            caption: 'Fig. 6.2 — Synchronous preset (ffep) and active-low async set (ffsn) driven by an 8-bit XOR reduction gate (^1).'
          })
        ]
      ]
    ]
  });

  return htmlDoc({
    title: 'WaveDrom Logic Schematics Guide (Tutorial Part 2)',
    description: 'Author combinational logic circuit schematics from WaveJSON assign expressions using logidrom.',
    bodyHtml: toHtml(tree)
  });
};

module.exports = {render};
