import path from 'path';
import dotenv from 'dotenv';

/** Loads env/<TEST_ENV>.env (default local, or ci when CI is set). Shell variables win. */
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
  baseUrl: required('BASE_URL').replace(/\/$/, ''),
  expectedVersion: required('EXPECTED_VERSION'),
};
