#!/usr/bin/env node
// D6.4 - CPU and memory of the app process, sampled once a second (complements the Android Studio profiler).
//   node scripts/resource-sample.mjs [--seconds 120] [--label suite-run]
// Start it, then use the app (or run the suite); it records PSS memory and CPU% until time is up or Ctrl+C.
import fs from 'node:fs';
import path from 'node:path';
import { APP_ID, shell, sleep, stats } from './adb.mjs';

const arg = (name, def) => {
  const i = process.argv.indexOf(`--${name}`);
  return i > -1 ? process.argv[i + 1] : def;
};
const seconds = Number(arg('seconds', 120));
const label = arg('label', 'session');
const cores = Number(shell('nproc') || 1);

const totalTicks = () => shell('head -1 /proc/stat').split(/\s+/).slice(1).reduce((a, b) => a + Number(b), 0);
const procTicks = (pid) => {
  const f = shell(`cat /proc/${pid}/stat`).split(') ')[1].split(' ');
  return Number(f[11]) + Number(f[12]); // utime + stime
};
const pssKb = () => Number(shell(`dumpsys meminfo ${APP_ID}`).match(/TOTAL(?: PSS)?:?\s+(\d+)/)?.[1] ?? NaN);

const rows = [];
let stop = false;
process.on('SIGINT', () => (stop = true));
process.on('SIGTERM', () => (stop = true));
let prev;
for (let t = 0; t < seconds && !stop; t++) {
  let pid = '';
  try {
    pid = shell(`pidof ${APP_ID}`);
  } catch {
    pid = ''; // pidof exits 1 while the app is not running (between tests)
  }
  if (!pid) {
    prev = undefined;
    rows.push({ t, pid: '', cpuPct: '', pssMb: '' });
  } else {
    try {
      const now = { pid, proc: procTicks(pid), total: totalTicks() };
      const cpu = prev && prev.pid === pid ? ((now.proc - prev.proc) / (now.total - prev.total)) * cores * 100 : NaN;
      prev = now;
      rows.push({ t, pid, cpuPct: Number.isFinite(cpu) ? cpu.toFixed(1) : '', pssMb: (pssKb() / 1024).toFixed(1) });
    } catch {
      rows.push({ t, pid, cpuPct: '', pssMb: '' }); // process ended between commands
    }
  }
  await sleep(1000);
}

const outDir = path.resolve('results');
fs.mkdirSync(outDir, { recursive: true });
const file = path.join(outDir, `resources-${label}.csv`);
fs.writeFileSync(file, 'second,pid,cpuPctOfOneCore,pssMb\n' + rows.map((r) => `${r.t},${r.pid},${r.cpuPct},${r.pssMb}`).join('\n') + '\n');
const values = (k) => rows.filter((r) => r[k] !== '').map((r) => Number(r[k])).filter(Number.isFinite);
const mem = values('pssMb');
const cpu = values('cpuPct');
if (mem.length) {
  const m = stats(mem);
  console.log(`PSS memory MB: start ${mem[0]} | max ${m.max} | end ${mem[mem.length - 1]} | median ${m.median}`);
}
if (cpu.length) {
  const c = stats(cpu);
  console.log(`CPU % of one core: median ${c.median} | p90 ${c.p90} | max ${c.max}`);
}
console.log(`Saved ${path.relative(process.cwd(), file)} (${rows.length} samples)`);
