'use strict';

// Curated WaveJSON samples for wavedrom.com landing page and tutorials.
// Covers all 3 modes: timing diagrams (signal), register maps (reg),
// logic schematics (assign / logidrom), plus JS expression (Gray code).

const hero = `{signal: [
  {name: 'clk',   wave: 'p.........'},
  {name: 'valid', wave: '0.1...0...'},
  {name: 'ready', wave: '0...1.0...'},
  {name: 'data',  wave: 'x.3.45x...', data: ['D0', 'D1', 'D2']},
  {name: 'last',  wave: '0....10...'}
]}`;

const timing = `{signal: [
  {name: 'clk', wave: 'p.....|...'},
  {name: 'dat', wave: 'x.345x|=.x', data: ['head', 'body', 'tail', 'data']},
  {name: 'req', wave: '0.1..0|1.0'},
  {},
  {name: 'ack', wave: '1.....|01.'}
],
head: {text: 'Request / acknowledge', tick: 0},
foot: {text: 'Figure 1'}
}`;

const timingClock = `{signal: [
  {name: 'pclk', wave: 'p.......'},
  {name: 'Pclk', wave: 'P.......'},
  {name: 'nclk', wave: 'n.......'},
  {name: 'Nclk', wave: 'N.......'},
  {},
  {name: 'gate', wave: '0.1...0.'},
  {name: 'gclk', wave: '0.p...0.'}
]}`;

const timingArrows = `{signal: [
  {name: 'clk', wave: 'p.......'},
  {name: 'req', wave: '01..0...', node: '.a..b...'},
  {name: 'ack', wave: '0..1..0.', node: '...c..d.'}
],
edge: [
  'a~>c t_ack',
  'b~>d t_rel'
]}`;

// Vibrant landing-page examples (Sections 1, 2, 3)
const landingTiming = `{signal: [
  {name: 'aclk', wave: 'P.........|...'},
  ['Addr Ch',
    {name: 'arvalid', wave: '01..0.....|...', node: '.a..'},
    {name: 'arready', wave: '0..10.....|...', node: '...b'},
    {name: 'araddr',  wave: 'x5..x.....|...', data: '0x4080'},
    {name: 'arprot',  wave: 'x3..x.....|...', data: 'PRIV'}
  ],
  {},
  ['Data Ch',
    {name: 'rvalid',  wave: '0....1....|1.0',
     node: '.....c....|e..'},
    {name: 'rready',  wave: '1.....01..|1.0', node: '......d'},
    {name: 'rdata',   wave: 'x....46.7.|9.x',
     data: 'D0 D1 D2 ERR'},
    {name: 'rresp',   wave: 'x....2....|8.x',
     data: 'OKAY SLVERR'},
    {name: 'rlast',   wave: '0.........|1.0'}
  ]
],
edge: ['a~>b accept', 'b~>c +2 cyc', 'd~>e stall'],
head: {text: 'AXI4 Burst Read — Wait State & Error Tail', tick: 0}
}`;

const landingReg = `{reg: [
  {bits: 1, name: 'EN',         attr: 'RW', type: 6},
  {bits: 1, name: 'IRQ',        attr: 'RW', type: 5},
  {bits: 2, name: 'MODE',       type: 4,
   attr: ['IDLE', 'STRM', 'SG']},
  {bits: 4, name: 'BURST[3:0]', attr: '1..16 beats', type: 7},
  {bits: 3, name: 'SIZE',       attr: '8..64b', type: 3},
  {bits: 1, name: 'ERR',        attr: 'W1C', type: 2},
  {bits: 4, name: 0,            attr: 'rsvd', type: 1},
  {bits: 8, name: 'STRIDE[7:0]', attr: 'signed step', type: 4},
  {bits: 6, name: 'REQ_ID[5:0]', attr: 'periph mux', type: 7},
  {bits: 2, name: 'PRIV',       attr: ['U', 'S', 'M'], type: 5}
], config: {hspace: 640, vspace: 112, lanes: 2, bits: 32}}`;

