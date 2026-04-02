import React from 'react';

interface OrderFiltersProps {
  onFilterChange: (filters: {
    status: string;
    dateRange: string;
    searchTerm: string;
  }) => void;
  currentFilters: {
    status: string;
    dateRange: string;
    searchTerm: string;
  };
}

const OrderFilters: React.FC<OrderFiltersProps> = ({ onFilterChange, currentFilters }) => {
  return (
    <div style={{ 
      background: 'white', 
      padding: '1rem', 
      borderRadius: '8px', 
      marginBottom: '1rem',
      border: '1px solid #e9ecef'
    }}>
      <div style={{ display: 'flex', gap: '1rem', alignItems: 'center', flexWrap: 'wrap' }}>
        <div>
          <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.9rem', fontWeight: '600' }}>
            Search Orders:
          </label>
          <input
            type="text"
            placeholder="Search by customer name or order ID..."
            value={currentFilters.searchTerm}
            onChange={(e) => onFilterChange({ ...currentFilters, searchTerm: e.target.value })}
            style={{
              padding: '0.5rem',
              border: '1px solid #ddd',
              borderRadius: '4px',
              fontSize: '0.9rem',
              width: '200px'
            }}
          />
        </div>

        <div>
          <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.9rem', fontWeight: '600' }}>
            Status:
          </label>
          <select
            value={currentFilters.status}
            onChange={(e) => onFilterChange({ ...currentFilters, status: e.target.value })}
            style={{
              padding: '0.5rem',
              border: '1px solid #ddd',
              borderRadius: '4px',
              fontSize: '0.9rem'
            }}
          >
            <option value="">All Status</option>
            <option value="pending">Pending</option>
            <option value="accepted">Accepted</option>
            <option value="preparing">Preparing</option>
            <option value="ready">Ready</option>
            <option value="completed">Completed</option>
          </select>
        </div>

        <div>
          <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.9rem', fontWeight: '600' }}>
            Date Range:
          </label>
          <select
            value={currentFilters.dateRange}
            onChange={(e) => onFilterChange({ ...currentFilters, dateRange: e.target.value })}
            style={{
              padding: '0.5rem',
              border: '1px solid #ddd',
              borderRadius: '4px',
              fontSize: '0.9rem'
            }}
          >
            <option value="">All Time</option>
            <option value="today">Today</option>
            <option value="week">This Week</option>
            <option value="month">This Month</option>
          </select>
        </div>

        <button
          onClick={() => onFilterChange({ status: '', dateRange: '', searchTerm: '' })}
          style={{
            padding: '0.5rem 1rem',
            background: '#6c757d',
            color: 'white',
            border: 'none',
            borderRadius: '4px',
            fontSize: '0.9rem',
            cursor: 'pointer'
          }}
        >
          Clear Filters
        </button>
      </div>
    </div>
  );
};

export default OrderFilters;
