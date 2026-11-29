'use strict';

// Register & Bitfield Maps Tutorial (tutorial-reg.html) — reg / bit-field mode.

const {pageShell, sectionHead, liveEditor, toHtml, htmlDoc} = require('../layout.js');
const samples = require('../samples.js');

const fields = [
  ['bits', 'Number', 'Bit width of the field (listed LSB to MSB unless vflip: true)'],
  ['name', 'String | Number', 'Field label; omit name for shaded unused/reserved gap, or pass 0/1 for constant bits'],
  ['attr', 'String | Array', 'Annotations below the field (access mode, reset, or stacked enum/opcode rows)'],
  ['type', 'Number', 'Color tint index: 2 red, 3 lime, 4 cyan, 5 amber, 6 green, 7 blue (0–1 gray)'],
  ['rotate', 'Number', 'Label rotation angle in degrees (e.g. -45 or -90 for narrow 1–2 bit fields)'],
  ['rect', 'Object', 'Extra SVG attributes for the field background <rect>']
];

const configOpts = [
  ['hspace / vspace', 'Number', 'Diagram width (default 800) and lane height in px'],
  ['lanes / bits', 'Integer', 'Split total bit width across multiple stacked lanes (default 1)'],
  ['compact', 'Boolean', 'Stack lanes tightly with shared top bit-index labels'],
  ['hflip / vflip', 'Boolean', 'hflip: LSB lane on top; vflip: bit 0 on left (wire/packet byte order)'],
  ['sparse / uneven', 'Boolean', 'Draw cage ticks only at field boundaries; handle odd-width last lane'],
  ['trim / offset', 'Number', 'Ellipsize long labels (char width px); add integer offset to bit indices'],
  ['legend / label', 'Object', 'Top color legend ({Label: type}) and left/right lane labels'],
  ['skin', 'String', 'Color skin: default (light) or dark']
];

