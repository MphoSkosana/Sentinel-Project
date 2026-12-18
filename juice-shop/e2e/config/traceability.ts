import traceability from './traceability.json'

interface Annotation { type: string, description: string }

const risks: Record<string, { requirementKey: string }> = traceability.risks
const testKeys: Record<string, string> = traceability.testKeys

// Playwright writes these annotations to the JUnit file as the properties Xray reads.
export function xrayAnnotations (tags: string[]): Annotation[] {
  const labels = tags.map(tag => tag.replace('@', ''))
  const id = labels.find(label => /^(UI|BDD)-\d+$/.test(label))
  const riskIds = labels.filter(label => label in risks)
  if (!id || riskIds.length === 0) {
    throw new Error(`Tag every test with an id (@UI-01) and a risk from traceability.json (@PR-01). Found: ${tags.join(' ') || 'none'}`)
  }
  const requirements = riskIds.map(risk => risks[risk].requirementKey).filter(Boolean)
  return [
    { type: 'tags', description: labels.join(',') },
    ...(testKeys[id] ? [{ type: 'test_key', description: testKeys[id] }] : []),
    ...(requirements.length > 0 ? [{ type: 'requirements', description: requirements.join(',') }] : [])
  ]
}
