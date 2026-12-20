# API endpoint inventory (D5.1)

URG Web Store (OWASP Juice Shop v20.5.0). The endpoints were mapped from the web store's front-end routes and from a DevTools capture of registration, login, search, basket and address journeys (Security answers, Quantitys and application-configuration came from that capture). Keep the HAR file and screenshots as evidence. The example responses come from a Newman run of `api-tests/postman/URG-Web-Store.postman_collection.json` against a local instance, trimmed for length (lists show the first item; long strings such as tokens are cut).

`{{variables}}` are Postman environment variables set by earlier requests.

| # | Name | Method | Path | Auth sent | Status | Area |
|---|---|---|---|---|---|---|
| 1 | Get application version | `GET` | `/rest/admin/application-version` | None | 200 | Health and reference data |
| 2 | Get application configuration | `GET` | `/rest/admin/application-configuration` | None | 200 | Health and reference data |
| 3 | List security questions | `GET` | `/api/SecurityQuestions` | None | 200 | Health and reference data |
| 4 | Register a new customer | `POST` | `/api/Users` | None | 201 | Registration and login |
| 5 | Save security answer | `POST` | `/api/SecurityAnswers` | None | 201 | Registration and login |
| 6 | Log in | `POST` | `/rest/user/login` | None | 200 | Registration and login |
| 7 | Who am I | `GET` | `/rest/user/whoami` | Token cookie | 200 | Registration and login |
| 8 | List all products | `GET` | `/api/Products` | Bearer token | 200 | Products |
| 9 | Search products | `GET` | `/rest/products/search?q={{searchTerm}}` | None | 200 | Products |
| 10 | Get one product | `GET` | `/api/Products/{{productId}}` | Bearer token | 200 | Products |
| 11 | Get product reviews | `GET` | `/rest/products/{{productId}}/reviews` | None | 200 | Products |
| 12 | Add item to basket | `POST` | `/api/BasketItems` | Bearer token | 200 | Basket |
| 13 | List stock quantities | `GET` | `/api/Quantitys` | Bearer token | 200 | Basket |
| 14 | View basket | `GET` | `/rest/basket/{{basketId}}` | Bearer token | 200 | Basket |
| 15 | Change item quantity | `PUT` | `/api/BasketItems/{{basketItemId}}` | Bearer token | 200 | Basket |
| 16 | Remove item from basket | `DELETE` | `/api/BasketItems/{{basketItemId}}` | Bearer token | 200 | Basket |
| 17 | Create address | `POST` | `/api/Addresss` | Bearer token | 201 | Addresses and delivery |
| 18 | List my addresses | `GET` | `/api/Addresss` | Bearer token | 200 | Addresses and delivery |
| 19 | Get one address | `GET` | `/api/Addresss/{{addressId}}` | Bearer token | 200 | Addresses and delivery |
| 20 | List delivery methods | `GET` | `/api/Deliverys` | Bearer token | 200 | Addresses and delivery |

**Authentication:** "Auth sent" is what the collection sends, not proof the endpoint requires it; whether each endpoint rejects requests without a valid token is covered by the authorization tests. Log in with `POST /rest/user/login`. The response holds a JWT in `authentication.token`. Send it as `Authorization: Bearer <token>`. `/rest/user/whoami` reads it from a `token` cookie instead.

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

### 2. Get application configuration

- **Request:** `GET /rest/admin/application-configuration`
- **Authentication:** None
- **Expected status:** 200

Example response (trimmed):

```json
{
  "config": {
    "server": {
      "port": 3000,
      "basePath": "",
      "baseUrl": "http://localhost:3000"
    },
    "application": {
      "domain": "juice-sh.op",
      "name": "OWASP Juice Shop",
      "logo": "JuiceShop_Logo.png",
      "favicon": "favicon_js.ico",
      "theme": "bluegrey-lightgreen",
      "showVersionNumber": true,
      "showGitHubLinks": true,
      "localBackupEnabled": true,
      "...": "13 more fields"
    },
    "challenges": {
      "showSolvedNotifications": true,
      "showHints": true,
      "showMitigations": true,
      "codingChallengesEnabled": "solved",
      "restrictToTutorialsFirst": false,
      "overwriteUrlForProductTamperingChallenge": "https://owasp.slack.com",
      "overwriteUrlForCsrfChallenge": "http://htmledit.squarefree.com",
      "xssBonusPayload": "<iframe width=\"100%\"...(trimmed)",
      "...": "3 more fields"
    },
    "hackingInstructor": {
      "isEnabled": true,
      "avatarImage": "JuicyBot.png",
      "hintPlaybackSpeed": "normal"
    },
    "products": [
      {
        "name": "Apple Juice (1000ml)",
        "price": 1.99,
        "deluxePrice": 0.99,
        "limitPerUser": 5,
        "description": "The all-time classic.",
        "image": "apple_juice.jpg",
        "alternateImages": [
          {
            "file": "apple_juice-1x.avif",
            "format": "image/avif",
            "density": "1x"
          },
          "... 2 more"
        ],
        "reviews": [
          {
            "text": "One of my favorites!",
            "author": "admin"
          },
          "... 1 more"
        ]
      },
      "... 55 more"
    ],
    "memories": [
      {
        "image": "magn(et)ificent!-1571814229653.jpg",
        "caption": "Magn(et)ificent!",
        "user": "bjoernGoogle"
      },
      "... 8 more"
    ],
    "ctf": {
      "showFlagsInNotifications": false,
      "showCountryDetailsInNotifications": "none",
      "countryMapping": null,
      "systemWideNotifications": {
        "url": null,
        "pollFrequencySeconds": null
      }
    }
  }
}
```

