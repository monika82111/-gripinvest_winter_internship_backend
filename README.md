# GRIP Invest - Investment Management Platform

A comprehensive investment management platform built with Node.js, React, and MySQL, featuring AI-powered recommendations, portfolio tracking, and transaction monitoring.

## 🚀 Features

- **User Authentication & Authorization** - Secure JWT-based authentication with role-based access
- **Investment Products Management** - Support for Bonds, Fixed Deposits, Mutual Funds, ETFs
- **Portfolio Tracking** - Real-time portfolio monitoring with risk distribution analysis
- **AI-Powered Recommendations** - Personalized investment suggestions based on risk appetite
- **Transaction Logging** - Comprehensive audit trail for all monetary transactions
- **Admin Dashboard** - Complete administrative control over products and users
- **Health Monitoring** - Built-in health checks and monitoring endpoints
- **Docker Support** - Full containerization with docker-compose for easy deployment

## 🏗️ Architecture

```
┌─────────────────┐    ┌─────────────────┐    ┌─────────────────┐
│   Frontend      │    │   Backend       │    │   Database      │
│   (React)       │◄──►│   (Node.js)     │◄──►│   (MySQL)       │
│   Port: 3000    │    │   Port: 5000    │    │   Port: 3307    │
└─────────────────┘    └─────────────────┘    └─────────────────┘
```

## 📋 Prerequisites

- Docker & Docker Compose
- Node.js 20+ (for local development)
- MySQL 8.0+ (for local development)

## 🐳 Quick Start with Docker

### 1. Clone the Repository

```bash
git clone <repository-url>
cd GRIP_INVEST
```

### 2. Start All Services

```bash
docker-compose up --build
```

This will start:

- **Backend API** on `http://localhost:5000`
- **Frontend** on `http://localhost:3000`
- **MySQL Database** on `localhost:3307`
- **Redis** (optional) on `localhost:6379`

### 3. Verify Installation

```bash
# Check backend health
curl http://localhost:5000/api/health

# Check frontend
curl http://localhost:3000/health
```

### 4. Access the Application

- **Frontend**: http://localhost:3000
- **Backend API**: http://localhost:5000
- **API Documentation**: http://localhost:5000 (root endpoint)

## 🔧 Local Development Setup

### Backend Setup

```bash
cd backend
npm install
npm start
```

### Frontend Setup

```bash
cd frontend
npm install
npm start
```

### Database Setup

```bash
# Create database
mysql -u root -p
CREATE DATABASE gripinvest;

# Run migrations
mysql -u root -p gripinvest < backend/seed.sql
mysql -u root -p gripinvest < backend/migration.sql
```

## 📊 Database Schema

### Core Tables

- **users** - User accounts with balance and risk appetite
- **investment_products** - Available investment options
- **investments** - User investment records
- **transaction_logs** - Audit trail for all transactions
- **password_resets** - OTP-based password reset

### Sample Data

The database is automatically seeded with:

- Admin user: `admin@example.com` / `admin123`
- Demo users with different risk profiles
- Sample investment products (Bonds, FDs, Mutual Funds, ETFs)

## 🔐 Authentication

### Default Credentials

- **Admin**: `admin@example.com` / `admin123`
- **User**: `m2802sharma567@gmail.com` / `Monika@2003`

### JWT Configuration

- Secret: `supersecret_jwt_key_for_production`
- Expiry: 24 hours
- Algorithm: HS256

## 📡 API Endpoints

### Authentication

- `POST /api/auth/register` - User registration
- `POST /api/auth/login` - User login
- `POST /api/auth/forgot-password` - Password reset request
- `POST /api/auth/reset-password` - Password reset confirmation

### Products

- `GET /api/products` - List all investment products
- `GET /api/products/recommendations` - Get AI recommendations
- `POST /api/products` - Create new product (Admin only)
- `PUT /api/products/:id` - Update product (Admin only)
- `DELETE /api/products/:id` - Delete product (Admin only)

### Investments

- `POST /api/investments` - Make new investment
- `GET /api/investments/portfolio/:userId` - Get user portfolio

### Admin

- `GET /api/admin/users` - List all users
- `GET /api/admin/investments` - Monitor all investments
- `GET /api/admin/products` - Manage products

### Health & Monitoring

- `GET /api/health` - Comprehensive health check
- `GET /api/ready` - Readiness probe
- `GET /api/live` - Liveness probe

## 🏥 Health Monitoring

### Health Check Endpoints

```bash
# Comprehensive health check
curl http://localhost:5000/api/health

# Readiness probe (for Kubernetes)
curl http://localhost:5000/api/ready

# Liveness probe (for Kubernetes)
curl http://localhost:5000/api/live
```

### Health Check Response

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
        "investment_products": 4,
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

## 📝 Logging

### Log Files

- **Location**: `backend/logs/`
- **Format**: JSON structured logs
- **Rotation**: Daily log files
- **Levels**: info, warn, error

### View Logs

```bash
# Docker logs
docker-compose logs -f backend

# Local development
tail -f backend/logs/app-$(date +%Y-%m-%d).log
```

### Log Structure

