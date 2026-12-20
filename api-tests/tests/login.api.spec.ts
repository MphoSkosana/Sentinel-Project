import { test, expect } from '../src/fixtures/test';
import * as S from '../src/contracts/schemas';
import { text } from '../src/contracts/contract';
import { jwtPayload, uniqueEmail } from '../src/utils/testData';

const LOGIN_FAILED = { 401: text(/^Invalid email or password\.$/) };

test.describe('POST /rest/user/login and GET /rest/user/whoami @login', () => {
  test('valid credentials return 200 with a token, basket id and email @positive @PR-04', async ({ api, customer }) => {
    const res = await api.call('POST', '/rest/user/login', { 200: S.login }, { data: { email: customer.email, password: customer.password } });

    expect(res.body.authentication.umail).toBe(customer.email);
    expect(res.body.authentication.bid).toBe(customer.basketId);
  });

  test('the token does not carry the password or its hash @security @PR-05', async ({ customer }) => {
    const payload = jwtPayload(customer.token) as { data?: Record<string, unknown> };
    const claims = { ...payload, ...(payload.data ?? {}) };

    expect(Object.keys(claims)).not.toContain('password');
  });

  test('wrong password returns 401 with a generic message @negative @PR-05', async ({ api, customer }) => {
    await api.call('POST', '/rest/user/login', LOGIN_FAILED, { data: { email: customer.email, password: 'Wrong#999' } });
  });

  test('unregistered email returns exactly the same response as a wrong password (no enumeration) @negative @PR-05', async ({ api, customer }) => {
    const wrongPassword = await api.call('POST', '/rest/user/login', LOGIN_FAILED, { data: { email: customer.email, password: 'Wrong#999' } });
    const unknownEmail = await api.call('POST', '/rest/user/login', LOGIN_FAILED, { data: { email: uniqueEmail('nobody'), password: 'Wrong#999' } });

    expect(unknownEmail.status).toBe(wrongPassword.status);
    expect(unknownEmail.body).toBe(wrongPassword.body);
  });

  test('whoami returns the logged-in customer @positive @PR-04', async ({ api, customer }) => {
    const res = await api.call('GET', '/rest/user/whoami', { 200: S.whoami }, { cookieToken: customer.token });

    expect(res.body.user.email).toBe(customer.email);
    expect(res.body.user.id).toBe(customer.id);
  });

  test('whoami without a token returns no user @negative @PR-09', async ({ api }) => {
    await api.call('GET', '/rest/user/whoami', { 200: S.whoamiAnonymous });
  });
});
