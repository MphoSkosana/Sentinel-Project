export const products = {
  appleJuice: 'Apple Juice (1000ml)',
  orangeJuice: 'Orange Juice (1000ml)',
  eggfruitJuice: 'Eggfruit Juice (500ml)'
}

export const appleJuiceLimitPerCustomer = 5

export const deliveries = {
  oneDay: 'One Day Delivery',
  standard: 'Standard Delivery'
}

export const price = (amount: number) => `${amount.toFixed(2)}¤`
