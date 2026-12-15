import { CheckCircle2, Eye, EyeOff, XCircle } from 'lucide-react';
import { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import Button from '../../../common/Button';
import Input from '../../../common/Input';
import AuthLayout from '../../../common/Layouts/AuthLayout';
import useAuth from '../../../hooks/useAuth';
import {
  EMAIL_REGEX,
  ROLE_DASHBOARD_PATHS,
  evaluatePasswordRequirements,
  normalizeEmail,
  validatePasswordStrength,
} from '../../../utils/constant';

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

  const handlePhoneChange = (e) => {
    const digits = e.target.value.replace(/\D/g, '').slice(0, 10);
    const formatted =
      digits.length > 5 ? `${digits.slice(0, 5)} ${digits.slice(5)}` : digits;
    setForm((prev) => ({ ...prev, phone: formatted }));
    if (errors.phone) setErrors((prev) => ({ ...prev, phone: '' }));
    if (apiError) setApiError('');
  };

  const passwordChecks = evaluatePasswordRequirements(form.password);
  const isPasswordValid = passwordChecks.every((req) => req.met);
  const isDuplicateEmailError = apiError
    .toLowerCase()
    .includes('already exists');

  const validate = () => {
    const next = {};
    const phoneDigits = form.phone.replace(/\D/g, '');
    const normalizedEmail = normalizeEmail(form.email);
    if (!form.fullName.trim() || form.fullName.trim().length < 2) {
      next.fullName = 'Full name must be at least 2 characters';
    }
    if (!normalizedEmail || !EMAIL_REGEX.test(normalizedEmail)) {
      next.email = 'Please enter a valid email address';
    }
    if (!/^[6-9]\d{9}$/.test(phoneDigits)) {
      next.phone = 'Please enter a valid 10-digit Indian mobile number';
    }
    const passwordError = validatePasswordStrength(form.password);
    if (passwordError) {
      next.password = passwordError;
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
    if (loading || !isPasswordValid || !validate()) return;

    setLoading(true);
    setApiError('');
    const phoneDigits = form.phone.replace(/\D/g, '');
    try {
      const createdUser = await register({
        fullName: form.fullName.trim(),
        email: normalizeEmail(form.email),
        phone: `+91 ${phoneDigits}`,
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
      {apiError && (
        <div className="alert alert-error" role="alert">
          <span>{apiError}</span>
          {isDuplicateEmailError && (
            <>
              {' '}
              <Link
                to="/login"
                style={{
                  color: 'inherit',
                  fontWeight: 700,
                  textDecoration: 'underline',
                }}
              >
                Log in
              </Link>
            </>
          )}
        </div>
      )}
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
            placeholder="e.g. Arun Kumar"
            value={form.fullName}
            onChange={handleChange}
            error={errors.fullName}
          />

          <div className="form-group">
            <label htmlFor="reg-phone" className="form-label">
              Phone Number <span className="form-required">*</span>
            </label>
            <div style={{ position: 'relative' }}>
              <span
                aria-hidden="true"
                style={{
                  position: 'absolute',
                  left: 0,
                  top: 0,
                  bottom: 0,
                  width: '50px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: '0.9rem',
                  fontWeight: 600,
                  color: 'var(--text-main)',
                  borderRight: '1px solid var(--border)',
                  pointerEvents: 'none',
                }}
              >
                +91
              </span>
              <input
                id="reg-phone"
                name="phone"
                type="tel"
                inputMode="numeric"
                maxLength={11}
                required
                className={`form-control ${errors.phone ? 'has-error' : ''}`}
                style={{ paddingLeft: '62px' }}
                placeholder="98765 43210"
                value={form.phone}
                onChange={handlePhoneChange}
              />
            </div>
            {errors.phone && (
              <span className="form-error">{errors.phone}</span>
            )}
          </div>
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
                placeholder="e.g. FoodBridge@123"
                value={form.password}
                onChange={handleChange}
                aria-describedby="password-requirements"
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
                }}
              >
                {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
            </div>
            <div
              id="password-requirements"
              className="password-rules"
              aria-live="polite"
            >
              {passwordChecks.map((req) => (
                <div
                  key={req.id}
                  className={`password-rule-item ${req.met ? 'met' : 'unmet'}`}
                >
                  {req.met ? (
                    <CheckCircle2 size={14} aria-hidden="true" />
                  ) : (
                    <XCircle size={14} aria-hidden="true" />
                  )}
                  <span>{req.label}</span>
                </div>
              ))}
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
                title={showConfirm ? 'Hide password' : 'Show password'}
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
          disabled={!isPasswordValid}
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
