import React from 'react';

interface LoadingSpinnerProps {
  size?: 'small' | 'medium' | 'large';
  message?: string;
}

const LoadingSpinner: React.FC<LoadingSpinnerProps> = ({ size = 'medium', message }) => {
  const getSize = () => {
    switch (size) {
      case 'small': return '20px';
      case 'large': return '60px';
      default: return '40px';
    }
  };

  return (
    <div style={{ 
      display: 'flex', 
      flexDirection: 'column', 
      alignItems: 'center', 
      justifyContent: 'center',
      padding: '2rem'
    }}>
      <div 
        style={{
          width: getSize(),
          height: getSize(),
          border: '4px solid #f3f3f3',
          borderTop: `4px solid #3498db`,
          borderRadius: '50%',
          animation: 'spin 1s linear infinite'
        }}
      />
      {message && (
        <p style={{ 
          marginTop: '1rem', 
          color: '#6c757d',
          fontSize: '0.9rem'
        }}>
          {message}
        </p>
      )}
    </div>
  );
};

export default LoadingSpinner;
