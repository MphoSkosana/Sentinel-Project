import { existsSync, readFileSync } from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const e2eRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const dotEnv = path.join(e2eRoot, '.env')
if (existsSync(dotEnv)) {
  process.loadEnvFile(dotEnv)
}

const {
  XRAY_CLIENT_ID,
  XRAY_CLIENT_SECRET,
  XRAY_PROJECT_KEY,
  XRAY_TEST_PLAN_KEY,
  GITHUB_SHA
} = process.env
const xrayUrl = process.env.XRAY_BASE_URL || 'https://xray.cloud.getxray.app'

const missing = Object.entries({ XRAY_CLIENT_ID, XRAY_CLIENT_SECRET, XRAY_PROJECT_KEY }).filter(([, value]) => !value).map(([name]) => name)
if (missing.length > 0) {
  throw new Error(`Cannot publish to Xray, not set: ${missing.join(', ')}`)
}

async function post (url, contentType, body, token) {
  const response = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': contentType, ...(token && { Authorization: `Bearer ${token}` }) },
    body
  })
  if (!response.ok) {
    throw new Error(`Xray answered ${response.status} for ${new URL(url).pathname}: ${await response.text()}`)
  }
  return await response.json()
}

// Playwright puts the project name in each suite's hostname. Each browser becomes its own Test Execution,
// because Xray would otherwise merge the three results of a test into one.
function resultsByBrowser (junit) {
  const browsers = new Map()
  for (const [suite, project] of junit.matchAll(/<testsuite [^>]*?hostname="([^"]+)"[\s\S]*?<\/testsuite>/g)) {
    const browser = project.replace(/-bdd$/, '')
    browsers.set(browser, [...(browsers.get(browser) ?? []), suite])
  }
  return browsers
}

const browsers = resultsByBrowser(readFileSync(path.join(e2eRoot, 'reports/junit.xml'), 'utf8'))
if (browsers.size === 0) {
  throw new Error('reports/junit.xml holds no test results')
}

const token = await post(`${xrayUrl}/api/v2/authenticate`, 'application/json', JSON.stringify({ client_id: XRAY_CLIENT_ID, client_secret: XRAY_CLIENT_SECRET }))

for (const [browser, suites] of browsers) {
  const query = new URLSearchParams({
    projectKey: XRAY_PROJECT_KEY,
    testEnvironments: browser,
    ...(XRAY_TEST_PLAN_KEY && { testPlanKey: XRAY_TEST_PLAN_KEY }),
    ...(GITHUB_SHA && { revision: GITHUB_SHA })
  })
  const execution = await post(`${xrayUrl}/api/v2/import/execution/junit?${query}`, 'text/xml', `<testsuites>\n${suites.join('\n')}\n</testsuites>`, token)
  console.log(`${browser}: ${execution.key}`)
}
