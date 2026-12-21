import Ajv, { ValidateFunction } from 'ajv';
import addFormats from 'ajv-formats';
import { APIResponse, expect } from '@playwright/test';

type Schema = Record<string, unknown>;

/** What a response with a given status must look like: a JSON Schema, or a non-JSON body. */
export type Contract = Schema | TextContract;
export interface TextContract {
  text: { contentType: RegExp; body: RegExp };
}
/** Expected statuses for a call, each with its contract. Any other status fails the test. */
export type Contracts = Record<number, Contract>;

/** Non-JSON bodies the API returns today (documented as an observation in the inventory). */
export const text = (body: RegExp, contentType = /text\/html/): TextContract => ({ text: { contentType, body } });

const ajv = new Ajv({ allErrors: true, strict: false });
addFormats(ajv);
const cache = new WeakMap<Schema, ValidateFunction>();

/**
 * Checks a response against the contract registered for its status code.
 * Every call in the suite goes through this, so every response is schema-checked.
 */
export async function checkContract(res: APIResponse, contracts: Contracts, label: string): Promise<unknown> {
  const status = res.status();
  const contract = contracts[status];
  const raw = await res.text();
  expect(contract, `${label}: unexpected status ${status} (expected ${Object.keys(contracts).join(' or ')}). Body: ${raw.slice(0, 300)}`).toBeDefined();

  if ('text' in contract) {
    const tc = (contract as TextContract).text;
    expect(res.headers()['content-type'], `${label}: content type`).toMatch(tc.contentType);
    expect(raw, `${label}: body`).toMatch(tc.body);
    return raw;
  }

  expect(res.headers()['content-type'], `${label}: JSON content type`).toMatch(/application\/json/);
  const body = JSON.parse(raw);
  let validate = cache.get(contract as Schema);
  if (!validate) {
    validate = ajv.compile(contract as Schema);
    cache.set(contract as Schema, validate);
  }
  const ok = validate(body);
  expect(ok, `${label}: response ${status} does not match its JSON Schema:\n${ajv.errorsText(validate.errors, { separator: '\n' })}\nBody: ${raw.slice(0, 500)}`).toBe(true);
  return body;
}
