#!/usr/bin/env node
// Reads a JMeter results.jtl (+ resources.csv) and prints the NFR verdicts as Markdown, also saved as nfr-summary.md.
//   node scripts/nfr-check.mjs <results folder> <load|stress|spike|soak|smoke>
// Requests are grouped by the tag in their name: [NFR-01] = search/listing, [NFR-02] = login/basket/checkout.
import fs from 'node:fs';
import path from 'node:path';

const argv = process.argv.slice(2);
let junitPath = null;
const ji = argv.indexOf('--junit');
if (ji !== -1) { junitPath = argv[ji + 1]; argv.splice(ji, 2); }
const [dir, profile = 'load'] = argv;
if (!dir) { console.error('Usage: node scripts/nfr-check.mjs <results folder> [profile] [--junit <path>]'); process.exit(2); }

function parseCsv(text) {
  const rows = []; let row = []; let f = ''; let q = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (q) { if (c === '"') { if (text[i + 1] === '"') { f += '"'; i++; } else q = false; } else f += c; }
    else if (c === '"') q = true;
    else if (c === ',') { row.push(f); f = ''; }
    else if (c === '\n') { row.push(f.replace(/\r$/, '')); rows.push(row); row = []; f = ''; }
    else f += c;
  }
  if (f || row.length) { row.push(f); rows.push(row); }
  const [head, ...body] = rows;
  return body.filter((r) => r.length === head.length).map((r) => Object.fromEntries(head.map((h, i) => [h, r[i]])));
}
const pct = (arr, p) => { if (!arr.length) return NaN; const s = [...arr].sort((a, b) => a - b); return s[Math.min(s.length - 1, Math.ceil((p / 100) * s.length) - 1)]; };
const ms = (v) => (Number.isFinite(v) ? `${Math.round(v)} ms` : 'n/a');
const percent = (v) => `${(v * 100).toFixed(2)}%`;
const verdict = (ok) => (ok ? '**PASS**' : '**FAIL**');

const samples = parseCsv(fs.readFileSync(path.join(dir, 'results.jtl'), 'utf8')).map((r) => ({
  t: Number(r.timeStamp), ms: Number(r.elapsed), label: r.label, ok: r.success === 'true',
  users: Number(r.allThreads), code: r.responseCode, msg: r.failureMessage || r.responseMessage,
}));
if (!samples.length) { console.error('No samples in results.jtl - no user ran any request. Look for ERROR lines in jmeter.log in this folder (a Java version above 21 is the usual cause).'); process.exit(1); }
const t0 = Math.min(...samples.map((s) => s.t));
const tag = (s) => (s.label.includes('[NFR-01]') ? 'NFR-01' : s.label.includes('[NFR-02]') ? 'NFR-02' : 'other');
const stats = (list) => ({ n: list.length, p95: pct(list.map((s) => s.ms), 95), p90: pct(list.map((s) => s.ms), 90),
  avg: list.reduce((a, s) => a + s.ms, 0) / (list.length || 1), err: list.filter((s) => !s.ok).length / (list.length || 1) });

const out = [];
const peakUsers = Math.max(...samples.map((s) => s.users));
const durMin = (Math.max(...samples.map((s) => s.t)) - t0) / 60000;
out.push(`# NFR summary - ${profile} test`, '', `Results: \`${path.basename(dir)}\` - ${samples.length} requests over ${durMin.toFixed(1)} min, peak ${peakUsers} active users.`, '');

// Resources (docker stats)
let res = [];
const resFile = path.join(dir, 'resources.csv');
if (fs.existsSync(resFile)) {
  const toMb = (s) => { const m = /([\d.]+)\s*([KMG]i?B)/.exec(s || ''); if (!m) return NaN; return Number(m[1]) * ({ KiB: 1 / 1024, KB: 1 / 1000, MiB: 1, MB: 1, GiB: 1024, GB: 1000 })[m[2]]; };
  res = parseCsv(fs.readFileSync(resFile, 'utf8')).map((r) => ({ t: Date.parse(r.time), cpu: parseFloat(r.cpu_percent), mem: toMb(r.mem_usage.split('/')[0]) })).filter((r) => Number.isFinite(r.mem));
}

