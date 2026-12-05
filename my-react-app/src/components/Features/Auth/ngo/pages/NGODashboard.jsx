import {
  CheckCircle2,
  ClipboardList,
  Clock,
  PackageCheck,
  Search,
  UtensilsCrossed,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import Dashboard from '../../../../common/Layouts/Dashboard';
import Loader from '../../../../common/Loader';
import StatusBadge from '../../../../common/StatusBadge';
import useAuth from '../../../../hooks/useAuth';
import { formatDateTime } from '../../../../utils/formatDate';
import ngoService from '../ngoService';

export default function NGODashboard() {
  const { user } = useAuth();
  const [availableDonations, setAvailableDonations] = useState([]);
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    Promise.all([ngoService.getAvailableFood(), ngoService.getMyRequests()])
      .then(([availData, reqData]) => {
        if (active) {
          setAvailableDonations(availData.donations || []);
          setRequests(reqData.requests || []);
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
  }, []);

  const stats = {
    available: availableDonations.length,
    totalRequests: requests.length,
    approved: requests.filter((r) =>
      ['Approved', 'Assigned', 'Collected'].includes(r.status)
    ).length,
    pending: requests.filter((r) => r.status === 'Pending').length,
    completed: requests.filter((r) => r.status === 'Delivered').length,
  };

  return (
    <Dashboard title="NGO Dashboard">
      <div className="page-header">
        <div>
          <h1 className="page-title">
            {user?.organizationName || user?.fullName}
          </h1>
          <p className="page-subtitle">
            Discover nearby surplus food and track active relief deliveries.
          </p>
        </div>
        <Link to="/ngo/available-food" className="btn btn-primary">
          <Search size={17} /> Browse Available Food
        </Link>
      </div>

      {error && <div className="alert alert-error">{error}</div>}

      {loading ? (
        <Loader label="Loading NGO portal..." />
      ) : (
        <>
          <div className="stats-grid">
            <div className="stat-card">
              <div>
                <div className="stat-label">Available Donations</div>
                <div className="stat-value">{stats.available}</div>
              </div>
              <div
                className="stat-icon"
                style={{ background: '#dcfce7', color: '#15803d' }}
              >
                <UtensilsCrossed size={20} />
              </div>
            </div>

            <div className="stat-card">
              <div>
                <div className="stat-label">Total Requests</div>
                <div className="stat-value">{stats.totalRequests}</div>
              </div>
              <div
                className="stat-icon"
                style={{ background: '#e0f2fe', color: '#0369a1' }}
              >
                <ClipboardList size={20} />
              </div>
            </div>

            <div className="stat-card">
              <div>
                <div className="stat-label">Approved / Active</div>
                <div className="stat-value">{stats.approved}</div>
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
                <div className="stat-value">{stats.pending}</div>
              </div>
              <div
                className="stat-icon"
                style={{ background: '#fef3c7', color: '#b45309' }}
              >
                <Clock size={20} />
              </div>
            </div>

            <div className="stat-card">
              <div>
                <div className="stat-label">Completed Deliveries</div>
                <div className="stat-value">{stats.completed}</div>
              </div>
              <div
                className="stat-icon"
                style={{ background: '#dcfce7', color: '#15803d' }}
              >
                <PackageCheck size={20} />
              </div>
            </div>
          </div>

          <div className="dashboard-two-col">
            {/* Recently Available Food */}
            <div className="card">
              <div className="card-header">
                <h3 className="card-title">Recently Available Food</h3>
                <Link
                  to="/ngo/available-food"
                  style={{
                    fontSize: '0.86rem',
                    fontWeight: 600,
                    color: 'var(--primary)',
                  }}
                >
                  Explore All
                </Link>
              </div>

              {availableDonations.length === 0 ? (
                <div className="empty-state">
                  <p>No eligible surplus food available right now.</p>
                </div>
              ) : (
                <div
                  style={{
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '12px',
                  }}
                >
                  {availableDonations.slice(0, 4).map((d) => (
                    <div
                      key={d._id}
                      style={{
                        padding: '12px 14px',
                        borderRadius: '10px',
                        border: '1px solid var(--border)',
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        gap: '12px',
                        flexWrap: 'wrap',
                      }}
                    >
                      <div>
                        <div style={{ fontWeight: 600 }}>{d.foodName}</div>
                        <div
                          style={{
                            fontSize: '0.82rem',
                            color: 'var(--text-secondary)',
                          }}
                        >
                          {d.remainingQuantity} {d.unit} · {d.pickupAddress} ·
                          Deadline: {formatDateTime(d.collectionDeadline)}
                        </div>
                      </div>
                      <Link
                        to={`/ngo/food/${d._id}`}
                        className="btn btn-primary btn-sm"
                      >
                        View & Request
                      </Link>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Recent Donation Requests */}
            <div className="card">
              <div className="card-header">
                <h3 className="card-title">Recent Donation Requests</h3>
                <Link
                  to="/ngo/my-requests"
                  style={{
                    fontSize: '0.86rem',
                    fontWeight: 600,
                    color: 'var(--primary)',
                  }}
                >
                  View All
                </Link>
              </div>

              {requests.length === 0 ? (
                <div className="empty-state">
                  <p>You have not submitted any food requests yet.</p>
                </div>
              ) : (
                <div
                  style={{
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '12px',
                  }}
                >
                  {requests.slice(0, 5).map((r) => (
                    <div
                      key={r._id}
                      style={{
                        padding: '12px',
                        borderRadius: '10px',
                        border: '1px solid var(--border)',
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        gap: '10px',
                      }}
                    >
                      <div>
                        <div style={{ fontWeight: 600, fontSize: '0.92rem' }}>
                          {r.donation?.foodName || 'Food Donation'}
                        </div>
                        <div
                          style={{
                            fontSize: '0.8rem',
                            color: 'var(--text-secondary)',
                          }}
                        >
                          Qty: {r.requestedQuantity}{' '}
                          {r.donation?.unit || 'units'}
                        </div>
                      </div>
                      <div
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          gap: '8px',
                        }}
                      >
                        <StatusBadge status={r.status} />
                        <Link
                          to={`/ngo/requests/${r._id}`}
                          className="btn btn-outline btn-sm"
                        >
                          Details
                        </Link>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </>
      )}
    </Dashboard>
  );
}
