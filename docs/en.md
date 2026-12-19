# Pocket Casts

Pocket Casts account: number of unplayed podcast episodes.

## Installation

1. In Gladys, open **Integrations**, then the external integrations store.
2. Search for **Pocket Casts** and click **Install**.
3. Wait for the container to start: the integration shows up in the list.

## Configuration

Open the **Configuration** tab and enter the **email** and **password** of your Pocket Casts account (the password is stored as a secret and never logged), and optionally the refresh interval (10 minutes by default). Use the **Test the account** button to check them. The integration only needs Internet access (cloud): it talks to the Pocket Casts servers.

## Usage

Discover the **Pocket Casts** device: it exposes the number of **unplayed episodes** (new releases not yet played) and of **episodes in progress**.

## Scenes and dashboards

- **Trigger** _New episodes_: fires when the unplayed count goes up. Variables: `unplayed`, `new_count`, `latest_title`, `latest_podcast`.
- **Action** _Refresh Pocket Casts_: reads the account now, outputs `unplayed` and `in_progress`.
- **Widget** _Podcasts_: both counters and a refresh button.

## Help

A question or a problem? Ask on the [Gladys community forum](https://community.gladysassistant.com) or open an issue on the [GitHub repository](https://github.com/gboulvin/gladys-pocket-casts/issues). Pocket Casts has no official public API: this integration uses the web player API, as Home Assistant does.
