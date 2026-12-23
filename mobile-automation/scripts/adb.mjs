// Small adb wrapper shared by the performance scripts. Uses ANDROID_SERIAL if set (several devices).
import { execFileSync } from 'node:child_process';

export const APP_ID = 'com.saucelabs.mydemoapp.rn';
export const ACTIVITY = `${APP_ID}/.MainActivity`;

export function adb(...args) {
  const serial = process.env.ANDROID_SERIAL ? ['-s', process.env.ANDROID_SERIAL] : [];
  return execFileSync('adb', [...serial, ...args], { encoding: 'utf8' });
}
export const shell = (cmd) => adb('shell', cmd).trim();
export const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

export function deviceInfo() {
  const prop = (p) => shell(`getprop ${p}`);
  const memKb = Number(shell('cat /proc/meminfo').match(/MemTotal:\s+(\d+)/)?.[1] ?? 0);
  return {
    model: prop('ro.product.model'),
    android: prop('ro.build.version.release'),
    api: prop('ro.build.version.sdk'),
    abi: prop('ro.product.cpu.abi'),
    cores: Number(shell('nproc') || 0),
    ramMb: Math.round(memKb / 1024),
    emulator: prop('ro.kernel.qemu') === '1' || prop('ro.boot.qemu') === '1',
  };
}

export function stats(values) {
  const s = [...values].sort((a, b) => a - b);
  const pct = (p) => s[Math.min(s.length - 1, Math.ceil((p / 100) * s.length) - 1)];
  const mean = s.reduce((a, b) => a + b, 0) / s.length;
  const sd = Math.sqrt(s.reduce((a, b) => a + (b - mean) ** 2, 0) / s.length);
  return { n: s.length, min: s[0], median: pct(50), mean: Math.round(mean), p90: pct(90), max: s[s.length - 1], stdev: Math.round(sd) };
}