const landingAssign = `{assign: [
  ['=', {dir: 'out'}, 'alu_q',
    ['ffern', {width: 8},
      ['MUX', {width: 8},
        ['+', {width: 8},
          ['src_a', {dir: 'in', width: 8}],
          ['MUX', {width: 8},
            ['src_b', {dir: 'in', width: 8}],
            ['~', {width: 8},
              ['src_b', {dir: 'in', width: 8}]],
            ['sub_en', {dir: 'in'}]
          ]
        ],
        ['^', {width: 8},
          ['src_a', {dir: 'in', width: 8}],
          ['mask', {dir: 'in', width: 8}]
        ],
        ['op_sel', {dir: 'in'}]
      ],
      ['clk', {dir: 'in'}],
      ['en', {dir: 'in'}],
      ['rst_n', {dir: 'in'}]
    ]
  ],
  ['=', {dir: 'out'}, 'parity_irq',
    ['&', ['irq_en', {dir: 'in'}],
      ['|', ['ovf', {dir: 'in'}],
        ['~^',
          ['^1', ['src_a', {dir: 'in', width: 8}]],
          ['exp_par', {dir: 'in'}]
        ]
      ]
    ]
  ]
]}`;

const reg = `{reg: [
  {bits: 7,  name: 'opcode',    attr: 'OP-IMM'},
  {bits: 5,  name: 'rd',        attr: 'dest'},
  {bits: 3,  name: 'funct3',    attr: ['ADDI', 'SLTI', 'ANDI']},
  {bits: 5,  name: 'rs1',       attr: 'src'},
  {bits: 12, name: 'imm[11:0]', attr: 'I-immediate'}
], config: {hspace: 720}}`;

const regCsr = `{reg: [
  {bits: 1, name: 'EN',   attr: 'RW'},
  {bits: 1, name: 'IE',   attr: 'RW'},
  {bits: 2, name: 'MODE', attr: ['IDLE', 'TX', 'RX', 'DUPLEX']},
  {bits: 4, name: 'DIV',  attr: 'prescaler'},
  {bits: 8, name: 0,      attr: 'reserved'}
], config: {hspace: 720, bits: 16}}`;

const regIsaFormats = `{reg: [
  // R-type (lane 0)
  {bits: 7, name: 'opcode', type: 7},
  {bits: 5, name: 'rd',     type: 3},
  {bits: 3, name: 'funct3', type: 4},
  {bits: 5, name: 'rs1',    type: 5},
  {bits: 5, name: 'rs2',    type: 5},
  {bits: 7, name: 'funct7', type: 4},
  // I-type (lane 1)
  {bits: 7, name: 'opcode', type: 7},
  {bits: 5, name: 'rd',     type: 3},
  {bits: 3, name: 'funct3', type: 4},
  {bits: 5, name: 'rs1',    type: 5},
  {bits: 12, name: 'imm[11:0]', type: 6},
  // S-type (lane 2)
  {bits: 7, name: 'opcode',    type: 7},
  {bits: 5, name: 'imm[4:0]',  type: 6},
  {bits: 3, name: 'funct3',    type: 4},
  {bits: 5, name: 'rs1',       type: 5},
  {bits: 5, name: 'rs2',       type: 5},
  {bits: 7, name: 'imm[11:5]', type: 6}
],
config: {
  bits: 96,
  lanes: 3,
  compact: true,
  hflip: true,
  hspace: 760,
  label: {left: ['R-type', 'I-type', 'S-type']}
}}`;

const regIsaGroup = `{reg: [
  {bits: 7, name: '0110011', attr: 'OP', type: 7},
  {bits: 5, name: 'rd',      attr: 'dest', type: 3},
  {bits: 3, name: 'funct3',  type: 4,
   attr: ['ADD/SUB', 'SLL', 'SLT', 'SLTU', 'XOR', 'SRL/SRA', 'OR', 'AND']},
  {bits: 5, name: 'rs1',     attr: 'src1', type: 5},
  {bits: 5, name: 'rs2',     attr: 'src2', type: 5},
  {bits: 7, name: 'funct7',  type: 4,
   attr: ['0000000 / 0100000', '0000000', '0000000', '0000000', '0000000', '0000000 / 0100000', '0000000', '0000000']}
],
config: {hspace: 760, bits: 32}}`;

const regPacket = `{reg: [
  {bits: 1, name: "'S'",     attr: 'start (1 char)', type: 7},
  {bits: 1, name: 'type',    attr: '0..9 (1 char)',  type: 4},
  {bits: 2, name: 'count',   attr: 'byte count (2 hex)', type: 5},
  {bits: 4, name: 'address', attr: '16/24/32-bit addr',  type: 3},
  {bits: 6, name: 'data',    attr: 'payload bytes (0..N)', type: 6},
  {bits: 2, name: 'csum',    attr: '1s-comp (2 hex)', type: 2}
],
config: {
  bits: 16,
  vflip: true,
  hspace: 760,
  legend: {Header: 7, Control: 4, Count: 5, Address: 3, Payload: 6, Check: 2}
}}`;

