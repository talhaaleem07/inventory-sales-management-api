# 🚀 Inventory and Sales Management System

Complete backend system for managing inventory, sales, analytics with advanced user management and authentication features.

## ✨ Features

### 🔐 **Authentication & Authorization**
- JWT-based authentication
- Role-based access control (Admin & Staff)
- **NEW:** Secure logout with token blacklisting
- **NEW:** Forgot password with email reset
- **NEW:** Password reset with token validation
- Secure password hashing with bcrypt

### 👥 **User Management (NEW)**
- Complete CRUD operations for users (Admin only)
- Soft delete functionality
- User restoration capability
- Role management (Admin/Staff)
- User statistics and analytics
- Self-service account deletion

### 📦 **Product Management**
- CRUD operations for products
- SKU tracking
- Low stock alerts
- Inventory management

### 💰 **Sales Management**
- Record sales transactions
- Automatic inventory updates
- Profit calculation
- Sales history
- CSV export for reports

### 📈 **Analytics Dashboard**
- Daily and monthly sales analytics
- Top-selling products
- Low stock alerts
- Revenue and profit tracking

---

## 🆕 What's New in v2.0

### New API Endpoints (11 total):

**Authentication:**
1. `POST /api/auth/logout` - Logout and invalidate token
2. `POST /api/auth/forgot-password` - Request password reset email
3. `POST /api/auth/reset-password` - Reset password with token
4. `DELETE /api/auth/account` - Delete own account

**User Management (Admin only):**
5. `GET /api/users` - List all users
6. `GET /api/users/stats` - Get user statistics
7. `GET /api/users/:id` - Get single user details
8. `PUT /api/users/:id` - Update user information
9. `DELETE /api/users/:id` - Soft delete user
10. `POST /api/users/:id/restore` - Restore deleted user

**Total API Endpoints: 28** (was 17 in v1.0)

---

## 🛠️ Tech Stack

- **Runtime:** Node.js
- **Framework:** Express.js v5
- **Database:** MongoDB with Mongoose
- **Authentication:** JWT (jsonwebtoken)
- **Password Hashing:** bcryptjs
- **Email:** Nodemailer
- **Export:** json2csv
- **Dev Tool:** Nodemon

---

## 📋 Prerequisites

- Node.js (v14 or higher)
- MongoDB (running locally or remote)
- Gmail account or email service (for password reset)

---

## ⚡ Quick Start

### 1. Install Dependencies
```bash
npm install
```

### 2. Configure Environment
Update the `.env` file with your settings:

```env
# Server
PORT=3000

# Database
MONGO_URI=mongodb://127.0.0.1:27017/inventory_sales_db

# JWT
JWT_SECRET=your_super_secret_jwt_key
JWT_EXPIRE=7d

# Email (for password reset)
EMAIL_HOST=smtp.gmail.com
EMAIL_PORT=587
EMAIL_USER=your-email@gmail.com
EMAIL_PASSWORD=your-app-password
EMAIL_FROM=noreply@yourdomain.com
```

**For Gmail:**
1. Enable 2-Factor Authentication
2. Generate App Password: Google Account → Security → App passwords
3. Use the 16-character app password in `EMAIL_PASSWORD`

### 3. Start MongoDB
```bash
# If using local MongoDB
mongod
```

### 4. Create First Admin User
```bash
npm run create-admin
```

This creates:
- **Email:** admin@example.com
- **Password:** Admin@123
- **Role:** admin

### 5. Start the Server
```bash
# Development mode with auto-reload
npm run dev

# Production mode
npm start
```

The server will start on `http://localhost:3000`

---

## 📚 API Documentation

### Base URL
```
http://localhost:3000/api
```

### Authentication Endpoints

#### 1. Login
```http
POST /api/auth/login
Content-Type: application/json

{
  "email": "admin@example.com",
  "password": "Admin@123"
}
```

