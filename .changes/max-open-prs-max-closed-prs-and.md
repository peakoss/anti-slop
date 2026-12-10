---
type: added
---

`max-open-prs`, `max-closed-prs` and `max-total-prs` to limit the PRs an author has in the repository, and `max-open-prs-global`, `max-closed-prs-global` and `max-total-prs-global` to limit them across all repositories

- `max-open-prs` defaults to `10`, the others are off by default
- A `-period` input for each, such as `max-open-prs-period`, counts only the PRs of the last `day`, `week`, `month` or `year`
