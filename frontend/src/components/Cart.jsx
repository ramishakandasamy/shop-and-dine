import { useMemo, useState } from 'react';
import api from '../api';

export default function Cart({ cart, onUpdateQty, onRemove, onClearCart, user, onRequireLogin, onOrderPlaced, notify }) {
  const [address, setAddress] = useState('');
  const [phone, setPhone] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const subtotal = useMemo(
    () => cart.reduce((sum, item) => sum + Number(item.price) * item.quantity, 0),
    [cart]
  );

  const handlePlaceOrder = async (e) => {
    e.preventDefault();
    if (!user) {
      notify('Please sign in to place your order.', 'error');
      onRequireLogin();
      return;
    }
    setSubmitting(true);
    try {
      await api.post('orders/', {
        delivery_address: address.trim(),
        phone: phone.trim(),
        items: cart.map(({ item_type, item_name, price, quantity }) => ({
          item_type,
          item_name,
          price,
          quantity,
        })),
      });
      setAddress('');
      setPhone('');
      onClearCart();
      notify('Order placed successfully (Cash on Delivery)!', 'success');
      onOrderPlaced();
    } catch {
      notify('Failed to place order. Please check your details.', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  if (cart.length === 0) {
    return (
      <div className="empty-state">
        <h2 style={{ color: 'var(--text)', marginBottom: '0.5rem' }}>Your Cart is Empty</h2>
        <p>Explore our products and restaurant menus to add items.</p>
      </div>
    );
  }

  return (
    <div>
      <div className="section-header">
        <h2>Your Shopping Cart</h2>
        <button className="btn btn-secondary btn-sm" onClick={onClearCart}>
          Clear Cart
        </button>
      </div>

      <div className="cart-layout">
        <div className="panel">
          {cart.map((item) => (
            <div key={item.key} className="cart-item-row">
              <div style={{ flex: 1, minWidth: 180 }}>
                <span className="tag" style={{ marginBottom: '0.25rem' }}>
                  {item.item_type === 'product' ? 'Product' : 'Restaurant'}
                </span>
                <div style={{ fontWeight: 700 }}>{item.item_name}</div>
                <div style={{ color: 'var(--muted)', fontSize: '0.88rem' }}>
                  ₹{Number(item.price).toFixed(2)} each
                </div>
              </div>

              <div className="qty-control">
                <button type="button" onClick={() => onUpdateQty(item.key, -1)}>−</button>
                <span>{item.quantity}</span>
                <button type="button" onClick={() => onUpdateQty(item.key, 1)}>+</button>
              </div>

              <div style={{ fontWeight: 700, minWidth: 85, textAlign: 'right' }}>
                ₹{(Number(item.price) * item.quantity).toFixed(2)}
              </div>

              <button
                type="button"
                className="btn btn-danger btn-sm"
                onClick={() => onRemove(item.key)}
              >
                Remove
              </button>
            </div>
          ))}
        </div>

        <div className="panel">
          <h3 style={{ marginBottom: '1rem' }}>Order Summary</h3>
          <div className="summary-row">
            <span>Items ({cart.reduce((s, i) => s + i.quantity, 0)})</span>
            <span>₹{subtotal.toFixed(2)}</span>
          </div>
          <div className="summary-row">
            <span>Delivery Fee</span>
            <span style={{ color: 'var(--success)', fontWeight: 600 }}>FREE</span>
          </div>
          <div className="summary-row summary-total">
            <span>Total Payable</span>
            <span>₹{subtotal.toFixed(2)}</span>
          </div>

          <div className="cod-box">
            <strong>Payment Method:</strong> Cash on Delivery (No online payment required).
          </div>

          <form onSubmit={handlePlaceOrder}>
            <div className="form-group">
              <label>Contact Phone</label>
              <input
                className="input"
                type="tel"
                placeholder="e.g. 9876543210"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                required
              />
            </div>
            <div className="form-group">
              <label>Delivery Address</label>
              <textarea
                className="input"
                rows="3"
                placeholder="House no., street, landmark, city..."
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                required
              />
            </div>
            <button className="btn btn-primary btn-block" type="submit" disabled={submitting}>
              {submitting ? 'Placing Order...' : 'Place Order (Cash on Delivery)'}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
