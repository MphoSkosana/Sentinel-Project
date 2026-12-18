import path from 'path';
import dotenv from 'dotenv';

/**
 * Loads env/<TEST_ENV>.env (default: local). A personal override file
 * env/<TEST_ENV>.local.env is git-ignored and wins over the shared file.
 * Values already set in the shell (e.g. by CI) win over both.
 */
const testEnv = process.env.TEST_ENV ?? (process.env.CI ? 'ci' : 'local');
const dir = path.resolve(__dirname, '../../env');
dotenv.config({ path: path.join(dir, `${testEnv}.local.env`) });
dotenv.config({ path: path.join(dir, `${testEnv}.env`) });

function required(name: string): string {
  const value = process.env[name];
  if (!value) throw new Error(`Missing environment variable ${name} (check env/${testEnv}.env)`);
  return value;
}

export const env = {
  name: testEnv,
  baseUrl: required('BASE_URL').replace(/\/$/, ''),
};
