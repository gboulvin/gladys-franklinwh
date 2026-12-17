import { test } from 'node:test';
import assert from 'node:assert/strict';
import { DEVICE_POLL_FREQUENCIES } from '@gladysassistant/integration-sdk';
import { createFakeGladys } from '@gladysassistant/integration-sdk/testing';
import { buildDiscoveredDevices, createPoller } from '../src/devices/index.js';
import { BATTERY_LOW_TRIGGER, WORK_MODE_CHANGED_TRIGGER } from '../src/devices/battery.js';
import { normalizeConfig } from '../src/config.js';
import { STATS, fakeRuntime } from './helpers.js';

const config = normalizeConfig({ email: 'a@b.c', password: 'x' });
const gateways = [
  { id: '1001', name: 'aGate' },
  { id: '1002', name: 'Garage' },
];

test('one device per gateway, with unique external ids', () => {
  const gladys = createFakeGladys();
  const devices = buildDiscoveredDevices(gladys, gateways);
  assert.equal(devices.length, 2);
  assert.equal(new Set(devices.map((d) => d.external_id)).size, 2);
});

test('Gladys accepts the discovery payload', async () => {
  const gladys = createFakeGladys();
  await gladys.publishDiscoveredDevices(buildDiscoveredDevices(gladys, gateways));
  assert.equal(gladys.fake.discoveredDevices.length, 2);
});

test('every feature carries the columns Gladys needs to create it', () => {
  const gladys = createFakeGladys();
  for (const device of buildDiscoveredDevices(gladys, gateways)) {
    assert.equal(device.poll_frequency, DEVICE_POLL_FREQUENCIES.EVERY_MINUTES);
    for (const feature of device.features) {
      const where = `${device.name} / ${feature.name}`;
      assert.ok(feature.name, `${where}: name`);
      assert.ok(Number.isFinite(feature.min) && Number.isFinite(feature.max), `${where}: range`);
      assert.ok(feature.min <= feature.max, `${where}: min <= max`);
      assert.equal(typeof feature.read_only, 'boolean', `${where}: read_only`);
      assert.equal(typeof feature.has_feedback, 'boolean', `${where}: has_feedback`);
    }
  }
});

test('polling publishes every feature value', async () => {
  const gladys = createFakeGladys();
  const { runtime } = fakeRuntime();
  await runtime.discover(config);
  const [device] = buildDiscoveredDevices(gladys, runtime.gateways());
  const poll = createPoller(runtime);
  assert.equal(await poll(gladys, device, config), true);
  assert.equal(gladys.fake.states.length, device.features.length);
  const level = gladys.fake.states.find((s) =>
    s.device_feature_external_id.includes('battery-level'),
  );
  assert.equal(level.state, 80);
});

test('the poller applies the refresh interval and ignores unknown devices', async (t) => {
  t.mock.timers.enable({ apis: ['Date'] });
  const gladys = createFakeGladys();
  const { runtime, calls } = fakeRuntime();
  await runtime.discover(config);
  const [device] = buildDiscoveredDevices(gladys, runtime.gateways());
  const poll = createPoller(runtime);
  assert.equal(await poll(gladys, device, config), true);
  t.mock.timers.tick(60_000);
  assert.equal(await poll(gladys, device, config), false, 'not due yet');
  t.mock.timers.tick(240_000);
  assert.equal(await poll(gladys, device, config), true);
  assert.equal(calls.stats, 2);
  assert.equal(await poll(gladys, { external_id: 'nope' }, config), false);
});

test('a battery falling to the threshold fires battery_low once; the first read fires nothing', async () => {
  const gladys = createFakeGladys();
  const { runtime } = fakeRuntime([
    STATS,
    { ...STATS, soc: 25 },
    { ...STATS, soc: 20 },
    { ...STATS, soc: 15 },
  ]);
  await runtime.discover(config);
  for (let i = 0; i < 4; i += 1) {
    await runtime.refresh(gladys, '1001', config);
  }
  const events = gladys.fake.sceneEvents;
  assert.equal(events.length, 1);
  assert.equal(events[0].key, BATTERY_LOW_TRIGGER);
  assert.equal(events[0].data.soc, 20);
});

test('a mode switch fires work_mode_changed with the previous mode', async () => {
  const gladys = createFakeGladys();
  const { runtime } = fakeRuntime([STATS, { ...STATS, mode: 'emergency_backup' }]);
  await runtime.discover(config);
  await runtime.refresh(gladys, '1001', config);
  await runtime.refresh(gladys, '1001', config);
  const [event] = gladys.fake.sceneEvents;
  assert.equal(event.key, WORK_MODE_CHANGED_TRIGGER);
  assert.equal(event.data.mode, 'emergency_backup');
  assert.equal(event.data.previous_mode, 'self_consumption');
});

test('discover honours gateway_id and missing credentials', async () => {
  const { runtime } = fakeRuntime([STATS], gateways);
  assert.equal((await runtime.discover(config)).length, 2);
  assert.deepEqual(await runtime.discover({ ...config, gateway_id: '1002' }), [gateways[1]]);
  assert.deepEqual(await runtime.discover(normalizeConfig()), []);
});
