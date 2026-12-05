import { Eye, XCircle } from 'lucide-react';
import { useCallback, useEffect, useMemo, useState } from 'react';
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
import ngoService from '../ngoService';

export default function MyRequest() {
  const { notify } = useAuth();
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('All');

  const [cancelTarget, setCancelTarget] = useState(null);
  const [cancelling, setCancelling] = useState(false);

  const loadRequests = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const data = await ngoService.getMyRequests();
      setRequests(data.requests || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    ngoService
      .getMyRequests()
      .then((data) => {
        if (active) setRequests(data.requests || []);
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
    return requests.filter((r) => {
      const matchesStatus = status === 'All' || r.status === status;
      const matchesSearch =
        !search ||
        r.donation?.foodName?.toLowerCase().includes(search.toLowerCase()) ||
        r.donor?.fullName?.toLowerCase().includes(search.toLowerCase());
      return matchesStatus && matchesSearch;
    });
  }, [requests, search, status]);

  const handleCancel = async () => {
    if (!cancelTarget) return;
    setCancelling(true);
    try {
      await ngoService.cancelRequest(cancelTarget._id);
      notify('Request cancelled', 'info');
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
          <h1 className="page-title">My Food Requests</h1>
          <p className="page-subtitle">
            Monitor approval progress, volunteer assignment, and delivery
            completion.
          </p>
        </div>
        <Link to="/ngo/available-food" className="btn btn-primary">
          Find More Food
        </Link>
      </div>

      <FoodFilters
        search={search}
        onSearchChange={setSearch}
        status={status}
        onStatusChange={setStatus}
        statusOptions={REQUEST_STATUSES}
        showCategory={false}
        showStatus
        searchPlaceholder="Search by food item or donor..."
      />

      {error && <div className="alert alert-error">{error}</div>}

      {loading ? (
        <Loader label="Loading your requests..." />
      ) : filtered.length === 0 ? (
        <div className="card empty-state">
          <p>No requests match your current filter.</p>
        </div>
      ) : (
        <div className="card table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th>Donation</th>
                <th>Donor</th>
                <th>Requested Qty</th>
                <th>Deadline</th>
                <th>Volunteer</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((r) => (
                <tr key={r._id}>
                  <td>
                    <div style={{ fontWeight: 600 }}>
                      {r.donation?.foodName || 'Food Donation'}
                    </div>
                    <div
                      style={{
                        fontSize: '0.78rem',
                        color: 'var(--text-secondary)',
                      }}
                    >
                      {r.donation?.category}
                    </div>
                  </td>
                  <td>{r.donor?.fullName || 'Donor'}</td>
                  <td>
                    {r.requestedQuantity} {r.donation?.unit || 'units'}
                  </td>
                  <td style={{ fontSize: '0.82rem' }}>
                    {formatDateTime(r.donation?.collectionDeadline)}
                  </td>
                  <td>
                    {r.volunteer ? (
                      <span style={{ fontWeight: 500 }}>
                        {r.volunteer.fullName}
                      </span>
                    ) : (
                      <span style={{ color: 'var(--text-secondary)' }}>
                        Unassigned
                      </span>
                    )}
                  </td>
                  <td>
                    <StatusBadge status={r.status} />
                  </td>
                  <td>
                    <div style={{ display: 'flex', gap: '6px' }}>
                      <Link
                        to={`/ngo/requests/${r._id}`}
                        className="btn btn-outline btn-sm"
                      >
                        <Eye size={14} /> Details
                      </Link>
                      {r.status === 'Pending' && (
                        <Button
                          size="sm"
                          variant="danger"
                          icon={XCircle}
                          onClick={() => setCancelTarget(r)}
                        >
                          Cancel
                        </Button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <ConfirmDialog
        isOpen={Boolean(cancelTarget)}
        onClose={() => setCancelTarget(null)}
        onConfirm={handleCancel}
        loading={cancelling}
        title="Cancel Request"
        message={`Cancel your pending request for "${cancelTarget?.donation?.foodName}"?`}
        confirmText="Cancel Request"
      />
    </Dashboard>
  );
}