**Response:**
```json
{
  "success": true,
  "message": "Login successful",
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": {
    "id": "...",
    "name": "Admin User",
    "email": "admin@example.com",
    "role": "admin"
  }
}
```

#### 2. Register New User (Admin Only)
```http
POST /api/auth/register
Authorization: Bearer <admin_token>
Content-Type: application/json

{
  "name": "John Doe",
  "email": "john@example.com",
  "password": "SecurePass123",
  "role": "staff"
}
```

#### 3. Get Current User Info
```http
GET /api/auth/me
Authorization: Bearer <token>
```

#### 4. Logout (NEW)
```http
POST /api/auth/logout
Authorization: Bearer <token>
```

#### 5. Forgot Password (NEW)
```http
POST /api/auth/forgot-password
Content-Type: application/json

{
  "email": "user@example.com"
}
```

#### 6. Reset Password (NEW)
```http
POST /api/auth/reset-password
Content-Type: application/json

{
  "resetToken": "token-from-email",
  "newPassword": "NewPassword123"
}
```

#### 7. Delete Own Account (NEW)
```http
DELETE /api/auth/account
Authorization: Bearer <token>
Content-Type: application/json

{
  "password": "current-password"
}
```

---

### User Management Endpoints (Admin Only - NEW)

#### 1. Get All Users
```http
GET /api/users
Authorization: Bearer <admin_token>

# Include deleted users
GET /api/users?includeDeleted=true
```

#### 2. Get User Statistics
```http
GET /api/users/stats
Authorization: Bearer <admin_token>
```

**Response:**
```json
{
  "success": true,
  "stats": {
    "totalUsers": 10,
    "adminCount": 2,
    "staffCount": 8,
    "deletedCount": 1
  }
}
```

#### 3. Get Single User
```http
GET /api/users/:id
Authorization: Bearer <admin_token>
```

#### 4. Update User
```http
PUT /api/users/:id
Authorization: Bearer <admin_token>
Content-Type: application/json

{
  "name": "Updated Name",
  "role": "admin"
}
```

#### 5. Delete User (Soft Delete)
```http
DELETE /api/users/:id
Authorization: Bearer <admin_token>
```

#### 6. Restore Deleted User
```http
POST /api/users/:id/restore
Authorization: Bearer <admin_token>
```

---

### Product Endpoints

#### 1. Create Product (Admin Only)
```http
POST /api/products
Authorization: Bearer <admin_token>
Content-Type: application/json

{
  "name": "Laptop Dell XPS 13",
  "sku": "LAP-DELL-001",
  "price": 1200,
  "cost": 900,
  "quantity": 50,
  "lowStockThreshold": 10
}
```

#### 2. Get All Products
```http
GET /api/products
Authorization: Bearer <token>
```

#### 3. Get Single Product
```http
GET /api/products/:id
Authorization: Bearer <token>
```

#### 4. Update Product (Admin Only)
```http
PUT /api/products/:id
Authorization: Bearer <admin_token>
Content-Type: application/json

{
  "price": 1150,
  "quantity": 45
}
```

#### 5. Delete Product (Admin Only)
```http
DELETE /api/products/:id
Authorization: Bearer <admin_token>
```

---

### Sales Endpoints

#### 1. Create Sale
```http
POST /api/sales
Authorization: Bearer <token>
Content-Type: application/json

{
  "products": [
    {
      "product": "product-id",
      "quantity": 2,
      "sellingPrice": 1200
    }
  ]
}
```

#### 2. Get All Sales
```http
GET /api/sales
Authorization: Bearer <token>
```

#### 3. Get Single Sale
```http
GET /api/sales/:id
Authorization: Bearer <token>
```

#### 4. Export Sales to CSV (Admin Only)
```http
GET /api/sales/export/csv
Authorization: Bearer <admin_token>
```

---

### Analytics Endpoints (Admin Only)

#### 1. Dashboard Summary
```http
GET /api/analytics/summary
Authorization: Bearer <admin_token>
```

