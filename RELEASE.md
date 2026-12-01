# Releases

Every release is tagged `v<version>`, such as `v1.4.0` or `v1.5.0-beta.1`. A stable release also moves `v1`, which users reference as `peakoss/anti-slop@v1`.

> [!IMPORTANT]
> A push that changes `release.json` releases the version it sets, unless it is released already. Run `scripts/plan-version.sh` first to see what a push releases.

## Rules

| Branch         | Takes                                                      | Releases                               |
| -------------- | ---------------------------------------------------------- | -------------------------------------- |
| `main`         | fixes, and `next` or a release branch for a new version    | stable versions                        |
| `next`         | features                                                   | prereleases of the next minor or major |
| `release/v1.4` | the minor 1.4, split off `next` so `next` can go on to 1.5 | prereleases of `1.4.0`                 |
| `release/v2.0` | the next major, cut from `next`                            | prereleases of `2.0.0`                 |
| `v1.x`         | backports, once `main` is on v2                            | stable `1.x` versions                  |
| `v1.2.x`       | backports and hotfixes, cut from the newest tag of v1.2    | stable `1.2.x` versions                |

- `main` takes fixes only. A new minor or major reaches it as a merge of `next` or a release branch
- Merge `next` or a release branch into `main` only right before you release it, on the same day. To freeze a minor for longer, publish an RC on `next` or cut `release/v1.4`
- `next` and the release branches publish prereleases only, their stable versions are released on `main`
- Name a branch after what it changes: `fix/<topic>`, `feat/<topic>`, and `fix/<topic>-v1.2.2` for a backport, after the version that releases it
- Squash merge pull requests from contributors and pull requests with a single change
- Merge everything else with a merge commit: team pull requests with several commits, backports, `next`, the release branches and `v1.3.x` into `main`
- The merge forward workflow merges `main` into `release/v1.4` and `next`, and `release/v1.4` into `next`
- While `main` is on 1.3, `v1.1.x` and `v1.2.x` are never merged into another branch
- Delete `release/v1.4` once `main` has released `1.4.0`
- Delete `v1.3.x` once it is merged into `main`
- Delete `v1.1.x` and `v1.2.x` once their release is published, the next backport cuts them again from the newest tag

> [!CAUTION]
> Never squash merge `next` or a release branch. Their commits stay unmerged and come back as conflicts in every later merge.

## Create a release

> [!NOTE]
> `next` publishes prereleases only. For its stable version, merge `next` into `main` with a merge commit and create the release on `main`.

