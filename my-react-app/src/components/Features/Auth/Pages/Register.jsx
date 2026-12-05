import { Eye, EyeOff } from 'lucide-react';
import { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import Button from '../../../common/Button';
import Input from '../../../common/Input';
import AuthLayout from '../../../common/Layouts/AuthLayout';
import useAuth from '../../../hooks/useAuth';
import { ROLE_DASHBOARD_PATHS } from '../../../utils/constant';

const PUBLIC_ROLE_OPTIONS = [
  { value: 'donor', label: 'Food Donor (Restaurant / Caterer / Individual)' },
  { value: 'ngo', label: 'NGO / Community Shelter' },
  { value: 'volunteer', label: 'Volunteer (Pickup & Delivery)' },
];

export default function Register() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  const preselectedRole = searchParams.get('role');
  const initialRole = ['donor', 'ngo', 'volunteer'].includes(preselectedRole)
    ? preselectedRole
    : 'donor';

  const [form, setForm] = useState({
    fullName: '',
    email: '',
    phone: '',
    password: '',
    confirmPassword: '',
    role: initialRole,
    address: '',
    organizationName: '',
  });
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [errors, setErrors] = useState({});
  const [apiError, setApiError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) setErrors((prev) => ({ ...prev, [name]: '' }));
    if (apiError) setApiError('');
  };

  const validate = () => {
    const next = {};
    if (!form.fullName.trim() || form.fullName.trim().length < 2) {
      next.fullName = 'Full name must be at least 2 characters';
    }
    if (!form.email.trim() || !/^\S+@\S+\.\S+$/.test(form.email)) {
      next.email = 'Please enter a valid email address';
    }
    if (!form.phone.trim() || form.phone.trim().length < 7) {
      next.phone = 'Please enter a valid phone number';
    }
    if (!form.password || form.password.length < 6) {
      next.password = 'Password must be at least 6 characters';
    }
    if (form.confirmPassword !== form.password) {
      next.confirmPassword = 'Passwords do not match';
    }
    if (!form.address.trim()) {
      next.address = 'Address is required';
    }
    if (form.role === 'ngo' && !form.organizationName.trim()) {
      next.organizationName =
        'Organization name is required when registering as an NGO';
    }
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;

    setLoading(true);
    setApiError('');
    try {
      const createdUser = await register({
        fullName: form.fullName.trim(),
        email: form.email.trim(),
        phone: form.phone.trim(),
        password: form.password,
        role: form.role,
        address: form.address.trim(),
        organizationName:
          form.role === 'ngo' ? form.organizationName.trim() : '',
      });
      setSuccessMsg('Account created successfully! Redirecting to your portal...');
      const destination =
        ROLE_DASHBOARD_PATHS[createdUser.role] || '/login';
      setTimeout(() => navigate(destination, { replace: true }), 900);
    } catch (err) {
      setApiError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthLayout
      title="Create your account"
      subtitle="Join FoodBridge as a Donor, NGO, or Volunteer."
    >
      {apiError && <div className="alert alert-error">{apiError}</div>}
      {successMsg && <div className="alert alert-success">{successMsg}</div>}

      <form onSubmit={handleSubmit} noValidate>
        <Input
          label="Register As"
          name="role"
          as="select"
          required
          options={PUBLIC_ROLE_OPTIONS}
          value={form.role}
          onChange={handleChange}
          error={errors.role}
        />

        {form.role === 'ngo' && (
          <Input
            label="NGO / Organization Name"
            name="organizationName"
            required
            placeholder="e.g., Hope Community Kitchen"
            value={form.organizationName}
            onChange={handleChange}
            error={errors.organizationName}
          />
        )}

        <div className="form-grid-2">
          <Input
            label="Full Name"
            name="fullName"
            required
            placeholder="Jane Doe"
            value={form.fullName}
            onChange={handleChange}
            error={errors.fullName}
          />

          <Input
            label="Phone Number"
            name="phone"
            type="tel"
            required
            placeholder="+1 555-0199"
            value={form.phone}
            onChange={handleChange}
            error={errors.phone}
          />
        </div>

        <Input
          label="Email Address"
          name="email"
          type="email"
          required
          placeholder="you@example.org"
          value={form.email}
          onChange={handleChange}
          error={errors.email}
        />

        <Input
          label="Address"
          name="address"
          required
          placeholder="Street address, city, postal code"
          value={form.address}
          onChange={handleChange}
          error={errors.address}
        />

        <div className="form-grid-2">
          <div className="form-group">
            <label htmlFor="reg-password" className="form-label">
              Password <span className="form-required">*</span>
            </label>
            <div style={{ position: 'relative' }}>
              <input
                id="reg-password"
                name="password"
                type={showPassword ? 'text' : 'password'}
                className={`form-control ${errors.password ? 'has-error' : ''}`}
                style={{ paddingRight: '38px' }}
                placeholder="Min 6 characters"
                value={form.password}
                onChange={handleChange}
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
                style={{
                  position: 'absolute',
                  right: 10,
                  top: '50%',
                  transform: 'translateY(-50%)',
                  background: 'transparent',
                  border: 'none',
                  cursor: 'pointer',
                  color: 'var(--text-secondary)',
                }}
              >
                {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
            </div>
            {errors.password && (
              <span className="form-error">{errors.password}</span>
            )}
          </div>

          <div className="form-group">
            <label htmlFor="reg-confirm" className="form-label">
              Confirm Password <span className="form-required">*</span>
            </label>
            <div style={{ position: 'relative' }}>
              <input
                id="reg-confirm"
                name="confirmPassword"
                type={showConfirm ? 'text' : 'password'}
                className={`form-control ${
                  errors.confirmPassword ? 'has-error' : ''
                }`}
                style={{ paddingRight: '38px' }}
                placeholder="Re-enter password"
                value={form.confirmPassword}
                onChange={handleChange}
              />
              <button
                type="button"
                onClick={() => setShowConfirm((prev) => !prev)}
                aria-label={showConfirm ? 'Hide password' : 'Show password'}
                style={{
                  position: 'absolute',
                  right: 10,
                  top: '50%',
                  transform: 'translateY(-50%)',
                  background: 'transparent',
                  border: 'none',
                  cursor: 'pointer',
                  color: 'var(--text-secondary)',
                }}
              >
                {showConfirm ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
            </div>
            {errors.confirmPassword && (
              <span className="form-error">{errors.confirmPassword}</span>
            )}
          </div>
        </div>

        <Button
          type="submit"
          loading={loading}
          style={{ width: '100%', padding: '11px 16px' }}
        >
          Create Account
        </Button>
      </form>

      <p
        style={{
          marginTop: '18px',
          textAlign: 'center',
          fontSize: '0.88rem',
          color: 'var(--text-secondary)',
        }}
      >
        Already have an account?{' '}
        <Link
          to="/login"
          style={{ color: 'var(--primary)', fontWeight: 600 }}
        >
          Sign in
        </Link>
      </p>
    </AuthLayout>
  );
}
