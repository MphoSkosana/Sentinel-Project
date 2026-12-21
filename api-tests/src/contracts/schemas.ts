/**
 * JSON Schemas for every Juice Shop response the suite receives.
 * Data objects use additionalProperties: false and list every field as required,
 * so an upgrade that adds, removes or retypes a field fails the schema check.
 * The shapes were taken from Juice Shop v20.5.0 responses (see docs/api-endpoint-inventory.md).
 */
type Schema = Record<string, unknown>;

const timestamp = { type: 'string', format: 'date-time' };
const id = { type: 'integer', minimum: 1 };

const strict = (properties: Record<string, Schema>, extra: Schema = {}): Schema => ({
  type: 'object',
  additionalProperties: false,
  required: Object.keys(properties),
  properties,
  ...extra,
});

/** { status: 'success', data: ... } wrapper used by most endpoints. */
export const success = (data: Schema): Schema =>
  strict({ status: { const: 'success' }, data });

export const arrayOf = (item: Schema): Schema => ({ type: 'array', items: item });

export const user = strict({
  id,
  username: { type: 'string' },
  email: { type: 'string' },
  role: { enum: ['customer', 'deluxe', 'accounting', 'admin'] },
  deluxeToken: { type: 'string' },
  lastLoginIp: { type: 'string' },
  profileImage: { type: 'string' },
  isActive: { type: 'boolean' },
  createdAt: timestamp,
  updatedAt: timestamp,
  deletedAt: { type: 'null' },
});

export const login = strict({
  authentication: strict({
    token: { type: 'string', pattern: '^[\\w-]+\\.[\\w-]+\\.[\\w-]+$' },
    bid: id,
    umail: { type: 'string' },
  }),
});

export const whoami = strict({
  user: strict({ id, email: { type: 'string' }, lastLoginIp: { type: 'string' }, profileImage: { type: 'string' } }),
});

export const whoamiAnonymous = strict({ user: { type: 'object', maxProperties: 0 } });

const alternateImage = strict({ file: { type: 'string' }, format: { type: 'string' }, density: { type: 'string' } });

const productFields = {
  id,
  name: { type: 'string', minLength: 1 },
  description: { type: 'string' },
  price: { type: 'number', minimum: 0 },
  deluxePrice: { type: 'number', minimum: 0 },
  image: { type: 'string' },
  alternateImages: arrayOf(alternateImage),
  createdAt: timestamp,
  updatedAt: timestamp,
  deletedAt: { type: 'null' },
};
export const product = strict(productFields);

export const review = strict({
  _id: { type: 'string' },
  message: { type: 'string' },
  author: { type: 'string' },
  product: id,
  likesCount: { type: 'integer', minimum: 0 },
  likedBy: arrayOf({ type: 'string' }),
  liked: { type: 'boolean' },
});

export const basketItem = strict({
  id,
  ProductId: id,
  // Returned as a string here but as a number inside GET /rest/basket: accepted either way.
  BasketId: { type: ['string', 'integer'] },
  quantity: { type: 'integer', minimum: 1 },
  createdAt: timestamp,
  updatedAt: timestamp,
});

export const basket = strict({
  id,
  coupon: { type: ['string', 'null'] },
  UserId: id,
  createdAt: timestamp,
  updatedAt: timestamp,
  Products: arrayOf(
    strict({
      ...productFields,
      BasketItem: strict({
        id, ProductId: id, BasketId: id, quantity: { type: 'integer', minimum: 1 }, createdAt: timestamp, updatedAt: timestamp,
      }),
    }),
  ),
});

const nonEmpty = { type: 'string', minLength: 1 };
export const address = strict({
  id,
  UserId: id,
  fullName: nonEmpty,
  mobileNum: { type: 'integer' },
  zipCode: nonEmpty,
  streetAddress: nonEmpty,
  city: nonEmpty,
  state: { type: ['string', 'null'] },
  country: nonEmpty,
  createdAt: timestamp,
  updatedAt: timestamp,
});

export const delivery = strict({
  id, name: nonEmpty, price: { type: 'number', minimum: 0 }, eta: { type: 'integer', minimum: 0 }, icon: { type: 'string' },
});

export const securityQuestion = strict({ id, question: nonEmpty, createdAt: timestamp, updatedAt: timestamp });

export const applicationVersion = strict({ version: { type: 'string', pattern: '^\\d+\\.\\d+\\.\\d+' } });

/** 400 from model validation, e.g. a duplicate email. */
export const validationError = strict({
  message: { type: 'string' },
  errors: arrayOf(strict({ field: { type: 'string' }, message: { type: 'string' } })),
});

export const notFound = strict({ message: { const: 'Not Found' }, errors: { type: 'array' } });

/** JSON error body returned for an invalid token. */
export const errorStatus = strict({ status: { const: 'error' }, message: { type: 'string' } });

/** 400 returned when a customer asks for someone else's record. */
export const errorData = strict({ status: { const: 'error' }, data: { type: 'string' } });

/** 401 from the token middleware when no Authorization header is sent (JSON when the client accepts JSON). */
export const authError = strict({
  error: {
    type: 'object',
    required: ['message', 'name', 'status'],
    properties: { message: { type: 'string' }, name: { const: 'UnauthorizedError' }, status: { const: 401 } },
  },
});
