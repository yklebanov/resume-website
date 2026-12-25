#!/usr/bin/env bash
# pre-push hook: keep CHANGELOG.md up to date in every PR.
#
# The changelog is built from origin/main plus this PR's title, because squash
# merging discards the branch's individual commits.
set -euo pipefail

# Git hooks export GIT_DIR and friends, which would confuse the worktree below.
unset $(git rev-parse --local-env-vars)

root=$(git rev-parse --show-toplevel)
branch=$(git symbolic-ref --quiet --short HEAD) || exit 0
[ "$branch" = main ] && exit 0

git fetch --quiet --tags origin main ||
  echo "warning: could not fetch; using the last known origin/main" >&2

# The open PR's title, formatted like GitHub's squash commit. Before the PR
# exists, fall back to the branch's first commit subject.
title=$(gh pr view "$branch" --json title,number,state \
  --jq 'select(.state == "OPEN") | "\(.title) (#\(.number))"' 2>/dev/null || true)
if [ -z "$title" ]; then
  title=$(git log --reverse --format=%s origin/main..HEAD |
    grep -v '^chore(changelog)' | head -n 1 || true)
fi
[ -n "$title" ] || exit 0

tmp=$(mktemp -d)
trap 'git -C "$root" worktree remove --force "$tmp/main" >/dev/null 2>&1 || true; rm -rf "$tmp"' EXIT
git worktree add --quiet --detach "$tmp/main" origin/main
# --bump labels the pending entry with the next version. (--tag does not apply
# to --with-commit entries.)
(cd "$tmp/main" &&
  git-cliff --config "$root/cliff.toml" --with-commit "$title" --bump --output "$tmp/CHANGELOG.md")

# Compare with what is committed, since that is what gets pushed.
if git show HEAD:CHANGELOG.md | cmp -s - "$tmp/CHANGELOG.md"; then
  exit 0
fi

cp "$tmp/CHANGELOG.md" "$root/CHANGELOG.md"
echo "CHANGELOG.md was updated. Commit it, then push again:"
echo "  git commit -m 'chore(changelog): update CHANGELOG.md' CHANGELOG.md"
exit 1
