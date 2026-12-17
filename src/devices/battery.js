// -----------------------------------------------------------------------------
// Device type: FRANKLINWH aGATE (the home battery gateway).
// One device per gateway of the account. All features are read-only sensors in
// kW or %, refreshed by polling the cloud.
// -----------------------------------------------------------------------------

import {
  DEVICE_FEATURE_CATEGORIES,
  DEVICE_FEATURE_TYPES,
  DEVICE_FEATURE_UNITS,
  DEVICE_POLL_FREQUENCIES,
} from '@gladysassistant/integration-sdk';

export const DEVICE_TYPE = 'agate';

// Scene trigger keys, as declared in the manifest.
export const BATTERY_LOW_TRIGGER = 'battery_low';
export const WORK_MODE_CHANGED_TRIGGER = 'work_mode_changed';
export const SCENE_TRIGGER_KEYS = [BATTERY_LOW_TRIGGER, WORK_MODE_CHANGED_TRIGGER];

// Feature keys: stored forever by Gladys, never rename them.
export const FEATURE = {
  BATTERY_LEVEL: 'battery-level',
  BATTERY_CHARGE: 'battery-charge-power',
  BATTERY_DISCHARGE: 'battery-discharge-power',
  SOLAR: 'solar-power',
  GRID_IMPORT: 'grid-import-power',
  GRID_EXPORT: 'grid-export-power',
  HOME: 'home-power',
};

const { BATTERY_STORAGE, ENERGY_PRODUCTION_SENSOR, GRID_SENSOR, HOME_OUTPUT_SENSOR } =
  DEVICE_FEATURE_TYPES;
const CATEGORY = DEVICE_FEATURE_CATEGORIES;

const kw = (name, key, category, type, ids) => ({
  name,
  external_id: ids.feature(key),
  category,
  type,
  unit: DEVICE_FEATURE_UNITS.KILOWATT,
  min: 0,
  max: 100,
  read_only: true,
  has_feedback: false,
  keep_history: true,
});

export function buildDevice(gladys, gateway) {
  const ids = gladys.externalIds(DEVICE_TYPE, gateway.id);
  return {
    name: `FranklinWH ${gateway.name}`,
    external_id: ids.device,
    // The user refresh interval is applied by the poller (createPoller).
    should_poll: true,
    poll_frequency: DEVICE_POLL_FREQUENCIES.EVERY_MINUTES,
    features: [
      {
        name: 'Battery level',
        external_id: ids.feature(FEATURE.BATTERY_LEVEL),
        category: CATEGORY.BATTERY_STORAGE,
        type: BATTERY_STORAGE.BATTERY_LEVEL,
        unit: DEVICE_FEATURE_UNITS.PERCENT,
        min: 0,
        max: 100,
        read_only: true,
        has_feedback: false,
        keep_history: true,
      },
      kw(
        'Battery charge power',
        FEATURE.BATTERY_CHARGE,
        CATEGORY.BATTERY_STORAGE,
        BATTERY_STORAGE.CHARGE_POWER,
        ids,
      ),
      kw(
        'Battery discharge power',
        FEATURE.BATTERY_DISCHARGE,
        CATEGORY.BATTERY_STORAGE,
        BATTERY_STORAGE.DISCHARGE_POWER,
        ids,
      ),
      kw(
        'Solar production',
        FEATURE.SOLAR,
        CATEGORY.ENERGY_PRODUCTION_SENSOR,
        ENERGY_PRODUCTION_SENSOR.POWER,
        ids,
      ),
      kw('Grid import', FEATURE.GRID_IMPORT, CATEGORY.GRID_SENSOR, GRID_SENSOR.INPUT_POWER, ids),
      kw('Grid export', FEATURE.GRID_EXPORT, CATEGORY.GRID_SENSOR, GRID_SENSOR.OUTPUT_POWER, ids),
      kw(
        'Home consumption',
        FEATURE.HOME,
        CATEGORY.HOME_OUTPUT_SENSOR,
        HOME_OUTPUT_SENSOR.POWER,
        ids,
      ),
    ],
  };
}

/** Publish the values read from the cloud in one batch. */
export async function publishStats(gladys, gatewayId, stats) {
  const ids = gladys.externalIds(DEVICE_TYPE, gatewayId);
  const values = {
    [FEATURE.BATTERY_LEVEL]: stats.soc,
    [FEATURE.BATTERY_CHARGE]: stats.battery_charge_kw,
    [FEATURE.BATTERY_DISCHARGE]: stats.battery_discharge_kw,
    [FEATURE.SOLAR]: stats.solar_kw,
    [FEATURE.GRID_IMPORT]: stats.grid_import_kw,
    [FEATURE.GRID_EXPORT]: stats.grid_export_kw,
    [FEATURE.HOME]: stats.home_kw,
  };
  await gladys.publishStates(
    Object.entries(values).map(([key, state]) => ({
      device_feature_external_id: ids.feature(key),
      state,
    })),
  );
}

/**
 * Fire the scene triggers for the TRANSITIONS between two reads (one event per
 * transition, never one per poll). `previous` is undefined on the first read:
 * nothing is fired then, a restart must not replay old events.
 */
export async function fireEvents(gladys, gatewayId, previous, stats, config) {
  if (!previous) {
    return;
  }
  const device = gladys.externalIds(DEVICE_TYPE, gatewayId).device;
  const threshold = config.low_battery_threshold;
  if (previous.soc > threshold && stats.soc <= threshold) {
    await gladys.publishSceneEvent(BATTERY_LOW_TRIGGER, { device, soc: stats.soc, threshold });
  }
  if (previous.mode !== stats.mode) {
    await gladys.publishSceneEvent(WORK_MODE_CHANGED_TRIGGER, {
      device,
      mode: stats.mode,
      previous_mode: previous.mode,
    });
  }
}
