## 提交前先对照两份差异

短状态的第一列表示暂存区，第二列表示工作区。看到 `MM README.md`，说明暂存以后又改过这个文件。

```shell
git status --short
git diff -- README.md
git diff --cached -- README.md
```

只暂存这个文件，核对所有已暂存内容再提交。

```shell
git add -- README.md
git diff --cached
git commit -m "Update README"
```

已提交过的仓库里，如果只是暂存错了文件，下面的命令会保留磁盘上的修改。

```shell
git restore --staged -- README.md
```

## 基础配置 (Configuration)

配置全局用户信息

```shell
git config --global user.name "[你的名字]"
git config --global user.email "[你的邮箱]"
```

## 起步与克隆 (Get started)

初始化全新的本地 Git 仓库

```shell
git init
```

克隆已有的远程仓库

```shell
git clone [仓库地址URL]
```

## 提交变更 (Commit)

提交已暂存的内容，并一并纳入所有已跟踪文件的修改和删除。未跟踪的新文件不会自动加入。

```shell
git commit -am "[提交说明信息]"
```

把已暂存的修改合并进最近一次提交，沿用提交说明。会改写提交记录，先确认该提交尚未共享。

```shell
git commit --amend --no-edit
```

## 撤销与回滚 (Undo Changes)

修改最近一次提交的说明前，先确认暂存区为空，否则也会把暂存的修改一起提交。

```shell
git commit --amend
```

撤销最近一次提交，保留工作区所有修改

```shell
git reset HEAD~1
```

撤销最近 N 次提交，保留工作区所有修改

```shell
git reset HEAD~N
```

### 会覆盖本地内容的操作

以下两种硬重置都会覆盖暂存区和已跟踪文件的工作区修改。先备份需要保留的内容。第一条还会将当前分支移回上一个提交。

```shell
git reset --hard HEAD~1
```

丢弃本地更改，将分支完全重置为远程仓库最新状态

```shell
git fetch origin
git reset --hard origin/[分支名称]
```

## 常用杂项 (Miscellaneous)

将本地 master 分支重命名为 main

```shell
git branch -m master main
```
