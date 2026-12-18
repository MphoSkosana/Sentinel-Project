import { spawn } from 'node:child_process'
import { existsSync, readFileSync } from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const e2eRoot = path.dirname(fileURLToPath(import.meta.url))
const repositoryRoot = path.dirname(e2eRoot)
const npmCli = process.env.npm_execpath
if (!npmCli) {
  throw new Error('Start the suite with "npm run test:ui" from the repository root')
}

function npm (cwd, args, env = {}) {
  return new Promise((resolve, reject) => {
    const child = spawn(process.execPath, [npmCli, ...args], { cwd, stdio: 'inherit', env: { ...process.env, ...env } })
    child.on('error', reject)
    child.on('exit', code => code === 0 ? resolve() : reject(new Error(`"npm ${args.join(' ')}" failed with exit code ${code}`)))
  })
}

function startsShop () {
  const dotEnv = path.join(e2eRoot, '.env')
  if (existsSync(dotEnv)) {
    process.loadEnvFile(dotEnv)
  }
  const name = process.env.TEST_ENV || (process.env.CI ? 'ci' : 'local')
  return JSON.parse(readFileSync(path.join(e2eRoot, 'config/environments', `${name}.json`), 'utf8')).startsShop
}

async function installShop () {
  if (!startsShop()) {
    return
  }
  if (!existsSync(path.join(repositoryRoot, 'node_modules'))) {
    // The Cypress download is large and this suite does not need it.
    await npm(repositoryRoot, ['ci', '--no-audit', '--no-fund'], { CYPRESS_INSTALL_BINARY: '0' })
  }
  if (!existsSync(path.join(repositoryRoot, 'build/app.js')) || !existsSync(path.join(repositoryRoot, 'frontend/dist/frontend/index.html'))) {
    await npm(repositoryRoot, ['run', 'build'])
  }
}

async function installSuite () {
  if (!existsSync(path.join(e2eRoot, 'node_modules'))) {
    await npm(e2eRoot, ['ci', '--no-audit', '--no-fund'])
  }
  const systemPackages = process.env.CI && process.platform === 'linux' ? ['--with-deps'] : []
  await npm(e2eRoot, ['exec', '--', 'playwright', 'install', ...systemPackages, 'chromium', 'firefox', 'webkit'])
}

try {
  await Promise.all([installShop(), installSuite()])
  await npm(e2eRoot, ['test', '--', ...process.argv.slice(2)])
} catch (error) {
  console.error(error.message)
  process.exit(1)
}
