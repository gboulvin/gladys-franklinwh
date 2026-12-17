// -----------------------------------------------------------------------------
// Device catalog: the only device type is the aGate (see battery.js), one
// device per gateway of the account.
// -----------------------------------------------------------------------------

import { DEVICE_POLL_FREQUENCIES } from '@gladysassistant/integration-sdk';
import { buildDevice } from './battery.js';

export { SCENE_TRIGGER_KEYS } from './battery.js';

export function buildDiscoveredDevices(gladys, gateways) {
  return gateways.map((gateway) => buildDevice(gladys, gateway));
}

// Gladys' poll ticks drift by a few milliseconds: a read due within the next
// half-minute runs now, so a 300 s interval does not slip to 360 s.
const POLL_TOLERANCE_MS = DEVICE_POLL_FREQUENCIES.EVERY_MINUTES / 2;

/**
 * Create the `onPoll` dispatcher. Gladys polls once a minute at most; the
 * slower interval the user chose (`poll_frequency`, seconds) is applied by
 * skipping the polls in between. Resolves `true` when the gateway was read,
 * `false` when skipped or unknown. A read that throws is retried next poll.
 */
export function createPoller(runtime) {
  const lastReads = new Map();
  return async function pollDevice(gladys, device, config) {
    const gatewayId = runtime.gatewayIdOf(gladys, device);
    if (!gatewayId) {
      return false;
    }
    const now = Date.now();
    const lastRead = lastReads.get(gatewayId);
    if (
      lastRead !== undefined &&
      now - lastRead < config.poll_frequency * 1000 - POLL_TOLERANCE_MS
    ) {
      return false;
    }
    await runtime.refresh(gladys, gatewayId, config);
    lastReads.set(gatewayId, now);
    return true;
  };
}
