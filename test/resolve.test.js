'use strict';

const { test } = require('node:test');
const assert = require('node:assert');
const { resolveEffective } = require('../extension.js');

test('global off wins over everything', () => {
  assert.strictEqual(
    resolveEffective({
      globalOn: false,
      mode: 'all',
      excludedLanguages: [],
      includedLanguages: ['javascript'],
      languageId: 'javascript'
    }),
    false
  );
});

test('excluded language is suppressed, others allowed', () => {
  const base = { globalOn: true, mode: 'excluded', includedLanguages: [] };
  assert.strictEqual(
    resolveEffective({ ...base, excludedLanguages: ['markdown'], languageId: 'markdown' }),
    false
  );
  assert.strictEqual(
    resolveEffective({ ...base, excludedLanguages: ['markdown'], languageId: 'javascript' }),
    true
  );
});

test('included mode only allows listed languages', () => {
  const base = { globalOn: true, mode: 'included', excludedLanguages: [] };
  assert.strictEqual(
    resolveEffective({ ...base, includedLanguages: ['python'], languageId: 'python' }),
    true
  );
  assert.strictEqual(
    resolveEffective({ ...base, includedLanguages: ['python'], languageId: 'go' }),
    false
  );
  assert.strictEqual(
    resolveEffective({ ...base, includedLanguages: [], languageId: 'go' }),
    false
  );
});

test('default everything is on', () => {
  assert.strictEqual(
    resolveEffective({
      globalOn: true,
      mode: 'excluded',
      excludedLanguages: [],
      includedLanguages: [],
      languageId: 'typescript'
    }),
    true
  );
});
