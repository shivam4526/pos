import React from 'react';
import { CartItem } from '../types';

interface CartProps {
  items: CartItem[];
  onUpdateQuantity: (itemId: number, change: number) => void;
  onCheckout: () => void;
  total: number;
}

const Cart: React.FC<CartProps> = ({ items, onUpdateQuantity, onCheckout, total }) => {
  const itemCount = items.reduce((sum, item) => sum + item.quantity, 0);

  return (
    <div className="cart-section">
      <div className="cart-header">
        <h3 className="cart-title">Cart</h3>
        <span className="cart-item-count">{itemCount}</span>
      </div>
      
      {items.length === 0 ? (
        <p style={{ textAlign: 'center', color: '#6c757d', padding: '1rem 0' }}>
          Your cart is empty
        </p>
      ) : (
        <>
          {items.map((item) => (
            <div key={item.id} className="cart-item">
              <div className="item-info">
                <div className="item-name">{item.name}</div>
                <div className="item-price">${item.price.toFixed(2)}</div>
              </div>
              <div className="quantity-controls">
                <button
                  className="quantity-btn"
                  onClick={() => onUpdateQuantity(item.id, -1)}
                >
                  -
                </button>
                <span className="quantity">{item.quantity}</span>
                <button
                  className="quantity-btn"
                  onClick={() => onUpdateQuantity(item.id, 1)}
                >
                  +
                </button>
              </div>
            </div>
          ))}
          
          <div className="cart-total">
            <span>Total:</span>
            <span>${total.toFixed(2)}</span>
          </div>
          
          <button className="checkout-btn" onClick={onCheckout}>
            Checkout
          </button>
        </>
      )}
    </div>
  );
};

export default Cart;
