// -----------------------------------------------------------------------------
// Dashboard widget `battery_status`: live battery level and powers (bound to
// the device features, real time) plus the work mode (computed here).
// -----------------------------------------------------------------------------

import { createLogger, WIDGET_COLORS } from '@gladysassistant/integration-sdk';
import { DEVICE_TYPE, FEATURE } from './devices/battery.js';

const logger = createLogger({ name: 'widgets' });

export const BATTERY_STATUS_WIDGET = 'battery_status';

export const MODE_LABELS = {
  time_of_use: {
    en: 'Time of use',
    fr: 'Heures creuses/pleines',
    de: 'Zeitvariabel',
    es: 'Por franjas',
  },
  self_consumption: {
    en: 'Self-consumption',
    fr: 'Autoconsommation',
    de: 'Eigenverbrauch',
    es: 'Autoconsumo',
  },
  emergency_backup: {
    en: 'Emergency backup',
    fr: 'Secours',
    de: 'Notstrom',
    es: 'Respaldo de emergencia',
  },
  unknown: { en: 'Unknown', fr: 'Inconnu', de: 'Unbekannt', es: 'Desconocido' },
};

export const WIDGETS = {
  [BATTERY_STATUS_WIDGET]: {
    async get(gladys, { runtime }) {
      logger.debug(`onWidgetGet <- ${BATTERY_STATUS_WIDGET}`);
      const gateway = runtime.gateways()[0];
      if (!gateway) {
        return {
          ttl_seconds: 60,
          components: [
            {
              type: 'text',
              text: {
                en: 'No FranklinWH gateway yet: fill in your account in the configuration.',
                fr: 'Aucune passerelle FranklinWH : renseignez votre compte dans la configuration.',
                de: 'Noch kein FranklinWH-Gateway: Konto in der Konfiguration eintragen.',
                es: 'Aún no hay pasarela FranklinWH: configure su cuenta.',
              },
            },
          ],
        };
      }
      const ids = gladys.externalIds(DEVICE_TYPE, gateway.id);
      const stats = runtime.latest(gateway.id);
      return {
        ttl_seconds: 300,
        components: [
          {
            type: 'value',
            label: { en: 'Battery', fr: 'Batterie', de: 'Batterie', es: 'Batería' },
            icon: 'battery',
            device_feature: ids.feature(FEATURE.BATTERY_LEVEL),
          },
          {
            type: 'value',
            label: { en: 'Home', fr: 'Maison', de: 'Haus', es: 'Casa' },
            icon: 'home',
            device_feature: ids.feature(FEATURE.HOME),
          },
          {
            type: 'value',
            label: { en: 'Solar', fr: 'Solaire', de: 'Solar', es: 'Solar' },
            icon: 'sun',
            device_feature: ids.feature(FEATURE.SOLAR),
          },
          {
            type: 'status',
            items: [
              {
                label: { en: 'Work mode', fr: 'Mode', de: 'Modus', es: 'Modo' },
                icon: 'settings',
                value: MODE_LABELS[stats?.mode ?? 'unknown'],
                color: stats ? WIDGET_COLORS.INFO : WIDGET_COLORS.NEUTRAL,
              },
            ],
          },
          {
            type: 'button',
            label: { en: 'Refresh now', fr: 'Rafraîchir', de: 'Aktualisieren', es: 'Actualizar' },
            icon: 'refresh-cw',
            style: 'secondary',
            action: { key: 'refresh', params: { device: ids.device } },
          },
        ],
      };
    },

    async action(gladys, { actionKey, params, config, runtime }) {
      logger.info(`onWidgetAction <- ${BATTERY_STATUS_WIDGET}.${actionKey}`);
      if (actionKey === 'refresh') {
        const gatewayId = runtime.gatewayIdOf(gladys, { external_id: params.device });
        if (!gatewayId) {
          throw new Error('Unknown gateway');
        }
        await runtime.refresh(gladys, gatewayId, config);
        return { en: 'Refreshed.', fr: 'Rafraîchi.', de: 'Aktualisiert.', es: 'Actualizado.' };
      }
      throw new Error(`Unknown widget action: ${actionKey}`);
    },
  },
};

/** Ask the core to re-pull every widget now (after a config change). */
export function refreshWidgets(gladys) {
  for (const key of Object.keys(WIDGETS)) {
    gladys.requestWidgetRefresh(key);
  }
}
