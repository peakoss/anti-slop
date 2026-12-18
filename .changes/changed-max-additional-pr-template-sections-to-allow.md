---
type: changed
breaking: true
---

Changed `max-additional-pr-template-sections` to allow no additional sections at `0`

- `-1` disables the check and is the default, so a PR can be held to the sections of its template alone
- A workflow that sets `0` to disable the check fails every PR with a section the template does not define, set `-1` or remove the input to keep it disabled
