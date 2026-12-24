#!/usr/bin/env node
// One command per test type. Works on Windows, macOS and Linux (needs Node 18+, Java 17+, JMeter 5.6.3).
//   node scripts/run.mjs smoke|load|stress|spike|soak [--container juice-shop] [-Jname=value ...]
// It: checks Juice Shop is up -> starts a resource sampler (docker stats) -> runs JMeter in non-GUI mode
//     -> builds the HTML dashboard -> prints the NFR pass/fail table (scripts/nfr-check.mjs).
import { spawn, spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const args = process.argv.slice(2);
const profile = args[0];
if (!profile || !fs.existsSync(path.join(root, 'profiles', `${profile}.properties`))) {
  console.error('Usage: node scripts/run.mjs <smoke|load|stress|spike|soak> [--container juice-shop] [-Jkey=value ...]');
  process.exit(2);
}
const opt = (n, d) => { const i = args.indexOf(`--${n}`); return i > -1 ? args[i + 1] : d; };
const container = opt('container', process.env.JUICE_CONTAINER || 'juice-shop');
const label = opt('label', '');
const jOverrides = args.filter((a) => a.startsWith('-J'));
const host = (jOverrides.find((a) => a.startsWith('-Jhost=')) || '-Jhost=localhost').slice(7);
const port = (jOverrides.find((a) => a.startsWith('-Jport=')) || '-Jport=3000').slice(7);

// JMeter: JMETER_HOME, else "jmeter" on PATH
const win = process.platform === 'win32';
const jmeter = process.env.JMETER_HOME
  ? path.join(process.env.JMETER_HOME, 'bin', win ? 'jmeter.bat' : 'jmeter')
  : (win ? 'jmeter.bat' : 'jmeter');

const stamp = new Date().toISOString().replace(/[:T]/g, '-').slice(0, 16);
const outDir = path.join(root, 'results', `${stamp}_${profile}${label ? '_' + label : ''}`);
fs.mkdirSync(outDir, { recursive: true });

// 1. Is the system under test up?
try {
  const r = await fetch(`http://${host}:${port}/rest/admin/application-version`);
  console.log(`Juice Shop ${(await r.json()).version} is up at ${host}:${port}`);
} catch {
  console.error(`Juice Shop is not answering at http://${host}:${port} - start it first (see README).`);
  process.exit(1);
}
if (!fs.existsSync(path.join(root, 'data', 'users.csv')) && profile !== 'smoke') {
  console.error('data/users.csv is missing - run: node scripts/create-users.mjs');
  process.exit(1);
}

// 2. Resource sampler: docker stats every 5 s -> resources.csv (skipped if Docker or the container is not there)
const resFile = path.join(outDir, 'resources.csv');
fs.writeFileSync(resFile, 'time,cpu_percent,mem_usage,mem_percent,net_io,block_io,pids\n');
let sampler = null;
const hasDocker = spawnSync('docker', ['inspect', container], { stdio: 'ignore' }).status === 0;
if (hasDocker) {
  const fmt = '{{.CPUPerc}},{{.MemUsage}},{{.MemPerc}},{{.NetIO}},{{.BlockIO}},{{.PIDs}}';
  const tick = () => {
    const r = spawnSync('docker', ['stats', '--no-stream', '--format', fmt, container], { encoding: 'utf8' });
    if (r.status === 0) fs.appendFileSync(resFile, `${new Date().toISOString()},${r.stdout.trim()}\n`);
  };
  tick();
  sampler = setInterval(tick, 5000);
  console.log(`Recording docker stats for container "${container}" -> ${path.relative(root, resFile)}`);
} else {
  console.warn(`No Docker container "${container}" found: resource usage will not be recorded (use --container <name>).`);
}

// Record the settings this run used (profile + -J overrides) so the report can quote them and nfr-check can use them
const readProps = (f) => Object.fromEntries(fs.readFileSync(f, 'utf8').split(/\r?\n/).filter((l) => /^\s*[\w.]+\s*=/.test(l))
  .map((l) => [l.split('=')[0].trim(), l.slice(l.indexOf('=') + 1).trim()]));
const settings = { ...readProps(path.join(root, 'profiles', 'common.properties')), ...readProps(path.join(root, 'profiles', `${profile}.properties`)),
  ...Object.fromEntries(jOverrides.map((a) => [a.slice(2, a.indexOf('=')), a.slice(a.indexOf('=') + 1)])) };
fs.writeFileSync(path.join(outDir, 'run-info.json'), JSON.stringify({ profile, label, started: new Date().toISOString(), host, port,
  container: hasDocker ? container : null, settings: Object.fromEntries(Object.entries(settings).filter(([k]) => !k.startsWith('jmeter.') && !k.startsWith('aggregate') && !k.startsWith('httpclient'))) }, null, 2));

// 3. Run JMeter (non-GUI) and build the HTML dashboard
const jmArgs = ['-n', '-t', 'urg-launch-day.jmx',
  '-q', '../profiles/common.properties', '-q', `../profiles/${profile}.properties`,
  `-JdataDir=${path.join(root, 'data')}`, ...jOverrides,
  '-l', path.join(outDir, 'results.jtl'), '-j', path.join(outDir, 'jmeter.log'),
  '-e', '-o', path.join(outDir, 'html-report')];
console.log(`Running: ${jmeter} ${jmArgs.join(' ')}\n`);
const code = await new Promise((resolve) => {
  // Windows: jmeter.bat must run through cmd.exe. Quote every argument ourselves, because paths such as
  // "C:\Users\Mpho Talane\..." contain spaces (shell: true would join the arguments unquoted).
  const q = (a) => (/[\s"&()^|<>]/.test(a) ? `"${a.replace(/"/g, '""')}"` : a);
  const p = win
    ? spawn(process.env.ComSpec || 'cmd.exe', ['/d', '/s', '/c', `"${[jmeter, ...jmArgs].map(q).join(' ')}"`],
      { cwd: path.join(root, 'jmeter'), stdio: 'inherit', windowsVerbatimArguments: true })
    : spawn(jmeter, jmArgs, { cwd: path.join(root, 'jmeter'), stdio: 'inherit' });
  p.on('exit', resolve);
  p.on('error', (e) => { console.error(`Could not start JMeter (${e.message}). Set JMETER_HOME or put jmeter on PATH.`); resolve(1); });
});
if (sampler) clearInterval(sampler);
if (code !== 0) process.exit(code);

// 4. NFR check
const check = spawnSync(process.execPath, [path.join(root, 'scripts', 'nfr-check.mjs'), outDir, profile], { stdio: 'inherit' });
console.log(`\nHTML dashboard: ${path.join(outDir, 'html-report', 'index.html')}`);
process.exitCode = check.status ?? 1;
