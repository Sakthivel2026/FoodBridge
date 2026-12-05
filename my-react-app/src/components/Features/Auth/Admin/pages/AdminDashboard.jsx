import {
  Activity,
  Building2,
  CheckCircle2,
  Clock,
  Package,
  ShieldCheck,
  Truck,
  Users,
  Utensils,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import Dashboard from '../../../../common/Layouts/Dashboard';
import Loader from '../../../../common/Loader';
import StatusBadge from '../../../../common/StatusBadge';
import { formatDateTime } from '../../../../utils/formatDate';
import AdminService from '../AdminService';

const ROLE_COLORS = {
  Donor: '#15803d',
  NGO: '#0284c7',
  Volunteer: '#f59e0b',
  Admin: '#172b24',
};

export default function AdminDashboard() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    AdminService.getDashboard()
      .then((res) => {
        if (active) setData(res);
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

  const stats = data?.stats || {};
  const charts = data?.charts || {};
  const recentActivities = data?.recentActivities || [];

  const maxStatusCount = Math.max(
    1,
    ...(charts.donationsByStatus || []).map((s) => s.count)
  );
  const totalRoleUsers = Math.max(
    1,
    (charts.usersByRole || []).reduce((sum, r) => sum + r.count, 0)
  );
  const maxMonthly = Math.max(
    1,
    ...(charts.monthlyActivity || []).map((m) => m.total)
  );

  return (
    <Dashboard title="Admin Overview">
      <div className="page-header">
        <div>
          <h1 className="page-title">Platform Operations & Analytics</h1>
          <p className="page-subtitle">
            Monitor users, food donations, NGO requests, and volunteer
            fulfillment across the network.
          </p>
        </div>
        <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
          <Link to="/admin/requests" className="btn btn-primary">
            Manage Requests ({stats.pendingRequests || 0})
          </Link>
          <Link to="/admin/users" className="btn btn-outline">
            Manage Users
          </Link>
        </div>
      </div>

      {error && <div className="alert alert-error">{error}</div>}

      {loading ? (
        <Loader label="Loading platform analytics..." />
      ) : (
        <>
          <div className="stats-grid">
            <div className="stat-card">
              <div>
                <div className="stat-label">Total Users</div>
                <div className="stat-value">{stats.totalUsers || 0}</div>
              </div>
              <div
                className="stat-icon"
                style={{ background: '#e0f2fe', color: '#0369a1' }}
              >
                <Users size={20} />
              </div>
            </div>

            <div className="stat-card">
              <div>
                <div className="stat-label">Total Donors</div>
                <div className="stat-value">{stats.totalDonors || 0}</div>
              </div>
              <div
                className="stat-icon"
                style={{ background: '#dcfce7', color: '#15803d' }}
              >
                <Utensils size={20} />
              </div>
            </div>

            <div className="stat-card">
              <div>
                <div className="stat-label">Total NGOs</div>
                <div className="stat-value">{stats.totalNGOs || 0}</div>
              </div>
              <div
                className="stat-icon"
                style={{ background: '#d1fae5', color: '#047857' }}
              >
                <Building2 size={20} />
              </div>
            </div>

            <div className="stat-card">
              <div>
                <div className="stat-label">Total Volunteers</div>
                <div className="stat-value">{stats.totalVolunteers || 0}</div>
              </div>
              <div
                className="stat-icon"
                style={{ background: '#fef3c7', color: '#b45309' }}
              >
                <Truck size={20} />
              </div>
            </div>

            <div className="stat-card">
              <div>
                <div className="stat-label">Total Donations</div>
                <div className="stat-value">{stats.totalDonations || 0}</div>
              </div>
              <div
                className="stat-icon"
                style={{ background: '#f1f5f9', color: '#172b24' }}
              >
                <Package size={20} />
              </div>
            </div>

            <div className="stat-card">
              <div>
                <div className="stat-label">Available Donations</div>
                <div className="stat-value">{stats.availableDonations || 0}</div>
              </div>
              <div
                className="stat-icon"
                style={{ background: '#dcfce7', color: '#15803d' }}
              >
                <ShieldCheck size={20} />
              </div>
            </div>

            <div className="stat-card">
              <div>
                <div className="stat-label">Completed Donations</div>
                <div className="stat-value">{stats.completedDonations || 0}</div>
              </div>
              <div
                className="stat-icon"
                style={{ background: '#d1fae5', color: '#047857' }}
              >
                <CheckCircle2 size={20} />
              </div>
            </div>

            <div className="stat-card">
              <div>
                <div className="stat-label">Pending Requests</div>
                <div className="stat-value">{stats.pendingRequests || 0}</div>
              </div>
              <div
                className="stat-icon"
                style={{ background: '#fee2e2', color: '#b91c1c' }}
              >
                <Clock size={20} />
              </div>
            </div>
          </div>

          {/* Charts Row */}
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))',
              gap: '20px',
              marginBottom: '20px',
            }}
          >
            {/* Chart 1: Donations by Status */}
            <div className="card">
              <div className="card-header">
                <h3 className="card-title">Donations by Status</h3>
              </div>
              {(charts.donationsByStatus || []).length === 0 ? (
                <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
                  No donation records yet.
                </p>
              ) : (
                <div
                  style={{
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '12px',
                  }}
                >
                  {charts.donationsByStatus.map((item) => {
                    const widthPct = Math.round(
                      (item.count / maxStatusCount) * 100
                    );
                    return (
                      <div key={item.status}>
                        <div
                          style={{
                            display: 'flex',
                            justifyContent: 'space-between',
                            fontSize: '0.84rem',
                            fontWeight: 600,
                            marginBottom: '4px',
                          }}
                        >
                          <span>{item.status}</span>
                          <span>{item.count}</span>
                        </div>
                        <div
                          style={{
                            height: '9px',
                            borderRadius: '999px',
                            background: 'var(--surface-muted)',
                            overflow: 'hidden',
                          }}
                        >
                          <div
                            style={{
                              width: `${widthPct}%`,
                              height: '100%',
                              background:
                                item.status === 'Expired' ||
                                item.status === 'Cancelled'
                                  ? '#ef4444'
                                  : item.status === 'Delivered'
                                    ? '#15803d'
                                    : '#10b981',
                            }}
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Chart 2: User Distribution by Role */}
            <div className="card">
              <div className="card-header">
                <h3 className="card-title">User Distribution by Role</h3>
              </div>
              <div
                style={{
                  display: 'flex',
                  height: '14px',
                  borderRadius: '999px',
                  overflow: 'hidden',
                  marginBottom: '18px',
                  background: 'var(--surface-muted)',
                }}
              >
                {(charts.usersByRole || []).map((r) => (
                  <div
                    key={r.role}
                    title={`${r.role}: ${r.count}`}
                    style={{
                      width: `${(r.count / totalRoleUsers) * 100}%`,
                      background: ROLE_COLORS[r.role] || '#64748b',
                    }}
                  />
                ))}
              </div>
              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: '1fr 1fr',
                  gap: '10px',
                }}
              >
                {(charts.usersByRole || []).map((r) => (
                  <div
                    key={r.role}
                    style={{
                      padding: '10px 12px',
                      borderRadius: '8px',
                      background: 'var(--bg)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                    }}
                  >
                    <span
                      style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '8px',
                        fontSize: '0.86rem',
                        fontWeight: 500,
                      }}
                    >
                      <span
                        style={{
                          width: '10px',
                          height: '10px',
                          borderRadius: '50%',
                          background: ROLE_COLORS[r.role] || '#64748b',
                        }}
                      />
                      {r.role}
                    </span>
                    <strong>{r.count}</strong>
                  </div>
                ))}
              </div>
            </div>

            {/* Chart 3: Monthly Donation Activity */}
            <div className="card">
              <div className="card-header">
                <h3 className="card-title">Monthly Donation Activity</h3>
              </div>
              {(charts.monthlyActivity || []).length === 0 ? (
                <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
                  No monthly data recorded yet.
                </p>
              ) : (
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'flex-end',
                    gap: '14px',
                    height: '170px',
                    paddingTop: '14px',
                  }}
                >
                  {charts.monthlyActivity.map((m) => {
                    const totalH = Math.max(
                      12,
                      Math.round((m.total / maxMonthly) * 120)
                    );
                    const delivH = Math.round((m.delivered / maxMonthly) * 120);
                    return (
                      <div
                        key={m.month}
                        style={{
                          flex: 1,
                          display: 'flex',
                          flexDirection: 'column',
                          alignItems: 'center',
                          gap: '6px',
                        }}
                      >
                        <div
                          style={{
                            display: 'flex',
                            alignItems: 'flex-end',
                            gap: '4px',
                            height: '125px',
                          }}
                        >
                          <div
                            title={`Total: ${m.total}`}
                            style={{
                              width: '14px',
                              height: `${totalH}px`,
                              background: '#10b981',
                              borderRadius: '4px 4px 0 0',
                            }}
                          />
                          <div
                            title={`Delivered: ${m.delivered}`}
                            style={{
                              width: '14px',
                              height: `${delivH}px`,
                              background: '#15803d',
                              borderRadius: '4px 4px 0 0',
                            }}
                          />
                        </div>
                        <span
                          style={{
                            fontSize: '0.74rem',
                            color: 'var(--text-secondary)',
                          }}
                        >
                          {m.month}
                        </span>
                      </div>
                    );
                  })}
                </div>
              )}
              <div
                style={{
                  display: 'flex',
                  gap: '16px',
                  fontSize: '0.78rem',
                  color: 'var(--text-secondary)',
                  marginTop: '10px',
                }}
              >
                <span>■ Total Posted</span>
                <span style={{ color: '#15803d', fontWeight: 600 }}>
                  ■ Delivered
                </span>
              </div>
            </div>
          </div>

          {/* Recent Activities */}
          <div className="card">
            <div className="card-header">
              <h3 className="card-title">Recent Platform Activities</h3>
              <Activity size={18} color="#15803d" />
            </div>

            {recentActivities.length === 0 ? (
              <div className="empty-state">
                <p>No recent activity recorded yet.</p>
              </div>
            ) : (
              <div className="table-wrap">
                <table className="data-table">
                  <thead>
                    <tr>
                      <th>Activity</th>
                      <th>Category</th>
                      <th>Status</th>
                      <th>Timestamp</th>
                    </tr>
                  </thead>
                  <tbody>
                    {recentActivities.map((act) => (
                      <tr key={`${act.type}-${act.id}`}>
                        <td style={{ fontWeight: 500 }}>{act.title}</td>
                        <td style={{ textTransform: 'capitalize' }}>
                          {act.type}
                        </td>
                        <td>
                          <StatusBadge status={act.status} />
                        </td>
                        <td
                          style={{
                            fontSize: '0.82rem',
                            color: 'var(--text-secondary)',
                          }}
                        >
                          {formatDateTime(act.timestamp)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </>
      )}
    </Dashboard>
  );
}
