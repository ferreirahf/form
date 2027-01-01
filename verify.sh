#!/bin/sh
set -eu
cd "$(dirname "$0")"
node build-offline.cjs
for test in check-*.cjs; do
  printf '%s\n' "$test"
  node "$test"
done
