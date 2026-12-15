import { KeyRound, Repeat, ShieldCheck } from 'lucide-react';
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Button from '../../../common/Button';
import Input from '../../../common/Input';
import Dashboard from '../../../common/Layouts/Dashboard';
import useAuth from '../../../hooks/useAuth';
import {
  ROLE_DASHBOARD_PATHS,
  ROLE_LABELS,
  validatePasswordStrength,
} from '../../../utils/constant';
import authService from '../authService';

export default function Settings() {
  const { user, switchRole, notify } = useAuth();
  const navigate = useNavigate();

  const [passwords, setPasswords] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
  });
  const [savingPassword, setSavingPassword] = useState(false);
  const [switchingRole, setSwitchingRole] = useState(false);

  const handlePasswordChange = async (e) => {
    e.preventDefault();
    if (!passwords.currentPassword || !passwords.newPassword) {
      notify('Please enter your current and new password.', 'error');
      return;
    }
    const passwordError = validatePasswordStrength(passwords.newPassword);
    if (passwordError) {
      notify(passwordError, 'error');
      return;
    }
    if (passwords.newPassword !== passwords.confirmPassword) {
      notify('New passwords do not match.', 'error');
      return;
    }

    setSavingPassword(true);
    try {
      const res = await authService.changePassword({
        currentPassword: passwords.currentPassword,
        newPassword: passwords.newPassword,
      });
      setPasswords({
        currentPassword: '',
        newPassword: '',
        confirmPassword: '',
      });
      notify(res.message || 'Password updated successfully!', 'success');
    } catch (err) {
      notify(err.message || 'Unable to update password', 'error');
    } finally {
      setSavingPassword(false);
    }
  };

  const handleSwitchPortal = async (targetRole) => {
    if (targetRole === user?.role) return;
    setSwitchingRole(true);
    try {
      await switchRole(targetRole, user?.organizationName || '');
      navigate(ROLE_DASHBOARD_PATHS[targetRole] || '/');
    } catch (err) {
      notify(err.message || 'Could not switch role portal', 'error');
    } finally {
      setSwitchingRole(false);
    }
  };

  return (
    <Dashboard title="Settings">
      <div className="page-header">
        <div>
          <h1 className="page-title">Account Settings</h1>
          <p className="page-subtitle">
            Manage password security and active portal preferences.
          </p>
        </div>
      </div>

      <div className="dashboard-two-col">
        <div className="card">
          <div className="card-header">
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <KeyRound size={18} color="#123B2A" />
              <h2 className="card-title">Change Password</h2>
            </div>
          </div>

          <form onSubmit={handlePasswordChange}>
            <Input
              label="Current Password"
              name="currentPassword"
              type="password"
              required
              value={passwords.currentPassword}
              onChange={(e) =>
                setPasswords((prev) => ({
                  ...prev,
                  currentPassword: e.target.value,
                }))
              }
            />
            <Input
              label="New Password"
              name="newPassword"
              type="password"
              required
              placeholder="Min 8 chars, uppercase & special char"
              value={passwords.newPassword}
              onChange={(e) =>
                setPasswords((prev) => ({ ...prev, newPassword: e.target.value }))
              }
            />
            <Input
              label="Confirm New Password"
              name="confirmPassword"
              type="password"
              required
              value={passwords.confirmPassword}
              onChange={(e) =>
                setPasswords((prev) => ({
                  ...prev,
                  confirmPassword: e.target.value,
                }))
              }
            />
            <Button type="submit" icon={ShieldCheck} loading={savingPassword}>
              Update Password
            </Button>
          </form>
        </div>

        <div className="card" style={{ alignSelf: 'start' }}>
          <div className="card-header">
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <Repeat size={18} color="#123B2A" />
              <h2 className="card-title">Active Portal Mode</h2>
            </div>
          </div>

          <p
            style={{
              fontSize: '0.88rem',
              color: 'var(--text-secondary)',
              marginBottom: '14px',
            }}
          >
            Currently signed in to{' '}
            <strong>{ROLE_LABELS[user?.role] || user?.role}</strong> portal.
            {user?.role !== 'admin' &&
              ' You can switch portals anytime to donate surplus food, request food as an NGO, or help deliver.'}
          </p>

          {user?.role !== 'admin' && (
            <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
              {['donor', 'ngo', 'volunteer'].map((role) => (
                <Button
                  key={role}
                  variant={user?.role === role ? 'primary' : 'outline'}
                  size="sm"
                  disabled={switchingRole || user?.role === role}
                  onClick={() => handleSwitchPortal(role)}
                >
                  {ROLE_LABELS[role]}
                </Button>
              ))}
            </div>
          )}
        </div>
      </div>
    </Dashboard>
  );
}
