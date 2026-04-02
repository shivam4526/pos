import React, { useState, useEffect } from 'react';
import { Order, DashboardStats } from './types';
import { orderService, dashboardService } from './services/api';
import OrderCard from './components/OrderCard';
import ErrorBoundary from './components/ErrorBoundary';
import OrderFilters from './components/OrderFilters';

const OUTLET_ID = 1; // Default outlet for MVP

const App: React.FC = () => {
  const [orders, setOrders] = useState<Order[]>([]);
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [lastUpdated, setLastUpdated] = useState<Date>(new Date());
  const [filters, setFilters] = useState({
    status: '',
    dateRange: '',
    searchTerm: ''
  });

  useEffect(() => {
    loadData();
    
    // Set up polling for real-time updates
    const interval = setInterval(() => {
      loadData();
    }, 5000); // Poll every 5 seconds

    return () => clearInterval(interval);
  }, []);

  const loadData = async () => {
    try {
      setLoading(true);
      const [ordersData, statsData] = await Promise.all([
        orderService.getOrders(OUTLET_ID),
        dashboardService.getStats(OUTLET_ID)
      ]);
      
      setOrders(ordersData);
      setStats(statsData);
      setLastUpdated(new Date());
      setError(null);
    } catch (err) {
      setError('Failed to load data. Please try again.');
      console.error('Error loading data:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleUpdateOrderStatus = async (orderId: number, status: string) => {
    try {
      await orderService.updateOrderStatus(orderId, status as Order['status']);
      
      // Update local state immediately for better UX
      setOrders(prevOrders =>
        prevOrders.map(order =>
          order.id === orderId ? { ...order, status: status as Order['status'] } : order
        )
      );
      
      // Reload data to ensure consistency
      setTimeout(loadData, 1000);
    } catch (err) {
      setError('Failed to update order status. Please try again.');
      console.error('Error updating order status:', err);
    }
  };

  const getFilteredOrders = () => {
    return orders.filter(order => {
      // Status filter
      if (filters.status && order.status !== filters.status) {
        return false;
      }
      
      // Search filter
      if (filters.searchTerm) {
        const searchLower = filters.searchTerm.toLowerCase();
        const matchesCustomer = order.customer_name.toLowerCase().includes(searchLower);
        const matchesOrderId = order.id.toString().includes(searchLower);
        if (!matchesCustomer && !matchesOrderId) {
          return false;
        }
      }
      
      // Date range filter
      if (filters.dateRange) {
        const orderDate = new Date(order.created_at);
        const now = new Date();
        
        switch (filters.dateRange) {
          case 'today':
            const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
            return orderDate.toDateString() === today.toDateString();
          case 'week':
            const weekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
            return orderDate >= weekAgo;
          case 'month':
            const monthAgo = new Date(now.getFullYear(), now.getMonth() - 1, now.getDate());
            return orderDate >= monthAgo;
          default:
            return true;
        }
      }
      
      return true;
    });
  };

  const getActiveOrders = () => {
    return getFilteredOrders().filter(order => order.status !== 'completed');
  };

  const getCompletedOrders = () => {
    return getFilteredOrders().filter(order => order.status === 'completed');
  };

  if (loading && !stats) {
    return (
      <div className="container">
        <div className="loading">Loading dashboard...</div>
      </div>
    );
  }

  return (
    <ErrorBoundary>
      <div>
        <header className="header">
          <div className="container">
            <h1>🏪 UC-POS Merchant Dashboard</h1>
          </div>
        </header>

        <main className="container">
          {error && (
            <div className="error">
              {error}
              <button onClick={loadData} style={{ marginLeft: '1rem' }}>
                Retry
              </button>
            </div>
          )}

          <OrderFilters
            onFilterChange={setFilters}
            currentFilters={filters}
          />

          {stats && (
            <div className="dashboard-grid">
              <div className="stat-card primary">
                <div className="stat-title">Total Orders</div>
                <div className="stat-value">{stats.totalOrders}</div>
              </div>
              <div className="stat-card success">
                <div className="stat-title">Total Revenue</div>
                <div className="stat-value">${stats.totalRevenue.toFixed(2)}</div>
              </div>
              <div className="stat-card warning">
                <div className="stat-title">Today's Orders</div>
                <div className="stat-value">{stats.todayOrders}</div>
              </div>
              <div className="stat-card danger">
                <div className="stat-title">Pending Orders</div>
                <div className="stat-value">{stats.pendingOrders}</div>
              </div>
            </div>
          )}

          <div className="orders-section">
            <div className="section-header">
              <h2 className="section-title">
                Active Orders ({getActiveOrders().length})
              </h2>
              <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                <div className="auto-refresh">
                  <div className="auto-refresh-indicator"></div>
                  Auto-refresh: {lastUpdated.toLocaleTimeString()}
                </div>
                <button className="refresh-btn" onClick={loadData}>
                  Refresh
                </button>
              </div>
            </div>

            {getActiveOrders().length === 0 ? (
              <div className="empty-state">
                <h3>No active orders</h3>
                <p>New orders will appear here automatically</p>
              </div>
            ) : (
              <div className="orders-grid">
                {getActiveOrders().map(order => (
                  <OrderCard
                    key={order.id}
                    order={order}
                    onUpdateStatus={handleUpdateOrderStatus}
                  />
                ))}
              </div>
            )}
          </div>

          {getCompletedOrders().length > 0 && (
            <div className="orders-section">
              <div className="section-header">
                <h2 className="section-title">
                  Completed Orders ({getCompletedOrders().length})
                </h2>
              </div>
              <div className="orders-grid">
                {getCompletedOrders().slice(0, 5).map(order => (
                  <OrderCard
                    key={order.id}
                    order={order}
                    onUpdateStatus={handleUpdateOrderStatus}
                  />
                ))}
              </div>
            </div>
          )}
        </main>
      </div>
    </ErrorBoundary>
  );
};

export default App;
