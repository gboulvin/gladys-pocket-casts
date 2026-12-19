// -----------------------------------------------------------------------------
// Device: the Pocket Casts ACCOUNT. Two read-only counters refreshed by polling
// (unplayed new releases, episodes in progress) and the `new_episodes` scene
// trigger, fired when the unplayed count goes up.
// -----------------------------------------------------------------------------

import {
  createLogger,
  DEVICE_FEATURE_CATEGORIES,
  DEVICE_FEATURE_TYPES,
  DEVICE_POLL_FREQUENCIES,
} from '@gladysassistant/integration-sdk';
import { fetchAccount } from '../pocketcasts.js';

const DEVICE_TYPE = 'account';
const logger = createLogger({ name: DEVICE_TYPE });

// One account per integration: a fixed id, never the email (it can change).
const PLATFORM_DEVICE_ID = 'main';

export const NEW_EPISODES_TRIGGER = 'new_episodes';

const FEATURE = { UNPLAYED: 'unplayed', IN_PROGRESS: 'in-progress' };

// Last unplayed count seen: a trigger fires on an increase only, never on the
// first read after a start.
let previousUnplayed = null;

export function resetPollState() {
  previousUnplayed = null;
}

function counter(ids, key, name) {
  return {
    name,
    external_id: ids.feature(key),
    category: DEVICE_FEATURE_CATEGORIES.COUNTER_SENSOR,
    type: DEVICE_FEATURE_TYPES.SENSOR.INTEGER,
    min: 0,
    max: 100000,
    read_only: true,
    has_feedback: false,
    keep_history: true,
  };
}

/**
 * Read the account, publish the states, fire the trigger on new episodes.
 * @returns {Promise<{unplayed: number, inProgress: number}>}
 */
export async function refreshAccount(gladys, config) {
  const ids = gladys.externalIds(DEVICE_TYPE, PLATFORM_DEVICE_ID);
  const { unplayed, inProgress, latest } = await fetchAccount(config);
  logger.info(`Read: ${unplayed} unplayed, ${inProgress} in progress`);
  await gladys.publishStates([
    { device_feature_external_id: ids.feature(FEATURE.UNPLAYED), state: unplayed },
    { device_feature_external_id: ids.feature(FEATURE.IN_PROGRESS), state: inProgress },
  ]);
  if (previousUnplayed !== null && unplayed > previousUnplayed) {
    await gladys.publishSceneEvent(NEW_EPISODES_TRIGGER, {
      device: ids.device,
      unplayed,
      new_count: unplayed - previousUnplayed,
      latest_title: latest?.title ?? '',
      latest_podcast: latest?.podcast ?? '',
    });
  }
  previousUnplayed = unplayed;
  return { unplayed, inProgress };
}

export const account = {
  key: DEVICE_TYPE,
  sceneTriggers: [NEW_EPISODES_TRIGGER],

  deviceExternalId(gladys) {
    return gladys.externalIds(DEVICE_TYPE, PLATFORM_DEVICE_ID).device;
  },

  featureExternalId(gladys, key) {
    return gladys.externalIds(DEVICE_TYPE, PLATFORM_DEVICE_ID).feature(key);
  },

  buildDevice(gladys) {
    const ids = gladys.externalIds(DEVICE_TYPE, PLATFORM_DEVICE_ID);
    return {
      name: 'Pocket Casts',
      external_id: ids.device,
      should_poll: true,
      poll_frequency: DEVICE_POLL_FREQUENCIES.EVERY_MINUTES,
      features: [
        counter(ids, FEATURE.UNPLAYED, 'Unplayed episodes'),
        counter(ids, FEATURE.IN_PROGRESS, 'Episodes in progress'),
      ],
    };
  },

  actions: {
    async test_account(gladys, { config }) {
      const { unplayed, inProgress } = await fetchAccount(config);
      return {
        en: `Pocket Casts OK: ${unplayed} unplayed episodes, ${inProgress} in progress.`,
        fr: `Pocket Casts OK : ${unplayed} épisodes non lus, ${inProgress} en cours.`,
        de: `Pocket Casts OK: ${unplayed} ungehörte Folgen, ${inProgress} begonnen.`,
        es: `Pocket Casts OK: ${unplayed} episodios sin reproducir, ${inProgress} en curso.`,
      };
    },
  },

  async onPoll(gladys, config) {
    await refreshAccount(gladys, config);
  },
};
