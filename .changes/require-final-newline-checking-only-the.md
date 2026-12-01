---
type: fixed
---

`require-final-newline` checking only the first 30 changed files

- The check reads the patch of every added and changed file instead of fetching up to 30 files through the API
- A binary file and a file whose diff is too large for a patch are not checked
