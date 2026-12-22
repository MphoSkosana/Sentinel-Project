#!/usr/bin/env node
// Installs the pinned Appium drivers (package.json > appiumDrivers) into ./.appium (APPIUM_HOME).
// Why not plain npm dependencies? Appium drivers ship an npm-shrinkwrap.json, which breaks `npm ci`
// lock-file checks (see docs/ci-emulator.md). Runs automatically after `npm install` / `npm ci`.
//   node scripts/install-drivers.mjs            -> uiautomator2 (Android); xcuitest too on macOS
//   node scripts/install-drivers.mjs --doctor   -> appium driver doctor uiautomator2
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const pkg = JSON.parse(fs.readFileSync(path.join(root, 'package.json'), 'utf8'));
const env = { ...process.env, APPIUM_HOME: process.env.APPIUM_HOME || path.join(root, '.appium') };
const appiumBin = path.join(root, 'node_modules', 'appium', 'index.js');
const appium = (...args) =>
  execFileSync(process.execPath, [appiumBin, ...args], { env, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] });

if (process.argv.includes('--doctor')) {
  execFileSync(process.execPath, [appiumBin, 'driver', 'doctor', 'uiautomator2'], { env, stdio: 'inherit' });
  process.exit(0);
}

const wanted = Object.entries(pkg.appiumDrivers).filter(([name]) => name !== 'xcuitest' || process.platform === 'darwin');
const installed = JSON.parse(appium('driver', 'list', '--installed', '--json') || '{}');
for (const [name, version] of wanted) {
  if (installed[name]?.version === version) {
    console.log(`appium driver ${name}@${version} already installed`);
    continue;
  }
  if (installed[name]) appium('driver', 'uninstall', name);
  console.log(`installing appium driver ${name}@${version} into ${path.relative(root, env.APPIUM_HOME)}/ ...`);
  appium('driver', 'install', `${name}@${version}`);
}
