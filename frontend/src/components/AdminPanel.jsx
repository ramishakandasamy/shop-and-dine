import { useState } from 'react';
import api from '../api';

const EMPTY_PROD = { id: null, name: '', category: 'General', price: '', stock: 0, description: '', image_url: '' };
const EMPTY_REST = { id: null, name: '', cuisine: '', address: '', rating: 4.5, image_url: '' };
const EMPTY_MENU = { id: null, restaurant: '', name: '', price: '', description: '', is_veg: true, is_available: true };

export default function AdminPanel({ products, restaurants, orders, refreshData, refreshOrders, notify }) {
  const [tab, setTab] = useState('products');
  const [prodForm, setProdForm] = useState(EMPTY_PROD);
  const [restForm, setRestForm] = useState(EMPTY_REST);
  const [menuForm, setMenuForm] = useState(EMPTY_MENU);

  const saveProduct = async (e) => {
    e.preventDefault();
    try {
      if (prodForm.id) {
        await api.put(`products/${prodForm.id}/`, prodForm);
        notify('Product updated.', 'success');
      } else {
        await api.post('products/', prodForm);
        notify('Product added.', 'success');
      }
      setProdForm(EMPTY_PROD);
      refreshData();
    } catch {
      notify('Could not save product.', 'error');
    }
  };

  const deleteProduct = async (id) => {
    if (!window.confirm('Delete this product?')) return;
    await api.delete(`products/${id}/`);
    notify('Product deleted.', 'success');
    refreshData();
  };

  const saveRestaurant = async (e) => {
    e.preventDefault();
    try {
      if (restForm.id) {
        await api.put(`restaurants/${restForm.id}/`, restForm);
        notify('Restaurant updated.', 'success');
      } else {
        await api.post('restaurants/', restForm);
        notify('Restaurant added.', 'success');
      }
      setRestForm(EMPTY_REST);
      refreshData();
    } catch {
      notify('Could not save restaurant.', 'error');
    }
  };

  const deleteRestaurant = async (id) => {
    if (!window.confirm('Delete this restaurant and its menu items?')) return;
    await api.delete(`restaurants/${id}/`);
    notify('Restaurant deleted.', 'success');
    refreshData();
  };

  const saveMenuItem = async (e) => {
    e.preventDefault();
    try {
      if (menuForm.id) {
        await api.put(`menu-items/${menuForm.id}/`, menuForm);
        notify('Menu item updated.', 'success');
      } else {
        await api.post('menu-items/', menuForm);
        notify('Menu item added.', 'success');
      }
      setMenuForm(EMPTY_MENU);
      refreshData();
    } catch {
      notify('Could not save menu item.', 'error');
    }
  };

  const deleteMenuItem = async (id) => {
    if (!window.confirm('Delete this menu item?')) return;
    await api.delete(`menu-items/${id}/`);
    notify('Menu item deleted.', 'success');
    refreshData();
  };

  const updateOrderStatus = async (orderId, status) => {
    try {
      await api.patch(`orders/${orderId}/`, { status });
      notify(`Order #${orderId} marked as ${status}.`, 'success');
      refreshOrders();
    } catch {
      notify('Failed to update order status.', 'error');
    }
  };

  return (
    <div>
      <div className="section-header">
        <h2>Admin Management Panel</h2>
      </div>

      <div className="admin-tabs">
        {['products', 'restaurants', 'menu', 'orders'].map((key) => (
          <button
            key={key}
            className={`pill ${tab === key ? 'active' : ''}`}
            onClick={() => setTab(key)}
          >
            {key === 'products' && `Products (${products.length})`}
            {key === 'restaurants' && `Restaurants (${restaurants.length})`}
            {key === 'menu' && 'Menu Items'}
            {key === 'orders' && `Orders (${orders.length})`}
          </button>
        ))}
      </div>

      {tab === 'products' && (
        <div className="panel">
          <h3 style={{ marginBottom: '0.85rem' }}>
            {prodForm.id ? 'Edit Product' : 'Add New Product'}
          </h3>
          <form onSubmit={saveProduct}>
            <div className="admin-form-grid">
              <input className="input" placeholder="Product Name" value={prodForm.name} onChange={(e) => setProdForm({ ...prodForm, name: e.target.value })} required />
              <input className="input" placeholder="Category" value={prodForm.category} onChange={(e) => setProdForm({ ...prodForm, category: e.target.value })} required />
              <input className="input" type="number" step="0.01" placeholder="Price (₹)" value={prodForm.price} onChange={(e) => setProdForm({ ...prodForm, price: e.target.value })} required />
              <input className="input" type="number" placeholder="Stock Qty" value={prodForm.stock} onChange={(e) => setProdForm({ ...prodForm, stock: e.target.value })} required />
              <input className="input" placeholder="Image URL (optional)" value={prodForm.image_url} onChange={(e) => setProdForm({ ...prodForm, image_url: e.target.value })} />
              <input className="input" placeholder="Description" value={prodForm.description} onChange={(e) => setProdForm({ ...prodForm, description: e.target.value })} />
            </div>
            <div style={{ display: 'flex', gap: '0.6rem' }}>
              <button className="btn btn-primary" type="submit">
                {prodForm.id ? 'Update Product' : 'Add Product'}
              </button>
              {prodForm.id && (
                <button className="btn btn-secondary" type="button" onClick={() => setProdForm(EMPTY_PROD)}>
                  Cancel
                </button>
              )}
            </div>
          </form>

          <div className="table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Category</th>
                  <th>Price</th>
                  <th>Stock</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {products.map((p) => (
                  <tr key={p.id}>
                    <td><strong>{p.name}</strong></td>
                    <td>{p.category}</td>
                    <td>₹{Number(p.price).toFixed(2)}</td>
                    <td>{p.stock}</td>
                    <td className="actions-cell">
                      <button className="btn btn-secondary btn-sm" onClick={() => setProdForm(p)}>Edit</button>
                      <button className="btn btn-danger btn-sm" onClick={() => deleteProduct(p.id)}>Delete</button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {tab === 'restaurants' && (
        <div className="panel">
          <h3 style={{ marginBottom: '0.85rem' }}>
            {restForm.id ? 'Edit Restaurant' : 'Add New Restaurant'}
          </h3>
          <form onSubmit={saveRestaurant}>
            <div className="admin-form-grid">
              <input className="input" placeholder="Restaurant Name" value={restForm.name} onChange={(e) => setRestForm({ ...restForm, name: e.target.value })} required />
              <input className="input" placeholder="Cuisine" value={restForm.cuisine} onChange={(e) => setRestForm({ ...restForm, cuisine: e.target.value })} required />
              <input className="input" placeholder="Address" value={restForm.address} onChange={(e) => setRestForm({ ...restForm, address: e.target.value })} required />
              <input className="input" type="number" step="0.1" min="1" max="5" placeholder="Rating" value={restForm.rating} onChange={(e) => setRestForm({ ...restForm, rating: e.target.value })} />
              <input className="input" placeholder="Image URL (optional)" value={restForm.image_url} onChange={(e) => setRestForm({ ...restForm, image_url: e.target.value })} />
            </div>
            <div style={{ display: 'flex', gap: '0.6rem' }}>
              <button className="btn btn-primary" type="submit">
                {restForm.id ? 'Update Restaurant' : 'Add Restaurant'}
              </button>
              {restForm.id && (
                <button className="btn btn-secondary" type="button" onClick={() => setRestForm(EMPTY_REST)}>
                  Cancel
                </button>
              )}
            </div>
          </form>

          <div className="table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Cuisine</th>
                  <th>Rating</th>
                  <th>Address</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {restaurants.map((r) => (
                  <tr key={r.id}>
                    <td><strong>{r.name}</strong></td>
                    <td>{r.cuisine}</td>
                    <td>★ {r.rating}</td>
                    <td>{r.address}</td>
                    <td className="actions-cell">
                      <button
                        className="btn btn-secondary btn-sm"
                        onClick={() =>
                          setRestForm({
                            id: r.id,
                            name: r.name,
                            cuisine: r.cuisine,
                            address: r.address,
                            rating: r.rating,
                            image_url: r.image_url || '',
                          })
                        }
                      >
                        Edit
                      </button>
                      <button className="btn btn-danger btn-sm" onClick={() => deleteRestaurant(r.id)}>Delete</button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {tab === 'menu' && (
        <div className="panel">
          <h3 style={{ marginBottom: '0.85rem' }}>
            {menuForm.id ? 'Edit Menu Item' : 'Add New Menu Item'}
          </h3>
          <form onSubmit={saveMenuItem}>
            <div className="admin-form-grid">
              <select
                className="input"
                value={menuForm.restaurant}
                onChange={(e) => setMenuForm({ ...menuForm, restaurant: e.target.value })}
                required
              >
                <option value="">Select Restaurant</option>
                {restaurants.map((r) => (
                  <option key={r.id} value={r.id}>{r.name}</option>
                ))}
              </select>
              <input className="input" placeholder="Dish Name" value={menuForm.name} onChange={(e) => setMenuForm({ ...menuForm, name: e.target.value })} required />
              <input className="input" type="number" step="0.01" placeholder="Price (₹)" value={menuForm.price} onChange={(e) => setMenuForm({ ...menuForm, price: e.target.value })} required />
              <input className="input" placeholder="Description" value={menuForm.description} onChange={(e) => setMenuForm({ ...menuForm, description: e.target.value })} />
              <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.9rem' }}>
                <input type="checkbox" checked={menuForm.is_veg} onChange={(e) => setMenuForm({ ...menuForm, is_veg: e.target.checked })} />
                Vegetarian
              </label>
              <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.9rem' }}>
                <input type="checkbox" checked={menuForm.is_available} onChange={(e) => setMenuForm({ ...menuForm, is_available: e.target.checked })} />
                Available
              </label>
            </div>
            <div style={{ display: 'flex', gap: '0.6rem' }}>
              <button className="btn btn-primary" type="submit">
                {menuForm.id ? 'Update Dish' : 'Add Dish'}
              </button>
              {menuForm.id && (
                <button className="btn btn-secondary" type="button" onClick={() => setMenuForm(EMPTY_MENU)}>
                  Cancel
                </button>
              )}
            </div>
          </form>

          <div className="table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Restaurant</th>
                  <th>Dish</th>
                  <th>Price</th>
                  <th>Type</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {restaurants.flatMap((r) =>
                  r.menu_items.map((m) => (
                    <tr key={m.id}>
                      <td>{r.name}</td>
                      <td><strong>{m.name}</strong></td>
                      <td>₹{Number(m.price).toFixed(2)}</td>
                      <td><span className={`tag ${m.is_veg ? 'tag-veg' : 'tag-nonveg'}`}>{m.is_veg ? 'Veg' : 'Non-Veg'}</span></td>
                      <td>{m.is_available ? 'Available' : 'Hidden'}</td>
                      <td className="actions-cell">
                        <button className="btn btn-secondary btn-sm" onClick={() => setMenuForm(m)}>Edit</button>
                        <button className="btn btn-danger btn-sm" onClick={() => deleteMenuItem(m.id)}>Delete</button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {tab === 'orders' && (
        <div className="panel">
          <h3 style={{ marginBottom: '0.85rem' }}>Customer Orders</h3>
          <div className="table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Order ID</th>
                  <th>Customer</th>
                  <th>Address</th>
                  <th>Total</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {orders.map((o) => (
                  <tr key={o.id}>
                    <td><strong>#{o.id}</strong></td>
                    <td>{o.username}</td>
                    <td>{o.delivery_address}</td>
                    <td>₹{Number(o.total_amount).toFixed(2)}</td>
                    <td>
                      <select
                        className="input"
                        style={{ padding: '0.35rem 0.5rem', width: 'auto' }}
                        value={o.status}
                        onChange={(e) => updateOrderStatus(o.id, e.target.value)}
                      >
                        <option value="Pending">Pending</option>
                        <option value="Confirmed">Confirmed</option>
                        <option value="Delivered">Delivered</option>
                        <option value="Cancelled">Cancelled</option>
                      </select>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
