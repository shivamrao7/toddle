# Development Guide

## 🚀 Getting Started

### Prerequisites
- Node.js (v14 or higher)
- PostgreSQL (v12 or higher)
- Git

### Local Development Setup

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd social-media-backend
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Environment configuration**
   ```bash
   cp .env.example .env
   # Edit .env with your database credentials
   ```

4. **Database setup**
   ```bash
   # Create database
   createdb social_media_db
   
   # Run schema
   psql -d social_media_db -f sql/schema.sql
   ```

5. **Start development server**
   ```bash
   npm run dev
   ```

## 📁 Project Structure

```
social-media-backend/
├── src/
│   ├── controllers/     # Request handlers
│   │   ├── auth.js      # Authentication logic
│   │   ├── users.js     # User management
│   │   ├── posts.js     # Post operations
│   │   ├── likes.js     # Like functionality
│   │   └── comments.js  # Comment operations
│   ├── models/          # Database operations
│   │   ├── user.js      # User model
│   │   ├── post.js      # Post model
│   │   ├── follow.js    # Follow relationships
│   │   ├── like.js      # Like model
│   │   └── comment.js   # Comment model
│   ├── routes/          # Route definitions
│   │   ├── auth.js      # Auth routes
│   │   ├── users.js     # User routes
│   │   ├── posts.js     # Post routes
│   │   ├── likes.js     # Like routes
│   │   └── comments.js  # Comment routes
│   ├── middleware/      # Custom middleware
│   │   └── auth.js      # JWT authentication
│   ├── utils/           # Utilities
│   │   ├── database.js  # Database connection
│   │   ├── jwt.js       # JWT utilities
│   │   ├── logger.js    # Logging utility
│   │   ├── validation.js # Input validation
│   │   └── scheduler.js # Scheduled posts
│   └── app.js           # Main application
├── sql/
│   └── schema.sql       # Database schema
├── docs/                # Documentation
├── scripts/             # Setup scripts
└── package.json         # Dependencies
```

## 🔧 Development Workflow

### Code Style Guidelines

1. **Naming Conventions**
   - Use camelCase for variables and functions
   - Use PascalCase for classes
   - Use UPPER_SNAKE_CASE for constants
   - Use kebab-case for file names

2. **Function Structure**
   ```javascript
   /**
    * Brief description of what the function does
    * @param {string} param1 - Description of parameter
    * @param {number} param2 - Description of parameter
    * @returns {Promise<Object>} Description of return value
    */
   const functionName = async (param1, param2) => {
     try {
       // Implementation
       return result;
     } catch (error) {
       logger.critical("Error description:", error);
       throw error;
     }
   };
   ```

3. **Error Handling**
   - Always use try-catch blocks for async operations
   - Log errors with appropriate log levels
   - Return meaningful error messages to clients
   - Use HTTP status codes correctly

### Adding New Features

1. **Create Model Functions**
   ```javascript
   // src/models/example.js
   const { query } = require("../utils/database");
   
   const createExample = async (data) => {
     const result = await query(
       "INSERT INTO examples (field1, field2) VALUES ($1, $2) RETURNING *",
       [data.field1, data.field2]
     );
     return result.rows[0];
   };
   
   module.exports = { createExample };
   ```

2. **Create Controller Functions**
   ```javascript
   // src/controllers/example.js
   const { createExample } = require("../models/example");
   const logger = require("../utils/logger");
   
   const create = async (req, res) => {
     try {
       const example = await createExample(req.validatedData);
       res.status(201).json({ message: "Created successfully", example });
     } catch (error) {
       logger.critical("Create example error:", error);
       res.status(500).json({ error: "Internal server error" });
     }
   };
   
   module.exports = { create };
   ```

3. **Add Routes**
   ```javascript
   // src/routes/example.js
   const express = require("express");
   const { authenticateToken } = require("../middleware/auth");
   const { validateRequest, exampleSchema } = require("../utils/validation");
   const { create } = require("../controllers/example");
   
   const router = express.Router();
   router.post("/", authenticateToken, validateRequest(exampleSchema), create);
   
   module.exports = router;
   ```

4. **Add Validation Schema**
   ```javascript
   // src/utils/validation.js
   const exampleSchema = Joi.object({
     field1: Joi.string().required(),
     field2: Joi.number().optional(),
   });
   
   module.exports = {
     // ... existing schemas
     exampleSchema,
   };
   ```

