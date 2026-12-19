# API endpoint inventory (D5.1)

URG Web Store (OWASP Juice Shop v20.5.0). The endpoints were mapped from the routes the web store's front end calls; confirm each one in browser DevTools (Network tab) or a HAR capture and keep the capture as evidence. The example responses come from a Newman run of `api-tests/postman/URG-Web-Store.postman_collection.json` against a local instance, trimmed for length (lists show the first item; long strings such as tokens are cut).

`{{variables}}` are Postman environment variables set by earlier requests.

| # | Name | Method | Path | Auth sent | Status | Area |
|---|---|---|---|---|---|---|
| 1 | Get application version | `GET` | `/rest/admin/application-version` | None | 200 | Health and reference data |
| 2 | List security questions | `GET` | `/api/SecurityQuestions` | None | 200 | Health and reference data |
| 3 | Register a new customer | `POST` | `/api/Users` | None | 201 | Registration and login |
| 4 | Log in | `POST` | `/rest/user/login` | None | 200 | Registration and login |
| 5 | Who am I | `GET` | `/rest/user/whoami` | Token cookie | 200 | Registration and login |
| 6 | List all products | `GET` | `/api/Products` | Bearer token | 200 | Products |
| 7 | Search products | `GET` | `/rest/products/search?q={{searchTerm}}` | None | 200 | Products |
| 8 | Get one product | `GET` | `/api/Products/{{productId}}` | Bearer token | 200 | Products |
| 9 | Get product reviews | `GET` | `/rest/products/{{productId}}/reviews` | None | 200 | Products |
| 10 | Add item to basket | `POST` | `/api/BasketItems` | Bearer token | 200 | Basket |
| 11 | View basket | `GET` | `/rest/basket/{{basketId}}` | Bearer token | 200 | Basket |
| 12 | Change item quantity | `PUT` | `/api/BasketItems/{{basketItemId}}` | Bearer token | 200 | Basket |
| 13 | Remove item from basket | `DELETE` | `/api/BasketItems/{{basketItemId}}` | Bearer token | 200 | Basket |
| 14 | Create address | `POST` | `/api/Addresss` | Bearer token | 201 | Addresses and delivery |
| 15 | List my addresses | `GET` | `/api/Addresss` | Bearer token | 200 | Addresses and delivery |
| 16 | Get one address | `GET` | `/api/Addresss/{{addressId}}` | Bearer token | 200 | Addresses and delivery |
| 17 | List delivery methods | `GET` | `/api/Deliverys` | Bearer token | 200 | Addresses and delivery |

**Authentication:** "Auth sent" is what the collection sends, not proof the endpoint requires it. Whether each endpoint actually rejects requests without a valid token is one of your authorization tests. Log in with `POST /rest/user/login`. The response holds a JWT in `authentication.token`. Send it as `Authorization: Bearer <token>`. `/rest/user/whoami` reads it from a `token` cookie instead.

## Details

### 1. Get application version

- **Request:** `GET /rest/admin/application-version`
- **Authentication:** None
- **Expected status:** 200

Example response (trimmed):

```json
{
  "version": "20.5.0"
}
```

### 2. List security questions

- **Request:** `GET /api/SecurityQuestions`
- **Authentication:** None
- **Expected status:** 200

Example response (trimmed):

```json
{
  "status": "success",
  "data": [
    {
      "id": 1,
      "question": "Your eldest siblings middle name?",
      "createdAt": "2026-12-19T20:41:23.515Z",
      "updatedAt": "2026-12-19T20:41:23.515Z"
    },
    "... 13 more"
  ]
}
```

### 3. Register a new customer

- **Request:** `POST /api/Users`
- **Authentication:** None
- **Expected status:** 201

Request body:

```json
{
  "email": "{{email}}",
  "password": "{{password}}",
  "passwordRepeat": "{{password}}",
  "securityQuestion": {
    "id": "{{securityQuestionId}}"
  },
  "securityAnswer": "Durban"
}
```

Example response (trimmed):

```json
{
  "status": "success",
  "data": {
    "username": "",
    "role": "customer",
    "deluxeToken": "",
    "lastLoginIp": "0.0.0.0",
    "profileImage": "/assets/public/images/uploads/default.svg",
    "isActive": true,
    "id": 28,
    "email": "postman.1797712943316@urg.test",
    "...": "3 more fields"
  }
}
```

### 4. Log in

