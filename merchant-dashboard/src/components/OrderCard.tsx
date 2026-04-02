import React from 'react';
import { Order } from '../types';

interface OrderCardProps {
  order: Order;
  onUpdateStatus: (orderId: number, status: string) => void;
}

const OrderCard: React.FC<OrderCardProps> = ({ order, onUpdateStatus }) => {
  const getStatusClass = (status: string) => {
    return `order-status status-${status}`;
  };

  const getNextStatus = (currentStatus: string) => {
    switch (currentStatus) {
      case 'pending':
        return 'accepted';
      case 'accepted':
        return 'preparing';
      case 'preparing':
        return 'ready';
      case 'ready':
        return 'completed';
      default:
        return null;
    }
  };

  const getActionButton = (status: string) => {
    const nextStatus = getNextStatus(status);
    if (!nextStatus) return null;

    const buttonConfig = {
      accepted: { class: 'btn-accept', text: 'Accept Order' },
      preparing: { class: 'btn-prepare', text: 'Start Preparing' },
      ready: { class: 'btn-ready', text: 'Mark as Ready' },
      completed: { class: 'btn-complete', text: 'Complete Order' }
    };

    const config = buttonConfig[nextStatus as keyof typeof buttonConfig];
    if (!config) return null;

    return (
      <button
        className={`action-btn ${config.class}`}
        onClick={() => onUpdateStatus(order.id, nextStatus)}
      >
        {config.text}
      </button>
    );
  };

  return (
    <div className="order-card">
      <div className="order-header">
        <div className="order-id">Order #{order.id}</div>
        <div className={getStatusClass(order.status)}>{order.status}</div>
      </div>

      <div className="order-details">
        <div className="customer-info">
          <span><strong>Customer:</strong> {order.customer_name}</span>
          {order.table_number && <span><strong>Table:</strong> {order.table_number}</span>}
          <span><strong>Time:</strong> {new Date(order.created_at).toLocaleTimeString()}</span>
        </div>
        <div className="order-total">Total: ${order.total_amount.toFixed(2)}</div>
      </div>

      <div className="order-items">
        {order.items.map(item => (
          <div key={item.id} className="order-item">
            <span className="item-name">{item.name}</span>
            <span className="item-quantity">x{item.quantity}</span>
            <span className="item-price">${(item.price * item.quantity).toFixed(2)}</span>
          </div>
        ))}
      </div>

      {order.status !== 'completed' && (
        <div className="order-actions">
          {getActionButton(order.status)}
        </div>
      )}
    </div>
  );
};

export default OrderCard;
