// -----------------------------------------------------------------------------
// Scene actions (manifest `scene_actions`), keyed by the action `key`.
// Never fire a scene event as a consequence of a received action: a scene bound
// to that event would loop. (refresh_data may legitimately detect a transition
// the poller would have found anyway; it only reads.)
// -----------------------------------------------------------------------------

import { createLogger } from '@gladysassistant/integration-sdk';

const logger = createLogger({ name: 'scenes' });

export const SCENE_ACTIONS = {
  // Read the cloud now instead of waiting for the next poll, and hand the
  // fresh values to the next actions of the scene.
  async refresh_data(gladys, { fields, config, runtime }) {
    logger.info('Scene action refresh_data');
    const gatewayId = runtime.gatewayIdOf(gladys, { external_id: fields.device });
    if (!gatewayId) {
      throw new Error('Unknown gateway: pick a FranklinWH device');
    }
    const stats = await runtime.refresh(gladys, gatewayId, config);
    return { soc: stats.soc, mode: stats.mode, home_kw: stats.home_kw, solar_kw: stats.solar_kw };
  },
};
