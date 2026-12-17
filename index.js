// -----------------------------------------------------------------------------
// Entry point of the Gladys external integration: SDK wiring only. The cloud
// logic lives in src/ (franklinwh.js client, runtime.js state, devices/).
// Handlers are registered BEFORE connect().
// -----------------------------------------------------------------------------

import { GladysIntegration, logger } from '@gladysassistant/integration-sdk';
import { normalizeConfig, hasCredentials } from './src/config.js';
import { buildDiscoveredDevices, createPoller } from './src/devices/index.js';
import { createRuntime } from './src/runtime.js';
import { ACTIONS } from './src/actions.js';
import { SCENE_ACTIONS } from './src/scenes.js';
import { WIDGETS, refreshWidgets } from './src/widgets.js';

const gladys = new GladysIntegration();
const runtime = createRuntime();
let config = normalizeConfig();

// Find the gateways, publish them as devices and report the connection state.
async function discoverAndPublish() {
  if (!hasCredentials(config)) {
    await runtime.discover(config);
    await gladys.setConnectionStatus(false, {
      en: 'Enter your FranklinWH e-mail and password in the configuration.',
      fr: "Renseignez l'e-mail et le mot de passe FranklinWH dans la configuration.",
      de: 'Geben Sie E-Mail und Passwort von FranklinWH in der Konfiguration ein.',
      es: 'Introduzca el correo y la contraseña de FranklinWH en la configuración.',
    });
    return;
  }
  try {
    const gateways = await runtime.discover(config);
    await gladys.publishDiscoveredDevices(buildDiscoveredDevices(gladys, gateways));
    await gladys.setConnectionStatus(true);
  } catch (err) {
    // The message never carries the password: the client does not log it.
    logger.error('FranklinWH discovery failed', err);
    await gladys.setConnectionStatus(false, {
      en: 'Cannot reach the FranklinWH cloud, check your account.',
      fr: 'Impossible de joindre le cloud FranklinWH, vérifiez votre compte.',
      de: 'FranklinWH-Cloud nicht erreichbar, prüfen Sie Ihr Konto.',
      es: 'No se puede acceder a la nube FranklinWH, revise su cuenta.',
    });
  }
}

gladys.onScanRequest(async () => {
  logger.info('onScanRequest -> discovering gateways');
  await discoverAndPublish();
});

const pollDevice = createPoller(runtime);
gladys.onPoll(async (device) => {
  if (!(await pollDevice(gladys, device, config))) {
    logger.debug(`onPoll skipped (not due) for ${device.external_id}`);
  }
});

for (const [actionKey, handler] of Object.entries(ACTIONS)) {
  gladys.onAction(actionKey, () => handler(gladys, { config, runtime }));
}

for (const [actionKey, handler] of Object.entries(SCENE_ACTIONS)) {
  gladys.onSceneAction(actionKey, (fields) => handler(gladys, { fields, config, runtime }));
}

for (const [widgetKey, widget] of Object.entries(WIDGETS)) {
  gladys.onWidgetGet(widgetKey, (request) => widget.get(gladys, { ...request, config, runtime }));
  gladys.onWidgetAction(widgetKey, (actionKey, params, { settings }) =>
    widget.action(gladys, { actionKey, params, settings, config, runtime }),
  );
}

gladys.onConfigUpdated(async (newConfig) => {
  logger.info('onConfigUpdated -> new configuration received');
  config = normalizeConfig(newConfig);
  await discoverAndPublish();
  refreshWidgets(gladys);
});

gladys.on('connected', async () => {
  try {
    config = normalizeConfig(await gladys.getConfig());
    await discoverAndPublish();
    refreshWidgets(gladys);
  } catch (err) {
    logger.error('Post-connection initialization failed', err);
  }
});

gladys.handleShutdown((signal) => {
  logger.info(`Received ${signal} -> graceful shutdown`);
});

logger.info('Starting the FranklinWH integration...');
gladys.connect().catch((err) => {
  logger.error('Initial connection failed', err);
  process.exit(1);
});