```json
{
  "timestamp": "2024-01-15T10:30:00.000Z",
  "level": "info",
  "message": "Request completed",
  "method": "POST",
  "url": "/api/investments",
  "statusCode": 201,
  "duration": "150ms",
  "userId": "user-123"
}
```

## 🧪 Testing

### Postman Collection

Import the provided Postman collection for API testing:

- **File**: `postman/GRIP_Invest_API.postman_collection.json`
- **Environment**: `postman/GRIP_Invest_Environment.postman_environment.json`

### Manual Testing

```bash
# Test user registration
curl -X POST http://localhost:5000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"first_name":"Test","last_name":"User","email":"test@example.com","password":"password123"}'

# Test investment
curl -X POST http://localhost:5000/api/investments \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -d '{"product_id":"prod-1","amount":10000}'
```

## 🔧 Configuration

### Environment Variables

```bash
# Database
DB_HOST=db
DB_USER=root
DB_PASSWORD=root
DB_NAME=gripinvest
DB_PORT=3306

# JWT
JWT_SECRET=supersecret_jwt_key_for_production

# Application
NODE_ENV=production
LOG_LEVEL=info
ADMIN_EMAIL=admin@example.com

# Frontend
REACT_APP_API_URL=http://localhost:5000
REACT_APP_ENV=production
```

## 🚀 Deployment

### Production Deployment

```bash
# Build and start in production mode
docker-compose -f docker-compose.yml up --build -d

# Check service status
docker-compose ps

# View logs
docker-compose logs -f
```

### Scaling

```bash
# Scale backend services
docker-compose up --scale backend=3

# Scale with load balancer (nginx)
docker-compose -f docker-compose.prod.yml up
```

## 🛠️ Development Commands

### Backend

```bash
cd backend
npm install          # Install dependencies
npm start           # Start development server
npm run dev         # Start with nodemon
npm test            # Run tests
```

### Frontend

```bash
cd frontend
npm install          # Install dependencies
npm start           # Start development server
npm run build       # Build for production
npm test            # Run tests
```

### Database

```bash
# Connect to database
mysql -h localhost -P 3307 -u root -p gripinvest

# Backup database
mysqldump -h localhost -P 3307 -u root -p gripinvest > backup.sql

# Restore database
mysql -h localhost -P 3307 -u root -p gripinvest < backup.sql
```

## 📊 Monitoring & Analytics

### Key Metrics

- **Response Time**: Average API response time
- **Error Rate**: Percentage of failed requests
- **Active Users**: Number of concurrent users
- **Investment Volume**: Total investment amounts
- **Portfolio Performance**: Risk distribution analysis

### Monitoring Tools

- **Health Checks**: Built-in health monitoring
- **Transaction Logs**: Comprehensive audit trail
- **Error Tracking**: Structured error logging
- **Performance Metrics**: Response time tracking

## 🔒 Security Features

- **JWT Authentication**: Secure token-based authentication
- **Password Hashing**: bcrypt with salt rounds
- **Input Validation**: Request validation and sanitization
- **CORS Configuration**: Cross-origin request handling
- **SQL Injection Protection**: Parameterized queries
- **Rate Limiting**: Request rate limiting (configurable)

## 🤖 AI Features

### Investment Recommendations

- **Risk-Based Filtering**: Products filtered by user risk appetite
- **Portfolio Analysis**: Current portfolio risk distribution
- **Personalized Suggestions**: AI-powered product recommendations

### Future AI Enhancements

- **Market Analysis**: Real-time market data integration
- **Predictive Analytics**: Investment performance predictions
- **Chatbot Support**: AI-powered customer support
- **Fraud Detection**: Anomaly detection in transactions

## 🐛 Troubleshooting

### Common Issues

#### Database Connection Failed

```bash
# Check database status
docker-compose ps db

# View database logs
docker-compose logs db

# Restart database
docker-compose restart db
```

#### Frontend Not Loading

```bash
# Check frontend logs
docker-compose logs frontend

# Rebuild frontend
docker-compose up --build frontend
```

#### Backend Health Check Failing

```bash
# Check backend logs
docker-compose logs backend

# Test database connection
docker-compose exec backend node -e "require('./models/db').query('SELECT 1')"
```

### Performance Issues

```bash
# Check resource usage
docker stats

# View detailed logs
docker-compose logs --tail=100 backend

# Monitor database performance
docker-compose exec db mysqladmin -u root -p status
```

## 📚 API Documentation

### Authentication Flow

1. **Register/Login** → Get JWT token
2. **Include token** in Authorization header
3. **Access protected endpoints**

### Investment Flow

1. **Browse products** → Get available investments
2. **Get recommendations** → AI-powered suggestions
3. **Make investment** → Deduct from balance
4. **Track portfolio** → Monitor performance

### Admin Flow

1. **Admin login** → Get admin privileges
2. **Manage products** → Create/update/delete
3. **Monitor users** → View user activities
4. **View analytics** → System performance

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests
5. Submit a pull request

## 📄 License

This project is licensed under the MIT License - see the LICENSE file for details.

## 📞 Support

For support and questions:

- **Email**: support@gripinvest.com
- **Documentation**: [API Docs](http://localhost:5000)
- **Issues**: GitHub Issues

---

**Built with ❤️ for GRIP Internship Program**
