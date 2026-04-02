import React, { useState, useEffect } from 'react';
import { Order, DashboardStats, MenuItem, InventoryItem, MenuCategory } from '../types';
import { orderService, dashboardService, menuService, inventoryService } from '../services/api';
import { formatIndianCurrency, formatIndianCurrencyCompact } from '../utils/currency';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, LineChart, Line, PieChart, Pie, Cell } from 'recharts';

const UnifiedDashboard: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'overview' | 'orders' | 'menu' | 'inventory'>('overview');
  const [orders, setOrders] = useState<Order[]>([]);
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [menu, setMenu] = useState<MenuItem[]>([]);
  const [inventory, setInventory] = useState<InventoryItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const OUTLET_ID = 1;

  useEffect(() => {
    loadDashboardData();
    const interval = setInterval(loadDashboardData, 5000);
    return () => clearInterval(interval);
  }, []);

  const loadDashboardData = async () => {
    try {
      setLoading(true);
      const [ordersData, statsData, menuData, inventoryData] = await Promise.all([
        orderService.getOrders(OUTLET_ID),
        dashboardService.getStats(OUTLET_ID),
        menuService.getMenu(OUTLET_ID),
        inventoryService.getInventory(OUTLET_ID)
      ]);
      
      setOrders(ordersData);
      setStats(statsData);
      
      // Flatten menu items
      const allMenuItems = menuData.reduce((acc: MenuItem[], category: MenuCategory) => {
        return acc.concat(category.items);
      }, []);
      setMenu(allMenuItems);
      
      setInventory(inventoryData);
      setError(null);
    } catch (err) {
      setError('Failed to load dashboard data');
      console.error('Error loading dashboard:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleUpdateOrderStatus = async (orderId: number, status: string) => {
    try {
      await orderService.updateOrderStatus(orderId, status);
      loadDashboardData(); // Refresh data
    } catch (err) {
      console.error('Error updating order:', err);
    }
  };

  const getStatusColor = (status: string) => {
    const colors = {
      pending: '#f39c12',
      accepted: '#3498db',
      preparing: '#f39c12',
      ready: '#27ae60',
      completed: '#27ae60'
    };
    return colors[status as keyof typeof colors] || '#6c757d';
  };

  const getStockLevelColor = (current: number, min: number) => {
    if (current <= min) return '#e74c3c';
    if (current <= min * 2) return '#f39c12';
    return '#27ae60';
  };

  const recentOrders = orders.slice(0, 10);
  const lowStockItems = inventory.filter(item => item.current_stock <= item.min_stock_level);

  if (loading) {
    return (
      <div style={{ 
        display: 'flex', 
        justifyContent: 'center', 
        alignItems: 'center', 
        height: '100vh',
        background: '#f8f9fa'
      }}>
        <div style={{ textAlign: 'center' }}>
          <div style={{
            width: '50px',
            height: '50px',
            border: '4px solid #f3f3f3',
            borderTop: '4px solid #3498db',
            borderRadius: '50%',
            animation: 'spin 1s linear infinite',
            margin: '0 auto 1rem'
          }} />
          <h3>Loading UC-POS Dashboard...</h3>
          <p style={{ color: '#6c757d' }}>Please wait while we fetch your data</p>
        </div>
      </div>
    );
  }

  return (
    <div style={{ 
      background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
      minHeight: '100vh',
      fontFamily: 'system-ui, -apple-system, sans-serif'
    }}>
      {/* Header */}
      <header style={{ 
        background: 'rgba(255,255,255,0.1)', 
        backdropFilter: 'blur(10px)',
        padding: '1rem 2rem',
        color: 'white'
      }}>
        <div style={{ 
          display: 'flex', 
          justifyContent: 'space-between', 
          alignItems: 'center',
          maxWidth: '1400px',
          margin: '0 auto'
        }}>
          <h1 style={{ margin: 0, fontSize: '2rem', fontWeight: '700' }}>
            🇮🇳 UC-POS Dashboard - India
          </h1>
          <div style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
            <span style={{ 
              background: 'rgba(255,255,255,0.2)', 
              padding: '0.5rem 1rem', 
              borderRadius: '20px',
              fontSize: '0.9rem'
            }}>
              📊 Real-time Updates
            </span>
            <span style={{ 
              background: 'rgba(255,255,255,0.2)', 
              padding: '0.5rem 1rem', 
              borderRadius: '20px',
              fontSize: '0.9rem'
            }}>
              🕒 Last Updated: {new Date().toLocaleTimeString('en-IN')}
            </span>
          </div>
        </div>
      </header>

      {/* Navigation Tabs */}
      <div style={{ padding: '1rem 2rem' }}>
        <div style={{ 
          display: 'flex', 
          gap: '0.5rem', 
          marginBottom: '2rem',
          maxWidth: '1400px',
          margin: '0 auto'
        }}>
          {['overview', 'orders', 'menu', 'inventory'].map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab as any)}
              style={{
                flex: 1,
                padding: '1rem',
                border: 'none',
                background: activeTab === tab 
                  ? 'rgba(255,255,255,0.2)' 
                  : 'rgba(255,255,255,0.1)',
                color: 'white',
                borderRadius: '12px 12px 0 0',
                cursor: 'pointer',
                fontSize: '1rem',
                fontWeight: '600',
                transition: 'all 0.3s ease'
              }}
            >
              {tab === 'overview' && '📊 Overview'}
              {tab === 'orders' && '🛒 Orders'}
              {tab === 'menu' && '🍽️ Menu'}
              {tab === 'inventory' && '📦 Inventory'}
            </button>
          ))}
        </div>
      </div>

      {/* Error Display */}
      {error && (
        <div style={{ 
          maxWidth: '1400px', 
          margin: '0 auto 2rem',
          padding: '1rem',
          background: '#f8d7da',
          color: '#721c24',
          borderRadius: '8px',
          textAlign: 'center'
        }}>
          <strong>Error:</strong> {error}
          <button 
            onClick={loadDashboardData}
            style={{ 
              marginLeft: '1rem', 
              padding: '0.5rem 1rem',
              background: '#721c24',
              color: 'white',
              border: 'none',
              borderRadius: '4px',
              cursor: 'pointer'
            }}
          >
            Retry
          </button>
        </div>
      )}

      {/* Content Based on Active Tab */}
      <div style={{ maxWidth: '1400px', margin: '0 auto 2rem', padding: '0 2rem 2rem' }}>
        {activeTab === 'overview' && stats && (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '1.5rem' }}>
            {/* Stats Cards */}
            <div style={{ 
              background: 'rgba(255,255,255,0.1)', 
              padding: '1.5rem', 
              borderRadius: '16px',
              backdropFilter: 'blur(10px)'
            }}>
              <h3 style={{ color: 'white', marginBottom: '1rem' }}>📈 Today's Performance</h3>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                <div style={{ textAlign: 'center' }}>
                  <div style={{ fontSize: '2.5rem', fontWeight: '700', color: '#3498db' }}>
                    {stats.todayOrders}
                  </div>
                  <div style={{ color: '#fff', fontSize: '0.9rem' }}>Orders Today</div>
                </div>
                <div style={{ textAlign: 'center' }}>
                  <div style={{ fontSize: '2.5rem', fontWeight: '700', color: '#27ae60' }}>
                    {formatIndianCurrency(stats.todayRevenue || 0)}
                  </div>
                  <div style={{ color: '#fff', fontSize: '0.9rem' }}>Revenue Today</div>
                </div>
              </div>
            </div>

            {/* Orders Chart */}
            <div style={{ 
              background: 'rgba(255,255,255,0.1)', 
              padding: '1.5rem', 
              borderRadius: '16px',
              backdropFilter: 'blur(10px)'
            }}>
              <h3 style={{ color: 'white', marginBottom: '1rem' }}>📊 Order Status Distribution</h3>
              <div style={{ height: '300px' }}>
                <PieChart width="100%" height="100%">
                  <Pie
                    data={[
                      { name: 'Pending', value: orders.filter(o => o.status === 'pending').length, fill: '#f39c12' },
                      { name: 'Accepted', value: orders.filter(o => o.status === 'accepted').length, fill: '#3498db' },
                      { name: 'Preparing', value: orders.filter(o => o.status === 'preparing').length, fill: '#f39c12' },
                      { name: 'Ready', value: orders.filter(o => o.status === 'ready').length, fill: '#27ae60' },
                      { name: 'Completed', value: orders.filter(o => o.status === 'completed').length, fill: '#27ae60' }
                    ]}
                    cx="50%"
                    cy="50%"
                    labelLine={false}
                    label={({ name, value }) => `${name}: ${value}`}
                    outerRadius={80}
                    fill="#8884d8"
                  >
                    <Tooltip />
                  </Pie>
                </PieChart>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'orders' && (
          <div style={{ 
            background: 'rgba(255,255,255,0.1)', 
            padding: '1.5rem', 
            borderRadius: '16px',
            backdropFilter: 'blur(10px)'
          }}>
            <h3 style={{ color: 'white', marginBottom: '1rem' }}>🛒 Recent Orders</h3>
            <div style={{ overflowX: 'auto' }}>
              <table style={{ 
                width: '100%', 
                borderCollapse: 'collapse',
                background: 'rgba(255,255,255,0.05)'
              }}>
                <thead>
                  <tr style={{ background: 'rgba(255,255,255,0.1)' }}>
                    <th style={{ padding: '1rem', color: 'white', textAlign: 'left' }}>Order ID</th>
                    <th style={{ padding: '1rem', color: 'white', textAlign: 'left' }}>Customer</th>
                    <th style={{ padding: '1rem', color: 'white', textAlign: 'left' }}>Amount</th>
                    <th style={{ padding: '1rem', color: 'white', textAlign: 'left' }}>Status</th>
                    <th style={{ padding: '1rem', color: 'white', textAlign: 'left' }}>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {recentOrders.map((order) => (
                    <tr key={order.id} style={{ borderBottom: '1px solid rgba(255,255,255,0.1)' }}>
                      <td style={{ padding: '1rem', color: 'white' }}>#{order.id}</td>
                      <td style={{ padding: '1rem', color: 'white' }}>{order.customer_name}</td>
                      <td style={{ padding: '1rem', color: 'white', fontWeight: '600' }}>
                        {formatIndianCurrency(order.total_amount)}
                      </td>
                      <td style={{ padding: '1rem', color: 'white' }}>
                        <span style={{
                          background: getStatusColor(order.status),
                          padding: '0.25rem 0.75rem',
                          borderRadius: '12px',
                          fontSize: '0.8rem',
                          fontWeight: '600'
                        }}>
                          {order.status}
                        </span>
                      </td>
                      <td style={{ padding: '1rem', color: 'white' }}>
                        <select 
                          value={order.status}
                          onChange={(e) => handleUpdateOrderStatus(order.id, e.target.value)}
                          style={{
                            padding: '0.5rem',
                            borderRadius: '4px',
                            border: '1px solid rgba(255,255,255,0.3)',
                            background: 'rgba(255,255,255,0.1)',
                            color: 'white'
                          }}
                        >
                          <option value="pending">Pending</option>
                          <option value="accepted">Accept</option>
                          <option value="preparing">Preparing</option>
                          <option value="ready">Ready</option>
                          <option value="completed">Complete</option>
                        </select>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {activeTab === 'menu' && (
          <div style={{ 
            background: 'rgba(255,255,255,0.1)', 
            padding: '1.5rem', 
            borderRadius: '16px',
            backdropFilter: 'blur(10px)'
          }}>
            <h3 style={{ color: 'white', marginBottom: '1rem' }}>🍽️ Menu Management</h3>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: '1rem' }}>
              {menu.map((item) => (
                <div key={item.id} style={{
                  background: 'rgba(255,255,255,0.05)',
                  padding: '1rem',
                  borderRadius: '12px',
                  border: '1px solid rgba(255,255,255,0.1)'
                }}>
                  <div style={{ color: 'white', fontWeight: '600', marginBottom: '0.5rem' }}>
                    {item.name}
                  </div>
                  <div style={{ color: '#fff', fontSize: '0.9rem', marginBottom: '0.5rem' }}>
                    {item.description}
                  </div>
                  <div style={{ 
                    display: 'flex', 
                    justifyContent: 'space-between', 
                    alignItems: 'center',
                    color: 'white'
                  }}>
                    <span style={{ fontSize: '1.2rem', fontWeight: '700' }}>
                      {formatIndianCurrency(item.price)}
                    </span>
                    <span style={{
                      padding: '0.25rem 0.75rem',
                      borderRadius: '12px',
                      fontSize: '0.8rem',
                      background: item.is_available ? '#27ae60' : '#e74c3c'
                    }}>
                      {item.is_available ? 'Available' : 'Unavailable'}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {activeTab === 'inventory' && (
          <div style={{ 
            background: 'rgba(255,255,255,0.1)', 
            padding: '1.5rem', 
            borderRadius: '16px',
            backdropFilter: 'blur(10px)'
          }}>
            <h3 style={{ color: 'white', marginBottom: '1rem' }}>📦 Inventory Status</h3>
            
            {/* Low Stock Alerts */}
            {lowStockItems.length > 0 && (
              <div style={{ marginBottom: '2rem' }}>
                <h4 style={{ color: '#e74c3c', marginBottom: '1rem' }}>
                  ⚠️ Low Stock Alerts ({lowStockItems.length} items)
                </h4>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(250px, 1fr))', gap: '1rem' }}>
                  {lowStockItems.map((item) => (
                    <div key={item.id} style={{
                      background: 'rgba(231, 76, 60, 0.2)',
                      padding: '1rem',
                      borderRadius: '8px',
                      border: '1px solid rgba(231, 76, 60, 0.5)'
                    }}>
                      <div style={{ color: 'white', fontWeight: '600', marginBottom: '0.5rem' }}>
                        {item.item_name}
                      </div>
                      <div style={{ display: 'flex', justifyContent: 'space-between', color: 'white' }}>
                        <span>Stock: {item.current_stock}</span>
                        <span>Min: {item.min_stock_level}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Inventory Overview */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))', gap: '1rem' }}>
              {inventory.slice(0, 8).map((item) => (
                <div key={item.id} style={{
                  background: 'rgba(255,255,255,0.05)',
                  padding: '1rem',
                  borderRadius: '12px',
                  border: '1px solid rgba(255,255,255,0.1)'
                }}>
                  <div style={{ color: 'white', fontWeight: '600', marginBottom: '0.5rem' }}>
                    {item.item_name}
                  </div>
                  <div style={{ 
                    display: 'flex', 
                    justifyContent: 'space-between', 
                    alignItems: 'center',
                    color: 'white'
                  }}>
                    <div>
                      <div style={{ fontSize: '0.9rem' }}>Current Stock</div>
                      <div style={{ 
                        fontSize: '1.5rem', 
                        fontWeight: '700',
                        color: getStockLevelColor(item.current_stock, item.min_stock_level)
                      }}>
                        {item.current_stock}
                      </div>
                    </div>
                    <div style={{ textAlign: 'right' }}>
                      <div style={{ fontSize: '1.1rem', fontWeight: '700' }}>
                        {formatIndianCurrency(item.current_stock * item.unit_cost)}
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default UnifiedDashboard;
