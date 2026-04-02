# UC-POS - Unified Commerce Point of Sale System

A complete QR-based ordering and merchant POS platform for restaurants and cloud kitchens.

## 🚀 Features

- **QR-based Ordering**: Customers scan QR codes to view menu and place orders
- **Real-time Updates**: Orders appear instantly on merchant dashboard with 5-second polling
- **Order Management**: Full order lifecycle from pending to completed
- **Dashboard Analytics**: Real-time stats on orders, revenue, and performance
- **Responsive Design**: Works on desktop and mobile devices
- **RESTful API**: Clean, well-documented API endpoints

## 📋 System Architecture

- **Backend**: Node.js with Express.js
- **Database**: PostgreSQL with proper indexing and constraints
- **Frontend**: Two React TypeScript applications
  - Customer App (Port 3001)
  - Merchant Dashboard (Port 3002)
- **Real-time**: Polling-based updates (5-second intervals)

## 🛠️ Tech Stack

### Backend
- Node.js 18+
- Express.js
- PostgreSQL
- TypeScript
- Joi (validation)
- pg (PostgreSQL client)

### Frontend
- React 18
- TypeScript
- Axios (HTTP client)
- CSS (no heavy UI frameworks)

## 📁 Project Structure

```
POS-app/
├── backend/                 # Node.js Express API
│   ├── src/
│   │   ├── config/         # Database configuration
│   │   ├── controllers/    # Route handlers
│   │   ├── models/         # Data models
│   │   ├── routes/         # API routes
│   │   └── server.js       # Server entry point
│   ├── package.json
│   └── .env.example
├── customer-app/           # React customer ordering app
│   ├── src/
│   │   ├── components/     # React components
│   │   ├── services/       # API services
│   │   ├── types/          # TypeScript types
│   │   └── App.tsx        # Main app component
│   ├── package.json
│   └── tsconfig.json
├── merchant-dashboard/      # React merchant dashboard
│   ├── src/
│   │   ├── components/     # React components
│   │   ├── services/       # API services
│   │   ├── types/          # TypeScript types
│   │   └── App.tsx        # Main app component
│   ├── package.json
│   └── tsconfig.json
└── database/               # Database files
    ├── schema.sql          # Database schema
    └── seed.sql            # Sample data
```

## 🚀 Quick Start

### Prerequisites
- Node.js 18+ installed
- PostgreSQL 12+ installed and running
- Git (optional)

### 1. Database Setup

```bash
# Create database
createdb uc_pos

# Run schema
psql -d uc_pos -f database/schema.sql

# Run seed data
psql -d uc_pos -f database/seed.sql
```

### 2. Backend Setup

```bash
cd backend

# Install dependencies
npm install

# Create environment file
cp .env.example .env

# Edit .env with your database credentials
# DB_HOST=localhost
# DB_PORT=5432
# DB_NAME=uc_pos
# DB_USER=postgres
# DB_PASSWORD=your_password

# Start server
npm run dev
```

Backend will run on `http://localhost:3000`

### 3. Customer App Setup

```bash
cd customer-app

# Install dependencies
npm install

# Start development server
npm start
```

Customer app will run on `http://localhost:3001`

### 4. Merchant Dashboard Setup

```bash
cd merchant-dashboard

# Install dependencies
npm install

# Start development server
npm start
```

Merchant dashboard will run on `http://localhost:3002`

## 📱 Usage

### Customer Flow
1. Open customer app at `http://localhost:3001`
2. Browse menu items by category
3. Add items to cart
4. Click checkout and enter customer details
5. Place order
6. Track order status in real-time

### Merchant Flow
1. Open merchant dashboard at `http://localhost:3002`
2. View dashboard statistics
3. Monitor incoming orders
4. Update order status (Accept → Prepare → Ready → Complete)
5. Track revenue and performance

## 🔗 API Endpoints

### Menu
- `GET /api/menu/:outletId` - Get menu for outlet

