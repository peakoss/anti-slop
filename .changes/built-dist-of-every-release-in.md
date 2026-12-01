---
type: security
---

Built `dist/` of every release in the release workflow from the locked tools and dependencies, instead of on the machine of a maintainer

- The release workflow builds `dist/` with the Node.js, aube and dependencies that `mise.lock` and `aube-lock.yaml` lock, and lints the commit before it publishes
