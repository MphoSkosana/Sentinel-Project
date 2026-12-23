#!/usr/bin/env node
// D6.4 - Cold start time, measured N times with `adb shell am start -W` (default 10 runs).
//   node scripts/cold-start.mjs [--runs 10] [--threshold 2000] [--label pixel3a-api31]
// The app must already be installed (run the suite once, or `adb install apps/android.apk`).
import fs from 'node:fs';
import path from 'node:path';
import { ACTIVITY, APP_ID, deviceInfo, shell, sleep, stats } from './adb.mjs';

const arg = (name, def) => {
  const i = process.argv.indexOf(`--${name}`);
  return i > -1 ? process.argv[i + 1] : def;
};
const runs = Number(arg('runs', 10));
const threshold = arg('threshold', process.env.NFR08_COLD_START_MS) ? Number(arg('threshold', process.env.NFR08_COLD_START_MS)) : undefined;
const label = arg('label', process.env.DEVICE_LABEL ?? 'device');

if (!shell(`pm list packages ${APP_ID}`).includes(APP_ID)) {
  console.error(`${APP_ID} is not installed. Install apps/android.apk first.`);
  process.exit(1);
}

const device = deviceInfo();
console.log(`Cold start x${runs} on ${device.model} (Android ${device.android}, ${device.cores} cores, ${device.ramMb} MB)`);
const rows = [];
for (let i = 1; i <= runs; i++) {
  shell(`am force-stop ${APP_ID}`); // kill the process -> next start is a cold start
  await sleep(2000); // let the device settle so runs are comparable (measurement script, not a test wait)
  const out = shell(`am start -W -n ${ACTIVITY}`);
  const total = Number(out.match(/TotalTime:\s*(\d+)/)?.[1]);
  const wait = Number(out.match(/WaitTime:\s*(\d+)/)?.[1]);
  const status = out.match(/LaunchState:\s*(\w+)/)?.[1] ?? out.match(/Status:\s*(\w+)/)?.[1] ?? '';
  if (!total) throw new Error(`Could not parse am start output:\n${out}`);
  rows.push({ run: i, totalTimeMs: total, waitTimeMs: wait, launchState: status });
  console.log(`  run ${String(i).padStart(2)}: TotalTime ${total} ms  WaitTime ${wait} ms  ${status}`);
}
shell(`am force-stop ${APP_ID}`);

const summary = stats(rows.map((r) => r.totalTimeMs));
const verdict = threshold === undefined ? 'no threshold given' : summary.p90 <= threshold ? 'PASS' : 'FAIL';
console.log(`\nTotalTime ms: min ${summary.min} | median ${summary.median} | mean ${summary.mean} | p90 ${summary.p90} | max ${summary.max} | stdev ${summary.stdev}`);
if (threshold !== undefined) console.log(`NFR-08 (p90 <= ${threshold} ms): ${verdict}`);

const outDir = path.resolve('results');
fs.mkdirSync(outDir, { recursive: true });
const base = path.join(outDir, `cold-start-${label}`);
fs.writeFileSync(`${base}.csv`, 'run,totalTimeMs,waitTimeMs,launchState\n' + rows.map((r) => `${r.run},${r.totalTimeMs},${r.waitTimeMs},${r.launchState}`).join('\n') + '\n');
fs.writeFileSync(`${base}.json`, JSON.stringify({ measuredAt: new Date().toISOString(), label, device, threshold, verdict, summary, rows }, null, 2));
console.log(`Saved ${path.relative(process.cwd(), base)}.csv/.json`);
