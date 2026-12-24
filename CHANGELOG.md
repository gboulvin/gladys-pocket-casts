# Changelog

All notable changes to this integration are documented in this file. The format
follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/) and the project
uses [semantic versioning](https://semver.org/).

Describe each change under `## [Unreleased]` as you make it. The Release
workflow moves that section under the version it ships, and the section becomes
the notes of the version's GitHub Release.

## [Unreleased]

## [1.1.1] - 2026-12-24

### Security

- Runtime dependency `ws` updated to 8.23.4 (GHSA-37g9-w4hg-h9qr: memory exhaustion through unbounded automatic pong replies).

## [1.1.0] - 2026-12-19

### Added

- Pocket Casts account device: unplayed episodes and episodes in progress counters.
- `new_episodes` scene trigger, `refresh_account` scene action and `podcasts_status` dashboard widget.
- Test button in the configuration; documentation and manifest texts in English, French, German and Spanish.

### Removed

- The template demo devices, weather provider, scene entries and widget.

[Unreleased]: https://github.com/gboulvin/gladys-pocket-casts/compare/v1.1.1...HEAD
[1.1.1]: https://github.com/gboulvin/gladys-pocket-casts/compare/v1.1.0...v1.1.1
[1.1.0]: https://github.com/gboulvin/gladys-pocket-casts/releases/tag/v1.1.0
