import { existsSync, readFileSync } from 'node:fs'
import path from 'node:path'
import { parse } from 'yaml'

export interface Environment {
  baseURL: string
  startsShop: boolean
  reusesRunningShop: boolean
  workers: number | string
  retries: number
  timeouts: { test: number, expect: number, action: number, navigation: number, startup: number }
}

export interface Credentials {
  email: string
  password: string
}

const e2eRoot = path.resolve(__dirname, '..')
export const repositoryRoot = path.resolve(e2eRoot, '..')

const dotEnv = path.join(e2eRoot, '.env')
if (existsSync(dotEnv)) {
  process.loadEnvFile(dotEnv)
}

function loadEnvironment (): Environment {
  const name = process.env.TEST_ENV || (process.env.CI ? 'ci' : 'local')
  const file = path.join(__dirname, 'environments', `${name}.json`)
  if (!existsSync(file)) {
    throw new Error(`Unknown TEST_ENV "${name}": ${file} does not exist`)
  }
  const settings: Environment = JSON.parse(readFileSync(file, 'utf8'))
  const baseURL = process.env.BASE_URL || settings.baseURL
  if (!baseURL) {
    throw new Error(`Environment "${name}" has no URL: set BASE_URL`)
  }
  return { ...settings, baseURL }
}

export const environment = loadEnvironment()

// A shop started from this repository is seeded from its own YAML files, so those stay the single source for the admin login.
export function adminCredentials (): Credentials {
  const { ADMIN_EMAIL: email, ADMIN_PASSWORD: password } = process.env
  if (email && password) {
    return { email, password }
  }
  if (!environment.startsShop) {
    throw new Error('Set ADMIN_EMAIL and ADMIN_PASSWORD for this environment')
  }
  const readYaml = (file: string) => parse(readFileSync(path.join(repositoryRoot, file), 'utf8'))
  const seed = readYaml('data/static/users.yml').find((user: { key: string }) => user.key === 'admin')
  return { email: `${seed.email}@${readYaml('config/default.yml').application.domain}`, password: seed.password }
}
