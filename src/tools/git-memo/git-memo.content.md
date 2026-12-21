## Compare changes before committing

The first status column describes the index and the second describes the working tree. `MM README.md` means you edited the file again after staging it.

```shell
git status --short
git diff -- README.md
git diff --cached -- README.md
```

Stage just this path, then review the entire index before committing.

```shell
git add -- README.md
git diff --cached
git commit -m "Update README"
```

In a repository with an existing commit, unstage the file while keeping its edits on disk.

```shell
git restore --staged -- README.md
```

## Configuration

Set the global config

```shell
git config --global user.name "[name]"
git config --global user.email "[email]"
```

## Get started

Create a git repository

```shell
git init
```

Clone an existing git repository

```shell
git clone [url]
```

## Commit

Include staged changes and all tracked edits and deletions. Untracked files are not added.

```shell
git commit -am "[commit message]"
```

Fold the staged changes into the last commit, keeping its message. This rewrites history, so first check the commit is private.

```shell
git commit --amend --no-edit
```

## I’ve made a mistake

Check that the index is clean before editing the last message, or staged changes will be included too.

```shell
git commit --amend
```

Undo most recent commit and keep changes

```shell
git reset HEAD~1
```

Undo the `N` most recent commit and keep changes

```shell
git reset HEAD~N
```

### Operations that overwrite local work

Both hard resets below overwrite staged and tracked working changes. Back up anything you need first. The first also moves the current branch back one commit.

```shell
git reset --hard HEAD~1
```

Reset branch to remote state

```shell
git fetch origin
git reset --hard origin/[branch-name]
```

## Miscellaneous

Renaming the local master branch to main

```shell
git branch -m master main
```
