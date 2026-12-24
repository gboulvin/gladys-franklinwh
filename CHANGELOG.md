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

## [1.1.0] - 2026-12-17

### Added

- First version of the FranklinWH integration: one device per aGate gateway (battery level, battery charge and discharge power, solar, grid import and export, home consumption), read from the FranklinWH cloud.
- Scene triggers `battery_low` and `work_mode_changed`, scene action `refresh_data`, dashboard widget `battery_status`, and the `test_connection` button.
- Descriptions and texts in English, French, German and Spanish; cover image and documentation.

### Removed

- The demo devices, weather provider and demo scene entries of the template.

[Unreleased]: https://github.com/gboulvin/gladys-franklinwh/compare/v1.1.1...HEAD
[1.1.1]: https://github.com/gboulvin/gladys-franklinwh/compare/v1.1.0...v1.1.1
[1.1.0]: https://github.com/gboulvin/gladys-franklinwh/releases/tag/v1.1.0
