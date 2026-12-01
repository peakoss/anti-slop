---
type: maintenance
---

Replaced the release process, `RELEASE.md` describes it

- `release.json` keeps the versions of the action, `scripts/release.sh` sets them and the version in `package.json`
- `v0` and every other major tag move to the newest stable release of their major, a prerelease moves none
- Prereleases come from `next` and the release branches, such as `v1.0.0-alpha.1`
