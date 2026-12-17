import { test } from 'node:test';
import assert from 'node:assert/strict';
import { normalizeConfig, hasCredentials, DEFAULT_CONFIG } from '../src/config.js';

test('normalizeConfig returns the defaults when called with no argument', () => {
  assert.deepEqual(normalizeConfig(), DEFAULT_CONFIG);
});

test('normalizeConfig trims the e-mail but keeps the password verbatim', () => {
  const config = normalizeConfig({ email: ' me@example.com ', password: ' pa ss ' });
  assert.equal(config.email, 'me@example.com');
  assert.equal(config.password, ' pa ss ');
});

test('normalizeConfig coerces numeric strings and falls back on garbage', () => {
  const config = normalizeConfig({ poll_frequency: '600', low_battery_threshold: 'abc' });
  assert.equal(config.poll_frequency, 600);
  assert.equal(config.low_battery_threshold, DEFAULT_CONFIG.low_battery_threshold);
});

test('hasCredentials needs both the e-mail and the password', () => {
  assert.equal(hasCredentials(normalizeConfig()), false);
  assert.equal(hasCredentials(normalizeConfig({ email: 'a@b.c' })), false);
  assert.equal(hasCredentials(normalizeConfig({ email: 'a@b.c', password: 'x' })), true);
});