### Orders
- `POST /api/orders` - Create new order
- `GET /api/orders/:outletId` - Get all orders for outlet
- `GET /api/orders/order/:orderId` - Get specific order
- `PATCH /api/orders/:orderId/status` - Update order status

### Payments
- `POST /api/payments` - Create payment record
- `GET /api/payments/:orderId` - Get payment by order

### Dashboard
- `GET /api/dashboard/:outletId` - Get dashboard statistics

### Health Check
- `GET /api/health` - API health status

## 📊 Sample API Requests

### Create Order
```bash
curl -X POST http://localhost:3000/api/orders \
  -H "Content-Type: application/json" \
  -d '{
    "outlet_id": 1,
    "customer_name": "John Doe",
    "table_number": "T5",
    "items": [
      {"menu_item_id": 1, "quantity": 2},
      {"menu_item_id": 5, "quantity": 1}
    ]
  }'
```

### Get Menu
```bash
curl http://localhost:3000/api/menu/1
```

### Update Order Status
```bash
curl -X PATCH http://localhost:3000/api/orders/1/status \
  -H "Content-Type: application/json" \
  -d '{"status": "accepted"}'
```

## 🗄️ Database Schema

### Tables
- `merchants` - Restaurant/merchant information
- `outlets` - Physical locations
- `menu_categories` - Menu categories
- `menu_items` - Individual menu items
- `orders` - Customer orders
- `order_items` - Items in each order
- `payments` - Payment records

### Features
- Proper foreign key relationships
- Indexes for performance
- ENUM types for status fields
- Automatic timestamp updates
- Data validation constraints

## 🔄 Real-time Updates

The system uses polling for real-time updates:
- Customer app polls order status every 5 seconds
- Merchant dashboard polls for new orders every 5 seconds
- Automatic refresh indicators show last update time

## 🎯 Order Status Flow

1. **pending** - Order placed by customer
2. **accepted** - Merchant accepts order
3. **preparing** - Order is being prepared
4. **ready** - Order ready for pickup/delivery
5. **completed** - Order fulfilled

## 🔧 Development

### Environment Variables
Backend `.env` file:
```
DB_HOST=localhost
DB_PORT=5432
DB_NAME=uc_pos
DB_USER=postgres
DB_PASSWORD=your_password
PORT=3000
NODE_ENV=development
JWT_SECRET=your_jwt_secret_key_here
```

### Running Tests
```bash
# Backend tests
cd backend && npm test

# Frontend tests
cd customer-app && npm test
cd merchant-dashboard && npm test
```

## 🚀 Production Deployment

### Backend
1. Set `NODE_ENV=production`
2. Configure production database
3. Use process manager like PM2
4. Set up reverse proxy (nginx)

### Frontend
1. Build applications: `npm run build`
2. Serve static files with nginx or CDN
3. Configure API endpoints

## 🤝 Contributing

1. Fork the repository
2. Create feature branch
3. Make changes
4. Add tests if applicable
5. Submit pull request

## 📝 License

MIT License - see LICENSE file for details

## 🆘 Troubleshooting

### Common Issues

**Database Connection Error**
- Check PostgreSQL is running
- Verify database credentials in `.env`
- Ensure database `uc_pos` exists

**Port Already in Use**
- Kill process on port: `lsof -ti:3000 | xargs kill`
- Or use different port in `.env`

**Frontend Not Loading**
- Check backend is running on port 3000
- Verify API proxy configuration
- Check browser console for errors

**Orders Not Updating**
- Verify polling is working (check network tab)
- Check API endpoints are responding
- Ensure database is accessible

### Getting Help

1. Check this README
2. Review API documentation
3. Check browser console
4. Review server logs
5. Check database connection

## 📈 Future Enhancements

- WebSocket integration for real-time updates
- User authentication and authorization
- Payment gateway integration
- Inventory management
- Customer loyalty program
- Advanced analytics and reporting
- Mobile apps (iOS/Android)
- Multi-tenant support
- QR code generation
- Email/SMS notifications