const regOptions = `{reg: [
  {bits: 4, name: 'OP',    attr: 'RW',  type: 7},
  {bits: 2, name: 'EN',    rotate: -45, type: 6},
  {bits: 2, name: 'IRQ',   rotate: -45, type: 5},
  {bits: 4},
  {bits: 4, name: 'ERR',   attr: 'W1C', type: 2},
  {bits: 8, name: 'BASE_ADDR_LOW', attr: 'trimmed', type: 4},
  {bits: 8, name: 'LIMIT', attr: 'RO',  type: 3}
],
config: {
  bits: 32,
  lanes: 2,
  hflip: true,
  sparse: true,
  trim: 8,
  offset: 0,
  hspace: 760,
  label: {left: ['0x00', '0x04']},
  legend: {Control: 6, Fault: 2, Address: 4}
}}`;

const assignXor = `{assign: [
  ['out', ['|',
    ['&', ['~', 'a'], 'b'],
    ['&', ['~', 'b'], 'a']
  ]]
]}`;

const assignBin2Gray = `{assign: [
  ['g0', ['^', 'b0', 'b1']],
  ['g1', ['^', 'b1', 'b2']],
  ['g2', ['^', 'b2', 'b3']],
  ['g3', ['=', 'b3']]
]}`;

const assignGray2Bin = `{assign: [
  ['b3', 'g3'],
  ['b2', ['^', 'b3', 'g2']],
  ['b1', ['^', 'b2', 'g1']],
  ['b0', ['^', 'b1', 'g0']]
]}`;

const assign74ls688 = `{assign: [
  ['z', ['~&',
    ['~^', ['~', 'p0'], ['~', 'q0']],
    ['~^', ['~', 'p1'], ['~', 'q1']],
    ['~^', ['~', 'p2'], ['~', 'q2']],
    '...',
    ['~^', ['~', 'p7'], ['~', 'q7']],
    ['~', '~en']
  ]]
]}`;

// Tutorial step-by-step timing examples
const assignArithMux = `{assign: [
  ['=', {dir: 'out'}, 'y',
    ['MUX', {width: 8},
      ['+', {width: 8}, ['a', {dir: 'in', width: 8}], ['b', {dir: 'in', width: 8}]],
      ['-', {width: 8}, ['a', {dir: 'in', width: 8}], ['b', {dir: 'in', width: 8}]],
      ['eq', ['[3:0]', ['a', {dir: 'in', width: 8}]], ['cmd', {dir: 'in', width: 4}]]
    ]
  ]
]}`;

const assignDff = `{assign: [
  ['q_basic', ['ff', 'd', 'clk']],
  ['q_neg',   ['ffn', 'd', 'clk']],
  ['q_arst',  ['ffern', 'd', 'clk', 'en', 'rst_n']],
  ['q_sclr',  ['ffec', 'd', 'clk', 'en', 'clr']]
]}`;

const assignDffPreset = `{assign: [
  ['q_pset', ['ffep', 'd', 'clk', 'en', 'load', 'init_val']],
  ['q_aset', ['ffsn', ['^1', ['bus', {width: 8}]], 'clk', 'set_n', "1'b1"]]
]}`;

const tutSignal = `{signal: [
  {name: 'Alfa', wave: '01.zx=ud.23.456789'}
]}`;

const tutGroups = `{signal: [
  {name: 'clk', wave: 'p..Pp..P'},
  ['Master',
    ['ctrl',
      {name: 'write', wave: '01.0....'},
      {name: 'read',  wave: '0...1..0'}
    ],
    {name: 'addr', wave: 'x3.x4..x', data: 'A1 A2'},
    {name: 'wdata', wave: 'x3.x....', data: 'D1'}
  ],
  {},
  ['Slave',
    ['ctrl',
      {name: 'ack', wave: 'x01x0.1x'}
    ],
    {name: 'rdata', wave: 'xxxxx4.x', data: 'Q2'}
  ]
]}`;