const render = () => {
  const tree = pageShell({
    activeId: 'tutorial-reg',
    mainContent: [
      ['section', {class: 'ds-hero'},
        ['div',
          ['p', {class: 'ds-kicker'}, 'Documentation · Register & Bitfield Maps (reg)'],
          ['h1', 'Register & Bitfield Maps'],
          ['p', {class: 'ds-lead'},
            'Author hardware bitfields with the reg array across three primary domains: CSR / MMIO registers, ISA instruction specifications (used throughout the official RISC-V specs), and wire/file packet structures.'
          ],
          ['div', {class: 'ds-actions'},
            ['a', {class: 'ds-btn ds-btn-primary', href: 'editor.html'}, 'Open Editor'],
            ['a', {class: 'ds-btn ds-btn-ghost', href: 'tutorial.html'}, 'Timing Tutorial →'],
            ['a', {class: 'ds-btn ds-btn-ghost', href: 'tutorial2.html'}, 'Schematics Tutorial →']
          ]
        ]
      ],

      ['section', {class: 'ds-section', id: 'csr'},
        sectionHead('1', 'Use Case 1 · CSR / MMIO', 'Control & Status Registers'),
        ['div', {class: 'ds-prose'},
          ['p', 'Peripheral control/status registers (CSRs) and memory-mapped I/O (MMIO) registers list fields from LSB (bit 0) to MSB. Pass an array to ', ['code', 'attr'], ' to stack enumerated field values or reset states, and use numeric ', ['code', '0'], ' (or omit ', ['code', 'name'], ') for reserved bits.']
        ],
        liveEditor({
          id: 'regCsr',
          sample: samples.regCsr,
          modeLabel: 'reg',
          caption: 'Fig. 1.1 — 16-bit peripheral control register with enumerated MODE values and reserved bits.',
          eager: true
        })
      ],

      ['section', {class: 'ds-section', id: 'isa'},
        sectionHead('2', 'Use Case 2 · ISA Specs', 'Instruction Formats & Encodings (RISC-V)'),
        ['div', {class: 'ds-prose'},
          ['p', 'Official RISC-V ISA specifications use WaveDrom ', ['code', 'reg'], ' diagrams for three complementary views: (A) individual instruction encodings, (B) stacked instruction formats sharing a common bit ruler, and (C) instruction groups enumerating opcode tables under ', ['code', 'funct3 / funct7'], '. See ',
            ['a', {class: 'ds-link', href: 'https://observablehq.com/@drom/wavedrom-bit-field-guide', target: '_blank', rel: 'noopener'}, 'Bit-Field Guide →'],
            ', ',
            ['a', {class: 'ds-link', href: 'https://observablehq.com/@drom/risc-v-v-opcodes', target: '_blank', rel: 'noopener'}, 'RISC-V V Opcodes →'],
            ', and ',
            ['a', {class: 'ds-link', href: 'https://observablehq.com/@drom/nop-v', target: '_blank', rel: 'noopener'}, 'NOP-V →'],
            '.'
          ]
        ],
        ['div', {class: 'wd-stack'},
          liveEditor({
            id: 'reg',
            sample: samples.reg,
            modeLabel: 'reg',
            caption: 'Fig. 2A — Individual instruction: 32-bit RISC-V OP-IMM encoding.'
          }),
          liveEditor({
            id: 'regIsaFormats',
            sample: samples.regIsaFormats,
            modeLabel: 'reg',
            caption: 'Fig. 2B — Instruction formats: stacked R-type, I-type, and S-type layouts using lanes: 3, compact: true, and label.left.'
          }),
          liveEditor({
            id: 'regIsaGroup',
            sample: samples.regIsaGroup,
            modeLabel: 'reg',
            caption: 'Fig. 2C — Instruction group: RV32I ALU opcodes stacked in attr arrays under funct3 and funct7.'
          })
        ]
      ],

      ['section', {class: 'ds-section', id: 'packets'},
        sectionHead('3', 'Use Case 3 · Wire & File Formats', 'Packet & Record Structures'),
        ['div', {class: 'ds-prose'},
          ['p', 'Network headers, framing protocols, and binary/ASCII records read left-to-right in transmission order rather than MSB-to-LSB. Set ', ['code', 'vflip: true'], ' to place index 0 on the left, and add a ', ['code', 'legend'], ' to color-code header, payload, and checksum regions. See ',
            ['a', {class: 'ds-link', href: 'https://observablehq.com/@drom/motorola-s-record', target: '_blank', rel: 'noopener'}, 'Motorola S-Record notebook →'],
            '.'
          ]
        ],
        liveEditor({
          id: 'regPacket',
          sample: samples.regPacket,
          modeLabel: 'reg',
          caption: 'Fig. 3.1 — Motorola S-Record frame rendered left-to-right with vflip: true and color legend.'
        })
      ],

      ['section', {class: 'ds-section', id: 'options'},
        sectionHead('4', 'Reference · Options & Quirks', 'Field Properties & Rendering Options'),
        ['div', {class: 'ds-prose'},
          ['p', 'A few practical quirks to keep in mind: entries in ', ['code', 'reg'], ' always start at bit 0 (LSB) unless ', ['code', 'vflip: true'], ' is set; omitting ', ['code', 'name'], ' draws a shaded reserved box while ', ['code', 'name: 0'], ' prints a literal zero; ', ['code', 'hflip: true'], ' places lane 0 on top (useful for ascending address offsets like ', ['code', '0x00, 0x04'], '); and ', ['code', 'rotate: -45'], ' prevents narrow 1–2 bit labels from colliding. Explore all combinations in the ',
            ['a', {class: 'ds-link', href: 'https://observablehq.com/@drom/bitfield-testbox', target: '_blank', rel: 'noopener'}, 'Bitfield Testbox →'],
            '.'
          ]
        ],
        ['table', {class: 'ds-table'},
          ['caption', 'Table 1. Properties for each field entry in the reg array'],
          ['thead',
            ['tr', ['th', 'Property'], ['th', 'Type'], ['th', 'Description']]
          ],
          ['tbody',
            ...fields.map(([prop, type, desc]) => ['tr',
              ['td', {class: 'ds-num'}, prop],
              ['td', {class: 'ds-num'}, type],
              ['td', desc]
            ])
          ]
        ],
        ['table', {class: 'ds-table'},
          ['caption', 'Table 2. Rendering options under config'],
          ['thead',
            ['tr', ['th', 'Option'], ['th', 'Type'], ['th', 'Description']]
          ],
          ['tbody',
            ...configOpts.map(([opt, type, desc]) => ['tr',
              ['td', {class: 'ds-num'}, opt],
              ['td', {class: 'ds-num'}, type],
              ['td', desc]
            ])
          ]
        ],
        liveEditor({
          id: 'regOptions',
          sample: samples.regOptions,
          modeLabel: 'reg',
          caption: 'Fig. 4.1 — Multi-lane testbox combining hflip, sparse ticks, rotated labels (-45°), trim, shaded gap, lane labels, and legend.'
        })
      ]
    ]
  });

  return htmlDoc({
    title: 'WaveDrom Register & Bitfield Maps Tutorial',
    description: 'Author packed register maps, CSR layouts, and instruction encodings from WaveJSON reg descriptions.',
    bodyHtml: toHtml(tree)
  });
};

module.exports = {render};
