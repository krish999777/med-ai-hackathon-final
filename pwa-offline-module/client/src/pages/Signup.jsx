import { useState, useEffect } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { register } from '../services/authService.js';
import '../styles/auth.css';

const Signup = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  const [form, setForm] = useState({
    name: '',
    email: '',
    password: '',
    role: searchParams.get('role') || 'patient',
    phone: '',
    specialization: '',
    experience: '',
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
    setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.name || !form.email || !form.password) {
      setError('Name, email, and password are required.');
      return;
    }
    if (form.password.length < 6) {
      setError('Password must be at least 6 characters.');
      return;
    }
    if (form.role === 'doctor' && !form.specialization) {
      setError('Specialization is required for doctors.');
      return;
    }

    setLoading(true);
    try {
      await register({
        name: form.name,
        email: form.email,
        password: form.password,
        role: form.role,
        phone: form.phone,
        specialization: form.specialization,
        experience: form.experience ? Number(form.experience) : undefined,
      });
      navigate('/dashboard');
    } catch (err) {
      setError(err.response?.data?.message || 'Registration failed. Please try again.');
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
            Join MedAI.<br />
            <span className="gradient-text">Take control of your health.</span>
          </h2>
          <p className="auth-tagline">
            Create your account in seconds and get access to AI-powered health insights even when you're offline.
          </p>
          <div className="auth-trust-items">
            {[
              { icon: '🆓', title: 'Completely Free',    desc: 'No credit card required to get started' },
              { icon: '🔒', title: 'HIPAA-Inspired',     desc: 'Your data encrypted and consent-gated' },
              { icon: '🌍', title: 'Works Everywhere',   desc: 'Offline support for remote areas' },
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
            <h1 className="auth-form-title font-display">Create your account</h1>
            <p className="auth-form-subtitle">
              Already have an account?{' '}
              <Link to="/login">Sign in →</Link>
            </p>
          </div>

          {error && (
            <div className="auth-error-alert" role="alert">
              ⚠ {error}
            </div>
          )}

          <form className="auth-form" onSubmit={handleSubmit} noValidate>
            {/* Role selector */}
            <div className="form-group">
              <label className="form-label">I am a…</label>
              <div className="role-selector">
                {[
                  { value: 'patient', icon: '🧑‍💻', label: 'Patient', desc: 'Seeking care' },
                  { value: 'doctor',  icon: '👨‍⚕️', label: 'Doctor',  desc: 'Providing care' },
                ].map((r) => (
                  <div key={r.value} className="role-option">
                    <input
                      type="radio"
                      id={`role-${r.value}`}
                      name="role"
                      value={r.value}
                      checked={form.role === r.value}
                      onChange={handleChange}
                    />
                    <label htmlFor={`role-${r.value}`}>
                      <span className="role-option-icon">{r.icon}</span>
                      <span className="role-option-label">{r.label}</span>
                      <span className="role-option-desc">{r.desc}</span>
                    </label>
                  </div>
                ))}
              </div>
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="signup-name">Full Name</label>
              <input
                id="signup-name"
                className="form-input"
                type="text"
                name="name"
                placeholder="Dr. Sarah Johnson"
                value={form.name}
                onChange={handleChange}
                autoComplete="name"
                required
              />
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="signup-email">Email Address</label>
              <input
                id="signup-email"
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
              <label className="form-label" htmlFor="signup-phone">Phone Number <span style={{ color: 'var(--text-muted)' }}>(optional)</span></label>
              <input
                id="signup-phone"
                className="form-input"
                type="tel"
                name="phone"
                placeholder="+91 98765 43210"
                value={form.phone}
                onChange={handleChange}
                autoComplete="tel"
              />
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="signup-password">Password</label>
              <input
                id="signup-password"
                className="form-input"
                type="password"
                name="password"
                placeholder="Min. 6 characters"
                value={form.password}
                onChange={handleChange}
                autoComplete="new-password"
                required
              />
            </div>

            {/* Doctor-only fields */}
            {form.role === 'doctor' && (
              <>
                <div className="form-group">
                  <label className="form-label" htmlFor="signup-spec">Specialization</label>
                  <input
                    id="signup-spec"
                    className="form-input"
                    type="text"
                    name="specialization"
                    placeholder="e.g. Cardiology, General Medicine"
                    value={form.specialization}
                    onChange={handleChange}
                    required
                  />
                </div>
                <div className="form-group">
                  <label className="form-label" htmlFor="signup-exp">Years of Experience</label>
                  <input
                    id="signup-exp"
                    className="form-input"
                    type="number"
                    name="experience"
                    placeholder="5"
                    min="0"
                    value={form.experience}
                    onChange={handleChange}
                  />
                </div>
              </>
            )}

            <button
              id="signup-submit"
              type="submit"
              className="btn btn-primary full-width"
              disabled={loading}
              style={{ marginTop: '0.5rem' }}
            >
              {loading ? 'Creating account…' : 'Create Account →'}
            </button>

            <p style={{ fontSize: 'var(--text-xs)', color: 'var(--text-muted)', textAlign: 'center' }}>
              By signing up, you agree to our privacy policy and terms of service.
            </p>
          </form>

          <div className="auth-divider" style={{ marginTop: '1rem' }}>
            <Link to="/" style={{ fontSize: 'var(--text-xs)', color: 'var(--text-muted)' }}>
              ← Back to home
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Signup;
