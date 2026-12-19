import { test, afterEach, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { validateWidgetContent } from '@gladysassistant/integration-sdk';
import { createFakeGladys } from '@gladysassistant/integration-sdk/testing';
import { DEVICE_BLUEPRINTS, buildDiscoveredDevices, createPoller } from '../src/devices/index.js';
import { NEW_EPISODES_TRIGGER, account, resetPollState } from '../src/devices/account.js';
import { fetchAccount, resetSession } from '../src/pocketcasts.js';
import { SCENE_ACTIONS } from '../src/scenes.js';
import { PODCASTS_WIDGET, WIDGETS, refreshWidgets } from '../src/widgets.js';
import { normalizeConfig } from '../src/config.js';

const manifest = JSON.parse(
  await readFile(new URL('../gladys-assistant-integration.json', import.meta.url), 'utf8'),
);
const config = normalizeConfig({ email: 'a@b.c', password: 'pw' });
const realFetch = globalThis.fetch;

// Fake Pocket Casts cloud: `state.unplayed` episodes, `state.progress` in progress.
const state = { unplayed: 3, progress: 1, calls: [], loginStatus: 200 };
const episodes = (n, status = 1) =>
  Array.from({ length: n }, (_, i) => ({
    title: `Ep ${i}`,
    podcastTitle: 'Pod',
    playingStatus: status,
  }));

beforeEach(() => {
  Object.assign(state, { unplayed: 3, progress: 1, calls: [], loginStatus: 200 });
  resetSession();
  resetPollState();
  globalThis.fetch = async (url, init) => {
    const path = new URL(url).pathname;
    state.calls.push({ path, auth: init.headers.Authorization });
    const json = (body, status = 200) => ({ ok: status < 400, status, json: async () => body });
    if (path === '/user/login') {
      return state.loginStatus === 200 ? json({ token: 'tok' }) : json({}, state.loginStatus);
    }
    if (path === '/user/new_releases') {
      return json({ episodes: [...episodes(state.unplayed), ...episodes(2, 3)] });
    }
    return json({ episodes: episodes(state.progress, 2) });
  };
});
afterEach(() => {
  globalThis.fetch = realFetch;
});

test('Gladys accepts the discovery payload, with every column filled', async () => {
  const gladys = createFakeGladys();
  await gladys.publishDiscoveredDevices(buildDiscoveredDevices(gladys, config));
  for (const device of buildDiscoveredDevices(gladys, config)) {
    for (const f of device.features) {
      assert.ok(f.name && Number.isFinite(f.min) && Number.isFinite(f.max) && f.min <= f.max);
      assert.equal(typeof f.read_only, 'boolean');
      assert.equal(typeof f.has_feedback, 'boolean');
    }
  }
});

test('fetchAccount logs in once, counts unplayed episodes and skips played ones', async () => {
  const first = await fetchAccount(config);
  assert.deepEqual(first, {
    unplayed: 3,
    inProgress: 1,
    latest: { title: 'Ep 0', podcast: 'Pod' },
  });
  await fetchAccount(config);
  assert.equal(state.calls.filter((c) => c.path === '/user/login').length, 1);
  assert.ok(state.calls.some((c) => c.auth === 'Bearer tok'));
});

test('fetchAccount refuses to run without credentials and surfaces a login failure', async () => {
  await assert.rejects(fetchAccount(normalizeConfig()), /not configured/);
  state.loginStatus = 401;
  await assert.rejects(fetchAccount(config), /HTTP 401/);
});

test('polling publishes both counters', async () => {
  const gladys = createFakeGladys();
  const poll = createPoller();
  const device = { external_id: account.deviceExternalId(gladys) };
  assert.equal(await poll(gladys, device, config), true);
  const states = gladys.fake.states.map((s) => s.state).sort();
  assert.deepEqual(states, [1, 3]);
});

test('the new_episodes trigger fires on an increase only, with declared keys', async () => {
  const gladys = createFakeGladys();
  await account.onPoll(gladys, config);
  assert.equal(gladys.fake.sceneEvents.length, 0, 'no event on the first read');
  await account.onPoll(gladys, config);
  assert.equal(gladys.fake.sceneEvents.length, 0, 'no event when nothing changed');
  state.unplayed = 5;
  await account.onPoll(gladys, config);
  assert.equal(gladys.fake.sceneEvents.length, 1);
  const [{ key, data }] = gladys.fake.sceneEvents;
  assert.equal(key, NEW_EPISODES_TRIGGER);
  assert.equal(data.new_count, 2);
  const trigger = manifest.scene_triggers.find((t) => t.key === key);
  const declared = [...trigger.fields, ...trigger.variables].map((f) => f.key);
  for (const k of Object.keys(data)) {
    assert.ok(declared.includes(k), `data.${k} is not declared`);
  }
  assert.equal(data.device, account.deviceExternalId(gladys));
  state.unplayed = 4;
  await account.onPoll(gladys, config);
  assert.equal(gladys.fake.sceneEvents.length, 1, 'a decrease fires nothing');
});

test('refresh_account returns the declared outputs', async () => {
  const gladys = createFakeGladys();
  const outputs = await SCENE_ACTIONS.refresh_account(gladys, { fields: {}, config });
  assert.deepEqual(outputs, { unplayed: 3, in_progress: 1 });
  const declared = manifest.scene_actions[0].outputs.map((o) => o.key);
  assert.deepEqual(Object.keys(outputs).sort(), declared.sort());
});

test('test_account action answers in four languages', async () => {
  const gladys = createFakeGladys();
  const message = await account.actions.test_account(gladys, { config });
  for (const lang of ['en', 'fr', 'de', 'es']) {
    assert.match(message[lang], /3/);
  }
});

test('the widget content is valid, bound to published features, and its button works', async () => {
  const gladys = createFakeGladys();
  const widget = WIDGETS[PODCASTS_WIDGET];
  const content = await widget.get(gladys, {
    settings: {},
    language: 'en',
    units: 'metric',
    config,
  });
  assert.deepEqual(validateWidgetContent(content), []);
  const ids = new Set(
    buildDiscoveredDevices(gladys, config).flatMap((d) => d.features.map((f) => f.external_id)),
  );
  for (const tile of content.components.filter((c) => c.device_feature)) {
    assert.ok(ids.has(tile.device_feature));
  }
  const { action } = content.components.find((c) => c.type === 'button');
  const toast = await widget.action(gladys, {
    actionKey: action.key,
    params: {},
    settings: {},
    config,
  });
  assert.ok(toast.en.length <= 200);
  await assert.rejects(
    widget.action(gladys, { actionKey: 'nope', params: {}, settings: {}, config }),
    /Unknown widget action/,
  );
});

test('refreshWidgets nudges every widget', () => {
  const gladys = createFakeGladys();
  refreshWidgets(gladys);
  assert.deepEqual(gladys.fake.widgetRefreshes, Object.keys(WIDGETS));
});

test('external ids are unique', () => {
  const gladys = createFakeGladys();
  const ids = DEVICE_BLUEPRINTS.map((bp) => bp.deviceExternalId(gladys));
  assert.equal(new Set(ids).size, ids.length);
});
