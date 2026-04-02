import React, { useState, useEffect } from 'react';
import { MenuItem, CartItem, Order } from './types';
import { menuService, orderService } from './services/api';
import MenuItemComponent from './components/MenuItem';
import Cart from './components/Cart';
import CheckoutModal from './components/CheckoutModal';
import ErrorBoundary from './components/ErrorBoundary';

const OUTLET_ID = 1; // Default outlet for MVP

const App: React.FC = () => {
  const [menu, setMenu] = useState<MenuItem[]>([]);
  const [cart, setCart] = useState<CartItem[]>([]);
  const [showCheckout, setShowCheckout] = useState(false);
  const [currentOrder, setCurrentOrder] = useState<Order | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    loadMenu();
  }, []);

  const loadMenu = async () => {
    try {
      setLoading(true);
      const menuData = await menuService.getMenu(OUTLET_ID);
      const allItems = menuData.reduce((acc: MenuItem[], category) => {
        return acc.concat(category.items);
      }, []);
      setMenu(allItems);
      setError(null);
    } catch (err) {
      setError('Failed to load menu. Please try again.');
      console.error('Error loading menu:', err);
    } finally {
      setLoading(false);
    }
  };

  const addToCart = (item: MenuItem) => {
    setCart(prevCart => {
      const existingItem = prevCart.find(cartItem => cartItem.id === item.id);
      if (existingItem) {
        return prevCart.map(cartItem =>
          cartItem.id === item.id
            ? { ...cartItem, quantity: cartItem.quantity + 1 }
            : cartItem
        );
      }
      return [...prevCart, { ...item, quantity: 1 }];
    });
  };

  const updateQuantity = (itemId: number, change: number) => {
    setCart(prevCart => {
      return prevCart
        .map(item => {
          if (item.id === itemId) {
            const newQuantity = item.quantity + change;
            return newQuantity > 0 ? { ...item, quantity: newQuantity } : null;
          }
          return item;
        })
        .filter(Boolean) as CartItem[];
    });
  };

  const getTotal = () => {
    return cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
  };

  const handleCheckout = async (customerName: string, tableNumber: string) => {
    try {
      const orderData = {
        outlet_id: OUTLET_ID,
        customer_name: customerName,
        table_number: tableNumber,
        items: cart.map(item => ({
          menu_item_id: item.id,
          quantity: item.quantity
        }))
      };

      const order = await orderService.createOrder(orderData);
      setCurrentOrder(order);
      setCart([]);
      setShowCheckout(false);
      
      // Start polling for order status updates
      pollOrderStatus(order.id);
    } catch (err) {
      setError('Failed to place order. Please try again.');
      console.error('Error creating order:', err);
    }
  };

  const pollOrderStatus = async (orderId: number) => {
    const pollInterval = setInterval(async () => {
      try {
        const updatedOrder = await orderService.getOrder(orderId);
        setCurrentOrder(updatedOrder);
        
        if (updatedOrder.status === 'completed') {
          clearInterval(pollInterval);
        }
      } catch (err) {
        console.error('Error polling order status:', err);
        clearInterval(pollInterval);
      }
    }, 5000); // Poll every 5 seconds

    // Cleanup on component unmount
    return () => clearInterval(pollInterval);
  };

  const getStatusClass = (status: string) => {
    return `order-status status-${status}`;
  };

  if (loading) {
    return (
      <div className="container">
        <div className="loading">Loading menu...</div>
      </div>
    );
  }

  return (
    <ErrorBoundary>
      <div>
        <header className="header">
          <div className="container">
            <h1>🍽️ UC-POS Restaurant</h1>
          </div>
        </header>

        <main className="container">
          {error && (
            <div className="error">
              {error}
              <button onClick={loadMenu} style={{ marginLeft: '1rem' }}>
                Retry
              </button>
            </div>
          )}

          {currentOrder && (
            <div className="success">
              <h3>🎉 Order Placed Successfully!</h3>
              <p><strong>Order ID:</strong> #{currentOrder.id}</p>
              <p><strong>Customer:</strong> {currentOrder.customer_name}</p>
              <p><strong>Total:</strong> ${currentOrder.total_amount.toFixed(2)}</p>
              <p><strong>Status:</strong> <span className={getStatusClass(currentOrder.status)}>{currentOrder.status}</span></p>
              <p><small>We're updating your order status automatically...</small></p>
            </div>
          )}

          <div className="menu-section">
            <h2>📋 Menu</h2>
            <div className="menu-grid">
              {menu.map(item => (
                <MenuItemComponent
                  key={item.id}
                  item={item}
                  onAddToCart={addToCart}
                />
              ))}
            </div>
          </div>
        </main>

        <Cart
          items={cart}
          onUpdateQuantity={updateQuantity}
          onCheckout={() => setShowCheckout(true)}
          total={getTotal()}
        />

        <CheckoutModal
          isOpen={showCheckout}
          onClose={() => setShowCheckout(false)}
          onSubmit={handleCheckout}
          total={getTotal()}
        />
      </div>
    </ErrorBoundary>
  );
};

export default App;
