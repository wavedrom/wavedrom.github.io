# WaveDrom EDA Glossary, Tone Guide, and Claims Audit

Public copy for `wavedrom.com` follows an engineering specification register:
precise, declarative, verifiable, and free of marketing superlatives or internal
metaphors.

## 1. Public Workflow Terminology

| Public Term | Scope | Internal / Deprecated (do not use publicly) |
| --- | --- | --- |
| Specification | Authoring timing diagrams, register maps, and logic schematics from text | Elf, Spec-world |
| Live Design Views (`Live Views`) | Rendering live waveforms from simulation traces (`VCD`/`VCD.br`/`LST`) and live RTL schematics extracted from HDL (`Verilog`/`SystemVerilog`) | Dwarf, Underworld |

## 2. Preferred EDA Terms

* **timing diagram** / **waveform** — cycle-accurate signal diagram showing clocks, buses, handshakes, and causal arrows.
* **register map** / **bitfield** — packed bit-level layout of a control/status register (CSR), instruction word, or protocol header.
* **logic schematic** — combinational gate-level schematic synthesized from a Boolean expression tree (`assign` / `logidrom`).
* **WaveJSON** — JavaScript object literal / JSON5 intermediate representation describing timing diagrams, register maps, and logic schematics.
* **WaveQL** — Waveform Query Language: line-oriented plain-text query format in VCDrom for selecting scopes, formatting buses, placing time-delta markers, and decoding protocol/pipeline/flame views from VCD and LST traces.
* **clock domain** — set of sequential elements clocked by a single clock source.
* **handshake** — ready/valid or req/ack flow-control protocol across a synchronous interface.
* **simulation dump** — recorded signal trace (VCD, FST) produced by an RTL simulator (Verilator, Icarus Verilog, GHDL, Questa, VCS).
* **RTL** — Register-Transfer Level hardware description (SystemVerilog, Verilog, VHDL).
* **netlist** — structural connectivity graph of cells, gates, and nets.

## 3. Tone & Formatting Rules

1. Short, declarative sentences. No hype ("blazing fast", "revolutionary", "next-gen").
2. Units paired with numeric values (`ns`, `MHz`, `bit`, `KB`).
3. Language on `wavedrom.com`: English only. CJK system-font fallback remains enabled for user diagram text.
4. No animation in UI chrome or page transitions.
5. Exported SVG/PNG diagrams remain unchanged (standard WaveDrom skins).

## 4. Claims Audit

Every adoption or technical claim on `wavedrom.com` must link to a public source:

| Claim | Verification / Source |
| --- | --- |
| Open-source MIT license | `https://github.com/wavedrom/wavedrom/blob/master/LICENSE` |
| Published at SNUG Silicon Valley 2016 | `images/SNUG2016_WaveDrom.pdf` |
| JSON Schema for WaveJSON (`v0.5.0`) | `schema/wavedrom.json`, `https://github.com/wavedrom/schema` |
| Desktop editor builds for Linux, macOS, Windows | `https://github.com/wavedrom/wavedrom.github.io/releases` |
| Public VCD test corpus for `wavedrom.live` | `https://github.com/wavedrom/vcd-samples` |
| `VCDrom` VSCode extension available on MS Marketplace and Open VSX | `https://marketplace.visualstudio.com/items?itemName=drom.vcdrom`, `https://open-vsx.org/extension/drom/vcdrom` |
| `rtlviz` VSCode extension available on MS Marketplace and Open VSX | `https://marketplace.visualstudio.com/items?itemName=drom.rtlviz`, `https://open-vsx.org/extension/drom/rtlviz` |
| Third-party ecosystem integrations (Sphinx, Asciidoctor, Typst, VSCode, etc.) | Each linked directly to its repository/package in `data/ecosystem.json` |
