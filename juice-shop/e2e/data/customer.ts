import { randomUUID } from 'node:crypto'

export interface NewCustomer {
  email: string
  password: string
  securityAnswer: string
}

export interface NewAddress {
  fullName: string
  country: string
  mobileNum: number
  zipCode: string
  streetAddress: string
  city: string
  state: string
}

const unique = () => randomUUID().slice(0, 8)

export const newPassword = () => `Pw!${randomUUID().slice(0, 13)}`

export const newCustomer = (): NewCustomer => ({
  email: `e2e-${randomUUID()}@example.test`,
  password: newPassword(),
  securityAnswer: unique()
})

export const newAddress = (): NewAddress => ({
  fullName: `Customer ${unique()}`,
  country: 'South Africa',
  mobileNum: 821234567,
  zipCode: '4001',
  streetAddress: `${unique()} Florida Road`,
  city: 'Durban',
  state: 'KwaZulu-Natal'
})

export const newCard = () => ({
  fullName: `Customer ${unique()}`,
  cardNum: 4111111111111111,
  expMonth: 12,
  expYear: 2099
})
