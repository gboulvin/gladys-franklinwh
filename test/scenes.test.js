import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { createFakeGladys } from '@gladysassistant/integration-sdk/testing';
import { SCENE_ACTIONS } from '../src/scenes.js';
import { ACTIONS } from '../src/actions.js';
import { normalizeConfig } from '../src/config.js';
import { STATS, fakeRuntime } from './helpers.js';

const manifest = JSON.parse(
  await readFile(new URL('../gladys-assistant-integration.json', import.meta.url), 'utf8'),
);
const config = normalizeConfig({ email: 'a@b.c', password: 'x' });

test('refresh_data returns exactly the declared outputs', async () => {
  const gladys = createFakeGladys();
  const { runtime } = fakeRuntime();
  await runtime.discover(config);
  const device = gladys.externalIds('agate', '1001').device;
  const outputs = await SCENE_ACTIONS.refresh_data(gladys, {
    fields: { device },
    config,
    runtime,
  });
  const declared = manifest.scene_actions[0].outputs.map((o) => o.key).sort();
  assert.deepEqual(Object.keys(outputs).sort(), declared);
  assert.equal(outputs.soc, 80);
});

test('refresh_data fails on an unknown gateway', async () => {
  const gladys = createFakeGladys();
  const { runtime } = fakeRuntime();
  await assert.rejects(
    SCENE_ACTIONS.refresh_data(gladys, { fields: { device: 'x' }, config, runtime }),
    /Unknown gateway/,
  );
});

test('fired trigger data only carries declared fields or variables', async () => {
  const gladys = createFakeGladys();
  const { runtime } = fakeRuntime([
    { ...STATS, soc: 90, mode: 'time_of_use' },
    { ...STATS, soc: 10 },
  ]);
  await runtime.discover(config);
  await runtime.refresh(gladys, '1001', config);
  await runtime.refresh(gladys, '1001', config);
  assert.equal(gladys.fake.sceneEvents.length, 2);
  for (const { key, data } of gladys.fake.sceneEvents) {
    const trigger = manifest.scene_triggers.find((t) => t.key === key);
    const allowed = new Set([...trigger.fields, ...trigger.variables].map((f) => f.key));
    for (const dataKey of Object.keys(data)) {
      assert.ok(allowed.has(dataKey), `${key}: "${dataKey}" is not declared`);
    }
  }
});

test('test_connection explains missing credentials and counts gateways', async () => {
  const gladys = createFakeGladys();
  const { runtime } = fakeRuntime();
  const empty = await ACTIONS.test_connection(gladys, { config: normalizeConfig(), runtime });
  assert.ok(empty.en && empty.fr && empty.de && empty.es);
  const ok = await ACTIONS.test_connection(gladys, { config, runtime });
  assert.match(ok.en, /1 gateway/);
});