// Per-request table (all profiles)
const labels = [...new Set(samples.map((s) => s.label))].sort();
out.push('## Response times per request', '', '| Request | Count | Avg | p90 | p95 | Errors |', '|---|---:|---:|---:|---:|---:|');
for (const l of labels) { const s = stats(samples.filter((x) => x.label === l)); out.push(`| ${l} | ${s.n} | ${ms(s.avg)} | ${ms(s.p90)} | ${ms(s.p95)} | ${percent(s.err)} |`); }
out.push('');

const errs = samples.filter((s) => !s.ok);
if (errs.length) {
  const by = {}; for (const e of errs) { const k = `${e.label} -> ${e.code} ${String(e.msg).slice(0, 90)}`; by[k] = (by[k] || 0) + 1; }
  out.push('## Errors (top 10)', '', '| Count | Request -> response / failed check |', '|---:|---|');
  Object.entries(by).sort((a, b) => b[1] - a[1]).slice(0, 10).forEach(([k, v]) => out.push(`| ${v} | ${k.replace(/\|/g, '/')} |`));
  out.push('');
}

if (profile === 'load' || profile === 'smoke') {
  // steady state = at least 95% of the peak user count (the NFRs are "at 200 concurrent users")
  const steady = samples.filter((s) => s.users >= Math.floor(peakUsers * 0.95));
  const a = stats(steady.filter((s) => tag(s) === 'NFR-01')); const b = stats(steady.filter((s) => tag(s) === 'NFR-02'));
  out.push(`## Verdict (steady state: ${steady.length} requests while >= ${Math.floor(peakUsers * 0.95)} users were active)`, '',
    '| NFR | Target | Measured | Result |', '|---|---|---|---|',
    `| NFR-01 search and listing | p95 < 800 ms at 200 users | p95 ${ms(a.p95)} (${a.n} requests) | ${verdict(a.p95 < 800 && peakUsers >= 200)} |`,
    `| NFR-02 login, basket, checkout | p95 < 1,500 ms at 200 users | p95 ${ms(b.p95)} (${b.n} requests) | ${verdict(b.p95 < 1500 && peakUsers >= 200)} |`,
    `| NFR-02 error rate | < 1% | ${percent(b.err)} | ${verdict(b.err < 0.01)} |`, '');
  if (peakUsers < 200) out.push(`> Only ${peakUsers} users were active, so this run cannot pass NFR-01/02 (they are defined at 200 users).`, '');
}

if (profile === 'stress') {
  // bucket by active users (25-user steps) to find the knee
  const info = fs.existsSync(path.join(dir, 'run-info.json')) ? JSON.parse(fs.readFileSync(path.join(dir, 'run-info.json'), 'utf8')).settings : {};
  const factor = 330000 / Number(info.pacing ?? 330000) / 200; // users -> multiple of the launch-day peak rate
  out.push('## Response time and errors by load level', '', `x peak = active users x ${(factor).toFixed(3)} (pacing ${Number(info.pacing ?? 330000) / 1000} s vs 330 s in the model, 200 users = 1x peak).`, '',
    '| Active users | x peak | Requests/s | NFR-01 p95 | NFR-02 p95 | Error rate | Within NFR-01/02? |', '|---:|---:|---:|---:|---:|---:|---|');
  // Use the ramp-up only (until the peak user count is first reached), so each row is one contiguous stretch of time;
  // the hold at peak gets its own row. Samples while users are being stopped at the end are left out.
  const tPeak = Math.min(...samples.filter((s) => s.users === peakUsers).map((s) => s.t));
  const ramp = samples.filter((s) => s.t < tPeak);
  const holdEnd = Math.max(...samples.filter((s) => s.users === peakUsers).map((s) => s.t));
  let lastGood = 0;
  const rows = [];
  for (let u = 0; u < peakUsers; u += 25) rows.push([u, ramp.filter((s) => s.users > u && s.users <= u + 25)]);
  rows.push(['hold', samples.filter((s) => s.t >= tPeak && s.t <= holdEnd)]);
  for (const [u, b] of rows) {
    if (!b.length) continue;
    const a1 = stats(b.filter((s) => tag(s) === 'NFR-01')); const a2 = stats(b.filter((s) => tag(s) === 'NFR-02')); const all = stats(b);
    const ok = a1.p95 < 800 && (Number.isNaN(a2.p95) || a2.p95 < 1500) && all.err < 0.01;
    const top = u === 'hold' ? peakUsers : u + 25;
    if (ok && top === lastGood + 25 || (ok && u === 'hold' && lastGood + 25 >= peakUsers)) lastGood = top;
    // completed requests per second, counted by when each response arrived
    const span = (Math.max(...b.map((s) => s.t + s.ms)) - Math.min(...b.map((s) => s.t))) / 1000 || 1;
    out.push(`| ${u === 'hold' ? `hold at ${peakUsers}` : `${u + 1}-${u + 25}`} | ${(top * factor).toFixed(1)} | ${(b.length / span).toFixed(1)} | ${ms(a1.p95)} | ${ms(a2.p95)} | ${percent(all.err)} | ${ok ? 'yes' : 'no'} |`);
  }
  const best = rows.map(([, b]) => (b.length ? b.filter((s) => s.ok).length / ((Math.max(...b.map((s) => s.t + s.ms)) - Math.min(...b.map((s) => s.t))) / 1000 || 1) : 0));
  out.push('', `**Breaking point:** the system stayed inside NFR-01/02 up to **${lastGood} users (about ${(lastGood * factor).toFixed(1)} x the launch-day peak)**${lastGood >= peakUsers ? ' - it never broke: increase users in profiles/stress.properties' : ''}. Highest successful throughput in any row: **${Math.max(...best).toFixed(1)} requests/s**.`, '');
}

