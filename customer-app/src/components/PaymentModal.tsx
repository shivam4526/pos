import React, { useState } from 'react';

interface PaymentModalProps {
  isOpen: boolean;
  onClose: () => void;
  onPaymentComplete: (method: 'UPI' | 'CASH') => void;
  total: number;
  orderId: number;
}

const PaymentModal: React.FC<PaymentModalProps> = ({ isOpen, onClose, onPaymentComplete, total, orderId }) => {
  const [selectedMethod, setSelectedMethod] = useState<'UPI' | 'CASH'>('UPI');
  const [upiId, setUpiId] = useState('');
  const [processing, setProcessing] = useState(false);

  const handlePayment = async () => {
    setProcessing(true);
    
    try {
      // Simulate payment processing
      await new Promise(resolve => setTimeout(resolve, 2000));
      
      // Create payment record
      const paymentData = {
        order_id: orderId,
        method: selectedMethod,
        status: 'paid',
        transaction_id: selectedMethod === 'UPI' ? `UPI_${Date.now()}` : `CASH_${Date.now()}`
      };

      const response = await fetch('http://localhost:3000/api/payments', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(paymentData),
      });

      if (response.ok) {
        onPaymentComplete(selectedMethod);
        onClose();
      } else {
        throw new Error('Payment failed');
      }
    } catch (error) {
      console.error('Payment error:', error);
      alert('Payment failed. Please try again.');
    } finally {
      setProcessing(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="modal">
      <div className="modal-content">
        <div className="modal-header">
          <h2 className="modal-title">Complete Payment</h2>
          <p>Order #{orderId}</p>
          <p style={{ fontSize: '1.5rem', fontWeight: 'bold', color: '#27ae60' }}>
            Total: ${total.toFixed(2)}
          </p>
        </div>

        <div style={{ margin: '2rem 0' }}>
          <h3 style={{ marginBottom: '1rem' }}>Select Payment Method</h3>
          
          <div style={{ display: 'flex', gap: '1rem', marginBottom: '2rem' }}>
            <button
              className={`payment-method-btn ${selectedMethod === 'UPI' ? 'selected' : ''}`}
              onClick={() => setSelectedMethod('UPI')}
              style={{ flex: 1, padding: '1rem', border: '2px solid #3498db', borderRadius: '8px', background: selectedMethod === 'UPI' ? '#3498db' : 'white', color: selectedMethod === 'UPI' ? 'white' : '#3498db' }}
            >
              📱 UPI Payment
            </button>
            <button
              className={`payment-method-btn ${selectedMethod === 'CASH' ? 'selected' : ''}`}
              onClick={() => setSelectedMethod('CASH')}
              style={{ flex: 1, padding: '1rem', border: '2px solid #27ae60', borderRadius: '8px', background: selectedMethod === 'CASH' ? '#27ae60' : 'white', color: selectedMethod === 'CASH' ? 'white' : '#27ae60' }}
            >
              💵 Cash Payment
            </button>
          </div>

          {selectedMethod === 'UPI' && (
            <div className="form-group">
              <label className="form-label">UPI ID</label>
              <input
                type="text"
                className="form-input"
                value={upiId}
                onChange={(e) => setUpiId(e.target.value)}
                placeholder="your-upi-id@paytm"
                required
              />
            </div>
          )}

          {selectedMethod === 'CASH' && (
            <div style={{ textAlign: 'center', padding: '1rem', background: '#f8f9fa', borderRadius: '8px' }}>
              <p>🏪 Please pay cash at the counter</p>
              <p style={{ fontSize: '0.9rem', color: '#6c757d' }}>
                Your order will be confirmed once payment is received
              </p>
            </div>
          )}
        </div>

        <div className="modal-actions">
          <button className="btn-secondary" onClick={onClose} disabled={processing}>
            Cancel
          </button>
          <button
            className="btn-primary"
            onClick={handlePayment}
            disabled={processing || (selectedMethod === 'UPI' && !upiId.trim())}
          >
            {processing ? 'Processing...' : `Pay $${total.toFixed(2)}`}
          </button>
        </div>
      </div>
    </div>
  );
};

export default PaymentModal;
