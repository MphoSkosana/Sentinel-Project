#!/usr/bin/env bash
# Runs inside reactivecircus/android-emulator-runner once the emulator has booted.
# 1) sample CPU/memory while 2) the WebdriverIO suite runs, then 3) measure cold start 10 times.
# The suite's exit code is kept so failing tests still fail the job, but the measurements always run.
set -uo pipefail
mkdir -p reports results
adb devices
adb shell settings put global window_animation_scale 0 || true

node scripts/resource-sample.mjs --seconds 1500 --label ci-suite > results/resources-ci-suite.log 2>&1 &
SAMPLER=$!

npm run test:android
SUITE_EXIT=$?

kill -TERM "$SAMPLER" 2>/dev/null; wait "$SAMPLER" 2>/dev/null
cat results/resources-ci-suite.log || true

node scripts/cold-start.mjs --runs 10 --label "ci-${DEVICE_LABEL:-emulator}" ${NFR08_COLD_START_MS:+--threshold "$NFR08_COLD_START_MS"} || true
exit "$SUITE_EXIT"
