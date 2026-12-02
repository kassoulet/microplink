#!/bin/sh
# commit-msg hook: reject commits that carry co-author trailers.
# $1 is the commit message file. Comment lines (git's template) are ignored.
if grep -v '^#' "$1" | grep -qiE '^[[:space:]]*co-authored-by:'; then
  echo "commit rejected: co-author trailers (Co-authored-by:) are not allowed in this repository." >&2
  echo "remove them from the message and commit again." >&2
  exit 1
fi
