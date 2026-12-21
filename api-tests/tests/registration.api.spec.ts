import { test, expect } from '../src/fixtures/test';
import * as S from '../src/contracts/schemas';
import { passwordOfLength, uniqueEmail } from '../src/utils/testData';

const register = (data: Record<string, unknown>) => ({
  email: uniqueEmail('reg'),
  password: 'Valid#123',
  passwordRepeat: 'Valid#123',
  securityQuestion: { id: 1 },
  securityAnswer: 'Durban',
  ...data,
});
const CREATED = { 201: S.success(S.user) };
const REJECTED = { 400: S.validationError };

test.describe('POST /api/Users (registration) @registration', () => {
  test('valid registration returns 201 and the new customer, without the password @positive @PR-01', async ({ api }) => {
    const data = register({});
    const res = await api.call('POST', '/api/Users', CREATED, { data });

    expect(res.body.data.email).toBe(data.email);
    expect(res.body.data.role).toBe('customer');
    expect(res.body.data).not.toHaveProperty('password'); // also enforced by the strict schema
  });

  test('already registered email returns 400 "email must be unique" @negative @PR-02', async ({ api, customer }) => {
    const res = await api.call('POST', '/api/Users', REJECTED, { data: register({ email: customer.email }) });

    expect(res.body.errors).toContainEqual({ field: 'email', message: 'email must be unique' });
  });

  test('already registered email in upper case is refused @negative @PR-02', async ({ api, customer }) => {
    await api.call('POST', '/api/Users', REJECTED, { data: register({ email: customer.email.toUpperCase() }) });
  });

  for (const { length, valid } of [
    { length: 4, valid: false },
    { length: 5, valid: true },
    { length: 40, valid: true },
    { length: 41, valid: false },
  ]) {
    test(`password of ${length} characters is ${valid ? 'accepted' : 'rejected'} (BVA) @boundary @PR-03`, async ({ api }) => {
      const pwd = passwordOfLength(length);
      await api.call('POST', '/api/Users', valid ? CREATED : REJECTED, { data: register({ password: pwd, passwordRepeat: pwd }) });
    });
  }

  // Each value is made unique per run, so a rejection cannot come from the duplicate-email rule.
  const invalidEmails: Record<string, () => string> = {
    'missing @': () => `${uniqueEmail('noat').replace('@', '.')}`,
    'missing domain': () => `${uniqueEmail('nodomain').split('@')[0]}@`,
    'missing local part': () => `@${uniqueEmail('nolocal').split('@')[0]}.test`,
    'special characters only': () => Array.from({ length: 16 }, () => '!#$%&*()'[Math.floor(Math.random() * 8)]).join(''),
  };
  for (const [name, make] of Object.entries(invalidEmails)) {
    test(`invalid email format is rejected: ${name} @negative @PR-02`, async ({ api }) => {
      const res = await api.call('POST', '/api/Users', REJECTED, { data: register({ email: make() }) });

      expect(res.body.errors, 'rejected for the format, not as a duplicate').not.toContainEqual(expect.objectContaining({ message: 'email must be unique' }));
    });
  }

  test('mismatched passwordRepeat is rejected @negative @PR-03', async ({ api }) => {
    await api.call('POST', '/api/Users', REJECTED, { data: register({ passwordRepeat: 'Other#999' }) });
  });

  test('missing email is rejected @negative @PR-02', async ({ api }) => {
    const data = register({});
    delete (data as Record<string, unknown>).email;
    await api.call('POST', '/api/Users', REJECTED, { data });
  });

  test('a role sent by the client is ignored: new accounts are always customers @authz @PR-11', async ({ api }) => {
    const res = await api.call('POST', '/api/Users', { ...CREATED, ...REJECTED }, { data: register({ role: 'admin' }) });

    if (res.status === 201) expect(res.body.data.role).toBe('customer');
  });
});
