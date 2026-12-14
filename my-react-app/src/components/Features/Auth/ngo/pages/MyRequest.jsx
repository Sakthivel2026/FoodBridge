import { ClipboardList, Eye, XCircle } from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import Button from '../../../../common/Button';
import ConfirmDialog from '../../../../common/ConfirmDialog';
import FoodFilters from '../../../../common/Food/FoodFilters';
import Dashboard from '../../../../common/Layouts/Dashboard';
import Loader from '../../../../common/Loader';
import StatusBadge from '../../../../common/StatusBadge';
import useAuth from '../../../../hooks/useAuth';
import { REQUEST_STATUSES } from '../../../../utils/constant';
import { formatDateTime } from '../../../../utils/formatDate';
import {
  formatCurrency,
  getFoodImageUrl,
} from '../../../../utils/Statushealpers';
import ngoService from '../ngoService';

export default function MyRequest() {
  const { notify } = useAuth();

  const [requests, setRequests] = useState([]);
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('All');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [cancelTarget, setCancelTarget] = useState(null);
  const [cancelling, setCancelling] = useState(false);

  const loadRequests = useCallback(async () => {
    setError('');
    try {
      const data = await ngoService.getMyRequests({
        search: search || undefined,
        status: status !== 'All' ? status : undefined,
      });
      setRequests(data.requests || []);
    } catch (err) {
      setError(err.message || 'Failed to fetch your requests');
    } finally {
      setLoading(false);
    }
  }, [search, status]);

  useEffect(() => {
    const t = setTimeout(loadRequests, 180);
    return () => clearTimeout(t);
  }, [loadRequests]);

  const handleCancel = async () => {
    if (!cancelTarget) return;
    setCancelling(true);
    try {
      await ngoService.cancelRequest(cancelTarget._id);
      notify('Request cancelled and quantity restored.', 'info');
      setCancelTarget(null);
      await loadRequests();
    } catch (err) {
      notify(err.message, 'error');
    } finally {
      setCancelling(false);
    }
  };

  return (
    <Dashboard title="My Requests">
      <div className="page-header">
        <div>
          <h1 className="page-title">My Requests</h1>
          <p className="page-subtitle">
            Track food request approvals, pricing, donor details, and delivery
            statuses.
          </p>
        </div>

        <Link to="/ngo/available-food">
          <Button variant="primary">Browse Available Food</Button>
        </Link>
      </div>

      <div className="filter-pills" style={{ marginBottom: '16px' }}>
        {['All', ...REQUEST_STATUSES].map((st) => (
          <button
            key={st}
            type="button"
            className={`filter-pill-btn ${status === st ? 'active' : ''}`}
            onClick={() => setStatus(st)}
          >
            {st === 'Delivered' ? 'Completed' : st}
          </button>
        ))}
      </div>

      <FoodFilters
        search={search}
        onSearchChange={setSearch}
        status={status}
        onStatusChange={setStatus}
        statusOptions={REQUEST_STATUSES}
        showCategory={false}
        showStatus
        searchPlaceholder="Search by food name..."
      />

      {error && <div className="alert alert-error">{error}</div>}

      {loading ? (
        <Loader message="Loading your NGO requests..." />
      ) : requests.length === 0 ? (
        <div className="card">
          <div className="empty-state">
            <div className="empty-state-icon">
              <ClipboardList size={24} />
            </div>
            <h3>No Food Requests Found</h3>
            <p style={{ marginTop: '6px', marginBottom: '14px' }}>
              Explore available surplus listings and submit a request.
            </p>
            <Link to="/ngo/available-food">
              <Button>Find Available Food</Button>
            </Link>
          </div>
        </div>
      ) : (
        <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
          <div className="table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Food Item</th>
                  <th>Requested Qty</th>
                  <th>Total Amount</th>
                  <th>Donor Details</th>
                  <th>Request Date</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {requests.map((r) => {
                  const food = r.donation || {};
                  const donor = r.donor || food.donor || {};
                  const isFree =
                    !r.totalAmount || Number(r.totalAmount) <= 0;
                  const displayStatus =
                    r.status === 'Delivered' ? 'Completed' : r.status;

                  return (
                    <tr key={r._id}>
                      <td>
                        <div
                          style={{
                            display: 'flex',
                            alignItems: 'center',
                            gap: '12px',
                          }}
                        >
                          <img
                            src={getFoodImageUrl(food)}
                            alt={food.foodName || 'Food item'}
                            style={{
                              width: '50px',
                              height: '44px',
                              borderRadius: '10px',
                              objectFit: 'cover',
                              flexShrink: 0,
                              background: 'var(--surface-muted)',
                            }}
                          />
                          <div>
                            <div style={{ fontWeight: 700 }}>
                              {food.foodName || 'Food Item'}
                            </div>
                            <div
                              style={{
                                fontSize: '0.78rem',
                                color: 'var(--text-secondary)',
                              }}
                            >
                              {food.category || 'Surplus Food'}
                            </div>
                          </div>
                        </div>
                      </td>
                      <td>
                        <strong>
                          {r.requestedQuantity} {food.unit || 'units'}
                        </strong>
                      </td>
                      <td>
                        <span
                          className="status-badge"
                          style={{
                            background: isFree
                              ? '#dcfce7'
                              : 'var(--accent-orange-soft)',
                            color: isFree ? '#15803d' : '#c2410c',
                          }}
                        >
                          {isFree ? 'FREE' : formatCurrency(r.totalAmount)}
                        </span>
                      </td>
                      <td>
                        <div style={{ fontWeight: 600 }}>
                          {donor.fullName || 'Verified Donor'}
                        </div>
                        <div
                          style={{
                            fontSize: '0.78rem',
                            color: 'var(--text-secondary)',
                          }}
                        >
                          {food.pickupAddress || donor.address || '—'}
                        </div>
                      </td>
                      <td style={{ fontSize: '0.82rem' }}>
                        {formatDateTime(r.createdAt)}
                      </td>
                      <td>
                        <StatusBadge status={displayStatus} />
                      </td>
                      <td>
                        <div style={{ display: 'flex', gap: '8px' }}>
                          <Link to={`/ngo/requests/${r._id}`}>
                            <Button variant="soft-sage" size="sm">
                              <Eye size={14} /> View Details
                            </Button>
                          </Link>
                          {r.status === 'Pending' && (
                            <Button
                              variant="danger"
                              size="sm"
                              onClick={() => setCancelTarget(r)}
                            >
                              <XCircle size={14} /> Cancel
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
        </div>
      )}

      <ConfirmDialog
        isOpen={Boolean(cancelTarget)}
        title="Cancel Food Request"
        message={`Are you sure you want to cancel your request for "${cancelTarget?.donation?.foodName || 'this food'}"? The reserved quantity will be returned to the marketplace.`}
        confirmText="Cancel Request"
        variant="danger"
        loading={cancelling}
        onCancel={() => setCancelTarget(null)}
        onConfirm={handleCancel}
      />
    </Dashboard>
  );
}
