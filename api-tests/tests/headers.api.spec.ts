import { test, expect } from '../src/fixtures/test';
import * as S from '../src/contracts/schemas';

test.describe('Response headers @headers', () => {
  test('API responses carry basic security headers @headers @PR-12', async ({ api, customer }) => {
    const res = await api.call('GET', '/api/Addresss', { 200: S.success(S.arrayOf(S.address)) }, { token: customer.token });

    expect(res.headers['x-content-type-options']).toBe('nosniff');
    expect(res.headers['x-frame-options']).toMatch(/^(DENY|SAMEORIGIN)$/i);
    expect(res.headers['content-type']).toMatch(/application\/json; charset=utf-8/i);
  });

  test('responses do not reveal the server technology @headers @PR-12', async ({ api }) => {
    const res = await api.call('GET', '/api/SecurityQuestions', { 200: S.success(S.arrayOf(S.securityQuestion)) });

    expect(res.headers).not.toHaveProperty('x-powered-by');
  });
});
