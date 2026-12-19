// -----------------------------------------------------------------------------
// Pocket Casts cloud client (unofficial web player API, the one the Home
// Assistant integration relies on). Login with email + password gives a bearer
// token; the token is kept in memory only, never logged nor written to disk.
// -----------------------------------------------------------------------------

const API = 'https://api.pocketcasts.com';
// playingStatus of an episode in the API: 1 = not played, 2 = in progress, 3 = played.
const STATUS_PLAYED = 3;

let cachedToken = null;
let cachedFor = null;

async function post(path, body, token) {
  const response = await fetch(`${API}${path}`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    body: JSON.stringify(body),
    signal: AbortSignal.timeout(15_000),
  });
  if (!response.ok) {
    const error = new Error(`Pocket Casts answered HTTP ${response.status} on ${path}`);
    error.status = response.status;
    throw error;
  }
  return response.json();
}

/** Forget the cached token (config change, expired token). */
export function resetSession() {
  cachedToken = null;
  cachedFor = null;
}

async function login(config) {
  if (!config.email || !config.password) {
    throw new Error('Pocket Casts email and password are not configured');
  }
  const { token } = await post('/user/login', {
    email: config.email,
    password: config.password,
    scope: 'webplayer',
  });
  if (!token) {
    throw new Error('Pocket Casts login returned no token');
  }
  cachedToken = token;
  cachedFor = `${config.email}\n${config.password}`;
  return token;
}

async function authorized(config, path, retry = true) {
  const token =
    cachedToken && cachedFor === `${config.email}\n${config.password}`
      ? cachedToken
      : await login(config);
  try {
    return await post(path, {}, token);
  } catch (error) {
    if (error.status === 401 && retry) {
      resetSession();
      return authorized(config, path, false);
    }
    throw error;
  }
}

/**
 * Read the account state.
 * @returns {Promise<{unplayed: number, inProgress: number, latest: {title: string, podcast: string}|null}>}
 */
export async function fetchAccount(config) {
  // Sequential on purpose: parallel calls would each open their own session.
  const releases = await authorized(config, '/user/new_releases');
  const progress = await authorized(config, '/user/in_progress');
  const unplayed = (releases.episodes ?? []).filter((e) => e.playingStatus !== STATUS_PLAYED);
  const [first] = unplayed;
  return {
    unplayed: unplayed.length,
    inProgress: (progress.episodes ?? []).length,
    latest: first ? { title: first.title ?? '', podcast: first.podcastTitle ?? '' } : null,
  };
}
