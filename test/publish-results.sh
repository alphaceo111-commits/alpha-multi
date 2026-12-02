#!/bin/sh
# Keeps the latest device report and screenshots on a branch of their own, replacing the previous run.
set -e
[ -d test-out ] || exit 0
dir=$(mktemp -d)
cp test-out/* "$dir"/ 2>/dev/null || true
# the very file that was tested
[ -f alpha-multi.apk ] && cp alpha-multi.apk "$dir"/
cd "$dir"
git init -q -b test-results
git config user.name "github-actions[bot]"
git config user.email "41898282+github-actions[bot]@users.noreply.github.com"
git add .
git commit -qm "Device test results for $GITHUB_SHA"
git push -qf "https://x-access-token:$GH_TOKEN@github.com/$GITHUB_REPOSITORY.git" test-results