- **Request:** `POST /rest/user/login`
- **Authentication:** None
- **Expected status:** 200

Request body:

```json
{
  "email": "{{email}}",
  "password": "{{password}}"
}
```

Example response (trimmed):

```json
{
  "authentication": {
    "token": "eyJ0eXAiOiJKV1QiLCJh...(trimmed)",
    "bid": 8,
    "umail": "postman.1797712943316@urg.test"
  }
}
```

### 5. Who am I

- **Request:** `GET /rest/user/whoami`
- **Authentication:** Token cookie
- **Expected status:** 200

Example response (trimmed):

```json
{
  "user": {
    "id": 28,
    "email": "postman.1797712943316@urg.test",
    "lastLoginIp": "0.0.0.0",
    "profileImage": "/assets/public/images/uploads/default.svg"
  }
}
```

### 6. List all products

- **Request:** `GET /api/Products`
- **Authentication:** Bearer token
- **Expected status:** 200

Example response (trimmed):

```json
{
  "status": "success",
  "data": [
    {
      "id": 1,
      "name": "Apple Juice (1000ml)",
      "description": "The all-time classic.",
      "price": 1.99,
      "deluxePrice": 0.99,
      "image": "apple_juice.jpg",
      "alternateImages": [
        {
          "file": "apple_juice-1x.avif",
          "format": "image/avif",
          "density": "1x"
        },
        "... 2 more"
      ],
      "createdAt": "2026-12-19T20:41:23.867Z",
      "...": "2 more fields"
    },
    "... 45 more"
  ]
}
```

### 7. Search products

- **Request:** `GET /rest/products/search?q={{searchTerm}}`
- **Authentication:** None
- **Expected status:** 200

Example response (trimmed):

```json
{
  "status": "success",
  "data": [
    {
      "id": 1,
      "name": "Apple Juice (1000ml)",
      "description": "The all-time classic.",
      "price": 1.99,
      "deluxePrice": 0.99,
      "image": "apple_juice.jpg",
      "alternateImages": [
        {
          "file": "apple_juice-1x.avif",
          "format": "image/avif",
          "density": "1x"
        },
        "... 2 more"
      ],
      "createdAt": "2026-12-19 20:41:23.867 +00:00",
      "...": "2 more fields"
    },
    "... 2 more"
  ]
}
```

### 8. Get one product

- **Request:** `GET /api/Products/{{productId}}`
- **Authentication:** Bearer token
- **Expected status:** 200

Example response (trimmed):

```json
{
  "status": "success",
  "data": {
    "id": 1,
    "name": "Apple Juice (1000ml)",
    "description": "The all-time classic.",
    "price": 1.99,
    "deluxePrice": 0.99,
    "image": "apple_juice.jpg",
    "alternateImages": [
      {
        "file": "apple_juice-1x.avif",
        "format": "image/avif",
        "density": "1x"
      },
      "... 2 more"
    ],
    "createdAt": "2026-12-19T20:41:23.867Z",
    "...": "2 more fields"
  }
}
```

### 9. Get product reviews

- **Request:** `GET /rest/products/{{productId}}/reviews`
- **Authentication:** None
- **Expected status:** 200

Example response (trimmed):

```json
{
  "status": "success",
  "data": [
    {
      "message": "One of my favorites!",
      "author": "admin@juice-sh.op",
      "product": 1,
      "likesCount": 0,
      "likedBy": [],
      "_id": "jWv4yCDQbBcqT6knG",
      "liked": true
    },
    "... 1 more"
  ]
}
```

### 10. Add item to basket

- **Request:** `POST /api/BasketItems`
- **Authentication:** Bearer token
- **Expected status:** 200

Request body:

```json
{
  "ProductId": "{{productId}}",
  "BasketId": "{{basketId}}",
  "quantity": 1
}
```

Example response (trimmed):

```json
{
  "status": "success",
  "data": {
    "id": 11,
    "ProductId": "1",
    "BasketId": "8",
    "quantity": 1,
    "updatedAt": "2026-12-19T20:42:23.509Z",
    "createdAt": "2026-12-19T20:42:23.509Z"
  }
}
```

### 11. View basket

- **Request:** `GET /rest/basket/{{basketId}}`
- **Authentication:** Bearer token
- **Expected status:** 200

Example response (trimmed):

