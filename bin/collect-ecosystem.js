#!/usr/bin/env node
'use strict';

// Ecosystem candidate collector & validator.
//   node bin/collect-ecosystem.js --validate
//   node bin/collect-ecosystem.js --fetch   (queries GitHub & npm APIs for candidates)

const fs = require('node:fs');
const path = require('node:path');

const dataPath = path.resolve(__dirname, '..', 'data', 'ecosystem.json');
const REQUIRED = ['name', 'url', 'category', 'official', 'maintainer', 'license', 'lastActivity', 'notes'];

const validate = items => {
  if (!Array.isArray(items)) {
    throw new Error('ecosystem.json must be an array');
  }
  const seen = new Set();
  for (const [i, item] of items.entries()) {
    for (const key of REQUIRED) {
      if (item[key] === undefined) {
        throw new Error(`Item #${i} (${item.name || '?'}) missing required field: ${key}`);
      }
    }
    if (seen.has(item.name)) {
      throw new Error(`Duplicate ecosystem entry: ${item.name}`);
    }
    seen.add(item.name);
    if (!/^https?:\/\//.test(item.url)) {
      throw new Error(`Invalid URL on ${item.name}: ${item.url}`);
    }
  }
  return items.length;
};

const fetchCandidates = async () => {
  const existing = JSON.parse(fs.readFileSync(dataPath, 'utf8'));
  const knownUrls = new Set(existing.map(x => x.url.toLowerCase()));
  const res = await fetch('https://api.github.com/search/repositories?q=topic:wavedrom&sort=stars&per_page=20', {
    headers: {'User-Agent': 'wavedrom-ecosystem-collector'}
  });
  if (!res.ok) {
    throw new Error(`GitHub API HTTP ${res.status}`);
  }
  const json = await res.json();
  const candidates = (json.items || [])
    .filter(r => !knownUrls.has(r.html_url.toLowerCase()))
    .map(r => ({
      name: r.name,
      url: r.html_url,
      category: 'Uncategorized',
      official: r.owner.login === 'wavedrom',
      featured: false,
      maintainer: r.owner.login,
      license: (r.license && r.license.spdx_id) || 'Unknown',
      lastActivity: (r.pushed_at || '').slice(0, 4),
      notes: r.description || ''
    }));
  process.stdout.write(JSON.stringify(candidates, null, 2) + '\n');
};

const main = async () => {
  const items = JSON.parse(fs.readFileSync(dataPath, 'utf8'));
  const count = validate(items);
  if (process.argv.includes('--fetch')) {
    await fetchCandidates();
  } else {
    process.stdout.write(`Validated ${count} ecosystem entries in data/ecosystem.json\n`);
  }
};

if (require.main === module) {
  main().catch(err => {
    process.stderr.write(err.stack + '\n');
    process.exitCode = 1;
  });
}

module.exports = {validate};
