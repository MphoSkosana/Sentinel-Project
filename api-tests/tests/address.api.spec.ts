import { test, expect } from '../src/fixtures/test';
import * as S from '../src/contracts/schemas';

const ADDRESS = {
  fullName: 'Thandi Mokoena', mobileNum: 821234567, zipCode: '2000',
  streetAddress: '12 Commissioner St', city: 'Johannesburg', state: 'Gauteng', country: 'South Africa',
};
const CREATED = { 201: S.success(S.address) };

test.describe('Addresses @address', () => {
  test('a customer can save an address, which is linked to them @positive @PR-10', async ({ api, customer }) => {
    const res = await api.call('POST', '/api/Addresss', CREATED, { token: customer.token, data: ADDRESS });

    expect(res.body.data.UserId).toBe(customer.id);
    expect(res.body.data.city).toBe('Johannesburg');
  });

  test('an address with missing required fields is rejected @negative @PR-10', async ({ api, customer }) => {
    await api.call('POST', '/api/Addresss', { 400: S.validationError }, { token: customer.token, data: { city: 'Johannesburg' } });
  });

  test("customer A's address list does not include customer B's addresses @authz @PR-11", async ({ api, customer, otherCustomer }) => {
    const bAddress = await api.call('POST', '/api/Addresss', CREATED, { token: otherCustomer.token, data: { ...ADDRESS, fullName: 'Customer B' } });

    const aList = await api.call('GET', '/api/Addresss', { 200: S.success(S.arrayOf(S.address)) }, { token: customer.token });

    expect(aList.body.data.map((a: { id: number }) => a.id)).not.toContain(bAddress.body.data.id);
  });

  test("customer A cannot read customer B's address by id @authz @PR-11", async ({ api, customer, otherCustomer }) => {
    const bAddress = await api.call('POST', '/api/Addresss', CREATED, { token: otherCustomer.token, data: ADDRESS });

    await api.call('GET', `/api/Addresss/${bAddress.body.data.id}`, { 400: S.errorData, 401: S.errorStatus, 403: S.errorStatus, 404: S.notFound }, { token: customer.token });
  });

  test('an invalid token is refused with 401 @negative @PR-09', async ({ api }) => {
    await api.call('GET', '/api/Addresss', { 401: S.errorStatus }, { token: 'not-a-real-token' });
  });
});