```json
{
  "status": "success",
  "data": {
    "id": 8,
    "coupon": null,
    "UserId": 28,
    "createdAt": "2026-12-19T20:42:23.356Z",
    "updatedAt": "2026-12-19T20:42:23.356Z",
    "Products": [
      {
        "id": 1,
        "name": "Apple Juice (1000ml)",
        "description": "The all-time classic.",
        "price": 1.99,
        "deluxePrice": 0.99,
        "image": "apple_juice.jpg",
        "alternateImages": [
          {
            "file": "apple_juice-1x.avif",
            "format": "image/avif",
            "density": "1x"
          },
          "... 2 more"
        ],
        "createdAt": "2026-12-19T20:41:23.867Z",
        "...": "3 more fields"
      }
    ]
  }
}
```

### 12. Change item quantity

- **Request:** `PUT /api/BasketItems/{{basketItemId}}`
- **Authentication:** Bearer token
- **Expected status:** 200

Request body:

```json
{
  "quantity": 3
}
```

Example response (trimmed):

```json
{
  "status": "success",
  "data": {
    "ProductId": 1,
    "BasketId": 8,
    "id": 11,
    "quantity": 3,
    "createdAt": "2026-12-19T20:42:23.509Z",
    "updatedAt": "2026-12-19T20:42:23.567Z"
  }
}
```

### 13. Remove item from basket

- **Request:** `DELETE /api/BasketItems/{{basketItemId}}`
- **Authentication:** Bearer token
- **Expected status:** 200

Example response (trimmed):

```json
{
  "status": "success",
  "data": {}
}
```

### 14. Create address

- **Request:** `POST /api/Addresss`
- **Authentication:** Bearer token
- **Expected status:** 201

Request body:

```json
{
  "fullName": "Thandi Mokoena",
  "mobileNum": 821234567,
  "zipCode": "2000",
  "streetAddress": "12 Commissioner St",
  "city": "Johannesburg",
  "state": "Gauteng",
  "country": "South Africa"
}
```

Example response (trimmed):

```json
{
  "status": "success",
  "data": {
    "id": 9,
    "fullName": "Thandi Mokoena",
    "mobileNum": 821234567,
    "zipCode": "2000",
    "streetAddress": "12 Commissioner St",
    "city": "Johannesburg",
    "state": "Gauteng",
    "country": "South Africa",
    "...": "3 more fields"
  }
}
```

### 15. List my addresses

- **Request:** `GET /api/Addresss`
- **Authentication:** Bearer token
- **Expected status:** 200

Example response (trimmed):

```json
{
  "status": "success",
  "data": [
    {
      "UserId": 28,
      "id": 9,
      "fullName": "Thandi Mokoena",
      "mobileNum": 821234567,
      "zipCode": "2000",
      "streetAddress": "12 Commissioner St",
      "city": "Johannesburg",
      "state": "Gauteng",
      "...": "3 more fields"
    }
  ]
}
```

### 16. Get one address

- **Request:** `GET /api/Addresss/{{addressId}}`
- **Authentication:** Bearer token
- **Expected status:** 200

Example response (trimmed):

```json
{
  "status": "success",
  "data": {
    "UserId": 28,
    "id": 9,
    "fullName": "Thandi Mokoena",
    "mobileNum": 821234567,
    "zipCode": "2000",
    "streetAddress": "12 Commissioner St",
    "city": "Johannesburg",
    "state": "Gauteng",
    "...": "3 more fields"
  }
}
```

### 17. List delivery methods

- **Request:** `GET /api/Deliverys`
- **Authentication:** Bearer token
- **Expected status:** 200

Example response (trimmed):

```json
{
  "status": "success",
  "data": [
    {
      "id": 1,
      "name": "One Day Delivery",
      "price": 0.99,
      "eta": 1,
      "icon": "fas fa-rocket"
    },
    "... 2 more"
  ]
}
```

## Ideas for negative and authorization tests (to add)
- Each authenticated endpoint called with no token, an expired token and a malformed token.
- `POST /api/Users` with the invalid partitions and boundaries from the WS1 workbook (email format, email length, password 4/41 characters, mismatched passwords, missing fields, unexpected fields).
- `POST /rest/user/login` with a wrong password and an unregistered email: compare status, body and timing.
- Basket and address endpoints called by **customer A** with **customer B's** IDs.
- `PUT /api/BasketItems/{id}` with quantity 0, -1, a decimal and a very large number.
- JSON Schema validation on every response.