#### 2. Daily Analytics
```http
GET /api/analytics/daily
Authorization: Bearer <admin_token>
```

#### 3. Monthly Analytics
```http
GET /api/analytics/monthly
Authorization: Bearer <admin_token>
```

#### 4. Top Selling Products
```http
GET /api/analytics/top-products
Authorization: Bearer <admin_token>
```

#### 5. Low Stock Products
```http
GET /api/analytics/low-stock
Authorization: Bearer <admin_token>
```

---

## 👥 User Roles

### Admin Permissions
- ✅ All product operations (create, read, update, delete)
- ✅ Register new users (admin or staff)
- ✅ All user management operations
- ✅ View all analytics
- ✅ Export reports
- ✅ Create and view sales

### Staff Permissions
- ✅ View products
- ✅ Create sales
- ✅ View sales history
- ❌ Cannot create/update/delete products
- ❌ Cannot access analytics
- ❌ Cannot register users
- ❌ Cannot manage other users

---

## 🔒 Security Features

### Implemented
- ✅ JWT-based authentication
- ✅ Password hashing with bcrypt
- ✅ Role-based authorization
- ✅ Token blacklisting (logout)
- ✅ Secure password reset flow
- ✅ 15-minute reset token expiration
- ✅ Single-use reset tokens
- ✅ Soft delete (reversible)
- ✅ Admin self-protection
- ✅ Last admin protection

### Recommendations for Production
- Change `JWT_SECRET` to a strong random string
- Use environment-specific `.env` files
- Enable HTTPS
- Implement rate limiting
- Add input validation
- Use stronger password policies
- Implement refresh tokens
- Add logging and monitoring
- Set up error tracking

---

## 📁 Project Structure

```
inventory-sales-backend/
├── src/
│   ├── config/
│   │   ├── db.js              # MongoDB connection
│   │   ├── env.js             # Environment variables
│   │   └── mailer.js          # Email configuration
│   ├── controllers/
│   │   ├── analytics.controller.js
│   │   ├── auth.controller.js
│   │   ├── product.controller.js
│   │   ├── sale.controller.js
│   │   └── user.controller.js    # NEW
│   ├── middleware/
│   │   ├── auth.middleware.js    # JWT + token blacklist
│   │   ├── error.middleware.js
│   │   └── role.middleware.js
│   ├── models/
│   │   ├── Product.js
│   │   ├── Sale.js
│   │   ├── TokenBlacklist.js     # NEW
│   │   └── User.js               # UPDATED
│   ├── routes/
│   │   ├── analytics.routes.js
│   │   ├── auth.routes.js        # UPDATED
│   │   ├── product.routes.js
│   │   ├── sale.routes.js
│   │   └── user.routes.js        # NEW
│   ├── services/
│   │   ├── analytics.service.js
│   │   ├── auth.service.js       # UPDATED
│   │   ├── product.service.js
│   │   ├── sale.service.js
│   │   └── user.service.js       # NEW
│   ├── utils/
│   │   ├── csvExporter.js
│   │   ├── jwt.js
│   │   ├── password.js
│   │   └── tokenGenerator.js     # NEW
│   └── server.js
├── scripts/
│   └── createAdmin.js
├── .env
├── .env.example
├── .gitignore
├── package.json
└── README.md
```

---

## 🧪 Testing

### Using Postman

1. **Import the Collection** (if provided)
2. **Create Environment Variable:**
   - Variable: `authToken`
   - Initial value: (leave empty)

3. **Test Flow:**
   ```
   1. Login → Token auto-saved to environment
   2. Test /auth/me → Verify authentication
   3. Create product → Test admin permission
   4. Create sale → Test inventory update
   5. Test logout → Token invalidated
   6. Test forgot password → Check email
   7. Reset password → Login with new password
   8. Test user management → Admin features
   ```

### Sample Test Scenarios

