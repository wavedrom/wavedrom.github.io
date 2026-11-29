'use strict';

const {expect} = require('chai');
const samples = require('../lib/samples.js');

describe('samples', () => {
  it('evaluates every WaveJSON sample to a valid diagram object', () => {
    for (const [name, src] of Object.entries(samples.ALL)) {
      const obj = samples.evaluate(src);
      expect(obj, name).to.be.an('object');
      const hasMode = Boolean(obj.signal || obj.reg || obj.assign);
      expect(hasMode, name + ' must define signal, reg, or assign').to.equal(true);
    }
  });

  it('throws on non-object evaluation', () => {
    expect(() => samples.evaluate('42')).to.throw('WaveJSON must evaluate to an object');
  });

  it('builds encoded editor.html query URLs', () => {
    const url = samples.editorUrl('{signal: []}');
    expect(url).to.match(/^editor\.html\?/);
    expect(decodeURIComponent(url.split('?')[1])).to.equal('{signal: []}');
  });
});
