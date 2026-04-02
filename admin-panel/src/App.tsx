import React, { useState, useEffect } from 'react';
import InventoryManagement from './components/InventoryManagement';

const App: React.FC = () => {
  const [activeSection, setActiveSection] = useState('inventory');

  return (
    <div className="container">
      <header className="header">
        <h1>🏢 UC-POS Admin Panel</h1>
      </header>

      <div style={{ display: 'flex', minHeight: '100vh' }}>
        <aside className="sidebar">
          <div className="nav-section">
            <div className="nav-section-title">Main Menu</div>
            <a 
              href="#inventory" 
              className={`nav-item ${activeSection === 'inventory' ? 'active' : ''}`}
              onClick={(e) => {
                e.preventDefault();
                setActiveSection('inventory');
              }}
            >
              📦 Inventory Management
            </a>
            <a 
              href="#reports" 
              className={`nav-item ${activeSection === 'reports' ? 'active' : ''}`}
              onClick={(e) => {
                e.preventDefault();
                setActiveSection('reports');
              }}
            >
              📊 Reports & Analytics
            </a>
            <a 
              href="#menu" 
              className={`nav-item ${activeSection === 'menu' ? 'active' : ''}`}
              onClick={(e) => {
                e.preventDefault();
                setActiveSection('menu');
              }}
            >
              🍽️ Menu Management
            </a>
            <a 
              href="#users" 
              className={`nav-item ${activeSection === 'users' ? 'active' : ''}`}
              onClick={(e) => {
                e.preventDefault();
                setActiveSection('users');
              }}
            >
              👥 User Management
            </a>
          </div>
        </aside>

        <main className="main-content">
          {activeSection === 'inventory' && <InventoryManagement />}
          
          {activeSection === 'reports' && (
            <div className="card">
              <div className="card-header">
                <h2 className="card-title">📊 Reports & Analytics</h2>
              </div>
              <div style={{ textAlign: 'center', padding: '3rem', color: '#6c757d' }}>
                <h3>Coming Soon</h3>
                <p>Advanced reporting and analytics features will be available in the next update.</p>
              </div>
            </div>
          )}
          
          {activeSection === 'menu' && (
            <div className="card">
              <div className="card-header">
                <h2 className="card-title">🍽️ Menu Management</h2>
              </div>
              <div style={{ textAlign: 'center', padding: '3rem', color: '#6c757d' }}>
                <h3>Coming Soon</h3>
                <p>Menu item management, pricing, and category organization features will be available soon.</p>
              </div>
            </div>
          )}
          
          {activeSection === 'users' && (
            <div className="card">
              <div className="card-header">
                <h2 className="card-title">👥 User Management</h2>
              </div>
              <div style={{ textAlign: 'center', padding: '3rem', color: '#6c757d' }}>
                <h3>Coming Soon</h3>
                <p>User role management, permissions, and access control features will be available soon.</p>
              </div>
            </div>
          )}
        </main>
      </div>
    </div>
  );
};

export default App;
