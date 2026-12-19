import { APIRequestContext, expect } from '@playwright/test';
import { DEFAULT_PASSWORD, DEFAULT_SECURITY_ANSWER, uniqueEmail } from '../utils/testData';

export interface TestUser {
  id: number;
  email: string;
  password: string;
}

export interface Session {
  token: string;
  basketId: string;
  email: string;
}

export interface NewAddress {
  fullName: string;
  mobileNum: number;
  zipCode: string;
  streetAddress: string;
  city: string;
  state?: string;
  country: string;
}

/**
 * Thin client over the Juice Shop REST API, used ONLY for test set-up
 * (users, baskets, addresses). Behaviour under test is driven through the UI.
 */
export class JuiceShopApi {
  constructor(private readonly request: APIRequestContext) {}

  async createUser(email = uniqueEmail(), password = DEFAULT_PASSWORD): Promise<TestUser> {
    const res = await this.request.post('/api/Users', {
      data: {
        email,
        password,
        passwordRepeat: password,
        securityQuestion: { id: 1 },
        securityAnswer: DEFAULT_SECURITY_ANSWER,
      },
    });
    expect(res.status(), `create user ${email}: ${await res.text()}`).toBe(201);
    const body = await res.json();
    return { id: body.data.id, email, password };
  }

  async login(user: Pick<TestUser, 'email' | 'password'>): Promise<Session> {
    const res = await this.request.post('/rest/user/login', {
      data: { email: user.email, password: user.password },
    });
    expect(res.status(), `login ${user.email}`).toBe(200);
    const { authentication } = await res.json();
    return { token: authentication.token, basketId: String(authentication.bid), email: authentication.umail };
  }

  async productIdByName(name: string): Promise<number> {
    const res = await this.request.get('/api/Products');
    expect(res.ok()).toBeTruthy();
    const product = (await res.json()).data.find((p: { name: string }) => p.name === name);
    if (!product) throw new Error(`Product not found in catalogue: ${name}`);
    return product.id;
  }

  async addToBasket(session: Session, productId: number, quantity = 1): Promise<void> {
    const res = await this.request.post('/api/BasketItems', {
      headers: { Authorization: `Bearer ${session.token}` },
      data: { ProductId: productId, BasketId: session.basketId, quantity },
    });
    expect(res.status(), `add product ${productId} to basket`).toBe(200);
  }

  async createAddress(session: Session, address: NewAddress): Promise<void> {
    const res = await this.request.post('/api/Addresss', {
      headers: { Authorization: `Bearer ${session.token}` },
      data: address,
    });
    expect(res.status(), 'create address').toBe(201);
  }
}
