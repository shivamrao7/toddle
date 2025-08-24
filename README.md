# Social Media Backend API

A complete, production-ready social media backend built with Node.js, Express.js, and PostgreSQL. Features JWT authentication, user relationships, post management, likes, comments, and scheduled posts.

## 🚀 Features

### Core Features
- **User Authentication**: JWT-based registration and login
- **User Management**: Search users, follow/unfollow, profile management
- **Posts**: Create, read, update, delete posts with media support
- **Feed**: Personalized feed with posts from followed users
- **Likes**: Like/unlike posts with toggle functionality
- **Comments**: Full CRUD operations on comments
- **Search**: Search users by name and posts by content

### Bonus Features
- **Scheduled Posts**: Schedule posts for future publishing
- **Soft Deletes**: Posts and comments are soft-deleted
- **Pagination**: All list endpoints support pagination
- **Input Validation**: Comprehensive request validation
- **Error Handling**: Proper error responses and logging

## 🛠️ Tech Stack

- **Runtime**: Node.js
- **Framework**: Express.js
- **Database**: PostgreSQL
- **Authentication**: JWT (JSON Web Tokens)
- **Validation**: Joi
- **Security**: Helmet, CORS
- **Logging**: Custom logger utility

## 📋 Prerequisites

- Node.js (v14 or higher)
- PostgreSQL (v12 or higher)
- npm or yarn

## 🚀 Quick Start

### 1. Clone the Repository
```bash
git clone <repository-url>
cd social-media-backend
```

### 2. Install Dependencies
```bash
npm install
```

### 3. Environment Setup
Create a `.env` file in the root directory:
```env
# Database Configuration
DB_HOST=localhost
DB_PORT=5432
DB_NAME=social_media_db
DB_USER=your_username
DB_PASSWORD=your_password

# JWT Configuration
JWT_SECRET=your_jwt_secret_key_here
JWT_EXPIRES_IN=24h

# Server Configuration
PORT=3000
NODE_ENV=development
LOG_LEVEL=verbose
```

### 4. Database Setup
```bash
# Create database
createdb social_media_db

# Run schema
psql -d social_media_db -f sql/schema.sql

# Or use the setup script
npm run setup:db
```

### 5. Start the Server
```bash
# Development mode
npm run dev

# Production mode
npm start
```

The server will start on `http://localhost:3000`

## 📚 API Documentation

### Authentication Endpoints

#### Register User
```http
POST /api/auth/register
Content-Type: application/json

{
  "username": "john_doe",
  "email": "john@example.com",
  "password": "password123",
  "full_name": "John Doe"
}
```

#### Login User
```http
POST /api/auth/login
Content-Type: application/json

{
  "username": "john_doe",
  "password": "password123"
}
```

#### Get Profile
```http
GET /api/auth/profile
Authorization: Bearer <jwt_token>
```

### User Management Endpoints

#### Search Users
```http
GET /api/users/search?search=john&limit=20&offset=0
Authorization: Bearer <jwt_token>
```

#### Follow/Unfollow User
```http
POST /api/users/:id/follow
Authorization: Bearer <jwt_token>
```

#### Get User Profile
```http
GET /api/users/:id
Authorization: Bearer <jwt_token>
```

#### Get Followers
```http
GET /api/users/:id/followers?limit=20&offset=0
Authorization: Bearer <jwt_token>
```

#### Get Following
```http
GET /api/users/:id/following?limit=20&offset=0
Authorization: Bearer <jwt_token>
```

#### Update Profile
```http
PUT /api/users/profile
Authorization: Bearer <jwt_token>
Content-Type: application/json

{
  "full_name": "John Smith"
}
```

### Posts Endpoints

#### Create Post
```http
POST /api/posts
Authorization: Bearer <jwt_token>
Content-Type: application/json

{
  "content": "Hello world!",
  "media_url": "https://example.com/image.jpg",
  "comments_enabled": true
}
```

#### Create Scheduled Post
```http
POST /api/posts/scheduled
Authorization: Bearer <jwt_token>
Content-Type: application/json

{
  "content": "Scheduled post content",
  "scheduled_at": "2024-01-01T12:00:00Z"
}
```

#### Get Feed
```http
GET /api/posts/feed?page=1&limit=20
Authorization: Bearer <jwt_token>
```

#### Get Single Post
```http
GET /api/posts/:post_id
Authorization: Bearer <jwt_token>
```