1. Describe the changes in change files with `scripts/change.sh`, they become the release notes, see [Change files](#change-files)
2. Check what the branch releases and the entries it lists:

   ```sh
   scripts/plan-version.sh
   scripts/change.sh --notes
   ```

3. Select the stage and the version, the script commits them and asks to push:

   ```sh
   scripts/release.sh
   ```

4. The pushed commit changes `release.json`, so it runs the release workflow:
   - It builds `dist/` from the release commit with the tools of `mise.lock` and the dependencies of `aube-lock.yaml`, and lints the commit
   - It commits `dist/` on top of the release commit and pushes it to the branch through the GitHub API, GitHub signs that commit
   - It creates the GitHub release on that commit, which creates the tag, with the section of `CHANGELOG.md` as its notes
   - It moves `v1` to it and marks the GitHub release as the latest, for a stable release
   - It merges the branch forward

```text
R  feat(release): bump action version to v1.4.0    you, signed
D  build(release): build dist for v1.4.0           the release workflow, signed by GitHub
   └ v1.4.0, moves v1
```

Only the release workflow changes `dist/`, a local build goes to `build/`, which git ignores. Nobody builds a release on their own machine. Push nothing to the branch while the release workflow runs, the `dist/` commit has to follow the release commit.

> [!TIP]
> To take the release commit back before the push:
>
> ```sh
> scripts/undo-release.sh
> ```

## Change files

Every change users notice has a file in `.changes/`, in the same commit as the change:

```text
---
type: fixed
---

Labels of a failed run staying on a PR that passes after a push

- A run removes the labels the other outcome adds
```

- `scripts/change.sh` writes a file, it asks for what its flags leave out, and `--notes` prints the entries of the next release
- `added`, `changed`, `deprecated` and `removed` need a minor, `fixed`, `security`, `refactored` and `maintenance` a patch, and `breaking: true` a major, a minor before 1.0.0
- The summary reads as one sentence with its heading, such as Fixed `max-code-references` counting the paths of URLs. Under Breaking Changes, Security and Maintenance it starts with a verb in the past tense
- Tests, documents, CI and dev dependencies need no file, a dependency bundled into `dist/` does
- A section lists its entries in the order of their file names, the version bumps, whose summary ends in `from <version> to <version>`, after the other changes
- `scripts/release.sh` preselects the version the files need and writes them into `CHANGELOG.md`, the release workflow reads its notes from there
- A prerelease writes the files under `## [Unreleased]`, keeps them and adds its version to the files that have none
- A stable release writes the files under `## [v1.4.0] - <date>` and removes them
- `scripts/undo-release.sh` brings the files back as they were

## Backport a fix

`main` is on 1.3, and 1.1 and 1.2 still get fixes. A fix reaches each of them through a patch branch and a pull request of its own:

1. Cut the patch branch from the newest tag of the minor, unless it exists:

   ```sh
   git switch -c v1.2.x v1.2.1 && git push -u origin v1.2.x
   ```

2. Put the fix on a branch named after the version that releases it, cherry-picked from `main` when it is there already:

   ```sh
   git switch -c fix/<topic>-v1.2.2 origin/v1.2.x && git cherry-pick -x <commit>
   ```

3. Merge a pull request from `fix/<topic>-v1.2.2` into `v1.2.x` with a merge commit
4. Create the release on your checkout of `v1.2.x`:

   ```sh
   git switch v1.2.x && git pull && scripts/release.sh
   ```

5. Repeat with `v1.1.x` and `fix/<topic>-v1.1.4`. 1.0 gets no backports

> [!IMPORTANT]
> A hotfix for 1.3 while `main` holds unreleased changes goes through `v1.3.x` the same way. Merge `v1.3.x` into `main` with a merge commit afterwards and delete it. `v1.1.x` and `v1.2.x` are never merged, their fixes come from `main`.

## Release a major version

1. Cut `release/v2.0` from `next` and create its prereleases there with `scripts/release.sh`:

   ```sh
   git switch -c release/v2.0 origin/next && git push -u origin release/v2.0
   ```

2. Merge `main` into `release/v2.0`, so v2 has every fix of v1 and the pull request into `main` has no conflicts:

   ```sh
   git switch release/v2.0 && git pull && git merge origin/main && git push
   ```

3. Keep v1 on a branch of its own:

   ```sh
   git switch -c v1.x origin/main && git push -u origin v1.x
   ```

4. Merge a pull request from `release/v2.0` into `main` with a merge commit
5. Create the release on `main` and select `2.0.0`:

   ```sh
   git switch main && git pull && scripts/release.sh
   ```

6. Delete `release/v2.0`

> [!IMPORTANT]
> Cut `v1.x` from `main`, or bring an existing one up to date with `main`, before `release/v2.0` is merged into `main`. Afterwards `main` is v2 and v1 lives on `v1.x` alone.

## Tags

| Tag      | Points at                                                   |
| -------- | ----------------------------------------------------------- |
| `v1.4.0` | the commit with `dist/` of one release, it never moves      |
| `v1`     | the newest stable `1.x`                                     |
| none     | a prerelease moves no tag, users pin it by its full version |

A tag only ever moves to its place among all published tags, so a re-run of an older release never moves a tag back. Set `MOVE_MINOR_TAGS=true` in `scripts/plan-version.sh` to also move a tag per minor, such as `v1.4`.

## Repository settings

The release depends on settings outside the repository:

- The environment `release` holds the jobs of the release workflow that write, open to `main`, `next`, `v[0-9].x`, `v[0-9].[0-9].x` and `release/v[0-9].[0-9]` with one and two digits per number
- A tag ruleset on `v[0-9]*.[0-9]*.[0-9]*` restricts updates and deletions and blocks force pushes, so a release tag never moves. `v1` does not match it and stays movable
- A branch ruleset on `main`, `next` and `v[0-9].x` restricts deletions and blocks force pushes