if (profile === 'spike') {
  const info = fs.existsSync(path.join(dir, 'run-info.json')) ? JSON.parse(fs.readFileSync(path.join(dir, 'run-info.json'), 'utf8')).settings : {};
  const delay = Number(info.spikeDelay ?? 300), ramp = Number(info.spikeRamp ?? 60), hold = Number(info.spikeHold ?? 240);
  const spikeEnd = t0 + (delay + ramp + hold) * 1000;
  const base = stats(samples.filter((s) => tag(s) === 'NFR-01' && s.t < t0 + delay * 1000 && s.t > t0 + 60000));
  out.push('## NFR-01 p95 per minute', '', '| Minute | Phase | Active users (max) | NFR-01 p95 | Errors |', '|---:|---|---:|---:|---:|');
  let recoveredAt = null;
  for (let m = 0; m < Math.ceil(durMin); m++) {
    const b = samples.filter((s) => s.t >= t0 + m * 60000 && s.t < t0 + (m + 1) * 60000); if (!b.length) continue;
    const st = stats(b.filter((s) => tag(s) === 'NFR-01')); const st0 = stats(b);
    const startMs = t0 + m * 60000;
    const phase = startMs < t0 + delay * 1000 ? 'baseline' : startMs < spikeEnd ? 'SPIKE' : 'recovery';
    if (phase === 'recovery' && recoveredAt === null && st.p95 < 800 && st0.err < 0.01) recoveredAt = (startMs + 60000 - spikeEnd) / 60000;
    out.push(`| ${m + 1} | ${phase} | ${Math.max(...b.map((s) => s.users))} | ${ms(st.p95)} | ${percent(st0.err)} |`);
  }
  out.push('', '| NFR | Target | Measured | Result |', '|---|---|---|---|',
    `| NFR-04 spike 20 -> 400 users in 60 s | back to NFR-01 (p95 < 800 ms) within 5 min of the spike | ${recoveredAt === null ? 'did not recover in the test window' : `recovered within ${recoveredAt.toFixed(0)} min`} (baseline p95 ${ms(base.p95)}) | ${verdict(recoveredAt !== null && recoveredAt <= 5)} |`, '');
}

