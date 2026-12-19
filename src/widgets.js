// Dashboard widgets (manifest `widgets`): declarative content rendered by the
// Gladys core. See the SDK README for the vocabulary.

import { createLogger } from '@gladysassistant/integration-sdk';
import { account, refreshAccount } from './devices/account.js';

const logger = createLogger({ name: 'widgets' });

export const PODCASTS_WIDGET = 'podcasts_status';
const ACTIONS = { REFRESH: 'refresh' };

export const WIDGETS = {
  [PODCASTS_WIDGET]: {
    async get(gladys) {
      logger.debug(`onWidgetGet <- ${PODCASTS_WIDGET}`);
      return {
        ttl_seconds: 300,
        components: [
          // Live tiles bound to the published states.
          {
            type: 'value',
            label: {
              en: 'Unplayed episodes',
              fr: 'Épisodes non lus',
              de: 'Ungehörte Folgen',
              es: 'Episodios sin reproducir',
            },
            icon: 'headphones',
            device_feature: account.featureExternalId(gladys, 'unplayed'),
          },
          {
            type: 'value',
            label: {
              en: 'In progress',
              fr: 'En cours',
              de: 'Begonnen',
              es: 'En curso',
            },
            icon: 'play',
            device_feature: account.featureExternalId(gladys, 'in-progress'),
          },
          {
            type: 'button',
            label: {
              en: 'Refresh now',
              fr: 'Actualiser',
              de: 'Jetzt aktualisieren',
              es: 'Actualizar ahora',
            },
            icon: 'refresh-cw',
            style: 'secondary',
            action: { key: ACTIONS.REFRESH, params: {} },
          },
        ],
      };
    },

    async action(gladys, { actionKey, config }) {
      logger.info(`onWidgetAction <- ${PODCASTS_WIDGET}.${actionKey}`);
      if (actionKey === ACTIONS.REFRESH) {
        const { unplayed } = await refreshAccount(gladys, config);
        return {
          en: `${unplayed} unplayed episodes.`,
          fr: `${unplayed} épisodes non lus.`,
          de: `${unplayed} ungehörte Folgen.`,
          es: `${unplayed} episodios sin reproducir.`,
        };
      }
      throw new Error(`Unknown widget action: ${actionKey}`);
    },
  },
};

/** Ask the core to re-pull every widget now instead of waiting for the TTL. */
export function refreshWidgets(gladys) {
  for (const key of Object.keys(WIDGETS)) {
    gladys.requestWidgetRefresh(key);
  }
}
