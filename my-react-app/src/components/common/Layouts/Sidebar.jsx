import {
  ClipboardList,
  Inbox,
  LayoutDashboard,
  Leaf,
  LogOut,
  Package,
  PlusCircle,
  Repeat,
  Truck,
  Users,
  UtensilsCrossed,
} from 'lucide-react';
import { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import useAuth from '../../hooks/useAuth';
import { ROLE_DASHBOARD_PATHS, ROLE_LABELS } from '../../utils/constant';
import Button from '../Button';
import Input from '../Input';
import Model from '../Model';

const ROLE_LINKS = {
  donor: [
    { to: '/donor/dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { to: '/donor/create-donation', label: 'Create Donation', icon: PlusCircle },
    { to: '/donor/my-donations', label: 'My Donations', icon: Package },
  ],
  ngo: [
    { to: '/ngo/dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { to: '/ngo/available-food', label: 'Available Food', icon: UtensilsCrossed },
    { to: '/ngo/my-requests', label: 'My Requests', icon: ClipboardList },
  ],
  volunteer: [
    { to: '/volunteer/dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { to: '/volunteer/my-tasks', label: 'My Tasks', icon: Truck },
  ],
  admin: [
    { to: '/admin/dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { to: '/admin/users', label: 'Manage Users', icon: Users },
    { to: '/admin/donations', label: 'Manage Donations', icon: Package },
    { to: '/admin/requests', label: 'Manage Requests', icon: Inbox },
  ],
};

const PORTAL_SWITCH_OPTIONS = [
  { role: 'donor', label: 'Donate Food' },
  { role: 'ngo', label: 'Request Food' },
  { role: 'volunteer', label: 'Volunteer' },
];

export default function Sidebar({ isOpen, onClose }) {
  const { user, logout, switchRole, notify } = useAuth();
  const navigate = useNavigate();

  const [orgModalOpen, setOrgModalOpen] = useState(false);
  const [orgName, setOrgName] = useState('');
  const [switching, setSwitching] = useState(false);

  const links = ROLE_LINKS[user?.role] || [];

  const handleLogout = () => {
    logout();
    onClose?.();
    navigate('/login');
  };

  const handlePortalSwitch = async (targetRole) => {
    if (targetRole === user?.role) {
      onClose?.();
      return;
    }

    if (targetRole === 'ngo' && !user?.organizationName) {
      setOrgName(user?.fullName ? `${user.fullName} Community Group` : '');
      setOrgModalOpen(true);
      return;
    }

    setSwitching(true);
    try {
      await switchRole(targetRole, user?.organizationName || '');
      onClose?.();
      navigate(
        targetRole === 'ngo'
          ? '/ngo/available-food'
          : ROLE_DASHBOARD_PATHS[targetRole]
      );
    } catch (err) {
      notify(err.message, 'error');
    } finally {
      setSwitching(false);
    }
  };

  const handleConfirmOrgSwitch = async (e) => {
    e.preventDefault();
    if (!orgName.trim()) {
      notify('Please enter an organization or community name', 'error');
      return;
    }
    setSwitching(true);
    try {
      await switchRole('ngo', orgName.trim());
      setOrgModalOpen(false);
      onClose?.();
      navigate('/ngo/available-food');
    } catch (err) {
      notify(err.message, 'error');
    } finally {
      setSwitching(false);
    }
  };

  return (
    <>
      <div
        className={`sidebar-backdrop ${isOpen ? 'open' : ''}`}
        onClick={onClose}
      />
      <aside className={`app-sidebar ${isOpen ? 'open' : ''}`}>
        <Link
          to="/"
          onClick={onClose}
          className="sidebar-brand"
          title="Go to Home Page"
        >
          <div className="sidebar-brand-icon">
            <Leaf size={20} />
          </div>
          <div className="sidebar-brand-text">
            <span className="sidebar-brand-title">FoodBridge</span>
            <span className="sidebar-brand-role">
              {ROLE_LABELS[user?.role] || 'Portal'}
            </span>
          </div>
        </Link>

        <nav className="sidebar-nav" aria-label="Sidebar navigation">
          {links.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                onClick={onClose}
                className={({ isActive }) =>
                  `sidebar-link ${isActive ? 'active' : ''}`
                }
              >
                <Icon size={18} />
                <span>{item.label}</span>
              </NavLink>
            );
          })}
        </nav>

        {user?.role && user.role !== 'admin' && (
          <div
            style={{
              padding: '12px',
              borderTop: '1px solid var(--border)',
            }}
          >
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '6px',
                fontSize: '0.72rem',
                fontWeight: 700,
                textTransform: 'uppercase',
                letterSpacing: '0.05em',
                color: 'var(--text-secondary)',
                marginBottom: '8px',
                paddingLeft: '4px',
              }}
            >
              <Repeat size={13} /> Switch Portal
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
              {PORTAL_SWITCH_OPTIONS.map((opt) => {
                const isCurrent = user.role === opt.role;
                return (
                  <button
                    key={opt.role}
                    type="button"
                    disabled={switching || isCurrent}
                    onClick={() => handlePortalSwitch(opt.role)}
                    className={`sidebar-link ${isCurrent ? 'active' : ''}`}
                    style={{
                      width: '100%',
                      border: 'none',
                      background: isCurrent
                        ? 'var(--primary-soft)'
                        : 'transparent',
                      cursor: isCurrent ? 'default' : 'pointer',
                      padding: '8px 12px',
                      fontSize: '0.84rem',
                      textAlign: 'left',
                    }}
                  >
                    <span>{opt.label}</span>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        <div className="sidebar-footer">
          <button
            type="button"
            className="sidebar-link"
            style={{
              width: '100%',
              background: 'transparent',
              border: 'none',
              cursor: 'pointer',
              color: 'var(--danger)',
            }}
            onClick={handleLogout}
          >
            <LogOut size={18} />
            <span>Sign Out</span>
          </button>
        </div>
      </aside>

      <Model
        isOpen={orgModalOpen}
        onClose={() => setOrgModalOpen(false)}
        title="Enable Food Request Portal"
      >
        <form onSubmit={handleConfirmOrgSwitch}>
          <p
            style={{
              fontSize: '0.9rem',
              color: 'var(--text-secondary)',
              marginBottom: '14px',
            }}
          >
            Enter your NGO or community group name to browse and request surplus
            food from other donors.
          </p>
          <Input
            label="NGO / Community Group Name"
            name="organizationName"
            required
            value={orgName}
            onChange={(e) => setOrgName(e.target.value)}
            placeholder="e.g., Hope Community Relief"
          />
          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px' }}>
            <Button variant="outline" onClick={() => setOrgModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" loading={switching}>
              Switch to Request Food
            </Button>
          </div>
        </form>
      </Model>
    </>
  );
}