### 3. List security questions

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
      "createdAt": "2026-12-20T15:34:48.441Z",
      "updatedAt": "2026-12-20T15:34:48.441Z"
    },
    "... 13 more"
  ]
}
```

### 4. Register a new customer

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
    "id": 217,
    "email": "postman.1797781121147@urg.test",
    "...": "3 more fields"
  }
}
```

### 5. Save security answer

- **Request:** `POST /api/SecurityAnswers`
- **Authentication:** None
- **Expected status:** 201

Request body:

```json
{
  "UserId": "{{userId}}",
  "answer": "Durban",
  "SecurityQuestionId": "{{securityQuestionId}}"
}
```

Example response (trimmed):

```json
{
  "status": "success",
  "data": {
    "id": 24,
    "UserId": 217,
    "answer": "160bb2c80549e171b9ca...(trimmed)",
    "SecurityQuestionId": 1,
    "updatedAt": "2026-12-20T15:38:41.202Z",
    "createdAt": "2026-12-20T15:38:41.202Z"
  }
}
```

### 6. Log in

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
    "bid": 135,
    "umail": "postman.1797781121147@urg.test"
  }
}
```

### 7. Who am I

- **Request:** `GET /rest/user/whoami`
- **Authentication:** Token cookie
- **Expected status:** 200

Example response (trimmed):

```json
{
  "user": {
    "id": 217,
    "email": "postman.1797781121147@urg.test",
    "lastLoginIp": "0.0.0.0",
    "profileImage": "/assets/public/images/uploads/default.svg"
  }
}
```

### 8. List all products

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
      "createdAt": "2026-12-20T15:34:48.940Z",
      "...": "2 more fields"
    },
    "... 45 more"
  ]
}
```

### 9. Search products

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
      "createdAt": "2026-12-20 15:34:48.940 +00:00",
      "...": "2 more fields"
    },
    "... 2 more"
  ]
}
```

### 10. Get one product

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
    "createdAt": "2026-12-20T15:34:48.940Z",
    "...": "2 more fields"
  }
}
```

### 11. Get product reviews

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
      "_id": "idYKoZNsPT8TTKcxC",
      "liked": true
    },
    "... 1 more"
  ]
}
```

### 12. Add item to basket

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
    "id": 31,
    "ProductId": "1",
    "BasketId": "135",
    "quantity": 1,
    "updatedAt": "2026-12-20T15:38:41.430Z",
    "createdAt": "2026-12-20T15:38:41.430Z"
  }
}
```

### 13. List stock quantities

- **Request:** `GET /api/Quantitys`
- **Authentication:** Bearer token
- **Expected status:** 200

Example response (trimmed):

```json
{
  "status": "success",
  "data": [
    {
      "ProductId": 1,
      "id": 1,
      "quantity": 35,
      "limitPerUser": 5,
      "createdAt": "2026-12-20T15:34:49.125Z",
      "updatedAt": "2026-12-20T15:34:49.125Z"
    },
    "... 55 more"
  ]
}
```

### 14. View basket

- **Request:** `GET /rest/basket/{{basketId}}`
- **Authentication:** Bearer token
- **Expected status:** 200

Example response (trimmed):

```json
{
  "status": "success",
  "data": {
    "id": 135,
    "coupon": null,
    "UserId": 217,
    "createdAt": "2026-12-20T15:38:41.246Z",
    "updatedAt": "2026-12-20T15:38:41.246Z",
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
        "createdAt": "2026-12-20T15:34:48.940Z",
        "...": "3 more fields"
      }
    ]
  }
}
```

### 15. Change item quantity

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
    "BasketId": 135,
    "id": 31,
    "quantity": 3,
    "createdAt": "2026-12-20T15:38:41.430Z",
    "updatedAt": "2026-12-20T15:38:41.541Z"
  }
}
```

### 16. Remove item from basket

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

### 17. Create address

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
    "id": 29,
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

### 18. List my addresses

- **Request:** `GET /api/Addresss`
- **Authentication:** Bearer token
- **Expected status:** 200

Example response (trimmed):

```json
{
  "status": "success",
  "data": [
    {
      "UserId": 217,
      "id": 29,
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

### 19. Get one address

- **Request:** `GET /api/Addresss/{{addressId}}`
- **Authentication:** Bearer token
- **Expected status:** 200

Example response (trimmed):

```json
{
  "status": "success",
  "data": {
    "UserId": 217,
    "id": 29,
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

### 20. List delivery methods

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

## Code-based tests
Negative, boundary, schema, authentication and authorization tests for these endpoints are in `api-tests/tests/` (Playwright). Their latest results are in `api-tests/docs/api-test-results.md`.

