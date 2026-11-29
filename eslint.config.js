'use strict';

const globals = require('globals');
const myConfig = require('@drom/eslint-config/eslint9/node22');

module.exports = [
  {
    ignores: [
      'assets/**',
      'build/**',
      'cache/**',
      'coverage/**',
      'design-system/**',
      'node_modules/**',
      'skins/**',
      'src/**',
      'test/waves/**',
      'wavedrom.min.js',
      'service-worker.js'
    ]
  },
  myConfig,
  {
    files: ['lib/runtime/**/*.js'],
    languageOptions: {
      globals: {
        ...globals.browser
      }
    }
  },
  {
    files: ['test/**/*.js'],
    languageOptions: {
      globals: {
        ...globals.mocha
      }
    }
  }
];
