import { ArrowLeft, Mail, MapPin, Phone, Shield } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import Dashboard from '../../../../common/Layouts/Dashboard';
import Loader from '../../../../common/Loader';
import StatusBadge from '../../../../common/StatusBadge';
import { ROLE_LABELS } from '../../../../utils/constant';
import { formatDateOnly, formatDateTime } from '../../../../utils/formatDate';
import AdminService from '../AdminService';

export default function UserDetails() {
  const { id } = useParams();
  const [user, setUser] = useState(null);
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    AdminService.getUserById(id)
      .then((data) => {
        if (active) {
          setUser(data.user);
          setHistory(data.history || []);
        }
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
  }, [id]);

  return (
    <Dashboard title="User Profile">
      <div className="page-header">
        <div>
          <h1 className="page-title">User Details</h1>
          <p className="page-subtitle">
            Account profile, role status, and historical activity.
          </p>
        </div>
        <Link to="/admin/users" className="btn btn-outline">
          <ArrowLeft size={16} /> Back to Manage Users
        </Link>
      </div>

      {error && <div className="alert alert-error">{error}</div>}

      {loading ? (
        <Loader label="Loading user profile..." />
      ) : (
        user && (
          <div className="dashboard-two-col">
            <div className="card">
              <div className="card-header">
                <div>
                  <h3 className="card-title">{user.fullName}</h3>
                  {user.organizationName && (
                    <span
                      style={{
                        fontSize: '0.84rem',
                        color: 'var(--primary)',
                        fontWeight: 600,
                      }}
                    >
                      {user.organizationName}
                    </span>
                  )}
                </div>
                <StatusBadge status={user.isActive ? 'Active' : 'Inactive'} />
              </div>

              <div
                style={{
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '10px',
                  fontSize: '0.92rem',
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <Shield size={16} color="#15803d" />
                  <strong>Role:</strong>{' '}
                  {ROLE_LABELS[user.role] || user.role}
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <Mail size={16} color="#15803d" />
                  <span>{user.email}</span>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <Phone size={16} color="#15803d" />
                  <span>{user.phone}</span>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <MapPin size={16} color="#15803d" />
                  <span>{user.address}</span>
                </div>
                <div style={{ color: 'var(--text-secondary)', fontSize: '0.84rem' }}>
                  Joined on {formatDateOnly(user.createdAt)}
                </div>
              </div>
            </div>

            <div className="card">
              <div className="card-header">
                <h3 className="card-title">
                  {user.role === 'donor'
                    ? 'Donation History'
                    : user.role === 'ngo'
                      ? 'Request History'
                      : user.role === 'volunteer'
                        ? 'Delivery Task History'
                        : 'Account Activity'}
                </h3>
              </div>

              {history.length === 0 ? (
                <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
                  No activity records found for this user.
                </p>
              ) : (
                <div
                  style={{
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '10px',
                  }}
                >
                  {history.map((item) => (
                    <div
                      key={item._id}
                      style={{
                        padding: '12px',
                        borderRadius: '8px',
                        border: '1px solid var(--border)',
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        gap: '10px',
                      }}
                    >
                      <div>
                        <div style={{ fontWeight: 600, fontSize: '0.92rem' }}>
                          {item.foodName ||
                            item.donation?.foodName ||
                            'Food Record'}
                        </div>
                        <div
                          style={{
                            fontSize: '0.8rem',
                            color: 'var(--text-secondary)',
                          }}
                        >
                          {formatDateTime(item.createdAt)}
                        </div>
                      </div>
                      <StatusBadge status={item.status} />
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )
      )}
    </Dashboard>
  );
}
