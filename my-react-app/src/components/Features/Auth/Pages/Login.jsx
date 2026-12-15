import { Eye, EyeOff, Lock, Mail } from 'lucide-react';
import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import Button from '../../../common/Button';
import AuthLayout from '../../../common/Layouts/AuthLayout';
import Model from '../../../common/Model';
import useAuth from '../../../hooks/useAuth';
import {
  EMAIL_REGEX,
  ROLE_DASHBOARD_PATHS,
  normalizeEmail,
} from '../../../utils/constant';

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    email: '',
    password: '',
    remember: true,
  });
  const [showPassword, setShowPassword] = useState(false);
  const [errors, setErrors] = useState({});
  const [apiError, setApiError] = useState('');
  const [loading, setLoading] = useState(false);
  const [forgotOpen, setForgotOpen] = useState(false);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setForm((prev) => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value,
    }));
    if (errors[name]) setErrors((prev) => ({ ...prev, [name]: '' }));
    if (apiError) setApiError('');
  };

  const validate = () => {
    const next = {};
    const normalizedEmail = normalizeEmail(form.email);
    if (!normalizedEmail) {
      next.email = 'Email address is required';
    } else if (!EMAIL_REGEX.test(normalizedEmail)) {
      next.email = 'Please enter a valid email address';
    }
    if (!form.password) {
      next.password = 'Password is required';
    }
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (loading || !validate()) return;

    setLoading(true);
    setApiError('');
    try {
      const loggedInUser = await login({
        email: normalizeEmail(form.email),
        password: form.password,
        remember: form.remember,
      });
      const destination =
        ROLE_DASHBOARD_PATHS[loggedInUser.role] || '/login';
      navigate(destination, { replace: true });
    } catch (err) {
      setApiError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthLayout
      title="Welcome back"
      subtitle="Sign in to manage food donations, NGO requests, or deliveries."
    >
      {apiError && <div className="alert alert-error">{apiError}</div>}

      <form onSubmit={handleSubmit} noValidate>
        <div className="form-group">
          <label htmlFor="login-email" className="form-label">
            Email Address <span className="form-required">*</span>
          </label>
          <div style={{ position: 'relative' }}>
            <Mail
              size={16}
              style={{
                position: 'absolute',
                left: 12,
                top: '50%',
                transform: 'translateY(-50%)',
                color: 'var(--text-secondary)',
              }}
            />
            <input
              id="login-email"
              name="email"
              type="email"
              className={`form-control ${errors.email ? 'has-error' : ''}`}
              style={{ paddingLeft: '36px' }}
              placeholder="you@organization.org"
              value={form.email}
              onChange={handleChange}
            />
          </div>
          {errors.email && <span className="form-error">{errors.email}</span>}
        </div>

        <div className="form-group">
          <label htmlFor="login-password" className="form-label">
            Password <span className="form-required">*</span>
          </label>
          <div style={{ position: 'relative' }}>
            <Lock
              size={16}
              style={{
                position: 'absolute',
                left: 12,
                top: '50%',
                transform: 'translateY(-50%)',
                color: 'var(--text-secondary)',
              }}
            />
            <input
              id="login-password"
              name="password"
              type={showPassword ? 'text' : 'password'}
              className={`form-control ${errors.password ? 'has-error' : ''}`}
              style={{ paddingLeft: '36px', paddingRight: '40px' }}
              placeholder="Enter your password"
              value={form.password}
              onChange={handleChange}
            />
            <button
              type="button"
              onClick={() => setShowPassword((prev) => !prev)}
              aria-label={showPassword ? 'Hide password' : 'Show password'}
              title={showPassword ? 'Hide password' : 'Show password'}
              style={{
                position: 'absolute',
                right: 10,
                top: '50%',
                transform: 'translateY(-50%)',
                background: 'transparent',
                border: 'none',
                cursor: 'pointer',
                color: 'var(--text-secondary)',
                padding: '4px',
              }}
            >
              {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
            </button>
          </div>
          {errors.password && (
            <span className="form-error">{errors.password}</span>
          )}
        </div>

        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            marginBottom: '20px',
            fontSize: '0.86rem',
          }}
        >
          <label
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '7px',
              cursor: 'pointer',
              color: 'var(--text-secondary)',
            }}
          >
            <input
              type="checkbox"
              name="remember"
              checked={form.remember}
              onChange={handleChange}
            />
            Remember me
          </label>

          <button
            type="button"
            onClick={() => setForgotOpen(true)}
            style={{
              background: 'transparent',
              border: 'none',
              color: 'var(--primary)',
              fontWeight: 600,
              cursor: 'pointer',
              padding: 0,
            }}
          >
            Forgot password?
          </button>
        </div>

        <Button
          type="submit"
          loading={loading}
          style={{ width: '100%', padding: '11px 16px' }}
        >
          Sign In
        </Button>
      </form>

      <p
        style={{
          marginTop: '20px',
          textAlign: 'center',
          fontSize: '0.88rem',
          color: 'var(--text-secondary)',
        }}
      >
        Don&apos;t have an account?{' '}
        <Link
          to="/register"
          style={{ color: 'var(--primary)', fontWeight: 600 }}
        >
          Create an account
        </Link>
      </p>

      <Model
        isOpen={forgotOpen}
        onClose={() => setForgotOpen(false)}
        title="Password Assistance"
        footer={
          <Button variant="primary" onClick={() => setForgotOpen(false)}>
            Got it
          </Button>
        }
      >
        <p style={{ fontSize: '0.92rem', color: 'var(--text-secondary)' }}>
          Please contact your FoodBridge platform administrator at{' '}
          <strong>support@foodbridge.org</strong> to verify your identity and
          reset your password securely.
        </p>
      </Model>
    </AuthLayout>
  );
}
