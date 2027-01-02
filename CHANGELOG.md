# Changelog

## 2027.1.2 - 2027-01-02

### Fixed

- The README commands name example files by a path that only a checkout has ([pm-brand-example-paths](https://github.com/unbraind/pm-brand/blob/main/.agents/pm/issues/pm-brand-example-paths.toon))

### Other

- Use a patched glob in the coverage tool ([pm-brand-glob-15](https://github.com/unbraind/pm-brand/blob/main/.agents/pm/chores/pm-brand-glob-15.toon))

### Dependencies

- Bump @rgrove/parse-xml ([#167](https://github.com/unbraind/pm-brand/pull/167))
- Bump the pm-github-workflows group with 2 updates ([#164](https://github.com/unbraind/pm-brand/pull/164))
- Bump unbraind/pm-ops/.github/workflows/daily-release.yml ([#165](https://github.com/unbraind/pm-brand/pull/165))
- Bump the pm-toolchain group with 3 updates ([#166](https://github.com/unbraind/pm-brand/pull/166))

## 2027.1.1 - 2027-01-01

### Dependencies

- Bump jscpd ([#161](https://github.com/unbraind/pm-brand/pull/161))
- Bump the pm-toolchain group with 3 updates ([#160](https://github.com/unbraind/pm-brand/pull/160))
- Bump minimatch from 11.0.12 to 11.0.31 ([#158](https://github.com/unbraind/pm-brand/pull/158))

## 2026.12.31 - 2026-12-31

### Closed

- Closed: Trusted identity check never runs: GitHub restricts pull_request_target by default, so every run fails at startup ([pm-brand-github-77eb01e83ccf-119](https://github.com/unbraind/pm-brand/blob/main/.agents/pm/issues/pm-brand-github-77eb01e83ccf-119.toon))

### Dependencies

- Bump the pm-toolchain group with 3 updates ([#156](https://github.com/unbraind/pm-brand/pull/156))

## 2026.12.30 - 2026-12-30

### Fixed

- The identity check of pull requests never runs ([pm-brand-identity-on-pull-request](https://github.com/unbraind/pm-brand/blob/main/.agents/pm/issues/pm-brand-identity-on-pull-request.toon))

### Other

- Measure release and CI scripts in the coverage gate ([pm-brand-release-script-coverage](https://github.com/unbraind/pm-brand/blob/main/.agents/pm/tasks/pm-brand-release-script-coverage.toon))

### Dependencies

- Bump the pm-toolchain group with 3 updates ([#152](https://github.com/unbraind/pm-brand/pull/152))

## 2026.12.29 - 2026-12-29

### Dependencies

- Bump the pm-toolchain group with 3 updates ([#148](https://github.com/unbraind/pm-brand/pull/148))

## 2026.12.28 - 2026-12-28

### Closed

- Closed: Daily gated issue sync is failing ([pm-brand-github-77eb01e83ccf-139](https://github.com/unbraind/pm-brand/blob/main/.agents/pm/issues/pm-brand-github-77eb01e83ccf-139.toon))

## 2026.12.27 - 2026-12-27

### Changed

- Refuse duplicated code in the release check ([pm-brand-duplication-gate](https://github.com/unbraind/pm-brand/blob/main/.agents/pm/tasks/pm-brand-duplication-gate.toon))

### Fixed

- GitHub Releases describe their own version instead of the whole history ([pm-brand-notes-one-version](https://github.com/unbraind/pm-brand/blob/main/.agents/pm/issues/pm-brand-notes-one-version.toon))

### Other

- Adopt the released reusable Daily Release caller ([pm-brand-release-caller-rollout](https://github.com/unbraind/pm-brand/blob/main/.agents/pm/tasks/pm-brand-release-caller-rollout.toon)) (recorded late, declared release v2026.10.17)
- Use the unbrained commit identity ([pm-brand-identity-unbrained](https://github.com/unbraind/pm-brand/blob/main/.agents/pm/chores/pm-brand-identity-unbrained.toon)) (recorded late, declared release v2026.11.20)
- Sync GitHub issues and close delivered items every day ([pm-brand-issue-sync](https://github.com/unbraind/pm-brand/blob/main/.agents/pm/tasks/pm-brand-issue-sync.toon))
- Pin the Daily Release caller to PM Ops 2026.12.12 for Bun library verification ([pm-brand-90ir](https://github.com/unbraind/pm-brand/blob/main/.agents/pm/tasks/pm-brand-90ir.toon)) (recorded late, declared release v2026.12.13)

### Closed

- Closed: Post-merge API baseline crashes on Node-only export conditions and fails main verification ([pm-brand-github-77eb01e83ccf-28](https://github.com/unbraind/pm-brand/blob/main/.agents/pm/issues/pm-brand-github-77eb01e83ccf-28.toon)) (recorded late, declared release v2026.11.19)
- Closed: Identity gate fails on merged main history and blocks ordinary dependency PR checks ([pm-brand-github-77eb01e83ccf-3](https://github.com/unbraind/pm-brand/blob/main/.agents/pm/issues/pm-brand-github-77eb01e83ccf-3.toon)) (recorded late, declared release v2026.10.17)

### Dependencies

- Bump the pm-toolchain group with 2 updates ([#138](https://github.com/unbraind/pm-brand/pull/138))

## 2026.12.26 - 2026-12-26

### Other

- Skip the routing test on machines without Bash ([pm-brand-routing-test-without-bash](https://github.com/unbraind/pm-brand/blob/main/.agents/pm/chores/pm-brand-routing-test-without-bash.toon))

### Dependencies

- Bump pm-changelog ([#134](https://github.com/unbraind/pm-brand/pull/134))

## 2026.12.25 - 2026-12-25

### Dependencies

- Bump pm-changelog ([#131](https://github.com/unbraind/pm-brand/pull/131))

## 2026.12.24 - 2026-12-24

### Fixed

- Authenticate CI release lookups and continue merged releases from their tag ([pm-brand-ci-token-continuation](https://github.com/unbraind/pm-brand/blob/main/.agents/pm/issues/pm-brand-ci-token-continuation.toon))

### Dependencies

- Bump the pm-toolchain group with 2 updates ([#129](https://github.com/unbraind/pm-brand/pull/129))
- Bump @types/bun from 1.4.5 to 1.5.0 in the dependencies group ([#126](https://github.com/unbraind/pm-brand/pull/126))

## 2026.12.23 - 2026-12-23

### Dependencies

- Bump the pm-toolchain group with 2 updates ([#125](https://github.com/unbraind/pm-brand/pull/125))
- Bump typescript from 7.0.2 to 7.1.2 in the dependencies group across 1 directory ([#122](https://github.com/unbraind/pm-brand/pull/122))

## 2026.12.22 - 2026-12-22

### Dependencies

- Bump unbraind/pm-ops/.github/workflows/daily-release.yml ([#117](https://github.com/unbraind/pm-brand/pull/117))

## 2026.12.21 - 2026-12-21

### Dependencies

- Bump the pm-toolchain group with 3 updates ([#121](https://github.com/unbraind/pm-brand/pull/121))

## 2026.12.19 - 2026-12-19

### Dependencies

- Bump the pm-toolchain group with 2 updates ([#116](https://github.com/unbraind/pm-brand/pull/116))
- Bump @babel/eslint-parser ([#118](https://github.com/unbraind/pm-brand/pull/118))
- Bump the codeql-action group with 2 updates ([#115](https://github.com/unbraind/pm-brand/pull/115))

## 2026.12.18 - 2026-12-18

### Dependencies

- Bump the pm-toolchain group with 3 updates ([#113](https://github.com/unbraind/pm-brand/pull/113))

## 2026.12.17 - 2026-12-17

### Dependencies

- Bump the pm-toolchain group with 2 updates ([#111](https://github.com/unbraind/pm-brand/pull/111))

## 2026.12.16 - 2026-12-16

### Fixed

- Use incremental c8 coverage merging in the remaining package gates ([pm-brand-github-db3225403a4b-492](https://github.com/unbraind/pm-brand/blob/main/.agents/pm/issues/pm-brand-github-db3225403a4b-492.toon))

## 2026.12.15 - 2026-12-15

### Dependencies

- Bump the pm-toolchain group with 2 updates ([#106](https://github.com/unbraind/pm-brand/pull/106))

## 2026.12.14 - 2026-12-14

### Dependencies

- Bump the pm-toolchain group across 1 directory with 2 updates ([#103](https://github.com/unbraind/pm-brand/pull/103))
- Bump the dependencies group with 3 updates ([#104](https://github.com/unbraind/pm-brand/pull/104))

## 2026.12.13 - 2026-12-13

### Security

- Clear the moderate glob advisories in the development dependency graph ([pm-brand-6ijr](https://github.com/unbraind/pm-brand/blob/main/.agents/pm/tasks/pm-brand-6ijr.toon))

### Other

- Restore the first npm release tag and changelog section ([pm-brand-first-release-tag-1213](https://github.com/unbraind/pm-brand/blob/main/.agents/pm/chores/pm-brand-first-release-tag-1213.toon))

## 2026.12.12 - 2026-12-12

No changes.

## 2026.12.11 - 2026-12-11

No changes.

## 2026.12.10 - 2026-12-10

No changes.

## 2026.12.9 - 2026-12-09

No changes.

## 2026.12.8 - 2026-12-08

No changes.

## 2026.11.25 - 2026-11-25

### Other

- Keep published dependency updates in the generated changelog ([pm-brand-74ga](https://github.com/unbraind/pm-brand/blob/main/.agents/pm/chores/pm-brand-74ga.toon))

## 2026.11.21 - 2026-11-21

No changes.

## 2026.11.20 - 2026-11-20

No changes.

## 2026.11.19 - 2026-11-19

### Added

- Explain semantic changes between generated SVG assets ([pm-brand-semantic-asset-change-reports](https://github.com/unbraind/pm-brand/blob/main/.agents/pm/features/pm-brand-semantic-asset-change-reports.toon))
- Preflight text for unsupported brand font glyphs ([pm-brand-font-coverage-preflight](https://github.com/unbraind/pm-brand/blob/main/.agents/pm/features/pm-brand-font-coverage-preflight.toon))
- Locate failing accessibility pairs in consumer components ([pm-brand-rendered-accessibility](https://github.com/unbraind/pm-brand/blob/main/.agents/pm/features/pm-brand-rendered-accessibility.toon))
- Self-hosted fonts and measured fallbacks ([pm-brand-fonts](https://github.com/unbraind/pm-brand/blob/main/.agents/pm/features/pm-brand-fonts.toon))
- Typed tokens with CSS parity ([pm-brand-tokens](https://github.com/unbraind/pm-brand/blob/main/.agents/pm/features/pm-brand-tokens.toon))
- Generated mark, lockups and icons ([pm-brand-mark](https://github.com/unbraind/pm-brand/blob/main/.agents/pm/features/pm-brand-mark.toon))
- Contrast and AA quality gates ([pm-brand-contrast](https://github.com/unbraind/pm-brand/blob/main/.agents/pm/features/pm-brand-contrast.toon))
- README banner and OG generators ([pm-brand-images](https://github.com/unbraind/pm-brand/blob/main/.agents/pm/features/pm-brand-images.toon))

### Fixed

- Main CI stays green when a merge changes the public API baseline ([pm-brand-h0rb](https://github.com/unbraind/pm-brand/blob/main/.agents/pm/issues/pm-brand-h0rb.toon))

### Other

- Migrate test fixtures off the parent:none SDK sentinel ([pm-brand-8mtb](https://github.com/unbraind/pm-brand/blob/main/.agents/pm/chores/pm-brand-8mtb.toon))
- Stop Hound from linting generated dist/ output ([pm-brand-hound-generated-dist](https://github.com/unbraind/pm-brand/blob/main/.agents/pm/chores/pm-brand-hound-generated-dist.toon))
- Release readiness behind PM_RELEASE_APPROVED ([pm-brand-release-gate](https://github.com/unbraind/pm-brand/blob/main/.agents/pm/chores/pm-brand-release-gate.toon))
- pm-brand kit ([pm-brand-kit](https://github.com/unbraind/pm-brand/blob/main/.agents/pm/epics/pm-brand-kit.toon))
- Accept approved author and committer identities with a trusted forward baseline ([pm-brand-identity](https://github.com/unbraind/pm-brand/blob/main/.agents/pm/tasks/pm-brand-identity.toon))
- Use the npm lockfile for Bun dependency verification ([pm-brand-bun-lock](https://github.com/unbraind/pm-brand/blob/main/.agents/pm/tasks/pm-brand-bun-lock.toon))
- Apply Fleet CI v2 quick and deep tiers ([pm-brand-ci-v2](https://github.com/unbraind/pm-brand/blob/main/.agents/pm/tasks/pm-brand-ci-v2.toon))

## 2026.10.17 - 2026-10-17

### Added

- Explain semantic changes between generated SVG assets ([pm-brand-semantic-asset-change-reports](https://github.com/unbraind/pm-brand/blob/main/.agents/pm/features/pm-brand-semantic-asset-change-reports.toon))
- Preflight text for unsupported brand font glyphs ([pm-brand-font-coverage-preflight](https://github.com/unbraind/pm-brand/blob/main/.agents/pm/features/pm-brand-font-coverage-preflight.toon))
- Locate failing accessibility pairs in consumer components ([pm-brand-rendered-accessibility](https://github.com/unbraind/pm-brand/blob/main/.agents/pm/features/pm-brand-rendered-accessibility.toon))
- Self-hosted fonts and measured fallbacks ([pm-brand-fonts](https://github.com/unbraind/pm-brand/blob/main/.agents/pm/features/pm-brand-fonts.toon))
- Typed tokens with CSS parity ([pm-brand-tokens](https://github.com/unbraind/pm-brand/blob/main/.agents/pm/features/pm-brand-tokens.toon))
- Generated mark, lockups and icons ([pm-brand-mark](https://github.com/unbraind/pm-brand/blob/main/.agents/pm/features/pm-brand-mark.toon))
- Contrast and AA quality gates ([pm-brand-contrast](https://github.com/unbraind/pm-brand/blob/main/.agents/pm/features/pm-brand-contrast.toon))
- README banner and OG generators ([pm-brand-images](https://github.com/unbraind/pm-brand/blob/main/.agents/pm/features/pm-brand-images.toon))

### Fixed

- Main CI stays green when a merge changes the public API baseline ([pm-brand-h0rb](https://github.com/unbraind/pm-brand/blob/main/.agents/pm/issues/pm-brand-h0rb.toon))

### Other

- Migrate test fixtures off the parent:none SDK sentinel ([pm-brand-8mtb](https://github.com/unbraind/pm-brand/blob/main/.agents/pm/chores/pm-brand-8mtb.toon))
- Stop Hound from linting generated dist/ output ([pm-brand-hound-generated-dist](https://github.com/unbraind/pm-brand/blob/main/.agents/pm/chores/pm-brand-hound-generated-dist.toon))
- Release readiness behind PM_RELEASE_APPROVED ([pm-brand-release-gate](https://github.com/unbraind/pm-brand/blob/main/.agents/pm/chores/pm-brand-release-gate.toon))
- pm-brand kit ([pm-brand-kit](https://github.com/unbraind/pm-brand/blob/main/.agents/pm/epics/pm-brand-kit.toon))
- Accept approved author and committer identities with a trusted forward baseline ([pm-brand-identity](https://github.com/unbraind/pm-brand/blob/main/.agents/pm/tasks/pm-brand-identity.toon))
- Use the npm lockfile for Bun dependency verification ([pm-brand-bun-lock](https://github.com/unbraind/pm-brand/blob/main/.agents/pm/tasks/pm-brand-bun-lock.toon))
- Apply Fleet CI v2 quick and deep tiers ([pm-brand-ci-v2](https://github.com/unbraind/pm-brand/blob/main/.agents/pm/tasks/pm-brand-ci-v2.toon))
