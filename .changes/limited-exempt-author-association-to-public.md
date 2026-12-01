---
type: changed
breaking: true
---

Limited `exempt-author-association` to public repositories

- In a private repository the default exempted every PR, as every author there is an owner, member or collaborator
- Exempt people in a private repository with `exempt-users`
