import React, { useState, useEffect } from 'react';
import { Order } from '../types';
import { orderService } from '../services/api';

// Indian Currency Formatting Utility
const formatIndianCurrency = (amount: number): string => {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  }).format(amount);
};

interface OrderHistoryProps {
  customerName: string;
}

const OrderHistory: React.FC<OrderHistoryProps> = ({ customerName }) => {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [expandedOrder, setExpandedOrder] = useState<number | null>(null);

  useEffect(() => {
    loadOrderHistory();
  }, [customerName]);

  const loadOrderHistory = async () => {
    try {
      setLoading(true);
      // For demo purposes, we'll simulate getting orders for a customer
      // In a real app, this would be a proper API endpoint
      const allOrders = await orderService.getOrders(1);
      const customerOrders = allOrders.filter((order: Order) => 
        order.customer_name.toLowerCase() === customerName.toLowerCase()
      );
      setOrders(customerOrders.sort((a: Order, b: Order) => 
        new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
      ));
    } catch (err) {
      console.error('Error loading order history:', err);
    } finally {
      setLoading(false);
    }
  };

  const getStatusClass = (status: string) => {
    return `order-status status-${status}`;
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  if (loading) {
    return (
      <div style={{ padding: '2rem', textAlign: 'center' }}>
        <div style={{ 
          width: '40px', 
          height: '40px', 
          border: '4px solid #f3f3f3',
          borderTop: '4px solid #3498db',
          borderRadius: '50%',
          animation: 'spin 1s linear infinite',
          margin: '0 auto 1rem'
        }} />
        <p>Loading order history...</p>
      </div>
    );
  }

  if (orders.length === 0) {
    return (
      <div style={{ 
        padding: '2rem', 
        textAlign: 'center',
        background: '#f8f9fa',
        borderRadius: '8px',
        margin: '1rem 0'
      }}>
        <h3>No Orders Found</h3>
        <p>You haven't placed any orders yet.</p>
      </div>
    );
  }

  return (
    <div style={{ padding: '1rem' }}>
      <h3 style={{ marginBottom: '1rem', color: '#2c3e50' }}>
        📋 Order History
      </h3>
      
      <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
        {orders.map(order => (
          <div 
            key={order.id}
            style={{
              background: 'white',
              border: '1px solid #e9ecef',
              borderRadius: '8px',
              padding: '1rem',
              cursor: 'pointer',
              transition: 'box-shadow 0.2s ease'
            }}
            onClick={() => setExpandedOrder(expandedOrder === order.id ? null : order.id)}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div>
                <div style={{ fontWeight: '600', color: '#2c3e50' }}>
                  Order #{order.id}
                </div>
                <div style={{ fontSize: '0.9rem', color: '#6c757d' }}>
                  {formatDate(order.created_at)}
                </div>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                <span className={getStatusClass(order.status)}>
                  {order.status}
                </span>
                <div style={{ fontSize: '1.2rem', fontWeight: '700', color: '#27ae60' }}>
                  ${order.total_amount.toFixed(2)}
                </div>
              </div>
            </div>

            {expandedOrder === order.id && (
              <div style={{ 
                marginTop: '1rem', 
                padding: '1rem', 
                background: '#f8f9fa', 
                borderRadius: '4px',
                borderLeft: '3px solid #3498db'
              }}>
                <h4 style={{ marginBottom: '0.5rem', color: '#2c3e50' }}>
                  Order Details
                </h4>
                
                <div style={{ marginBottom: '1rem' }}>
                  <strong>Customer:</strong> {order.customer_name}<br />
                  <strong>Table:</strong> {order.table_number || 'N/A'}<br />
                  <strong>Items:</strong>
                  <ul style={{ margin: '0.5rem 0', paddingLeft: '1.5rem' }}>
                    {order.items.map(item => (
                      <li key={item.id}>
                        {item.name} x{item.quantity} - {formatIndianCurrency(item.price * item.quantity)}
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
};

export default OrderHistory;
