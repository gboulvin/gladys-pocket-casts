import { test } from 'node:test';
import assert from 'node:assert/strict';
import { normalizeConfig, DEFAULT_CONFIG } from '../src/config.js';

test('normalizeConfig returns safe defaults when called with no argument', () => {
  const config = normalizeConfig();
  assert.equal(config.poll_frequency, DEFAULT_CONFIG.poll_frequency);
  assert.equal(config.email, '');
  assert.equal(config.password, '');
});

test('normalizeConfig trims the email and coerces numeric strings', () => {
  const config = normalizeConfig({ email: ' a@b.c ', password: 'x', poll_frequency: '900' });
  assert.equal(config.email, 'a@b.c');
  assert.equal(config.poll_frequency, 900);
});
