export default function Orders({ orders }) {
  const statusClass = (status) => {
    const key = (status || '').toLowerCase();
    if (key === 'confirmed') return 'tag-confirmed';
    if (key === 'delivered') return 'tag-delivered';
    if (key === 'cancelled') return 'tag-cancelled';
    return 'tag-pending';
  };

  return (
    <div>
      <div className="section-header">
        <h2>My Orders</h2>
      </div>

      {orders.length === 0 ? (
        <div className="empty-state">
          <p>You have not placed any orders yet.</p>
        </div>
      ) : (
        orders.map((order) => (
          <div key={order.id} className="order-card">
            <div className="order-header">
              <div>
                <strong>Order #{order.id}</strong>{' '}
                <span style={{ color: 'var(--muted)', fontSize: '0.88rem' }}>
                  &middot; {new Date(order.created_at).toLocaleString()}
                </span>
              </div>
              <span className={`tag ${statusClass(order.status)}`}>{order.status}</span>
            </div>
            <p style={{ fontSize: '0.9rem', color: 'var(--muted)' }}>
              <strong>Delivery Address:</strong> {order.delivery_address}
              {order.phone ? ` | Phone: ${order.phone}` : ''}
            </p>
            <ul className="order-items-list">
              {order.items.map((item, idx) => (
                <li key={idx} style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span>
                    {item.item_name} <strong>&times;{item.quantity}</strong>
                  </span>
                  <span>₹{(Number(item.price) * item.quantity).toFixed(2)}</span>
                </li>
              ))}
            </ul>
            <div style={{ marginTop: '0.85rem', display: 'flex', justifyContent: 'space-between', fontWeight: 700 }}>
              <span style={{ fontSize: '0.86rem', color: 'var(--primary)' }}>
                {order.payment_method}
              </span>
              <span>Total: ₹{Number(order.total_amount).toFixed(2)}</span>
            </div>
          </div>
        ))
      )}
    </div>
  );
}
