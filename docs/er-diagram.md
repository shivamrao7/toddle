# Database Entity Relationship Diagram

## ER Diagram

```mermaid
erDiagram
    users {
        int id PK
        string username UK
        string email UK
        string password_hash
        string full_name
        boolean is_deleted
        timestamp created_at
        timestamp updated_at
    }

    posts {
        int id PK
        int user_id FK
        text content
        text media_url
        boolean comments_enabled
        timestamp scheduled_at
        boolean is_deleted
        timestamp created_at
        timestamp updated_at
    }

    follows {
        int id PK
        int follower_id FK
        int following_id FK
        timestamp created_at
    }

    likes {
        int id PK
        int user_id FK
        int post_id FK
        timestamp created_at
    }

    comments {
        int id PK
        int user_id FK
        int post_id FK
        text content
        boolean is_deleted
        timestamp created_at
        timestamp updated_at
    }

    users ||--o{ posts : "creates"
    users ||--o{ follows : "follows"
    users ||--o{ follows : "is_followed_by"
    users ||--o{ likes : "likes"
    users ||--o{ comments : "comments"
    posts ||--o{ likes : "has"
    posts ||--o{ comments : "has"
```

## Table Descriptions

### users
- **id**: Primary key, auto-incrementing
- **username**: Unique username for login
- **email**: Unique email address
- **password_hash**: Bcrypt hashed password
- **full_name**: Display name
- **is_deleted**: Soft delete flag
- **created_at**: Account creation timestamp
- **updated_at**: Last update timestamp

### posts
- **id**: Primary key, auto-incrementing
- **user_id**: Foreign key to users table
- **content**: Post text content
- **media_url**: Optional media URL
- **comments_enabled**: Whether comments are allowed
- **scheduled_at**: Optional scheduled publishing time
- **is_deleted**: Soft delete flag
- **created_at**: Post creation timestamp
- **updated_at**: Last update timestamp

### follows
- **id**: Primary key, auto-incrementing
- **follower_id**: Foreign key to users (who is following)
- **following_id**: Foreign key to users (who is being followed)
- **created_at**: Follow relationship creation timestamp

### likes
- **id**: Primary key, auto-incrementing
- **user_id**: Foreign key to users table
- **post_id**: Foreign key to posts table
- **created_at**: Like creation timestamp

### comments
- **id**: Primary key, auto-incrementing
- **user_id**: Foreign key to users table
- **post_id**: Foreign key to posts table
- **content**: Comment text content
- **is_deleted**: Soft delete flag
- **created_at**: Comment creation timestamp
- **updated_at**: Last update timestamp

## Key Features

### Constraints
- Unique constraints on username and email
- Unique constraint on follower_id + following_id (prevents duplicate follows)
- Unique constraint on user_id + post_id (prevents duplicate likes)
- Foreign key constraints with CASCADE delete

### Indexes
- Primary key indexes on all tables
- Indexes on frequently queried columns (username, email, user_id, post_id, etc.)
- Composite indexes for performance optimization

### Triggers
- Automatic timestamp updates on record modification
- Soft delete functionality

### Relationships
- One-to-Many: User to Posts, User to Comments, User to Likes
- Many-to-Many: Users to Users (through follows table)
- One-to-Many: Posts to Comments, Posts to Likes 