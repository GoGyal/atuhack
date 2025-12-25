# API Contracts - Neverstare Portfolio

## Authentication API

### POST /api/auth/signup
Create new user account
```json
Request: { "email": "string", "username": "string", "password": "string", "full_name": "string?" }
Response: { "access_token": "string", "refresh_token": "string", "user": UserObject }
```

### POST /api/auth/login
User login
```json
Request: { "email": "string", "password": "string" }
Response: { "access_token": "string", "refresh_token": "string", "user": UserObject }
```

### POST /api/auth/admin/login
Admin login (requires admin role)

### POST /api/auth/init-admin
Initialize first admin (only works if no admin exists)

### GET /api/auth/me
Get current user (requires auth token)

## Blog API

### Public
- GET /api/blog/posts - List published posts
- GET /api/blog/posts/{slug} - Get single post
- GET /api/blog/tags - Get all tags
- GET /api/blog/categories - Get all categories
- GET /api/blog/posts/{post_id}/comments - Get comments

### Admin (requires admin token)
- GET /api/blog/admin/posts - All posts including drafts
- POST /api/blog/admin/posts - Create post
- PUT /api/blog/admin/posts/{id} - Update post
- DELETE /api/blog/admin/posts/{id} - Delete post

## Projects API

### Public
- GET /api/projects - All projects
- GET /api/projects/featured - Featured projects only

### Admin
- POST /api/projects/admin - Create project
- PUT /api/projects/admin/{id} - Update project
- DELETE /api/projects/admin/{id} - Delete project

## Skills API

### Public
- GET /api/skills - All skill categories

### Admin
- POST /api/skills/admin - Create category
- PUT /api/skills/admin/{id} - Update category
- DELETE /api/skills/admin/{id} - Delete category

## Contact API

### Public
- POST /api/contact - Submit contact form

### Admin
- GET /api/contact/admin - All messages
- GET /api/contact/admin/{id} - Single message (marks as read)
- PUT /api/contact/admin/{id} - Update status
- DELETE /api/contact/admin/{id} - Delete message

## Analytics API

### Public
- POST /api/analytics/track - Track page view

### Admin
- GET /api/analytics/admin/dashboard - Full analytics data
- GET /api/analytics/admin/realtime - Real-time stats

## Users API (Admin only)
- GET /api/users/admin - List all users
- PUT /api/users/admin/{id} - Update user role/status
- DELETE /api/users/admin/{id} - Delete user

---

## Mock Data Location
`/app/frontend/src/data/mock.js` - Contains mock profile data for the public portfolio display

## Frontend-Backend Integration Status
- ✅ Contact form - connected to /api/contact
- ✅ Auth system - JWT-based authentication
- ✅ Admin dashboard - All CRUD operations
- ✅ Blog editor with TipTap rich text editor
- ✅ Projects section - fetches from backend (fallback to mock)
- ✅ Skills section - fetches from backend (fallback to mock)
- ✅ Blog section - fetches from backend (fallback to mock)
- ✅ Admin init endpoint disabled for security

## Admin Credentials
- Email: atula0616@gmail.com
- Username: neverstare
- Password: A#0616@5689a

## Database Collections
- users
- blog_posts
- comments
- projects
- skills
- contacts
- page_views
