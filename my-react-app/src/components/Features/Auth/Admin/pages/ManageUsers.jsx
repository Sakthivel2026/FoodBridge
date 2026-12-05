import { Eye, PlusCircle, Search, ShieldCheck } from 'lucide-react';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import Button from '../../../../common/Button';
import ConfirmDialog from '../../../../common/ConfirmDialog';
import Input from '../../../../common/Input';
import Dashboard from '../../../../common/Layouts/Dashboard';
import Loader from '../../../../common/Loader';
import Model from '../../../../common/Model';
import StatusBadge from '../../../../common/StatusBadge';
import useAuth from '../../../../hooks/useAuth';
import { ROLE_LABELS } from '../../../../utils/constant';
import AdminService from '../AdminService';

export default function ManageUsers() {
  const { user: currentUser, notify } = useAuth();
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState('All');

  const [statusTarget, setStatusTarget] = useState(null);
  const [updatingStatus, setUpdatingStatus] = useState(false);

  const [adminModalOpen, setAdminModalOpen] = useState(false);
  const [adminForm, setAdminForm] = useState({
    fullName: '',
    email: '',
    phone: '',
    address: '',
    password: '',
  });
  const [creatingAdmin, setCreatingAdmin] = useState(false);

  const loadUsers = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const data = await AdminService.getUsers();
      setUsers(data.users || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    AdminService.getUsers()
      .then((data) => {
        if (active) setUsers(data.users || []);
      })
      .catch((err) => {
        if (active) setError(err.message);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const filtered = useMemo(() => {
    return users.filter((u) => {
      const matchesRole =
        roleFilter === 'All' || u.role === roleFilter.toLowerCase();
      const q = search.toLowerCase();
      const matchesSearch =
        !q ||
        u.fullName.toLowerCase().includes(q) ||
        u.email.toLowerCase().includes(q) ||
        (u.organizationName || '').toLowerCase().includes(q);
      return matchesRole && matchesSearch;
    });
  }, [users, search, roleFilter]);

  const handleToggleStatus = async () => {
    if (!statusTarget) return;
    setUpdatingStatus(true);
    try {
      await AdminService.toggleUserStatus(
        statusTarget._id,
        !statusTarget.isActive
      );
      notify(
        `Account ${statusTarget.isActive ? 'deactivated' : 'activated'}`,
        'success'
      );
      setStatusTarget(null);
      await loadUsers();
    } catch (err) {
      notify(err.message, 'error');
    } finally {
      setUpdatingStatus(false);
    }
  };

  const handleRoleChange = async (userId, nextRole) => {
    try {
      await AdminService.updateUserRole(userId, nextRole);
      notify(`Updated user role to ${nextRole}`, 'success');
      await loadUsers();
    } catch (err) {
      notify(err.message, 'error');
    }
  };

  const handleCreateAdmin = async (e) => {
    e.preventDefault();
    setCreatingAdmin(true);
    try {
      await AdminService.createAdmin(adminForm);
      notify('New administrator account created', 'success');
      setAdminModalOpen(false);
      setAdminForm({
        fullName: '',
        email: '',
        phone: '',
        address: '',
        password: '',
      });
      await loadUsers();
    } catch (err) {
      notify(err.message, 'error');
    } finally {
      setCreatingAdmin(false);
    }
  };

  return (
    <Dashboard title="Manage Users">
      <div className="page-header">
        <div>
          <h1 className="page-title">User Management</h1>
          <p className="page-subtitle">
            Inspect accounts, manage role permissions, activate/deactivate
            users, and create authorized Admin accounts.
          </p>
        </div>

        <Button icon={PlusCircle} onClick={() => setAdminModalOpen(true)}>
          Add Admin Account
        </Button>
      </div>

      <div
        className="card"
        style={{
          marginBottom: '20px',
          padding: '16px',
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
          gap: '12px',
        }}
      >
        <div className="form-group" style={{ marginBottom: 0 }}>
          <label className="form-label" htmlFor="user-search">
            Search Users
          </label>
          <div style={{ position: 'relative' }}>
            <Search
              size={16}
              style={{
                position: 'absolute',
                left: 11,
                top: '50%',
                transform: 'translateY(-50%)',
                color: 'var(--text-secondary)',
              }}
            />
            <input
              id="user-search"
              type="text"
              className="form-control"
              style={{ paddingLeft: '34px' }}
              placeholder="Name, email, or organization..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
        </div>

        <div className="form-group" style={{ marginBottom: 0 }}>
          <label className="form-label" htmlFor="user-role-filter">
            Filter by Role
          </label>
          <select
            id="user-role-filter"
            className="form-control"
            value={roleFilter}
            onChange={(e) => setRoleFilter(e.target.value)}
          >
            <option value="All">All Roles</option>
            <option value="donor">Food Donor</option>
            <option value="ngo">NGO</option>
            <option value="volunteer">Volunteer</option>
            <option value="admin">Admin</option>
          </select>
        </div>
      </div>

      {error && <div className="alert alert-error">{error}</div>}

      {loading ? (
        <Loader label="Loading users..." />
      ) : filtered.length === 0 ? (
        <div className="card empty-state">
          <p>No users match your search criteria.</p>
        </div>
      ) : (
        <div className="card table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th>User</th>
                <th>Contact</th>
                <th>Role</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((u) => {
                const isSelf = u._id === currentUser?.id;
                return (
                  <tr key={u._id}>
                    <td>
                      <div style={{ fontWeight: 600 }}>{u.fullName}</div>
                      {u.organizationName && (
                        <div
                          style={{
                            fontSize: '0.78rem',
                            color: 'var(--primary)',
                          }}
                        >
                          {u.organizationName}
                        </div>
                      )}
                    </td>
                    <td>
                      <div style={{ fontSize: '0.86rem' }}>{u.email}</div>
                      <div
                        style={{
                          fontSize: '0.78rem',
                          color: 'var(--text-secondary)',
                        }}
                      >
                        {u.phone}
                      </div>
                    </td>
                    <td>
                      <select
                        className="form-control"
                        style={{
                          padding: '5px 8px',
                          fontSize: '0.82rem',
                          width: '140px',
                        }}
                        value={u.role}
                        disabled={isSelf}
                        onChange={(e) =>
                          handleRoleChange(u._id, e.target.value)
                        }
                        aria-label={`Change role for ${u.fullName}`}
                      >
                        {Object.entries(ROLE_LABELS).map(([val, lbl]) => (
                          <option key={val} value={val}>
                            {lbl}
                          </option>
                        ))}
                      </select>
                    </td>
                    <td>
                      <StatusBadge
                        status={u.isActive ? 'Active' : 'Inactive'}
                      />
                    </td>
                    <td>
                      <div style={{ display: 'flex', gap: '8px' }}>
                        <Link
                          to={`/admin/users/${u._id}`}
                          className="btn btn-outline btn-sm"
                        >
                          <Eye size={14} /> Profile
                        </Link>
                        {!isSelf && (
                          <Button
                            size="sm"
                            variant={u.isActive ? 'danger' : 'secondary'}
                            onClick={() => setStatusTarget(u)}
                          >
                            {u.isActive ? 'Deactivate' : 'Activate'}
                          </Button>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      <ConfirmDialog
        isOpen={Boolean(statusTarget)}
        onClose={() => setStatusTarget(null)}
        onConfirm={handleToggleStatus}
        loading={updatingStatus}
        variant={statusTarget?.isActive ? 'danger' : 'primary'}
        title={
          statusTarget?.isActive ? 'Deactivate Account' : 'Activate Account'
        }
        message={`Are you sure you want to ${
          statusTarget?.isActive ? 'deactivate' : 'activate'
        } ${statusTarget?.fullName}'s account?`}
        confirmText={statusTarget?.isActive ? 'Deactivate' : 'Activate'}
      />

      <Model
        isOpen={adminModalOpen}
        onClose={() => setAdminModalOpen(false)}
        title="Create Authorized Administrator"
      >
        <div className="alert alert-info">
          <ShieldCheck size={18} style={{ flexShrink: 0 }} />
          <span>
            Admin accounts can only be provisioned by an existing administrator.
          </span>
        </div>

        <form onSubmit={handleCreateAdmin}>
          <Input
            label="Full Name"
            name="fullName"
            required
            value={adminForm.fullName}
            onChange={(e) =>
              setAdminForm((p) => ({ ...p, fullName: e.target.value }))
            }
          />
          <Input
            label="Email Address"
            name="email"
            type="email"
            required
            value={adminForm.email}
            onChange={(e) =>
              setAdminForm((p) => ({ ...p, email: e.target.value }))
            }
          />
          <Input
            label="Phone Number"
            name="phone"
            required
            value={adminForm.phone}
            onChange={(e) =>
              setAdminForm((p) => ({ ...p, phone: e.target.value }))
            }
          />
          <Input
            label="Office Address"
            name="address"
            required
            value={adminForm.address}
            onChange={(e) =>
              setAdminForm((p) => ({ ...p, address: e.target.value }))
            }
          />
          <Input
            label="Temporary Password"
            name="password"
            type="password"
            required
            minLength={6}
            value={adminForm.password}
            onChange={(e) =>
              setAdminForm((p) => ({ ...p, password: e.target.value }))
            }
          />

          <div
            style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px' }}
          >
            <Button
              variant="outline"
              onClick={() => setAdminModalOpen(false)}
            >
              Cancel
            </Button>
            <Button type="submit" loading={creatingAdmin}>
              Create Admin
            </Button>
          </div>
        </form>
      </Model>
    </Dashboard>
  );
}
