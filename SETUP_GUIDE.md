# UC-POS Setup Guide

This guide will help you set up the UC-POS system from scratch.

## Prerequisites

Before you begin, ensure you have the following installed:

- **Node.js** (version 18 or higher)
- **PostgreSQL** (version 12 or higher)
- **Git** (optional, for cloning)

### Installing Node.js

```bash
# Using nvm (recommended)
curl -o- https://raw.githubusercontent.com/nvm-sh/nvm/v0.39.0/install.sh | bash
nvm install 18
nvm use 18

# Or download from https://nodejs.org/
```

### Installing PostgreSQL

**macOS:**
```bash
# Using Homebrew
brew install postgresql
brew services start postgresql

# Create a database user (if needed)
createuser -s postgres
```

**Ubuntu/Debian:**
```bash
sudo apt update
sudo apt install postgresql postgresql-contrib
sudo systemctl start postgresql
sudo systemctl enable postgresql
```

**Windows:**
Download and install from https://www.postgresql.org/download/windows/

## Step 1: Database Setup

### 1.1 Create Database

```bash
# Connect to PostgreSQL
psql -U postgres

# Create database
CREATE DATABASE uc_pos;

# Create user (optional, for better security)
CREATE USER uc_pos_user WITH PASSWORD 'your_password';
GRANT ALL PRIVILEGES ON DATABASE uc_pos TO uc_pos_user;

# Exit
\q
```

### 1.2 Run Database Schema

```bash
# Navigate to project directory
cd POS-app

# Run schema
psql -U postgres -d uc_pos -f database/schema.sql

# Run seed data
psql -U postgres -d uc_pos -f database/seed.sql
```

### 1.3 Verify Database

```bash
# Connect to database
psql -U postgres -d uc_pos

# Check tables
\dt

# Check sample data
SELECT COUNT(*) FROM menu_items;
SELECT COUNT(*) FROM orders;

# Exit
\q
```

## Step 2: Backend Setup

### 2.1 Install Dependencies

```bash
cd backend
npm install
```

### 2.2 Environment Configuration

```bash
# Copy environment template
cp .env.example .env

# Edit the .env file
nano .env  # or use your preferred editor
```

Update `.env` with your database credentials:

```env
# Database Configuration
DB_HOST=localhost
DB_PORT=5432
DB_NAME=uc_pos
DB_USER=postgres
DB_PASSWORD=your_postgres_password

# Server Configuration
PORT=3000
NODE_ENV=development

# JWT Secret (for future authentication)
JWT_SECRET=your_jwt_secret_key_here
```

### 2.3 Start Backend Server

```bash
# Development mode (with auto-restart)
npm run dev

# Or production mode
npm start
```

The backend should now be running on `http://localhost:3000`

### 2.4 Test Backend

```bash
# Test health endpoint
curl http://localhost:3000/api/health

# Expected response:
# {"success":true,"message":"UC-POS API is running","timestamp":"..."}
```

## Step 3: Customer App Setup

### 3.1 Install Dependencies

```bash
cd ../customer-app
npm install
```

### 3.2 Start Customer App

```bash
npm start
```

The customer app should now be running on `http://localhost:3001`

### 3.3 Test Customer App

Open your browser and navigate to `http://localhost:3001`
- You should see the restaurant menu
- Try adding items to cart
- Place a test order

## Step 4: Merchant Dashboard Setup

### 3.1 Install Dependencies

```bash
cd ../merchant-dashboard
npm install
```

### 3.2 Start Merchant Dashboard

```bash
npm start
```

The merchant dashboard should now be running on `http://localhost:3002`

### 3.3 Test Merchant Dashboard

Open your browser and navigate to `http://localhost:3002`
- You should see dashboard statistics
- Orders placed from customer app should appear here

## Step 5: End-to-End Testing

### 5.1 Test Complete Flow

1. **Open Customer App** (`http://localhost:3001`)
2. **Browse Menu** - Items should load from database
3. **Add to Cart** - Select multiple items
4. **Checkout** - Enter customer name and table number
5. **Place Order** - Order should be created

6. **Open Merchant Dashboard** (`http://localhost:3002`)
7. **View New Order** - Should appear in "Active Orders"
8. **Update Status** - Click through: Accept → Prepare → Ready → Complete

9. **Check Customer App** - Order status should update automatically

### 5.2 Verify Real-time Updates

- Orders should appear on merchant dashboard within 5 seconds
- Customer app should show status updates within 5 seconds
- Dashboard statistics should update in real-time

## Troubleshooting

### Common Issues and Solutions

#### Database Connection Error

**Error:** `ECONNREFUSED` or database connection failed

**Solutions:**
1. Check PostgreSQL is running: `brew services list | grep postgresql`
2. Verify database exists: `psql -l`
3. Check credentials in `.env` file
4. Ensure correct port (default: 5432)

#### Port Already in Use

**Error:** `EADDRINUSE: address already in use`

**Solutions:**
```bash
# Find process using port
lsof -ti:3000

# Kill process
kill -9 $(lsof -ti:3000)

# Or use different port in .env
PORT=3001
```

#### Frontend Not Loading

**Symptoms:** Blank page or loading errors

**Solutions:**
1. Check backend is running on port 3000
2. Verify API proxy configuration in package.json
3. Check browser console for specific errors
4. Clear browser cache

#### Orders Not Appearing

**Symptoms:** Orders placed but not showing on dashboard

**Solutions:**
1. Check database: `SELECT * FROM orders ORDER BY created_at DESC;`
2. Verify outlet ID matches (default: 1)
3. Check API endpoints with curl
4. Review browser network tab for failed requests

#### TypeScript Errors

**Symptoms:** Compilation errors in frontend

**Solutions:**
1. Install missing dependencies: `npm install`
2. Check TypeScript version compatibility
3. Clear node_modules and reinstall: `rm -rf node_modules package-lock.json && npm install`

### Getting Help

If you're still having issues:

1. **Check logs:**
   - Backend: Console output from `npm run dev`
   - Frontend: Browser developer console

2. **Verify setup:**
   - All services running (backend, customer app, merchant dashboard)
   - Database accessible
   - Correct ports

3. **Test API directly:**
   ```bash
   curl http://localhost:3000/api/menu/1
   curl http://localhost:3000/api/orders/1
   ```

4. **Review configuration:**
   - `.env` file contents
   - Database connection string
   - Port assignments

## Next Steps

Once everything is running:

1. **Explore the API** - Use the API documentation
2. **Customize the UI** - Modify colors, layout, branding
3. **Add more data** - Insert your own menu items
4. **Test with real devices** - Access from mobile phones
5. **Consider deployment** - Set up for production use

## Production Considerations

For production deployment:

1. **Database:**
   - Use managed PostgreSQL service
   - Set up regular backups
   - Configure connection pooling

2. **Backend:**
   - Use process manager (PM2)
   - Set up reverse proxy (nginx)
   - Configure SSL/HTTPS
   - Set up monitoring

3. **Frontend:**
   - Build for production: `npm run build`
   - Serve with nginx or CDN
   - Configure environment variables
   - Set up caching

4. **Security:**
   - Enable authentication
   - Rate limiting
   - Input validation
   - CORS configuration

Congratulations! You now have a fully functional UC-POS system running locally.
