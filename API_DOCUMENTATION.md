# GRIP Invest API Documentation

## Base URL

```
Development: http://localhost:5000
Production: https://api.gripinvest.com
```

## Authentication

All protected endpoints require a JWT token in the Authorization header:

```
Authorization: Bearer <your-jwt-token>
```

## Response Format

All API responses follow this format:

```json
{
  "success": true,
  "data": { ... },
  "message": "Success message",
  "error": null
}
```

Error responses:

```json
{
  "success": false,
  "data": null,
  "message": "Error message",
  "error": "Detailed error information"
}
```

## Endpoints

### Health & Monitoring

#### GET /api/health

Comprehensive health check endpoint.

**Response:**

```json
{
  "status": "healthy",
  "timestamp": "2024-01-15T10:30:00.000Z",
  "uptime": 3600,
  "version": "1.0.0",
  "environment": "production",
  "services": {
    "database": {
      "status": "healthy",
      "responseTime": "5ms",
      "connection": "active",
      "tables": {
        "users": 5,
        "investment_products": 8,
        "investments": 12
      }
    },
    "memory": {
      "status": "healthy",
      "usage": {
        "rss": "45MB",
        "heapTotal": "20MB",
        "heapUsed": "15MB"
      }
    }
  },
  "responseTime": "25ms"
}
```

#### GET /api/ready

Readiness probe for Kubernetes.

#### GET /api/live

Liveness probe for Kubernetes.

### Authentication

#### POST /api/auth/register

Register a new user.

**Request Body:**

```json
{
  "first_name": "John",
  "last_name": "Doe",
  "email": "john@example.com",
  "password": "password123",
  "risk_appetite": "moderate"
}
```

**Response:**

```json
{
  "success": true,
  "data": {
    "user": {
      "id": "user-123",
      "first_name": "John",
      "last_name": "Doe",
      "email": "john@example.com",
      "risk_appetite": "moderate",
      "role": "user",
      "balance": 100000.0
    },
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
  },
  "message": "User registered successfully"
}
```

#### POST /api/auth/login

Login user.

**Request Body:**

```json
{
  "email": "john@example.com",
  "password": "password123"
}
```

**Response:**

```json
{
  "success": true,
  "data": {
    "user": {
      "id": "user-123",
      "first_name": "Monika",
      "last_name": "sharma",
      "email": "monika@gmail.com",
      "risk_appetite": "moderate",
      "role": "user",
      "balance": 100000.0
    },
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
  },
  "message": "Login successful"
}
```

#### POST /api/auth/forgot-password

Request password reset.

**Request Body:**

```json
{
  "email": "john@example.com"
}
```

#### POST /api/auth/reset-password

Reset password with OTP.

**Request Body:**

```json
{
  "email": "john@example.com",
  "otp": "123456",
  "new_password": "newpassword123"
}
```

### Products

#### GET /api/products

Get all investment products.

**Response:**

```json
{
  "success": true,
  "data": [
    {
      "id": "prod-1",
      "name": "Government Bond",
      "investment_type": "bond",
      "tenure_months": 12,
      "annual_yield": 6.5,
      "risk_level": "low",
      "min_investment": 1000.0,
      "max_investment": 50000.0,
      "description": "Safe government-backed bond",
      "created_at": "2024-01-01T00:00:00.000Z"
    }
  ]
}
```

#### GET /api/products/recommendations

Get AI-powered product recommendations.

**Headers:** `Authorization: Bearer <token>`

**Response:**

```json
{
  "success": true,
  "data": {
    "risk_appetite": "moderate",
    "products": [
      {
        "id": "prod-2",
        "name": "Balanced Mutual Fund",
        "investment_type": "mf",
        "tenure_months": 24,
        "annual_yield": 10.0,
        "risk_level": "moderate",
        "min_investment": 5000.0,
        "max_investment": 100000.0
      }
    ]
  }
}
```

#### POST /api/products

Create new investment product (Admin only).

**Headers:** `Authorization: Bearer <admin-token>`

**Request Body:**

```json
{
  "name": "Premium Bond",
  "investment_type": "bond",
  "tenure_months": 24,
  "annual_yield": 8.5,
  "risk_level": "low",
  "min_investment": 5000,
  "max_investment": 100000,
  "description": "Premium government bond"
}
```

#### PUT /api/products/:id

Update investment product (Admin only).

#### DELETE /api/products/:id

Delete investment product (Admin only).

### Investments

#### POST /api/investments

Make a new investment.

**Headers:** `Authorization: Bearer <token>`

**Request Body:**

```json
{
  "product_id": "prod-1",
  "amount": 10000
}
```

**Response:**

```json
{
  "success": true,
  "data": {
    "id": "inv-123",
    "expected_return": 650.0,
    "maturity_date": "2025-01-15"
  },
  "message": "Investment successful"
}
```

#### GET /api/investments/portfolio/:userId

Get user's investment portfolio.

**Headers:** `Authorization: Bearer <token>`

**Response:**

```json
{
  "success": true,
  "data": {
    "investments": [
      {
        "id": "inv-123",
        "name": "Government Bond",
        "amount": 10000.0,
        "status": "active",
        "expected_return": 650.0,
        "invested_at": "2024-01-15T10:30:00.000Z",
        "maturity_date": "2025-01-15"
      }
    ],
    "total_invested": 10000.0,
    "risk_distribution": [
      {
        "risk_level": "low",
        "percentage": 100.0
      }
    ]
  }
}
```

### Admin

#### GET /api/admin/users

Get all users (Admin only).

**Headers:** `Authorization: Bearer <admin-token>`

