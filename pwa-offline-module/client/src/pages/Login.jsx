import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { login } from '../services/authService.js';
import useOnlineStatus from '../hooks/useOnlineStatus.js';
import '../styles/auth.css';

const Login = () => {
  const navigate = useNavigate();
  const { isOnline } = useOnlineStatus();
  const [form, setForm] = useState({ email: '', password: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
    setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.email || !form.password) {
      setError('Please fill in all fields.');
      return;
    }
    setLoading(true);
    try {
      const { user } = await login(form.email, form.password);
      navigate('/dashboard');
    } catch (err) {
      setError(err.response?.data?.message || 'Login failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">
      {/* Left branding panel */}
      <div className="auth-left" aria-hidden="true">
        <div className="auth-brand">
          <div className="auth-brand-logo">
            <div className="auth-brand-icon">🏥</div>
            <span className="auth-brand-name font-display">MedAI</span>
          </div>
          <h2 className="auth-headline font-display">
            Your health,<br />
            <span className="gradient-text">intelligently managed</span>
          </h2>
          <p className="auth-tagline">
            AI-powered disease prediction, real-time doctor consultations, and offline-first health tracking — all in one place.
          </p>
          <div className="auth-trust-items">
            {[
              { icon: '🤖', title: 'ML Predictions', desc: 'Risk scoring based on your symptoms and vitals' },
              { icon: '📴', title: 'Works Offline',  desc: 'Full data entry without internet connection' },
              { icon: '🔒', title: 'Privacy First',  desc: 'You control who can see your health data' },
            ].map((item) => (
              <div key={item.title} className="auth-trust-item">
                <div className="auth-trust-icon">{item.icon}</div>
                <div className="auth-trust-text">
                  <strong>{item.title}</strong>
                  {item.desc}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Right form panel */}
      <div className="auth-right">
        <div className="auth-form-container">
          <div className="auth-form-header">
            <h1 className="auth-form-title font-display">Welcome back</h1>
            <p className="auth-form-subtitle">
              {!isOnline ? (
                <span style={{ color: 'var(--color-warning)', fontWeight: 600 }}>
                  📴 Offline: Sign in with previously used credentials on this device.
                </span>
              ) : (
                <>
                  Don't have an account?{' '}
                  <Link to="/signup">Create one for free →</Link>
                </>
              )}
            </p>
          </div>

          {error && (
            <div className="auth-error-alert" role="alert">
              ⚠ {error}
            </div>
          )}

          <form className="auth-form" onSubmit={handleSubmit} noValidate>
            <div className="form-group">
              <label className="form-label" htmlFor="login-email">Email Address</label>
              <input
                id="login-email"
                className="form-input"
                type="email"
                name="email"
                placeholder="you@example.com"
                value={form.email}
                onChange={handleChange}
                autoComplete="email"
                required
              />
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="login-password">Password</label>
              <input
                id="login-password"
                className="form-input"
                type="password"
                name="password"
                placeholder="••••••••"
                value={form.password}
                onChange={handleChange}
                autoComplete="current-password"
                required
              />
            </div>

            <button
              id="login-submit"
              type="submit"
              className="btn btn-primary full-width"
              disabled={loading}
            >
              {loading ? 'Signing in…' : !isOnline ? '📴 Sign In Offline →' : 'Sign In →'}
            </button>
          </form>

          <div className="auth-divider" style={{ marginTop: '1.5rem' }}>
            <Link to="/" style={{ fontSize: 'var(--text-xs)', color: 'var(--text-muted)' }}>
              ← Back to home
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Login;
