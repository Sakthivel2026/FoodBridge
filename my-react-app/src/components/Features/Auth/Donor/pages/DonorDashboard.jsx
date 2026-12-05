import {
  CheckCircle2,
  Clock,
  Inbox,
  Package,
  PlusCircle,
  Sparkles,
} from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import Button from '../../../../common/Button';
import Dashboard from '../../../../common/Layouts/Dashboard';
import Loader from '../../../../common/Loader';
import StatusBadge from '../../../../common/StatusBadge';
import useAuth from '../../../../hooks/useAuth';
import { formatDateTime } from '../../../../utils/formatDate';
import DonorService from '../DonorService';

export default function DonorDashboard() {
  const { user, notify } = useAuth();
  const [donations, setDonations] = useState([]);
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [actingId, setActingId] = useState(null);

  const loadData = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const data = await DonorService.getMyDonations();
      setDonations(data.donations || []);
      setRequests(data.requests || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    DonorService.getMyDonations()
      .then((data) => {
        if (active) {
          setDonations(data.donations || []);
          setRequests(data.requests || []);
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

  const handleDecision = async (requestId, decision) => {
    setActingId(requestId);
    try {
      await DonorService.decideRequest(requestId, decision);
      notify(`Request ${decision.toLowerCase()} successfully`, 'success');
      await loadData();
    } catch (err) {
      notify(err.message, 'error');
    } finally {
      setActingId(null);
    }
  };

  const counts = {
    total: donations.length,
    available: donations.filter((d) => d.status === 'Available').length,
    requested: donations.filter((d) => d.status === 'Requested').length,
    approved: donations.filter((d) =>
      ['Approved', 'Assigned', 'Collected'].includes(d.status)
    ).length,
    completed: donations.filter((d) => d.status === 'Delivered').length,
  };

  const activityStages = [
    { label: 'Available', count: counts.available, color: '#15803d' },
    { label: 'Requested', count: counts.requested, color: '#0284c7' },
    { label: 'Approved / In Transit', count: counts.approved, color: '#10b981' },
    { label: 'Delivered', count: counts.completed, color: '#166534' },
  ];

  return (
    <Dashboard title="Donor Dashboard">
      <div className="page-header">
        <div>
          <h1 className="page-title">Welcome, {user?.fullName}</h1>
          <p className="page-subtitle">
            Share surplus food safely and review incoming requests from NGOs.
          </p>
        </div>
        <Link to="/donor/create-donation" className="btn btn-primary">
          <PlusCircle size={17} /> Create Donation
        </Link>
      </div>

      {error && <div className="alert alert-error">{error}</div>}

      {loading ? (
        <Loader label="Loading your donor activity..." />
      ) : (
        <>
          <div className="stats-grid">
            <div className="stat-card">
              <div>
                <div className="stat-label">Total Donations</div>
                <div className="stat-value">{counts.total}</div>
              </div>
              <div
                className="stat-icon"
                style={{ background: '#dcfce7', color: '#15803d' }}
              >
                <Package size={20} />
              </div>
            </div>

            <div className="stat-card">
              <div>
                <div className="stat-label">Available</div>
                <div className="stat-value">{counts.available}</div>
              </div>
              <div
                className="stat-icon"
                style={{ background: '#d1fae5', color: '#047857' }}
              >
                <Sparkles size={20} />
              </div>
            </div>

            <div className="stat-card">
              <div>
                <div className="stat-label">Requested</div>
                <div className="stat-value">{counts.requested}</div>
              </div>
              <div
                className="stat-icon"
                style={{ background: '#e0f2fe', color: '#0369a1' }}
              >
                <Inbox size={20} />
              </div>
            </div>

            <div className="stat-card">
              <div>
                <div className="stat-label">Approved / Active</div>
                <div className="stat-value">{counts.approved}</div>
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
                <div className="stat-label">Completed</div>
                <div className="stat-value">{counts.completed}</div>
              </div>
              <div
                className="stat-icon"
                style={{ background: '#dcfce7', color: '#15803d' }}
              >
                <CheckCircle2 size={20} />
              </div>
            </div>
          </div>

          {/* Donation Activity Overview */}
          <div className="card" style={{ marginBottom: '20px' }}>
            <div className="card-header">
              <h3 className="card-title">Donation Activity Overview</h3>
              <Link
                to="/donor/my-donations"
                style={{
                  fontSize: '0.86rem',
                  fontWeight: 600,
                  color: 'var(--primary)',
                }}
              >
                View All Donations
              </Link>
            </div>
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(210px, 1fr))',
                gap: '14px',
              }}
            >
              {activityStages.map((stage) => {
                const pct =
                  counts.total > 0
                    ? Math.round((stage.count / counts.total) * 100)
                    : 0;
                return (
                  <div
                    key={stage.label}
                    style={{
                      padding: '12px',
                      borderRadius: '10px',
                      background: 'var(--bg)',
                    }}
                  >
                    <div
                      style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        fontSize: '0.85rem',
                        fontWeight: 600,
                        marginBottom: '8px',
                      }}
                    >
                      <span>{stage.label}</span>
                      <span>
                        {stage.count} ({pct}%)
                      </span>
                    </div>
                    <div
                      style={{
                        height: '7px',
                        borderRadius: '999px',
                        background: 'var(--border)',
                        overflow: 'hidden',
                      }}
                    >
                      <div
                        style={{
                          width: `${pct}%`,
                          height: '100%',
                          background: stage.color,
                        }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="dashboard-two-col">
            {/* Recent Donations */}
            <div className="card">
              <div className="card-header">
                <h3 className="card-title">Recent Donations</h3>
                <Link
                  to="/donor/create-donation"
                  className="btn btn-outline btn-sm"
                >
                  + New Listing
                </Link>
              </div>

              {donations.length === 0 ? (
                <div className="empty-state">
                  <p>You haven&apos;t posted any food donations yet.</p>
                </div>
              ) : (
                <div className="table-wrap">
                  <table className="data-table">
                    <thead>
                      <tr>
                        <th>Food</th>
                        <th>Quantity</th>
                        <th>Deadline</th>
                        <th>Status</th>
                        <th />
                      </tr>
                    </thead>
                    <tbody>
                      {donations.slice(0, 5).map((d) => (
                        <tr key={d._id}>
                          <td>
                            <div style={{ fontWeight: 600 }}>{d.foodName}</div>
                            <div
                              style={{
                                fontSize: '0.78rem',
                                color: 'var(--text-secondary)',
                              }}
                            >
                              {d.category}
                            </div>
                          </td>
                          <td>
                            {d.remainingQuantity}/{d.quantity} {d.unit}
                          </td>
                          <td style={{ fontSize: '0.82rem' }}>
                            {formatDateTime(d.collectionDeadline)}
                          </td>
                          <td>
                            <StatusBadge status={d.status} />
                          </td>
                          <td>
                            <Link
                              to={`/donor/donations/${d._id}`}
                              className="btn btn-outline btn-sm"
                            >
                              Details
                            </Link>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>

            {/* Recent NGO Requests */}
            <div className="card">
              <div className="card-header">
                <h3 className="card-title">Recent NGO Requests</h3>
              </div>

              {requests.length === 0 ? (
                <div className="empty-state">
                  <p>No NGO requests received yet.</p>
                </div>
              ) : (
                <div
                  style={{
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '12px',
                  }}
                >
                  {requests.slice(0, 5).map((reqItem) => {
                    const matchedDonation = donations.find(
                      (d) => d._id === reqItem.donation
                    );
                    return (
                      <div
                        key={reqItem._id}
                        style={{
                          padding: '12px',
                          borderRadius: '10px',
                          border: '1px solid var(--border)',
                        }}
                      >
                        <div
                          style={{
                            display: 'flex',
                            justifyContent: 'space-between',
                            alignItems: 'center',
                            gap: '8px',
                          }}
                        >
                          <strong style={{ fontSize: '0.92rem' }}>
                            {reqItem.ngo?.organizationName ||
                              reqItem.ngo?.fullName ||
                              'NGO'}
                          </strong>
                          <StatusBadge status={reqItem.status} />
                        </div>
                        <div
                          style={{
                            fontSize: '0.83rem',
                            color: 'var(--text-secondary)',
                            marginTop: '4px',
                          }}
                        >
                          Requested <strong>{reqItem.requestedQuantity}</strong>{' '}
                          {matchedDonation?.unit || 'units'} of{' '}
                          <strong>
                            {matchedDonation?.foodName || 'Food Donation'}
                          </strong>
                        </div>
                        {reqItem.status === 'Pending' && (
                          <div
                            style={{
                              display: 'flex',
                              gap: '8px',
                              marginTop: '10px',
                            }}
                          >
                            <Button
                              size="sm"
                              variant="primary"
                              loading={actingId === reqItem._id}
                              onClick={() =>
                                handleDecision(reqItem._id, 'Approved')
                              }
                            >
                              Approve
                            </Button>
                            <Button
                              size="sm"
                              variant="outline"
                              loading={actingId === reqItem._id}
                              onClick={() =>
                                handleDecision(reqItem._id, 'Rejected')
                              }
                            >
                              Reject
                            </Button>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        </>
      )}
    </Dashboard>
  );
}