#### GET /api/admin/investments

Get all investments (Admin only).

**Headers:** `Authorization: Bearer <admin-token>`

#### GET /api/admin/analytics

Get investment analytics (Admin only).

**Headers:** `Authorization: Bearer <admin-token>`

### Logs

#### GET /api/logs/:userId

Get user's transaction logs.

**Headers:** `Authorization: Bearer <token>`

**Response:**

```json
{
  "success": true,
  "data": [
    {
      "id": 1,
      "user_id": "user-123",
      "email": "john@example.com",
      "endpoint": "/api/investments",
      "http_method": "POST",
      "status_code": 201,
      "amount": 10000.0,
      "transaction_type": "investment",
      "message": "Invested ₹10000 with expected return ₹650",
      "success": 1,
      "created_at": "2024-01-15T10:30:00.000Z"
    }
  ]
}
```

#### GET /api/logs

Get all transaction logs (Admin only).

**Headers:** `Authorization: Bearer <admin-token>`

## Error Codes

| Code | Description           |
| ---- | --------------------- |
| 200  | Success               |
| 201  | Created               |
| 400  | Bad Request           |
| 401  | Unauthorized          |
| 403  | Forbidden             |
| 404  | Not Found             |
| 409  | Conflict              |
| 422  | Validation Error      |
| 500  | Internal Server Error |
| 503  | Service Unavailable   |

## Rate Limiting

- **API Endpoints**: 10 requests per second
- **Login Endpoint**: 5 requests per minute
- **Registration**: 3 requests per minute

## Data Models

### User

```json
{
  "id": "string (UUID)",
  "first_name": "string",
  "last_name": "string",
  "email": "string (unique)",
  "password_hash": "string (bcrypt)",
  "risk_appetite": "enum (low, moderate, high)",
  "role": "enum (user, admin)",
  "balance": "decimal(12,2)",
  "status": "enum (active, suspended)",
  "created_at": "datetime",
  "updated_at": "datetime"
}
```

### Investment Product

```json
{
  "id": "string (UUID)",
  "name": "string",
  "investment_type": "enum (bond, fd, mf, etf, other)",
  "tenure_months": "integer",
  "annual_yield": "decimal(5,2)",
  "risk_level": "enum (low, moderate, high)",
  "min_investment": "decimal(12,2)",
  "max_investment": "decimal(12,2)",
  "description": "text",
  "created_at": "datetime",
  "updated_at": "datetime"
}
```

### Investment

```json
{
  "id": "string (UUID)",
  "user_id": "string (UUID)",
  "product_id": "string (UUID)",
  "amount": "decimal(12,2)",
  "invested_at": "datetime",
  "status": "enum (active, matured, cancelled)",
  "expected_return": "decimal(12,2)",
  "maturity_date": "date"
}
```

### Transaction Log

```json
{
  "id": "bigint (auto-increment)",
  "user_id": "string (UUID)",
  "email": "string",
  "endpoint": "string",
  "http_method": "enum (GET, POST, PUT, DELETE)",
  "status_code": "integer",
  "error_message": "text",
  "amount": "decimal(12,2)",
  "transaction_type": "string",
  "message": "string",
  "success": "boolean",
  "created_at": "datetime"
}
```

## Testing

### Postman Collection

Import the provided Postman collection for easy API testing:

- Collection: `postman/GRIP_Invest_API.postman_collection.json`
- Environment: `postman/GRIP_Invest_Environment.postman_environment.json`

### Example cURL Commands

#### Register User

```bash
curl -X POST http://localhost:5000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "first_name": "John",
    "last_name": "Doe",
    "email": "john@example.com",
    "password": "password123",
    "risk_appetite": "moderate"
  }'
```

#### Login

```bash
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "john@example.com",
    "password": "password123"
  }'
```

#### Make Investment

```bash
curl -X POST http://localhost:5000/api/investments \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -d '{
    "product_id": "prod-1",
    "amount": 10000
  }'
```

#### Get Portfolio

```bash
curl -X GET http://localhost:5000/api/investments/portfolio/USER_ID \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"
```

## Webhooks (Future Enhancement)

### Investment Maturity

```json
{
  "event": "investment.matured",
  "data": {
    "investment_id": "inv-123",
    "user_id": "user-123",
    "amount": 10000.0,
    "return_amount": 650.0,
    "maturity_date": "2024-01-15"
  },
  "timestamp": "2024-01-15T10:30:00.000Z"
}
```

### Payment Failed

```json
{
  "event": "payment.failed",
  "data": {
    "user_id": "user-123",
    "amount": 10000.0,
    "reason": "insufficient_balance",
    "timestamp": "2024-01-15T10:30:00.000Z"
  }
}
```

## SDKs (Future Enhancement)

### JavaScript SDK

```javascript
import { GripInvestAPI } from "@gripinvest/sdk";

const api = new GripInvestAPI({
  baseURL: "https://api.gripinvest.com",
  apiKey: "your-api-key",
});

// Login
const user = await api.auth.login("john@example.com", "password123");

// Get products
const products = await api.products.getAll();

// Make investment
const investment = await api.investments.create({
  productId: "prod-1",
  amount: 10000,
});
```

### Python SDK

```python
from gripinvest import GripInvestAPI

api = GripInvestAPI(
    base_url='https://api.gripinvest.com',
    api_key='your-api-key'
)

# Login
user = api.auth.login('john@example.com', 'password123')

# Get products
products = api.products.get_all()

# Make investment
investment = api.investments.create(
    product_id='prod-1',
    amount=10000
)
```

---

