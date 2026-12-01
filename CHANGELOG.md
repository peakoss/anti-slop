# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/), and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

## [v0.3.0] - 2026-04-15

### Added

- `max-changed-files` and `max-changed-lines` inputs, which limit the changed files and the changed lines of a PR, additions and deletions together
- `require-public-profile` input, which requires a public GitHub profile of the PR author
- `autofix-ci[bot]` to the default bot exemptions

### Changed

- Size of the compiled action from 2.3 MB to 0.9 MB, from 51,478 to 20,815 lines
- `max-daily-forks` default from `7` to `6`
- Consecutive digits that make a spam username from 4 to 2
- Public profile from a signal of `min-profile-completeness` to the `require-public-profile` check of its own
- `owner` and `repo` from the `GITHUB_REPOSITORY` environment variable to the webhook payload, like the rest of the context

### Fixed

- Merge checks failing for a PR author with a private profile, whose merge data the search API does not return
- `result` output staying empty when the failed checks stay below `max-failures`, it is `passed` now

### Refactored

- `Input` enum into a `const` object

### Maintenance

- Hardened `tsconfig.json` and the install settings of Bun
- Upgraded all dependencies
- Added import sorting to Prettier, and caching to ESLint and Prettier
- Added checks of the branch and of unpushed commits to the release script
- Switched the indentation from spaces to tabs

### Issues

- Fixes <https://github.com/peakoss/anti-slop/issues/7>

## [v0.2.1] - 2026-02-27

### Fixed

- File checks counting files the base branch inherits from the default branch, for a PR into a branch other than the default, such as `next`
- Multiline comments counted as one comment per line
- Shortcode emojis not counted by the emoji check
- Checkboxes inside blockquotes not found by the PR template check, which let checkbox checks pass that should fail
- `strict-pr-template-sections` passing when a strict section is missing
- Duplicated "Missing section" prefix in the message of the PR template check

### Refactored

- Detection of inherited commits and files out of the commit checks, so the commit and file checks share one comparison

## [v0.2.0] - 2026-02-25

Nine new checks that cover more than 20 quality signals.

### Breaking Changes

- Removed the `delete-branch` input, it needs `contents: write` and does not work for a PR from a fork
- Limited every number input to a maximum

### Added

- `require-commit-author-match` input, which matches the PR author against the author of every commit and catches commits authored by AI alone and commits not linked to a GitHub account
- `max-commit-message-length` input, which catches AI stuffing text into commit messages
- `detect-spam-usernames`, `max-daily-forks` and `min-profile-completeness` user checks
  - `detect-spam-usernames` flags usernames that match common spam patterns: all digits, 4 or more consecutive digits, `-ai` or `ai-`
  - `max-daily-forks` counts the repositories the user forked in any 24-hour window
  - `min-profile-completeness` counts 11 profile signals against a minimum: public profile, name, company, blog, location, email, hireable, bio, Twitter, followers and following
- `strict-pr-template-sections`, `optional-pr-template-sections` and `max-additional-pr-template-sections` inputs for the PR template check
  - `strict-pr-template-sections` names the sections whose checkboxes must all be present and checked
  - `optional-pr-template-sections` names the sections a PR can remove
  - `max-additional-pr-template-sections` limits the sections the template does not define
- `max-code-references` input, which limits the file paths, function calls and method calls in the PR description
- `max-added-comments` input, which limits the comments added in all changed files

### Changed

- `min-repo-merged-prs` of `1` from a search API query to the author association of the PR, which is faster
- `max-failures` default from `3` to `4`
- `max-description-length` default from `0` to `2500`
- `min-account-age` default from `7` to `30`
- Messages of the checks to a shorter and consistent style

### Fixed

- Commit checks counting commits the base branch inherits from the default branch, such as the commits of `main` that `next` has not merged yet
- Final newline check failing with a `404` for a PR from a fork, it reads the files at the head SHA now

### Refactored

- Merge checks and PR template checks into groups of their own
- Description checks to run without the GitHub API

### Maintenance

- Added debug logs of the commits the commit checks exclude
- Made the release script install the dependencies from scratch before it builds
- Added a test event of a real user and the missing payload fields to the test events

## [v0.1.1] - 2026-02-15

### Fixed

- Blocked terms check failing on a term inside a comment of the PR description, such as a honeypot term the template hides in a comment

## [v0.1.0] - 2026-02-14

Initial release with 15 checks of the title, the description, the commits, the files and the author of a PR.

### Added

- `max-failures` input, the number of failed checks that runs the failure actions
- Branch checks `allowed-target-branches`, `blocked-target-branches`, `allowed-source-branches` and `blocked-source-branches`
- Title check `require-conventional-title`
- Description checks `require-description`, `max-description-length`, `max-emoji-count`, `require-pr-template`, `require-linked-issue`, `blocked-terms` and `blocked-issue-numbers`
- Commit checks `require-conventional-commits` and `blocked-commit-authors`
- File checks `allowed-file-extensions`, `allowed-paths`, `blocked-paths` and `require-final-newline`
- User checks `min-repo-merged-prs`, `min-repo-merge-ratio`, `min-global-merge-ratio`, `global-merge-ratio-exclude-own` and `min-account-age`
- Quality checks `max-negative-reactions` and `require-maintainer-can-modify`
- Exemptions `exempt-author-association`, `exempt-users`, `exempt-bots`, `exempt-draft-prs`, `exempt-label`, `exempt-pr-label`, `exempt-milestones`, `exempt-pr-milestones`, `exempt-all-milestones` and `exempt-all-pr-milestones`
- Success action `success-add-pr-labels`
- Failure actions `failure-remove-pr-labels`, `failure-remove-all-pr-labels`, `failure-add-pr-labels`, `failure-pr-message`, `close-pr`, `lock-pr` and `delete-branch`
- Outputs `total-checks`, `failed-checks`, `passed-checks` and `result`
