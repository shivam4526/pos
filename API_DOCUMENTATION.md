# UC-POS API Documentation

## Base URL
`http://localhost:3000/api`

## Authentication
Currently no authentication is implemented for MVP. All endpoints are public.

## Response Format
All responses follow this format:
```json
{
  "success": true|false,
  "message": "Optional message",
  "data": {} // Response data
}
```

## Endpoints

### 1. Menu Endpoints

#### GET /menu/:outletId
Get menu categories and items for a specific outlet.

**Parameters:**
- `outletId` (number): ID of the outlet

**Response:**
```json
{
  "success": true,
  "data": [
    {
      "id": 1,
      "name": "Appetizers",
      "items": [
        {
          "id": 1,
          "name": "Spring Rolls",
          "description": "Crispy vegetable spring rolls",
          "price": 6.99,
          "is_available": true
        }
      ]
    }
  ]
}
```

### 2. Order Endpoints

#### POST /orders
Create a new order.

**Request Body:**
```json
{
  "outlet_id": 1,
  "customer_name": "John Doe",
  "table_number": "T5",
  "items": [
    {
      "menu_item_id": 1,
      "quantity": 2
    }
  ]
}
```

**Response:**
```json
{
  "success": true,
  "message": "Order created successfully",
  "data": {
    "id": 1,
    "outlet_id": 1,
    "customer_name": "John Doe",
    "table_number": "T5",
    "status": "pending",
    "total_amount": 13.98,
    "payment_status": "pending",
    "created_at": "2024-01-01T12:00:00.000Z",
    "items": [
      {
        "id": 1,
        "menu_item_id": 1,
        "name": "Spring Rolls",
        "quantity": 2,
        "price": 6.99
      }
    ]
  }
}
```

#### GET /orders/:outletId
Get all orders for a specific outlet.

**Parameters:**
- `outletId` (number): ID of the outlet

#### GET /orders/order/:orderId
Get a specific order by ID.

**Parameters:**
- `orderId` (number): ID of the order

#### PATCH /orders/:orderId/status
Update order status.

**Parameters:**
- `orderId` (number): ID of the order

**Request Body:**
```json
{
  "status": "accepted"
}
```

**Valid Status Values:**
- `pending`
- `accepted`
- `preparing`
- `ready`
- `completed`

### 3. Payment Endpoints

#### POST /payments
Create a new payment record.

**Request Body:**
```json
{
  "order_id": 1,
  "method": "UPI",
  "status": "paid",
  "transaction_id": "TXN123456789"
}
```

**Valid Method Values:**
- `UPI`
- `CASH`

**Valid Status Values:**
- `pending`
- `paid`

#### GET /payments/:orderId
Get payment details for an order.

**Parameters:**
- `orderId` (number): ID of the order

### 4. Dashboard Endpoints

#### GET /dashboard/:outletId
Get dashboard statistics for an outlet.

**Parameters:**
- `outletId` (number): ID of the outlet

**Response:**
```json
{
  "success": true,
  "data": {
    "totalOrders": 150,
    "totalRevenue": 1250.50,
    "todayOrders": 12,
    "todayRevenue": 95.00,
    "pendingOrders": 3,
    "recentOrders": [
      {
        "id": 1,
        "customer_name": "John Doe",
        "total_amount": 13.98,
        "status": "pending",
        "created_at": "2024-01-01T12:00:00.000Z"
      }
    ]
  }
}
```

### 5. Health Check

#### GET /health
Check API health status.

**Response:**
```json
{
  "success": true,
  "message": "UC-POS API is running",
  "timestamp": "2024-01-01T12:00:00.000Z"
}
```

## Error Codes

- `400` - Bad Request (Validation error)
- `404` - Not Found (Resource not found)
- `500` - Internal Server Error

## Sample API Requests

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

### Get Dashboard Stats
```bash
curl http://localhost:3000/api/dashboard/1
```
