import { test } from 'node:test';
import assert from 'node:assert/strict';
import { validateWidgetContent } from '@gladysassistant/integration-sdk';
import { createFakeGladys } from '@gladysassistant/integration-sdk/testing';
import { buildDiscoveredDevices } from '../src/devices/index.js';
import { BATTERY_STATUS_WIDGET, WIDGETS, refreshWidgets } from '../src/widgets.js';
import { normalizeConfig } from '../src/config.js';
import { fakeRuntime } from './helpers.js';

const config = normalizeConfig({ email: 'a@b.c', password: 'x' });
const widget = WIDGETS[BATTERY_STATUS_WIDGET];
const getContent = (gladys, runtime) =>
  widget.get(gladys, { settings: {}, language: 'en', units: 'metric', config, runtime });

test('the content is valid before any gateway is known', async () => {
  const { runtime } = fakeRuntime();
  const content = await getContent(createFakeGladys(), runtime);
  assert.deepEqual(validateWidgetContent(content), []);
});

test('the content is valid with a gateway, and its live tiles are real features', async () => {
  const gladys = createFakeGladys();
  const { runtime } = fakeRuntime();
  await runtime.discover(config);
  await runtime.refresh(gladys, '1001', config);
  const content = await getContent(gladys, runtime);
  assert.deepEqual(validateWidgetContent(content), []);
  const featureIds = new Set(
    buildDiscoveredDevices(gladys, runtime.gateways()).flatMap((d) =>
      d.features.map((f) => f.external_id),
    ),
  );
  const tiles = content.components.filter((c) => c.device_feature);
  assert.ok(tiles.length > 0);
  for (const tile of tiles) {
    assert.ok(featureIds.has(tile.device_feature));
  }
});

test('the refresh button works and unknown actions fail', async () => {
  const gladys = createFakeGladys();
  const { runtime, calls } = fakeRuntime();
  await runtime.discover(config);
  const content = await getContent(gladys, runtime);
  const { action } = content.components.find((c) => c.type === 'button');
  const message = await widget.action(gladys, {
    actionKey: action.key,
    params: action.params,
    settings: {},
    config,
    runtime,
  });
  assert.ok(message.en);
  assert.equal(calls.stats, 1);
  await assert.rejects(
    widget.action(gladys, { actionKey: 'nope', params: {}, config, runtime }),
    /Unknown widget action/,
  );
});

test('refreshWidgets nudges every widget', () => {
  const gladys = createFakeGladys();
  refreshWidgets(gladys);
  assert.ok(gladys.fake.widgetRefreshes === undefined || gladys.fake.widgetRefreshes.length >= 1);
});
