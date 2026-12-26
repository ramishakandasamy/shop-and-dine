import { useState } from 'react';
import api from '../api';

export default function Auth({ onAuthSuccess, notify }) {
  const [isLogin, setIsLogin] = useState(true);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [form, setForm] = useState({
    username: '',
    email: '',
    password: '',
    first_name: '',
    last_name: '',
  });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      if (isLogin) {
        const res = await api.post('auth/login/', {
          username: form.username.trim(),
          password: form.password,
        });
        localStorage.setItem('access_token', res.data.access);
        const me = await api.get('auth/me/');
        notify(`Welcome back, ${me.data.username}!`, 'success');
        onAuthSuccess(me.data);
      } else {
        await api.post('auth/register/', {
          username: form.username.trim(),
          email: form.email.trim(),
          password: form.password,
          first_name: form.first_name.trim(),
          last_name: form.last_name.trim(),
        });
        notify('Account created! Please sign in.', 'success');
        setIsLogin(true);
        setForm({ ...form, password: '' });
      }
    } catch (err) {
      const data = err.response?.data;
      if (data && typeof data === 'object') {
        const firstMsg = Object.values(data).flat()[0];
        setError(String(firstMsg || 'Authentication failed.'));
      } else {
        setError('Unable to reach server. Please ensure the backend is running.');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-wrapper">
      <h2>{isLogin ? 'Welcome Back' : 'Create Account'}</h2>
      <p className="auth-subtitle">
        {isLogin
          ? 'Sign in to place orders and track your deliveries.'
          : 'Join Shop & Dine to order products and restaurant dishes.'}
      </p>

      {error && <div className="alert-error">{error}</div>}

      <form onSubmit={handleSubmit}>
        <div className="form-group">
          <label>Username</label>
          <input
            className="input"
            placeholder="e.g. alex_kumar"
            value={form.username}
            onChange={(e) => setForm({ ...form, username: e.target.value })}
            required
          />
        </div>

        {!isLogin && (
          <>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem' }}>
              <div className="form-group">
                <label>First Name</label>
                <input
                  className="input"
                  placeholder="Alex"
                  value={form.first_name}
                  onChange={(e) => setForm({ ...form, first_name: e.target.value })}
                />
              </div>
              <div className="form-group">
                <label>Last Name</label>
                <input
                  className="input"
                  placeholder="Kumar"
                  value={form.last_name}
                  onChange={(e) => setForm({ ...form, last_name: e.target.value })}
                />
              </div>
            </div>
            <div className="form-group">
              <label>Email Address</label>
              <input
                className="input"
                type="email"
                placeholder="alex@example.com"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                required
              />
            </div>
          </>
        )}

        <div className="form-group">
          <label>Password</label>
          <input
            className="input"
            type="password"
            placeholder="Minimum 6 characters"
            value={form.password}
            onChange={(e) => setForm({ ...form, password: e.target.value })}
            required
          />
        </div>

        <button className="btn btn-primary btn-block" type="submit" disabled={loading}>
          {loading ? 'Please wait...' : isLogin ? 'Sign In' : 'Create Account'}
        </button>
      </form>

      <p style={{ marginTop: '1.25rem', textAlign: 'center', fontSize: '0.9rem', color: 'var(--muted)' }}>
        {isLogin ? "Don't have an account?" : 'Already have an account?'}{' '}
        <button
          type="button"
          onClick={() => {
            setIsLogin(!isLogin);
            setError('');
          }}
          style={{
            border: 'none',
            background: 'none',
            color: 'var(--primary)',
            fontWeight: 700,
            cursor: 'pointer',
          }}
        >
          {isLogin ? 'Register' : 'Sign In'}
        </button>
      </p>
    </div>
  );
}
