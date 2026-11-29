'use strict';

const fs = require('node:fs');
const path = require('node:path');
const {expect} = require('chai');
const {validate} = require('../bin/collect-ecosystem.js');

const dataPath = path.resolve(__dirname, '..', 'data', 'ecosystem.json');

describe('ecosystem data', () => {
  const items = JSON.parse(fs.readFileSync(dataPath, 'utf8'));

  it('validates all entries in data/ecosystem.json', () => {
    expect(validate(items)).to.equal(items.length);
    expect(items.length).to.be.at.least(15);
  });

  it('includes official WaveDrom and Live Design Views entries', () => {
    const names = new Set(items.map(i => i.name));
    expect(names.has('wavedrom')).to.equal(true);
    expect(names.has('wavedrom.live (VCDrom)')).to.equal(true);
    expect(names.has('VCDrom (VSCode)')).to.equal(true);
    expect(names.has('rtlviz (VSCode)')).to.equal(true);
  });
});
