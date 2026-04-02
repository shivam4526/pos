import React, { useState, useEffect } from 'react';

const SimpleDashboard: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'overview' | 'orders' | 'menu' | 'inventory'>('overview');
  const [orders, setOrders] = useState<any[]>([]);
  const [stats, setStats] = useState<any>(null);
  const [menu, setMenu] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const OUTLET_ID = 1;

  useEffect(() => {
    loadDashboardData();
    const interval = setInterval(loadDashboardData, 5000);
    return () => clearInterval(interval);
  }, []);

  const loadDashboardData = async () => {
    try {
      setLoading(true);
      
      // Load all data in parallel
      const [ordersResponse, statsResponse, menuResponse, inventoryResponse] = await Promise.all([
        fetch(`http://localhost:3000/api/orders/${OUTLET_ID}`).then(r => r.json()),
        fetch(`http://localhost:3000/api/dashboard/${OUTLET_ID}`).then(r => r.json()),
        fetch(`http://localhost:3000/api/menu/${OUTLET_ID}`).then(r => r.json()),
        fetch(`http://localhost:3000/api/inventory/${OUTLET_ID}`).then(r => r.json())
      ]);
      
      setOrders(ordersResponse.data || []);
      setStats(statsResponse.data || {});
      
      // Flatten menu items
      const allMenuItems = menuResponse.data ? 
        menuResponse.data.reduce((acc: any[], category: any) => {
          return acc.concat(category.items || []);
        }, []) : [];
      setMenu(allMenuItems);
      
    } catch (err) {
      console.error('Error loading dashboard:', err);
    } finally {
      setLoading(false);
    }
  };

  const formatIndianCurrency = (amount: number): string => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      minimumFractionDigits: 0,
      maximumFractionDigits: 2,
    }).format(amount);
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

  const recentOrders = orders.slice(0, 10);
  const lowStockItems = menu.filter(item => item.current_stock <= item.min_stock_level);

  if (loading) {
    return (
      <div style={{ 
        display: 'flex', 
        justifyContent: 'center', 
        alignItems: 'center', 
        height: '100vh',
        background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
        color: 'white'
      }}>
        <div style={{ textAlign: 'center' }}>
          <div style={{
            width: '50px',
            height: '50px',
            border: '4px solid #ffffff',
            borderTop: '4px solid #3498db',
            borderRadius: '50%',
            animation: 'spin 1s linear infinite',
            margin: '0 auto 2rem'
          }} />
          <h1 style={{ fontSize: '2rem', marginBottom: '1rem' }}>
            🇮🇳 UC-POS Dashboard
          </h1>
          <h2>Loading your restaurant data...</h2>
          <p style={{ opacity: 0.8 }}>Please wait while we fetch the latest information</p>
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
        color: 'white',
        boxShadow: '0 4px 20px rgba(0,0,0,0.1)'
      }}>
        <div style={{ 
          display: 'flex', 
          justifyContent: 'space-between', 
          alignItems: 'center',
          maxWidth: '1200px',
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
              📊 Live Dashboard
            </span>
            <span style={{ 
              background: 'rgba(255,255,255,0.2)', 
              padding: '0.5rem 1rem', 
              borderRadius: '20px',
              fontSize: '0.9rem'
            }}>
              🕒 {new Date().toLocaleTimeString('en-IN')}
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
          maxWidth: '1200px',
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
                  ? 'rgba(255,255,255,0.3)' 
                  : 'rgba(255,255,255,0.1)',
                color: 'white',
                borderRadius: '12px 12px 0 0',
                cursor: 'pointer',
                fontSize: '1rem',
                fontWeight: '600',
                transition: 'all 0.3s ease',
                boxShadow: '0 4px 15px rgba(0,0,0,0.1)'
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

      {/* Content Based on Active Tab */}
      <div style={{ maxWidth: '1200px', margin: '0 auto 2rem', padding: '0 2rem 2rem' }}>
        {activeTab === 'overview' && stats && (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '1.5rem' }}>
            {/* Stats Cards */}
            <div style={{ 
              background: 'rgba(255,255,255,0.1)', 
              padding: '1.5rem', 
              borderRadius: '16px',
              backdropFilter: 'blur(10px)',
              boxShadow: '0 8px 32px rgba(0,0,0,0.15)'
            }}>
              <h3 style={{ color: 'white', marginBottom: '1rem' }}>📈 Today's Performance</h3>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                <div style={{ textAlign: 'center' }}>
                  <div style={{ fontSize: '2.5rem', fontWeight: '700', color: '#3498db' }}>
                    {stats.todayOrders || 0}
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

            {/* Quick Stats */}
            <div style={{ 
              background: 'rgba(255,255,255,0.1)', 
              padding: '1.5rem', 
              borderRadius: '16px',
              backdropFilter: 'blur(10px)',
              boxShadow: '0 8px 32px rgba(0,0,0,0.15)'
            }}>
              <h3 style={{ color: 'white', marginBottom: '1rem' }}>🚀 Quick Actions</h3>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                <a 
                  href="http://localhost:3001" 
                  target="_blank"
                  style={{
                    background: 'rgba(52, 211, 153, 0.2)',
                    padding: '1rem',
                    borderRadius: '8px',
                    color: 'white',
                    textDecoration: 'none',
                    textAlign: 'center',
                    fontWeight: '600'
                  }}
                >
                  🛒 Customer App
                </a>
                <a 
                  href="http://localhost:3002" 
                  target="_blank"
                  style={{
                    background: 'rgba(34, 197, 94, 0.2)',
                    padding: '1rem',
                    borderRadius: '8px',
                    color: 'white',
                    textDecoration: 'none',
                    textAlign: 'center',
                    fontWeight: '600'
                  }}
                >
                  🏪 Merchant Dashboard
                </a>
                <a 
                  href="http://localhost:3003" 
                  target="_blank"
                  style={{
                    background: 'rgba(231, 76, 60, 0.2)',
                    padding: '1rem',
                    borderRadius: '8px',
                    color: 'white',
                    textDecoration: 'none',
                    textAlign: 'center',
                    fontWeight: '600'
                  }}
                >
                  🏢 Admin Panel
                </a>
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
                      <th style={{ padding: '1rem', color: 'white', textAlign: 'left' }}>Amount (₹)</th>
                      <th style={{ padding: '1rem', color: 'white', textAlign: 'left' }}>Status</th>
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
            <h3 style={{ color: 'white', marginBottom: '1rem' }}>🍽️ Menu Items</h3>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: '1rem' }}>
              {menu.slice(0, 12).map((item) => (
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
                      {item.is_available ? '✅ Available' : '❌ Unavailable'}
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
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))', gap: '1rem' }}>
              {menu.slice(0, 8).map((item) => (
                <div key={item.id} style={{
                  background: 'rgba(255,255,255,0.05)',
                  padding: '1rem',
                  borderRadius: '12px',
                  border: '1px solid rgba(255,255,255,0.1)'
                }}>
                  <div style={{ color: 'white', fontWeight: '600', marginBottom: '0.5rem' }}>
                    {item.name}
                  </div>
                  <div style={{ 
                    display: 'flex', 
                    justifyContent: 'space-between', 
                    alignItems: 'center',
                    color: 'white'
                  }}>
                    <div>
                      <div style={{ fontSize: '0.9rem' }}>Stock</div>
                      <div style={{ 
                        fontSize: '1.5rem', 
                        fontWeight: '700',
                        color: item.current_stock <= 10 ? '#e74c3c' : '#27ae60'
                      }}>
                        {item.current_stock || 0}
                      </div>
                    </div>
                    <div style={{ textAlign: 'right' }}>
                      <div style={{ fontSize: '1.1rem', fontWeight: '700' }}>
                        {formatIndianCurrency((item.current_stock || 0) * (item.unit_cost || 0))}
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

export default SimpleDashboard;