#### Update Post
```http
PUT /api/posts/:post_id
Authorization: Bearer <jwt_token>
Content-Type: application/json

{
  "content": "Updated content",
  "comments_enabled": false
}
```

#### Delete Post
```http
DELETE /api/posts/:post_id
Authorization: Bearer <jwt_token>
```

#### Search Posts
```http
GET /api/posts/search?q=hello&page=1&limit=20
```

### Likes Endpoints

#### Like/Unlike Post
```http
POST /api/likes/:id
Authorization: Bearer <jwt_token>
```

#### Get Post Likes
```http
GET /api/likes/:id?limit=20&offset=0
Authorization: Bearer <jwt_token>
```

#### Get My Liked Posts
```http
GET /api/likes/my?limit=20&offset=0
Authorization: Bearer <jwt_token>
```

### Comments Endpoints

#### Add Comment
```http
POST /api/comments/:id
Authorization: Bearer <jwt_token>
Content-Type: application/json

{
  "content": "Great post!"
}
```

#### Update Comment
```http
PUT /api/comments/:id
Authorization: Bearer <jwt_token>
Content-Type: application/json

{
  "content": "Updated comment"
}
```

#### Delete Comment
```http
DELETE /api/comments/:id
Authorization: Bearer <jwt_token>
```

#### Get Post Comments
```http
GET /api/comments/:id?limit=20&offset=0
Authorization: Bearer <jwt_token>
```

## 🗄️ Database Schema

### Tables
- **users**: User accounts and profiles
- **posts**: User posts with content and media
- **follows**: User relationships (followers/following)
- **likes**: Post likes by users
- **comments**: Post comments by users

### Key Features
- Soft deletes for posts and comments
- Automatic timestamp updates
- Proper foreign key constraints
- Indexes for performance optimization

## 🔧 Configuration

### Environment Variables
- `DB_HOST`: PostgreSQL host
- `DB_PORT`: PostgreSQL port
- `DB_NAME`: Database name
- `DB_USER`: Database username
- `DB_PASSWORD`: Database password
- `JWT_SECRET`: JWT signing secret
- `JWT_EXPIRES_IN`: JWT expiration time
- `PORT`: Server port
- `NODE_ENV`: Environment (development/production)
- `LOG_LEVEL`: Logging level (verbose/critical)

### Logging Levels
- `verbose`: Detailed logging for development
- `critical`: Only critical errors for production

## 🚀 Deployment

### Heroku Deployment
1. Create a Heroku app
2. Add PostgreSQL addon
3. Set environment variables
4. Deploy using Git

```bash
heroku create your-app-name
heroku addons:create heroku-postgresql:hobby-dev
heroku config:set JWT_SECRET=your_secret
git push heroku main
```

### Render Deployment
1. Connect your GitHub repository
2. Set environment variables
3. Deploy automatically

### Docker Deployment
```dockerfile
FROM node:16-alpine
WORKDIR /app
COPY package*.json ./
RUN npm ci --only=production
COPY . .
EXPOSE 3000
CMD ["npm", "start"]
```

## 🧪 Testing

### Manual Testing
Use the provided Postman collection in `docs/api-collection.json`

### Health Check
```http
GET /health
```

## 📝 Development Guide

### Project Structure
```
src/
├── controllers/     # Request handlers
├── models/         # Database operations
├── routes/         # Route definitions
├── middleware/     # Custom middleware
├── utils/          # Utilities and helpers
└── app.js          # Main application file
```

### Adding New Features
1. Create model functions in `src/models/`
2. Create controller functions in `src/controllers/`
3. Add routes in `src/routes/`
4. Update validation schemas if needed
5. Test thoroughly

### Code Style
- Use ES6+ features
- Follow consistent naming conventions
- Add proper error handling
- Include JSDoc comments
- Use async/await for database operations

## 🔒 Security Features

- JWT authentication
- Password hashing with bcrypt
- Input validation and sanitization
- CORS protection
- Helmet security headers
- SQL injection prevention
- Rate limiting (can be added)

## 📊 Performance Optimizations

- Database indexes on frequently queried columns
- Connection pooling
- Efficient queries with proper joins
- Pagination for large datasets
- Soft deletes to maintain referential integrity

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## 📄 License

This project is licensed under the MIT License.

## 🆘 Support

For support and questions:
- Create an issue in the repository
- Check the API documentation
- Review the development guide

---

**Note**: This is a production-ready backend with all the required features implemented. The code follows best practices and includes comprehensive error handling, validation, and security measures.
