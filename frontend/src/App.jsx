import { useCallback, useEffect, useMemo, useState } from 'react';
import api from './api';
import Auth from './components/Auth';
import Catalog from './components/Catalog';
import Cart from './components/Cart';
import Orders from './components/Orders';
import AdminPanel from './components/AdminPanel';
import Toast from './components/Toast';

export default function App() {
  const [view, setView] = useState('catalog');
  const [user, setUser] = useState(null);
  const [products, setProducts] = useState([]);
  const [restaurants, setRestaurants] = useState([]);
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [toasts, setToasts] = useState([]);
  const [cart, setCart] = useState(() => {
    try {
      const saved = localStorage.getItem('shop_dine_cart');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    localStorage.setItem('shop_dine_cart', JSON.stringify(cart));
  }, [cart]);

  const notify = useCallback((message, type = 'info') => {
    const id = Date.now() + Math.random();
    setToasts((prev) => [...prev, { id, message, type }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3200);
  }, []);

  const fetchData = useCallback(async () => {
    try {
      const [prodRes, restRes] = await Promise.all([
        api.get('products/'),
        api.get('restaurants/'),
      ]);
      setProducts(prodRes.data);
      setRestaurants(restRes.data);
    } catch {
      notify('Could not load catalog from backend API.', 'error');
    } finally {
      setLoading(false);
    }
  }, [notify]);

  const fetchOrders = useCallback(async () => {
    if (!localStorage.getItem('access_token')) return;
    try {
      const res = await api.get('orders/');
      setOrders(res.data);
    } catch {
      // ignore if token expired
    }
  }, []);

  useEffect(() => {
    fetchData();
    if (localStorage.getItem('access_token')) {
      api
        .get('auth/me/')
        .then((res) => {
          setUser(res.data);
          fetchOrders();
        })
        .catch(() => localStorage.removeItem('access_token'));
    }
  }, [fetchData, fetchOrders]);

  const cartCount = useMemo(
    () => cart.reduce((sum, item) => sum + item.quantity, 0),
    [cart]
  );

  const addToCart = useCallback(
    (item) => {
      setCart((prev) => {
        const existing = prev.find((i) => i.key === item.key);
        if (existing) {
          return prev.map((i) =>
            i.key === item.key ? { ...i, quantity: i.quantity + 1 } : i
          );
        }
        return [...prev, { ...item, quantity: 1 }];
      });
      notify(`Added "${item.item_name}" to cart`, 'success');
    },
    [notify]
  );

  const updateQty = useCallback((key, delta) => {
    setCart((prev) =>
      prev
        .map((i) => (i.key === key ? { ...i, quantity: i.quantity + delta } : i))
        .filter((i) => i.quantity > 0)
    );
  }, []);

  const removeFromCart = useCallback((key) => {
    setCart((prev) => prev.filter((i) => i.key !== key));
  }, []);

  const logout = () => {
    localStorage.removeItem('access_token');
    setUser(null);
    setOrders([]);
    setView('catalog');
    notify('You have been signed out.');
  };

  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      <header className="navbar">
        <div className="navbar-inner">
          <button className="brand" onClick={() => setView('catalog')}>
            <span className="brand-icon">S&amp;D</span>
            <span>Shop &amp; Dine</span>
          </button>

          <nav className="nav-links">
            <button
              className={`nav-btn ${view === 'catalog' ? 'active' : ''}`}
              onClick={() => setView('catalog')}
            >
              Catalog
            </button>
            <button
              className={`nav-btn ${view === 'cart' ? 'active' : ''}`}
              onClick={() => setView('cart')}
            >
              Cart <span className="cart-badge">{cartCount}</span>
            </button>
            {user && (
              <button
                className={`nav-btn ${view === 'orders' ? 'active' : ''}`}
                onClick={() => {
                  fetchOrders();
                  setView('orders');
                }}
              >
                Orders
              </button>
            )}
            {user?.is_staff && (
              <button
                className={`nav-btn ${view === 'admin' ? 'active' : ''}`}
                onClick={() => {
                  fetchOrders();
                  setView('admin');
                }}
              >
                Admin Panel
              </button>
            )}
            {user ? (
              <button className="btn btn-secondary btn-sm" onClick={logout}>
                Logout ({user.username})
              </button>
            ) : (
              <button className="btn btn-primary btn-sm" onClick={() => setView('auth')}>
                Login / Register
              </button>
            )}
          </nav>
        </div>
      </header>

      <main className="container" style={{ flex: 1 }}>
        {view === 'auth' && (
          <Auth
            onAuthSuccess={(u) => {
              setUser(u);
              fetchOrders();
              setView('catalog');
            }}
            notify={notify}
          />
        )}

        {view === 'catalog' && (
          <Catalog
            products={products}
            restaurants={restaurants}
            loading={loading}
            onAddToCart={addToCart}
          />
        )}

        {view === 'cart' && (
          <Cart
            cart={cart}
            onUpdateQty={updateQty}
            onRemove={removeFromCart}
            onClearCart={() => setCart([])}
            user={user}
            onRequireLogin={() => setView('auth')}
            onOrderPlaced={() => {
              fetchOrders();
              setView('orders');
            }}
            notify={notify}
          />
        )}

        {view === 'orders' && <Orders orders={orders} />}

        {view === 'admin' && user?.is_staff && (
          <AdminPanel
            products={products}
            restaurants={restaurants}
            orders={orders}
            refreshData={fetchData}
            refreshOrders={fetchOrders}
            notify={notify}
          />
        )}
      </main>

      <footer className="footer">
        Shop &amp; Dine &mdash; Dynamic E-Commerce for Products &amp; Restaurants (React &middot; Django &middot; MySQL)
      </footer>

      <Toast toasts={toasts} />
    </div>
  );
}
