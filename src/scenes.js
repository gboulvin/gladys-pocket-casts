// Scene actions (manifest `scene_actions`), keyed by the same `key`.
// The scene TRIGGER `new_episodes` is fired by the account device (see
// src/devices/account.js). Never fire a trigger as a consequence of a received
// action: a scene bound to it would loop.

import { createLogger } from '@gladysassistant/integration-sdk';
import { refreshAccount } from './devices/account.js';

const logger = createLogger({ name: 'scenes' });

export const SCENE_ACTIONS = {
  // Read the account right now; the counts are readable by the next actions.
  async refresh_account(gladys, { config }) {
    logger.info('Scene action refresh_account');
    const { unplayed, inProgress } = await refreshAccount(gladys, config);
    return { unplayed, in_progress: inProgress };
  },
};
