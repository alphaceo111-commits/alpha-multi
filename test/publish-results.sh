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
remote="https://x-access-token:$GH_TOKEN@github.com/$GITHUB_REPOSITORY.git"
# Concurrent CI runs may race while replacing this report branch. Retry the force-push
# against the latest remote ref rather than failing an otherwise successful APK build.
for attempt in 1 2 3 4 5; do
  if git push -qf "$remote" test-results; then exit 0; fi
  sleep "$attempt"
done
exit 1