**Test Logout:**
```bash
1. Login and save token
2. Use token to access /auth/me (should work)
3. Call /auth/logout
4. Try to use same token (should fail with "Token has been invalidated")
```

**Test Password Reset:**
```bash
1. Call /auth/forgot-password with email
2. Check email inbox for reset token
3. Call /auth/reset-password with token and new password
4. Login with new password (should work)
5. Try to use same reset token again (should fail)
```

**Test User Management:**
```bash
1. Login as admin
2. Create staff user
3. Login as staff
4. Try to access /users (should fail - admin only)
5. Login as admin again
6. Delete staff user
7. Try to login as deleted staff (should fail)
8. Restore staff user
9. Login as staff (should work now)
```

---

## 🐛 Troubleshooting

### MongoDB Connection Failed
**Solution:** Ensure MongoDB is running
```bash
# Check status
sudo systemctl status mongod

# Start MongoDB
sudo systemctl start mongod
```

### Email Not Sending
**Solution:**
- Verify email credentials in `.env`
- For Gmail, use App Password (not regular password)
- Check firewall/antivirus settings
- Use Mailtrap for testing

### "Cannot find module" Error
**Solution:**
```bash
npm install
```

### Token Already Blacklisted on First Use
**Solution:**
```bash
# Clear TokenBlacklist collection in MongoDB
mongo inventory_sales_db
db.tokenblacklists.deleteMany({})
```

### Deleted Users Can Still Login
**Solution:**
- Ensure User model has `isActive` and `deletedAt` fields
- Verify auth middleware checks `isDeleted()` method
- Restart server

---

## 📊 Database Models

### User Schema
```javascript
{
  name: String,
  email: String (unique),
  password: String (hashed),
  role: "admin" | "staff",
  isActive: Boolean (default: true),
  deletedAt: Date,
  resetPasswordToken: String,
  resetPasswordExpiry: Date,
  createdAt: Date,
  updatedAt: Date
}
```

### TokenBlacklist Schema (NEW)
```javascript
{
  token: String (unique),
  userId: ObjectId (ref: User),
  expiresAt: Date (TTL index),
  createdAt: Date,
  updatedAt: Date
}
```

### Product Schema
```javascript
{
  name: String,
  sku: String (unique),
  price: Number,
  cost: Number,
  quantity: Number,
  lowStockThreshold: Number,
  createdAt: Date,
  updatedAt: Date
}
```

### Sale Schema
```javascript
{
  products: [{
    product: ObjectId (ref: Product),
    quantity: Number,
    sellingPrice: Number
  }],
  totalAmount: Number,
  profit: Number,
  soldBy: ObjectId (ref: User),
  createdAt: Date,
  updatedAt: Date
}
```

---

## 🔄 Upgrade from v1.0 to v2.0

### What Changed:
- ✅ User model updated (new fields)
- ✅ New TokenBlacklist model
- ✅ New user management endpoints
- ✅ New auth endpoints (logout, forgot, reset)
- ✅ Updated auth middleware
- ✅ Email functionality added
- ✅ New dependency: nodemailer

### Backwards Compatible: ✅ Yes
All existing endpoints still work. New features are additions only.

---

## 🤝 Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

---

## 📝 License

ISC

---

## 📧 Support

For issues and questions, please check:
1. This README
2. API documentation above
3. Troubleshooting section
4. Create an issue in the repository

---

## 🎉 Changelog

### v2.0.0 (2026-02-11)
- ✅ Added logout with token blacklisting
- ✅ Added forgot password functionality
- ✅ Added password reset with email
- ✅ Added user management (CRUD)
- ✅ Added soft delete for users
- ✅ Added user statistics
- ✅ Integrated email service
- ✅ Enhanced security features

### v1.0.0 (Initial Release)
- ✅ Basic authentication (login, register)
- ✅ Product management
- ✅ Sales management
- ✅ Analytics dashboard
- ✅ Role-based access control

---

**Built with ❤️ for efficient inventory and sales management**
