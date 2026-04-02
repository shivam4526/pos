import React, { useState, useEffect } from 'react';
import { InventoryItem, StockMovement } from '../types';
import { inventoryService } from '../services/api';

const InventoryManagement: React.FC = () => {
  const [inventory, setInventory] = useState<InventoryItem[]>([]);
  const [lowStockItems, setLowStockItems] = useState<InventoryItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedItem, setSelectedItem] = useState<InventoryItem | null>(null);
  const [showStockModal, setShowStockModal] = useState(false);
  const [stockForm, setStockForm] = useState({
    quantity: 1,
    movementType: 'IN',
    reason: ''
  });

  const OUTLET_ID = 1;

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      setLoading(true);
      const [inventoryData, lowStockData] = await Promise.all([
        inventoryService.getInventory(OUTLET_ID),
        inventoryService.getLowStockItems(OUTLET_ID)
      ]);
      
      setInventory(inventoryData);
      setLowStockItems(lowStockData);
    } catch (error) {
      console.error('Error loading inventory:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleStockUpdate = async () => {
    if (!selectedItem) return;

    try {
      await inventoryService.updateStock(
        selectedItem.id,
        stockForm.quantity,
        stockForm.movementType,
        stockForm.reason
      );
      
      setShowStockModal(false);
      setSelectedItem(null);
      setStockForm({ quantity: 1, movementType: 'IN', reason: '' });
      loadData(); // Refresh data
    } catch (error) {
      console.error('Error updating stock:', error);
    }
  };

  const getStockLevelColor = (currentStock: number, minLevel: number) => {
    if (currentStock <= minLevel) return '#e74c3c';
    if (currentStock <= minLevel * 2) return '#f39c12';
    return '#27ae60';
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD'
    }).format(amount);
  };

  if (loading) {
    return (
      <div style={{ textAlign: 'center', padding: '2rem' }}>
        <div style={{ 
          width: '40px', 
          height: '40px', 
          border: '4px solid #f3f3f3',
          borderTop: '4px solid #3498db',
          borderRadius: '50%',
          animation: 'spin 1s linear infinite',
          margin: '0 auto 1rem'
        }} />
        <p>Loading inventory...</p>
      </div>
    );
  }

  return (
    <div style={{ display: 'flex', minHeight: '100vh' }}>
      <div className="sidebar">
        <div className="nav-section">
          <div className="nav-section-title">Main Menu</div>
          <a href="#inventory" className="nav-item active">
            📦 Inventory
          </a>
          <a href="#low-stock" className="nav-item">
            ⚠️ Low Stock Alerts
          </a>
        </div>
      </div>

      <div className="main-content">
        <div className="card">
          <div className="card-header">
            <h2 className="card-title">Inventory Management</h2>
            <span style={{ color: '#6c757d' }}>
              {inventory.length} items • {lowStockItems.length} low stock alerts
            </span>
          </div>

          <div className="stats-grid">
            <div className="stat-item">
              <span className="stat-value">{inventory.length}</span>
              <span className="stat-label">Total Items</span>
            </div>
            <div className="stat-item">
              <span className="stat-value">{lowStockItems.length}</span>
              <span className="stat-label">Low Stock</span>
            </div>
          </div>
        </div>

        <div className="card">
          <div className="card-header">
            <h3>Current Inventory</h3>
          </div>
          
          <div style={{ overflowX: 'auto' }}>
            <table className="table">
              <thead>
                <tr>
                  <th>Item Name</th>
                  <th>Current Stock</th>
                  <th>Min Level</th>
                  <th>Unit Cost</th>
                  <th>Selling Price</th>
                  <th>Total Value</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {inventory.map((item) => (
                  <tr key={item.id}>
                    <td>{item.item_name}</td>
                    <td>
                      <span 
                        style={{ 
                          color: getStockLevelColor(item.current_stock, item.min_stock_level),
                          fontWeight: '600'
                        }}
                      >
                        {item.current_stock}
                      </span>
                    </td>
                    <td>{item.min_stock_level}</td>
                    <td>{formatCurrency(item.unit_cost)}</td>
                    <td>{formatCurrency(item.selling_price)}</td>
                    <td>{formatCurrency(item.current_stock * item.unit_cost)}</td>
                    <td>
                      <button 
                        className="btn btn-primary"
                        onClick={() => setSelectedItem(item)}
                        style={{ fontSize: '0.8rem', padding: '0.5rem 1rem' }}
                      >
                        Manage
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {lowStockItems.length > 0 && (
          <div className="card">
            <div className="card-header">
              <h3>⚠️ Low Stock Alerts</h3>
            </div>
            <div style={{ overflowX: 'auto' }}>
              <table className="table">
                <thead>
                  <tr>
                    <th>Item Name</th>
                    <th>Current Stock</th>
                    <th>Min Level</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {lowStockItems.map((item) => (
                    <tr key={item.id}>
                      <td style={{ color: '#e74c3c', fontWeight: '600' }}>
                        {item.item_name}
                      </td>
                      <td style={{ color: '#e74c3c', fontWeight: '600' }}>
                        {item.current_stock}
                      </td>
                      <td>{item.min_stock_level}</td>
                      <td>
                        <button 
                          className="btn btn-warning"
                          onClick={() => setSelectedItem(item)}
                          style={{ fontSize: '0.8rem', padding: '0.5rem 1rem' }}
                        >
                          Restock
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>

      {showStockModal && selectedItem && (
        <div style={{
          position: 'fixed',
          top: 0,
          left: 0,
          width: '100%',
          height: '100%',
          background: 'rgba(0,0,0,0.5)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 1000
        }}>
          <div style={{
            background: 'white',
            padding: '2rem',
            borderRadius: '12px',
            maxWidth: '500px',
            width: '90%'
          }}>
            <h3>Manage Stock - {selectedItem.item_name}</h3>
            <p><strong>Current Stock:</strong> {selectedItem.current_stock}</p>
            
            <div style={{ marginBottom: '1rem' }}>
              <label style={{ display: 'block', marginBottom: '0.5rem' }}>
                Movement Type:
              </label>
              <select
                value={stockForm.movementType}
                onChange={(e) => setStockForm({...stockForm, movementType: e.target.value})}
                style={{ width: '100%', padding: '0.5rem', border: '1px solid #ddd', borderRadius: '4px' }}
              >
                <option value="IN">Stock In</option>
                <option value="OUT">Stock Out</option>
                <option value="ADJUSTMENT">Adjustment</option>
                <option value="WASTE">Waste</option>
              </select>
            </div>

            <div style={{ marginBottom: '1rem' }}>
              <label style={{ display: 'block', marginBottom: '0.5rem' }}>
                Quantity:
              </label>
              <input
                type="number"
                value={stockForm.quantity}
                onChange={(e) => setStockForm({...stockForm, quantity: parseInt(e.target.value)})}
                style={{ width: '100%', padding: '0.5rem', border: '1px solid #ddd', borderRadius: '4px' }}
                min="1"
              />
            </div>

            <div style={{ marginBottom: '1rem' }}>
              <label style={{ display: 'block', marginBottom: '0.5rem' }}>
                Reason:
              </label>
              <input
                type="text"
                value={stockForm.reason}
                onChange={(e) => setStockForm({...stockForm, reason: e.target.value})}
                style={{ width: '100%', padding: '0.5rem', border: '1px solid #ddd', borderRadius: '4px' }}
                placeholder="Optional reason for stock movement"
              />
            </div>

            <div style={{ display: 'flex', gap: '1rem', justifyContent: 'flex-end' }}>
              <button 
                className="btn btn-secondary"
                onClick={() => setShowStockModal(false)}
              >
                Cancel
              </button>
              <button 
                className="btn btn-primary"
                onClick={handleStockUpdate}
              >
                Update Stock
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default InventoryManagement;
