import { Building2, Mail, MapPin, Phone, Save, UserCircle } from 'lucide-react';
import { useState } from 'react';
import Button from '../../../common/Button';
import Input from '../../../common/Input';
import Dashboard from '../../../common/Layouts/Dashboard';
import useAuth from '../../../hooks/useAuth';
import { ROLE_LABELS } from '../../../utils/constant';
import authService from '../authService';

export default function Profile() {
  const { user, refreshUser, notify } = useAuth();

  const [form, setForm] = useState({
    fullName: user?.fullName || '',
    phone: user?.phone || '',
    address: user?.address || '',
    organizationName: user?.organizationName || '',
  });
  const [saving, setSaving] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.fullName.trim() || !form.phone.trim() || !form.address.trim()) {
      notify('Full name, phone number, and address are required.', 'error');
      return;
    }

    setSaving(true);
    try {
      await authService.updateProfile({
        fullName: form.fullName.trim(),
        phone: form.phone.trim(),
        address: form.address.trim(),
        organizationName: form.organizationName.trim(),
      });
      await refreshUser();
      notify('Your profile has been updated!', 'success');
    } catch (err) {
      notify(err.message || 'Failed to update profile', 'error');
    } finally {
      setSaving(false);
    }
  };

  return (
    <Dashboard title="My Profile">
      <div className="page-header">
        <div>
          <h1 className="page-title">Profile Information</h1>
          <p className="page-subtitle">
            Manage your contact information, delivery address, and organization
            identity.
          </p>
        </div>
      </div>

      <div className="dashboard-two-col">
        <div className="card">
          <div className="card-header">
            <h2 className="card-title">Edit Profile Details</h2>
          </div>

          <form onSubmit={handleSubmit}>
            <Input
              label="Full Name"
              name="fullName"
              required
              value={form.fullName}
              onChange={handleChange}
            />

            {user?.role === 'ngo' && (
              <Input
                label="NGO / Organization Name"
                name="organizationName"
                required
                value={form.organizationName}
                onChange={handleChange}
              />
            )}

            <div className="form-grid-2">
              <Input
                label="Phone Number"
                name="phone"
                required
                value={form.phone}
                onChange={handleChange}
              />
              <Input
                label="Email Address"
                name="email"
                disabled
                value={user?.email || ''}
              />
            </div>

            <Input
              label="Primary Address"
              name="address"
              as="textarea"
              rows={2}
              required
              value={form.address}
              onChange={handleChange}
            />

            <Button type="submit" icon={Save} loading={saving}>
              Save Profile Changes
            </Button>
          </form>
        </div>

        <div className="card" style={{ alignSelf: 'start' }}>
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '14px',
              marginBottom: '18px',
            }}
          >
            <div
              style={{
                width: '56px',
                height: '56px',
                borderRadius: '16px',
                background: '#123B2A',
                color: '#A3E635',
                display: 'grid',
                placeItems: 'center',
              }}
            >
              <UserCircle size={28} />
            </div>
            <div>
              <h3 style={{ fontSize: '1.1rem', fontWeight: 800 }}>
                {user?.fullName}
              </h3>
              <span className="status-badge badge-green">
                {ROLE_LABELS[user?.role] || user?.role}
              </span>
            </div>
          </div>

          <div
            style={{
              display: 'flex',
              flexDirection: 'column',
              gap: '12px',
              fontSize: '0.88rem',
              color: 'var(--text-secondary)',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <Mail size={16} color="#123B2A" />
              <span>{user?.email}</span>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <Phone size={16} color="#123B2A" />
              <span>{user?.phone || 'Not provided'}</span>
            </div>
            {user?.organizationName && (
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <Building2 size={16} color="#123B2A" />
                <span>{user.organizationName}</span>
              </div>
            )}
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <MapPin size={16} color="#123B2A" />
              <span>{user?.address || 'Not provided'}</span>
            </div>
          </div>
        </div>
      </div>
    </Dashboard>
  );
}
