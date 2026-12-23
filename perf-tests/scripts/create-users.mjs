#!/usr/bin/env node
// Builds the customer data pool for the JMeter test: registers N customers on YOUR LOCAL Juice Shop,
// gives each one a saved address and card (returning customers), and writes data/users.csv.
// Passwords are random per run and the file is git-ignored (no credentials in Git).
//   node scripts/create-users.mjs [--count 1200] [--base http://localhost:3000]
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';

const arg = (n, d) => { const i = process.argv.indexOf(`--${n}`); return i > -1 ? process.argv[i + 1] : d; };
const count = Number(arg('count', 1200));
const base = arg('base', process.env.BASE_URL || 'http://localhost:3000');
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const runId = Date.now().toString(36);

async function call(method, url, body, token) {
  const res = await fetch(base + url, {
    method,
    headers: { 'Content-Type': 'application/json', ...(token ? { Authorization: `Bearer ${token}` } : {}) },
    body: body ? JSON.stringify(body) : undefined,
  });
  const text = await res.text();
  if (!res.ok) throw new Error(`${method} ${url} -> ${res.status}: ${text.slice(0, 120)}`);
  return JSON.parse(text);
}

async function createCustomer(i) {
  const email = `perf.${runId}.${i}@urg.test`;
  const password = crypto.randomBytes(9).toString('base64url');
  await call('POST', '/api/Users', { email, password, passwordRepeat: password, securityQuestion: { id: 1 }, securityAnswer: 'perf' });
  const { authentication } = await call('POST', '/rest/user/login', { email, password });
  const t = authentication.token;
  await call('POST', '/api/Addresss', { fullName: `Perf Customer ${i}`, mobileNum: 821234567, zipCode: '2001',
    streetAddress: '12 Commissioner St', city: 'Johannesburg', state: 'Gauteng', country: 'South Africa' }, t);
  await call('POST', '/api/Cards', { fullName: `Perf Customer ${i}`, cardNum: 4111111111111111, expMonth: 12, expYear: 2090 }, t);
  return `${email},${password}`;
}

const started = Date.now();
const rows = [];
const workers = 8;
let next = 0;
await Promise.all(Array.from({ length: workers }, async () => {
  while (next < count) {
    const i = next++;
    rows[i] = await createCustomer(i);
    if ((i + 1) % 200 === 0) console.log(`  ${i + 1}/${count} customers`);
  }
}));
fs.mkdirSync(path.join(root, 'data'), { recursive: true });
fs.writeFileSync(path.join(root, 'data', 'users.csv'), 'email,password\n' + rows.join('\n') + '\n');
console.log(`Created ${count} customers (with address and card) in ${((Date.now() - started) / 1000).toFixed(0)} s -> data/users.csv`);
