/**
 * Demo accounts. These are NOT secrets: the app prints them on its own login screen for every user.
 * They can still be overridden from the environment (MOBILE_STANDARD_USER, etc.).
 */
export const USERS = {
  standard: {
    username: process.env.MOBILE_STANDARD_USER ?? 'bob@example.com',
    password: process.env.MOBILE_PASSWORD ?? '10203040',
  },
  lockedOut: {
    username: process.env.MOBILE_LOCKED_USER ?? 'alice@example.com',
    password: process.env.MOBILE_PASSWORD ?? '10203040',
  },
};

export const SHIPPING = {
  fullName: 'Thandi Mokoena',
  addressLine1: '12 Commissioner St',
  city: 'Johannesburg',
  zipCode: '2001',
  country: 'South Africa',
};

/** Standard test card number (Visa test range); not a real card. */
export const CARD = {
  fullName: 'Thandi Mokoena',
  number: '4111111111111111',
  expiry: '0330',
  cvv: '123',
};