5. **Register Routes in app.js**
   ```javascript
   const exampleRoutes = require("./routes/example");
   app.use("/api/examples", exampleRoutes);
   ```

## 🧪 Testing

### Manual Testing with Postman

1. **Import Collection**
   - Import `docs/api-collection.json` into Postman
   - Set up environment variables:
     - `base_url`: `http://localhost:3000`
     - `jwt_token`: Will be auto-set after login

2. **Test Flow**
   - Register a new user
   - Login to get JWT token
   - Test all endpoints with authentication

### API Testing Checklist

- [ ] Authentication endpoints work correctly
- [ ] User registration with validation
- [ ] User login and JWT generation
- [ ] Protected routes require authentication
- [ ] CRUD operations work as expected
- [ ] Pagination works correctly
- [ ] Error handling returns proper status codes
- [ ] Input validation prevents invalid data

## 🐛 Common Issues and Solutions

### Database Connection Issues

**Problem**: Cannot connect to PostgreSQL
```bash
Error: connect ECONNREFUSED 127.0.0.1:5432
```

**Solutions**:
1. Check if PostgreSQL is running
   ```bash
   sudo service postgresql status
   # or
   brew services list | grep postgresql
   ```

2. Verify database credentials in `.env`
3. Ensure database exists
   ```bash
   createdb social_media_db
   ```

### JWT Token Issues

**Problem**: "Invalid or expired token" errors

**Solutions**:
1. Check JWT_SECRET in environment variables
2. Ensure token is being sent in Authorization header
3. Verify token format: `Bearer <token>`

### Validation Errors

**Problem**: "Validation failed" responses

**Solutions**:
1. Check request body format
2. Ensure all required fields are present
3. Verify data types match schema requirements

### Performance Issues

**Problem**: Slow database queries

**Solutions**:
1. Check if indexes are created
2. Use EXPLAIN ANALYZE for slow queries
3. Optimize database queries
4. Consider connection pooling settings

## 🔒 Security Best Practices

### Authentication
- Always validate JWT tokens
- Use secure password hashing (bcrypt)
- Implement proper session management
- Use HTTPS in production

### Input Validation
- Validate all user inputs
- Sanitize data before database operations
- Use parameterized queries to prevent SQL injection
- Implement rate limiting for sensitive endpoints

### Database Security
- Use environment variables for credentials
- Implement proper access controls
- Regular security updates
- Backup strategies

## 📊 Performance Optimization

### Database Optimization
- Create indexes on frequently queried columns
- Use efficient queries with proper joins
- Implement pagination for large datasets
- Consider query caching for read-heavy operations

### Application Optimization
- Use connection pooling
- Implement proper error handling
- Optimize JSON responses
- Consider compression middleware

## 🚀 Deployment

### Environment Variables
```bash
# Production environment variables
NODE_ENV=production
PORT=3000
DB_HOST=your-db-host
DB_PORT=5432
DB_NAME=your-db-name
DB_USER=your-db-user
DB_PASSWORD=your-db-password
JWT_SECRET=your-secure-jwt-secret
JWT_EXPIRES_IN=24h
LOG_LEVEL=critical
```

### Production Checklist
- [ ] Set NODE_ENV to production
- [ ] Configure secure database credentials
- [ ] Set strong JWT secret
- [ ] Enable HTTPS
- [ ] Configure proper logging
- [ ] Set up monitoring and alerts
- [ ] Implement backup strategies
- [ ] Configure rate limiting
- [ ] Set up error tracking

## 📝 Logging

### Log Levels
- `verbose`: Detailed logging for development
- `critical`: Only critical errors for production

### Log Format
```javascript
logger.verbose("Operation completed", { userId: 123, action: "create" });
logger.critical("Database connection failed", error);
```

## 🔄 Version Control

### Git Workflow
1. Create feature branch from main
2. Make changes with descriptive commits
3. Test thoroughly
4. Create pull request
5. Code review
6. Merge to main

### Commit Message Format
```
feat: add user search functionality
fix: resolve duplicate like issue
docs: update API documentation
refactor: improve database queries
```

## 📚 Additional Resources

- [Express.js Documentation](https://expressjs.com/)
- [PostgreSQL Documentation](https://www.postgresql.org/docs/)
- [JWT.io](https://jwt.io/)
- [Joi Validation](https://joi.dev/)

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Follow coding standards
4. Add tests if applicable
5. Update documentation
6. Submit pull request

---

**Note**: This development guide should be updated as the project evolves. Always refer to the latest documentation and best practices.