const tutPeriodPhase = `{signal: [
  {name: 'CK',   wave: 'P.......', period: 2},
  {name: 'CMD',  wave: 'x.3x=x4x=x=x=x=x', data: 'RAS NOP CAS NOP NOP NOP NOP', phase: 0.5},
  {name: 'ADDR', wave: 'x.=x..=x........', data: 'ROW COL', phase: 0.5},
  {name: 'DQS',  wave: 'z.......0.1010z.'},
  {name: 'DQ',   wave: 'z.........5555z.', data: 'D0 D1 D2 D3'}
]}`;

const tutConfig = `{signal: [
  {name: 'clk',  wave: 'p....'},
  {name: 'Data', wave: 'x345x', data: 'a b c'},
  {name: 'Head', wave: '01..0'}
],
config: {hscale: 2},
head: {text: 'hscale = 2', tick: 0, every: 2},
foot: {text: 'cycles', tock: 9}
}`;

// Top-level gaps property (sequence brackets, dividers, full-height squiggle gaps)
const tutGaps = `{signal: [
  {name: 'clk',  wave: 'p..........'},
  {name: 'req',  wave: '01..0.1..0.'},
  {name: 'data', wave: 'x345x.678x.', data: ['A', 'B', 'C', 'D', 'E', 'F']}
],
gaps: '. ( . . ) s [ . . ] .'
}`;

// Handshake annotation using over & under lane bars
const tutHandshake = `{signal: [
  {name: 'clk',   wave: 'p..........'},
  {name: 'valid', wave: '01...01..0.', over:  '03.4.06..0.'},
  {name: 'ready', wave: '10101.0.1..', under: '0202002.0..'},
  {name: 'data',  wave: 'x3.4.x6..x.', data: ['D0', 'D1', 'D2']}
],
head: {text: 'Valid / Ready Handshake — over & under Annotations', tick: 0}
}`;

// Piecewise-linear (PWL) & analog waveforms using SVG path commands
const tutPwl = `{signal: [
  {name: 'clk',  wave: 'p.......'},
  {name: 'slew', wave: ['pw', {d: 'M 0,0 h 1 l 0.5,1 h 2 l 0.5,-1 h 1 l 0.5,1 h 2.5'}]},
  {name: 'rc',   wave: ['pw', {d: 'M 0,0 Q 0.4,1 2,1 Q 2.4,0 4,0 Q 4.4,1 6,1 Q 6.4,0 8,0'}]},
  {name: 'ramp', wave: ['pw', {d: 'M 0,0 L 2,1 2,0 4,1 4,0 6,1 6,0 8,1'}]},
  {name: 'sine', wave: ['pw', {d: 'M 0,0.5 q 0.5,1 1,0 t 1,0 1,0 1,0 1,0 1,0 1,0 1,0'}]}
]}`;

// Advanced JavaScript WaveJSON expression: Gray code generator
const grayCode = `(function (bits, ticks) {
  const lanes = [];
  for (let i = 0; i < bits; i++) {
    let wave = '';
    for (let j = 0; j < ticks; j++) {
      wave += ((j >> i) ^ (j >> (i + 1))) & 1;
    }
    lanes.push({name: 'g' + i, wave});
  }
  return {signal: lanes};
})(4, 16)`;

const ALL = {
  hero,
  timing,
  timingClock,
  timingArrows,
  landingTiming,
  landingReg,
  landingAssign,
  reg,
  regCsr,
  regIsaFormats,
  regIsaGroup,
  regPacket,
  regOptions,
  assignXor,
  assignBin2Gray,
  assignGray2Bin,
  assign74ls688,
  assignArithMux,
  assignDff,
  assignDffPreset,
  tutSignal,
  tutGroups,
  tutPeriodPhase,
  tutConfig,
  tutGaps,
  tutHandshake,
  tutPwl,
  grayCode
};

// Evaluate WaveJSON (JS object literal or expression), same contract as WaveDrom eva.js.
const evaluate = src => {
  // eslint-disable-next-line no-new-func
  const fn = new Function('return (' + src + '\n);');
  const res = fn();
  if (res === null || typeof res !== 'object') {
    throw new Error('WaveJSON must evaluate to an object');
  }
  return res;
};

const editorUrl = (src, prefix = '') => prefix + 'editor.html?' + encodeURIComponent(src);

module.exports = {
  ...ALL,
  ALL,
  evaluate,
  editorUrl
};