if (profile === 'soak') {
  out.push('## Errors and response time per 10 minutes', '', '| Window | Requests | p95 (all) | Error rate | Container memory (avg) |', '|---|---:|---:|---:|---:|');
  let worst = 0;
  for (let w = 0; w < Math.ceil(durMin / 10); w++) {
    const from = t0 + w * 600000, to = from + 600000;
    const b = samples.filter((s) => s.t >= from && s.t < to); const st = stats(b); worst = Math.max(worst, st.err);
    const r = res.filter((x) => x.t >= from && x.t < to); const mem = r.length ? `${(r.reduce((a, x) => a + x.mem, 0) / r.length).toFixed(0)} MB` : 'n/a';
    out.push(`| ${w * 10}-${w * 10 + 10} min | ${st.n} | ${ms(st.p95)} | ${percent(st.err)} | ${mem} |`);
  }
  // memory trend: least-squares slope after the 10-minute warm-up
  const pts = res.filter((x) => x.t > t0 + 600000);
  let slope = NaN;
  if (pts.length > 10) {
    const xs = pts.map((p) => (p.t - t0) / 3600000), ys = pts.map((p) => p.mem);
    const mx = xs.reduce((a, b) => a + b) / xs.length, my = ys.reduce((a, b) => a + b) / ys.length;
    slope = xs.reduce((a, x, i) => a + (x - mx) * (ys[i] - my), 0) / xs.reduce((a, x) => a + (x - mx) ** 2, 0);
  }
  const memOk = Number.isFinite(slope) && slope < 0.05 * (pts.reduce((a, p) => a + p.mem, 0) / pts.length);
  out.push('', '| NFR | Target | Measured | Result |', '|---|---|---|---|',
    `| NFR-03 memory | no growth trend over 2 h | ${Number.isFinite(slope) ? `${slope.toFixed(1)} MB per hour after warm-up` : 'no docker stats recorded'} | ${Number.isFinite(slope) ? verdict(memOk) : 'not measured'} |`,
    `| NFR-03 errors | no error spike | worst 10-min window ${percent(worst)} | ${verdict(worst < 0.01)} |`,
    `| NFR-03 duration | 2 h at 120 users | ${durMin.toFixed(0)} min, peak ${peakUsers} users | ${verdict(durMin >= 118 && peakUsers >= 120)} |`, '',
    '> Rule used for "no growth trend": memory slope after warm-up below 5% of average memory per hour. Check the chart too.', '');
}

if (res.length) {
  const cpu = res.map((r) => r.cpu).filter(Number.isFinite), mem = res.map((r) => r.mem);
  out.push('## Container resources (docker stats)', '', `CPU avg ${(cpu.reduce((a, b) => a + b, 0) / cpu.length).toFixed(0)}%, max ${Math.max(...cpu).toFixed(0)}% - memory min ${Math.min(...mem).toFixed(0)} MB, max ${Math.max(...mem).toFixed(0)} MB (${res.length} samples).`,
    '', '> Juice Shop is one Node.js process: ~100% CPU means one core is fully used.', '');
}

if (profile === 'smoke') {
  // The smoke run checks the SCRIPT: every step must have run and every check must have passed.
  const expected = ['B01','B02','B03','B04','B05','B06','B07','S01','S02','S03','S04','S05','S06','K01','K02','K03','K04','K05','K06','K07',
    'C01','C02','C03','C04','C05','C06','C07','C08','C09','C10','C11'];
  const seen = new Set(samples.map((s) => s.label.slice(0, 3)));
  const missing = expected.filter((e) => !seen.has(e));
  out.push('## Script check (smoke)', '', `Steps run: ${expected.length - missing.length}/${expected.length}${missing.length ? ` - missing: ${missing.join(', ')}` : ''}. Failed requests/checks: ${errs.length}.`, '');
  if (missing.length || errs.length) process.exitCode = 1;
}

const md = out.join('\n');
fs.writeFileSync(path.join(dir, 'nfr-summary.md'), md + '\n');
console.log('\n' + md);

// Optional JUnit output, for importing the NFR verdicts into Xray like the other suites.
// Each NFR verdict row already rendered in the report becomes one test case; FAIL = NFR not met.
if (junitPath) {
  const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  const cases = [];
  for (const line of out) {
    const m = line.match(/^\|\s*(NFR-\d+[^|]*?)\s*\|\s*([^|]*?)\s*\|\s*([^|]*?)\s*\|\s*\*\*(PASS|FAIL)\*\*\s*\|/);
    if (m) cases.push({ name: m[1].trim(), target: m[2].trim(), actual: m[3].trim(), ok: m[4] === 'PASS' });
  }
  const fails = cases.filter((c) => !c.ok).length;
  const body = cases.map((c) =>
    `    <testcase classname="Performance NFR (${esc(profile)})" name="${esc(c.name)}">` +
    (c.ok ? '' : `<failure message="target: ${esc(c.target)} | actual: ${esc(c.actual)}">NFR not met</failure>`) +
    '</testcase>').join('\n');
  const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<testsuites>\n` +
    `  <testsuite name="Performance NFRs (${esc(profile)})" tests="${cases.length}" failures="${fails}">\n` +
    `${body}\n  </testsuite>\n</testsuites>\n`;
  fs.mkdirSync(path.dirname(junitPath), { recursive: true });
  fs.writeFileSync(junitPath, xml);
  console.log(`\nJUnit written to ${junitPath} (${cases.length} NFRs, ${fails} failed)`);
}
