'use strict';

// WaveDrom Timing Diagrams Tutorial (tutorial.html) — signal mode + JS expressions.

const {pageShell, sectionHead, liveEditor, toHtml, htmlDoc} = require('../layout.js');
const samples = require('../samples.js');

const render = () => {
  const tree = pageShell({
    activeId: 'tutorial',
    mainContent: [
      ['section', {class: 'ds-hero'},
        ['div',
          ['p', {class: 'ds-kicker'}, 'Documentation · WaveJSON Guide'],
          ['h1', 'Hitchhiker\'s Guide to the WaveDrom (signal)'],
          ['p', {class: 'ds-lead'},
            'Step-by-step reference for authoring digital timing diagrams (signal) and programmatic JavaScript WaveJSON.'
          ],
          ['div', {class: 'ds-actions'},
            ['a', {class: 'ds-btn ds-btn-primary', href: 'editor.html'}, 'Open Editor'],
            ['a', {class: 'ds-btn ds-btn-ghost', href: 'tutorial-reg.html'}, 'Registers Tutorial →'],
            ['a', {class: 'ds-btn ds-btn-ghost', href: 'tutorial2.html'}, 'Logic Schematics →']
          ]
        ]
      ],

      ['section', {class: 'ds-section', id: 'the-signal'},
        sectionHead('1', 'Timing · Basics', 'Signals & States'),
        ['div', {class: 'ds-prose'},
          ['p', 'The signal array defines waveform lanes. Each lane requires a name and a wave string where every character represents one clock period. A dot (.) extends the previous state; 0/1 draw binary levels; z draws high-impedance; x draws unknown; = and digits 2–9 draw colored data segments.']
        ],
        liveEditor({
          id: 'tutSignal',
          sample: samples.tutSignal,
          modeLabel: 'signal',
          caption: 'Fig. 1.1 — Single-bit and multi-state signal wave characters.',
          eager: true
        })
      ],

      ['section', {class: 'ds-section', id: 'adding-clock'},
        sectionHead('2', 'Timing · Clocks', 'Clocks & Gating'),
        ['div', {class: 'ds-prose'},
          ['p', 'Clock characters transition twice per cycle: p/n for positive/negative polarity, P/N for edge arrows. Combine clock characters with 0/1 levels to model clock gating.']
        ],
        liveEditor({
          id: 'timingClock',
          sample: samples.timingClock,
          modeLabel: 'signal',
          caption: 'Fig. 2.1 — Positive/negative clocks, edge markers, and gated clock.'
        })
      ],

      ['section', {class: 'ds-section', id: 'the-groups'},
        sectionHead('3', 'Timing · Hierarchy', 'Groups, Spacers & Gaps'),
        ['div', {class: 'ds-prose'},
          ['p', 'Group related signals in nested arrays starting with a group label string. Insert an empty object ', ['code', '{}'], ' for a horizontal spacer lane, or ', ['code', '|'], ' inside a wave string for a time gap.']
        ],
        ['div', {class: 'wd-stack'},
          liveEditor({
            id: 'tutGroups',
            sample: samples.tutGroups,
            modeLabel: 'signal',
            caption: 'Fig. 3.1 — Hierarchical Master/Slave signal groups with nested control buses.'
          }),
          liveEditor({
            id: 'timing',
            sample: samples.timing,
            modeLabel: 'signal',
            caption: 'Fig. 3.2 — Gap markers (|), spacer lane ({}), and data labels.'
          }),
          ['div', {class: 'ds-prose'},
            ['p', 'When using WaveJSON as a protocol or sequencer specification, a single waveform often represents multiple phases, repeatable sub-sequences, or variable-length wait intervals. A top-level ', ['code', 'gaps'], ' string places diagram-wide vertical markers across every lane at once—space-separated per cycle using ', ['code', '.'], ' (none), ', ['code', '0 1 2 3 |'], ' (dividers), ', ['code', '[ ] ( ) )( (( ))'], ' (phase/sequence brackets), and ', ['code', 's'], ' (full-height squiggle gap). See ',
              ['a', {class: 'ds-link', href: 'https://observablehq.com/@drom/sekvenco', target: '_blank', rel: 'noopener'}, 'Sekvenco (WaveJSON as executable spec) →'],
              '.'
            ]
          ],
          liveEditor({
            id: 'tutGaps',
            sample: samples.tutGaps,
            modeLabel: 'signal',
            caption: 'Fig. 3.3 — Sequence brackets and full-height squiggle gap via top-level gaps.'
          })
        ]
      ],

      ['section', {class: 'ds-section', id: 'period-and-phase'},
        sectionHead('4', 'Timing · Multi-Rate', 'Period, Phase & Config'),
        ['div', {class: 'ds-prose'},
          ['p', 'Use period to stretch a lane across multiple base cycles and phase to shift transitions (for example, 0.5 for half-cycle DDR alignment). Use config.hscale to adjust horizontal scaling and head/foot for cycle numbers.']
        ],
        ['div', {class: 'wd-stack'},
          liveEditor({
            id: 'tutPeriodPhase',
            sample: samples.tutPeriodPhase,
            modeLabel: 'signal',
            caption: 'Fig. 4.1 — DDR read transaction using period: 2 and phase: 0.5.'
          }),
          liveEditor({
            id: 'tutConfig',
            sample: samples.tutConfig,
            modeLabel: 'signal',
            caption: 'Fig. 4.2 — Horizontal scaling (hscale: 2) with head tick and foot tock counters.'
          })
        ]
      ],

      ['section', {class: 'ds-section', id: 'arrows'},
        sectionHead('5', 'Timing · Causality', 'Arrows, Edges & Handshakes'),
        ['div', {class: 'ds-prose'},
          ['p', 'Attach single-character node identifiers along a lane via the ', ['code', 'node'], ' property, then connect nodes in the ', ['code', 'edge'], ' array using spline (', ['code', '~>'], ') or straight (', ['code', '->'], ') arrow syntax with optional labels.']
        ],
        ['div', {class: 'wd-stack'},
          liveEditor({
            id: 'timingArrows',
            sample: samples.timingArrows,
            modeLabel: 'signal',
            caption: 'Fig. 5.1 — Request-to-acknowledge causal arrows with timing labels.'
          }),
          ['div', {class: 'ds-prose'},
            ['p', 'In ready/valid protocols, tracing which cycle actually transfers a beat versus when a sender is stalled quickly turns dense if drawn with arrows alone. Placing ', ['code', 'over'], ' and ', ['code', 'under'], ' bars directly on the handshake lanes keeps the causal story readable at a glance: ', ['code', 'over'], ' marks each active beat from assertion to acceptance with a corner serif at the transfer edge, while ', ['code', 'under'], ' flags backpressure stall cycles (digits ', ['code', '1..8'], ' select color, ', ['code', '.'], ' extends, ', ['code', '0'], ' ends). See ',
              ['a', {class: 'ds-link', href: 'https://observablehq.com/@drom/handshake-annotation', target: '_blank', rel: 'noopener'}, 'ObservableHQ Handshake Annotation notebook →'],
              '.'
            ]
          ],
          liveEditor({
            id: 'tutHandshake',
            sample: samples.tutHandshake,
            modeLabel: 'signal',
            caption: 'Fig. 5.2 — Valid/ready handshake beats (over with transfer serif) and stall cycles (under).'
          })
        ]
      ],

      ['section', {class: 'ds-section', id: 'piecewise'},
        sectionHead('6', 'Timing · Analog', 'Piecewise-Linear (PWL) Waveforms'),
        ['div', {class: 'ds-prose'},
          ['p', 'Pass ', ['code', '[\'pw\', {d: \'...\'}]'], ' as a lane wave to draw piecewise-linear and smooth analog waveforms using SVG path commands (', ['code', 'M/L/H/V/Q/T/A'], ') in cycle (X) and logic-level (Y: 0..1) coordinates. See ',
            ['a', {class: 'ds-link', href: 'https://observablehq.com/@drom/piecewise', target: '_blank', rel: 'noopener'}, 'ObservableHQ PWL notebook →'],
            ' for more examples.'
          ]
        ],
        liveEditor({
          id: 'tutPwl',
          sample: samples.tutPwl,
          modeLabel: 'signal',
          caption: 'Fig. 6.1 — Slew-limited transitions, RC exponential charge/discharge, sawtooth ramp, and sine wave.'
        })
      ],

      ['section', {class: 'ds-section', id: 'javascript'},
        sectionHead('7', 'Advanced · Scripting', 'Programmatic WaveJSON (JavaScript)'),
        ['div', {class: 'ds-prose'},
          ['p', 'WaveJSON is evaluated as a JavaScript expression. For repetitive or algorithmic waveforms—such as Gray counters, LFSR sequences, or parameterized bus bursts—return a WaveJSON object from an immediately invoked function expression (IIFE).']
        ],
        liveEditor({
          id: 'grayCode',
          sample: samples.grayCode,
          modeLabel: 'signal',
          caption: 'Fig. 7.1 — 4-bit, 16-cycle Gray code generator written as a JavaScript IIFE.'
        })
      ]
    ]
  });

  return htmlDoc({
    title: 'Hitchhiker\'s Guide to the WaveDrom (signal)',
    description: 'Interactive WaveDrom tutorial covering timing diagrams, clocks, groups, period/phase, arrows, and programmatic JavaScript WaveJSON.',
    bodyHtml: toHtml(tree)
  });
};

module.exports = {render};
