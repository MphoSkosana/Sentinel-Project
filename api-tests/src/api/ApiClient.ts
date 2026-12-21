import { APIRequestContext } from '@playwright/test';
import { checkContract, Contracts } from '../contracts/contract';
import * as S from '../contracts/schemas';
import { DEFAULT_PASSWORD, uniqueEmail } from '../utils/testData';

export interface CallOptions {
  data?: unknown;
  /** Sent as Authorization: Bearer <token>. */
  token?: string;
  /** Sent as the token cookie (used by /rest/user/whoami). */
  cookieToken?: string;
  headers?: Record<string, string>;
}

export interface ApiResult<T = any> {
  status: number;
  body: T;
  headers: Record<string, string>;
}

export interface Customer {
  id: number;
  email: string;
  password: string;
  token: string;
  basketId: number;
}

/**
 * Every request goes through call(), which checks the response against the
 * contract for its status code. A test cannot receive an unchecked response.
 */
export class ApiClient {
  constructor(private readonly request: APIRequestContext) {}

  async call<T = any>(method: 'GET' | 'POST' | 'PUT' | 'DELETE', path: string, contracts: Contracts, opts: CallOptions = {}): Promise<ApiResult<T>> {
    const headers: Record<string, string> = { ...opts.headers };
    if (opts.token) headers.Authorization = `Bearer ${opts.token}`;
    if (opts.cookieToken) headers.Cookie = `token=${opts.cookieToken}`;
    const res = await this.request.fetch(path, { method, headers, data: opts.data });
    const body = (await checkContract(res, contracts, `${method} ${path}`)) as T;
    return { status: res.status(), body, headers: res.headers() };
  }

  /** Registers a customer and logs them in (test set-up). */
  async createCustomer(password = DEFAULT_PASSWORD): Promise<Customer> {
    const email = uniqueEmail();
    const created = await this.call('POST', '/api/Users', { 201: S.success(S.user) }, {
      data: { email, password, passwordRepeat: password, securityQuestion: { id: 1 }, securityAnswer: 'Durban' },
    });
    const login = await this.call('POST', '/rest/user/login', { 200: S.login }, { data: { email, password } });
    const { token, bid } = login.body.authentication;
    return { id: created.body.data.id, email, password, token, basketId: bid };
  }

  async productId(name: string): Promise<number> {
    const res = await this.call('GET', '/api/Products', { 200: S.success(S.arrayOf(S.product)) });
    const product = res.body.data.find((p: { name: string }) => p.name === name);
    if (!product) throw new Error(`Product not in catalogue: ${name}`);
    return product.id;
  }
}
