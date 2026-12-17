import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { createFranklinClient, normalizeStats } from '../src/franklinwh.js';

const json = (body, status = 200) => ({ ok: status < 400, status, json: async () => body });

test('normalizeStats splits signed powers and maps the work mode', () => {
  const stats = normalizeStats({
    currentWorkMode: 2,
    runtimeData: { soc: 55.5, p_sun: 4, p_fhp: -1.5, p_uti: -0.5, p_load: 2, p_gen: 0 },
  });
  assert.equal(stats.soc, 55.5);
  assert.equal(stats.mode, 'self_consumption');
  assert.equal(stats.battery_charge_kw, 1.5);
  assert.equal(stats.battery_discharge_kw, 0);
  assert.equal(stats.grid_export_kw, 0.5);
  assert.equal(stats.grid_import_kw, 0);
  assert.equal(stats.home_kw, 2);
});

test('normalizeStats survives an empty answer', () => {
  const stats = normalizeStats({});
  assert.equal(stats.soc, 0);
  assert.equal(stats.mode, 'unknown');
});

test('the client logs in with the MD5 of the password and sends the token', async () => {
  const seen = [];
  const fetchImpl = async (url, options) => {
    seen.push({ url: String(url), options });
    if (String(url).includes('appUserOrInstallerLogin')) {
      return json({ code: 200, result: { token: 'tok' } });
    }
    return json({ code: 200, result: [{ id: 42, name: 'Home' }] });
  };
  const client = createFranklinClient({ email: 'a@b.c', password: 'secret', fetchImpl });
  assert.deepEqual(await client.listGateways(), [{ id: '42', name: 'Home' }]);
  const form = seen[0].options.body.toString();
  assert.ok(form.includes(createHash('md5').update('secret').digest('hex')));
  assert.ok(!form.includes('password=secret'));
  assert.equal(seen[1].options.headers.loginToken, 'tok');
});

test('the client logs in again when the token has expired', async () => {
  let logins = 0;
  let stats = 0;
  const fetchImpl = async (url) => {
    if (String(url).includes('appUserOrInstallerLogin')) {
      logins += 1;
      return json({ code: 200, result: { token: `tok${logins}` } });
    }
    stats += 1;
    return stats === 1
      ? json({ code: 401 })
      : json({ code: 200, result: { currentWorkMode: 1, runtimeData: { soc: 10 } } });
  };
  const client = createFranklinClient({ email: 'a', password: 'b', fetchImpl });
  const result = await client.getStats('1');
  assert.equal(result.soc, 10);
  assert.equal(logins, 2);
});

test('a refused login and an HTTP error are reported', async () => {
  const refused = createFranklinClient({
    email: 'a',
    password: 'b',
    fetchImpl: async () => json({ code: 400 }),
  });
  await assert.rejects(refused.login(), /login refused/);
  const down = createFranklinClient({
    email: 'a',
    password: 'b',
    fetchImpl: async () => json({}, 503),
  });
  await assert.rejects(down.login(), /HTTP 503/);
});
