// -----------------------------------------------------------------------------
// Runtime state shared by the poller, the scene actions and the widget: the
// cloud client, the gateways of the account and the last values read. Created
// once by index.js; the tests create their own with a fake client.
// -----------------------------------------------------------------------------

import { createFranklinClient } from './franklinwh.js';
import { hasCredentials } from './config.js';
import { DEVICE_TYPE, fireEvents, publishStats } from './devices/battery.js';

export function createRuntime({ clientFactory = createFranklinClient } = {}) {
  let client = null;
  let clientKey = '';
  let gateways = [];
  const latest = new Map();

  // A new client (hence a new login) only when the credentials changed.
  function clientFor(config) {
    const key = `${config.email}\n${config.password}`;
    if (!client || key !== clientKey) {
      client = clientFactory({ email: config.email, password: config.password });
      clientKey = key;
      gateways = [];
      latest.clear();
    }
    return client;
  }

  return {
    /** Gateways found by the last discovery. */
    gateways: () => gateways,
    latest: (gatewayId) => latest.get(gatewayId),

    /** Ask the cloud for the gateways (all, or the one chosen in the config). */
    async discover(config) {
      if (!hasCredentials(config)) {
        gateways = [];
        return gateways;
      }
      const all = await clientFor(config).listGateways();
      gateways = config.gateway_id ? all.filter((g) => g.id === config.gateway_id) : all;
      return gateways;
    },

    /** Resolve the gateway id behind a Gladys device. */
    gatewayIdOf(gladys, device) {
      return gateways.find(
        (g) => gladys.externalIds(DEVICE_TYPE, g.id).device === device.external_id,
      )?.id;
    },

    /** Read one gateway, publish its values, fire the transition triggers. */
    async refresh(gladys, gatewayId, config) {
      const stats = await clientFor(config).getStats(gatewayId);
      const previous = latest.get(gatewayId);
      latest.set(gatewayId, stats);
      await publishStats(gladys, gatewayId, stats);
      await fireEvents(gladys, gatewayId, previous, stats, config);
      return stats;
    },
  };
}
