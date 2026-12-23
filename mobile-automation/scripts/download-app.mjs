#!/usr/bin/env node
// Downloads the pinned My Demo App RN build from its public GitHub release into ./apps.
//   node scripts/download-app.mjs            -> apps/android.apk
//   node scripts/download-app.mjs --ios      -> apps/ios-simulator.zip (unzip it to apps/ios-simulator.app)
// Version comes from APP_VERSION (env/local.env), default v1.3.0. GITHUB_TOKEN is used if set (avoids rate limits).
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const version = process.env.APP_VERSION || 'v1.3.0';
const wantIos = process.argv.includes('--ios');
const headers = { 'User-Agent': 'urg-mobile-automation', Accept: 'application/vnd.github+json' };
if (process.env.GITHUB_TOKEN) headers.Authorization = `Bearer ${process.env.GITHUB_TOKEN}`;

const res = await fetch(`https://api.github.com/repos/saucelabs/my-demo-app-rn/releases/tags/${version}`, { headers });
if (!res.ok) throw new Error(`GitHub API ${res.status} for release ${version}`);
const release = await res.json();
const assets = release.assets.map((a) => ({ name: a.name, url: a.browser_download_url, size: a.size }));
const pick = wantIos
  ? assets.find((a) => /simulator/i.test(a.name) && a.name.endsWith('.zip'))
  : assets.find((a) => a.name.endsWith('.apk'));
if (!pick) {
  console.error(`No ${wantIos ? 'iOS simulator .zip' : '.apk'} asset in ${version}. Assets:\n` + assets.map((a) => ` - ${a.name}`).join('\n'));
  process.exit(1);
}

const target = path.join(root, 'apps', wantIos ? 'ios-simulator.zip' : 'android.apk');
fs.mkdirSync(path.dirname(target), { recursive: true });
const file = await fetch(pick.url, { headers: { 'User-Agent': headers['User-Agent'] } });
if (!file.ok) throw new Error(`Download failed: ${file.status}`);
fs.writeFileSync(target, Buffer.from(await file.arrayBuffer()));
fs.writeFileSync(path.join(root, 'apps', 'VERSION.txt'), `${version}\n${pick.name}\n`);
console.log(`Saved ${pick.name} (${(pick.size / 1e6).toFixed(1)} MB) -> ${path.relative(root, target)}`);
