import { type APIRequestContext, type APIResponse } from '@playwright/test'
import { type Credentials } from '../config/environment'
import { newAddress, newCard, newCustomer, type NewAddress, type NewCustomer } from '../data/customer'

export interface Session {
  token: string
  basketId: number
}

export interface Customer extends NewCustomer, Session {}

export interface Product {
  id: number
  name: string
  description: string
  price: number
}

export interface Address extends NewAddress {
  id: number
}

export class ShopApi {
  constructor (private readonly request: APIRequestContext) {}

  async createCustomer (): Promise<Customer> {
    const customer = newCustomer()
    const questions = await this.data(await this.request.get('/api/SecurityQuestions'))
    const user = await this.data(await this.request.post('/api/Users', {
      data: {
        email: customer.email,
        password: customer.password,
        passwordRepeat: customer.password,
        securityQuestion: questions[0],
        securityAnswer: customer.securityAnswer
      }
    }))
    await this.data(await this.request.post('/api/SecurityAnswers', {
      data: { UserId: user.id, answer: customer.securityAnswer, SecurityQuestionId: questions[0].id }
    }))
    return { ...customer, ...await this.logIn(customer) }
  }

  async logIn ({ email, password }: Credentials): Promise<Session> {
    const response = await this.request.post('/rest/user/login', { data: { email, password } })
    const { authentication } = await this.json(response)
    return { token: authentication.token, basketId: authentication.bid }
  }

  async product (name: string): Promise<Product> {
    const products: Product[] = await this.data(await this.request.get('/api/Products'))
    const product = products.find(candidate => candidate.name === name)
    if (!product) {
      throw new Error(`The shop does not sell "${name}"`)
    }
    return product
  }

  async addToBasket (session: Session, productName: string, quantity = 1): Promise<Product> {
    const product = await this.product(productName)
    await this.data(await this.request.post('/api/BasketItems', {
      headers: this.authorization(session),
      data: { ProductId: product.id, BasketId: session.basketId, quantity }
    }))
    return product
  }

  async addAddress (session: Session): Promise<Address> {
    return await this.data(await this.request.post('/api/Addresss', { headers: this.authorization(session), data: newAddress() }))
  }

  async addCard (session: Session): Promise<{ id: number }> {
    return await this.data(await this.request.post('/api/Cards', { headers: this.authorization(session), data: newCard() }))
  }

  async topUpWallet (session: Session, balance: number): Promise<void> {
    const card = await this.addCard(session)
    await this.data(await this.request.put('/rest/wallet/balance', {
      headers: this.authorization(session),
      data: { balance, paymentId: card.id }
    }))
  }

  async placeOrder (session: Session, productName: string): Promise<string> {
    await this.addToBasket(session, productName)
    const [address, card, deliveries] = [
      await this.addAddress(session),
      await this.addCard(session),
      await this.data(await this.request.get('/api/Deliverys'))
    ]
    const { orderConfirmation } = await this.json(await this.request.post(`/rest/basket/${session.basketId}/checkout`, {
      headers: this.authorization(session),
      data: { orderDetails: { paymentId: card.id, addressId: address.id, deliveryMethodId: deliveries[0].id } }
    }))
    return orderConfirmation
  }

  private authorization ({ token }: Session) {
    return { Authorization: `Bearer ${token}` }
  }

  private async data (response: APIResponse) {
    return (await this.json(response)).data
  }

  private async json (response: APIResponse) {
    if (!response.ok()) {
      throw new Error(`Test setup failed: ${response.url()} answered ${response.status()} ${await response.text()}`)
    }
    return await response.json()
  }
}
