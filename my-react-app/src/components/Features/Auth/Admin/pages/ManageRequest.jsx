import { Eye, UserPlus } from 'lucide-react';
import { useCallback, useEffect, useMemo, useState } from 'react';
import Button from '../../../../common/Button';
import FoodFilters from '../../../../common/Food/FoodFilters';
import Input from '../../../../common/Input';
import Dashboard from '../../../../common/Layouts/Dashboard';
import Loader from '../../../../common/Loader';
import Model from '../../../../common/Model';
import StatusBadge from '../../../../common/StatusBadge';
import useAuth from '../../../../hooks/useAuth';
import { REQUEST_STATUSES } from '../../../../utils/constant';
import { formatDateTime } from '../../../../utils/formatDate';
import AdminService from '../AdminService';

export default function ManageRequest() {
  const { notify } = useAuth();
  const [requests, setRequests] = useState([]);
  const [volunteers, setVolunteers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('All');

  const [inspectReq, setInspectReq] = useState(null);
  const [assignTarget, setAssignTarget] = useState(null);
  const [selectedVolunteer, setSelectedVolunteer] = useState('');
  const [acting, setActing] = useState(false);

  const loadData = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const [reqData, volData] = await Promise.all([
        AdminService.getRequests(),
        AdminService.getVolunteers(),
      ]);
      setRequests(reqData.requests || []);
      setVolunteers(volData.volunteers || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    Promise.all([AdminService.getRequests(), AdminService.getVolunteers()])
      .then(([reqData, volData]) => {
        if (active) {
          setRequests(reqData.requests || []);
          setVolunteers(volData.volunteers || []);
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

  const filtered = useMemo(() => {
    return requests.filter((r) => {
      const matchesStatus = status === 'All' || r.status === status;
      const q = search.toLowerCase();
      const matchesSearch =
        !q ||
        (r.donation?.foodName || '').toLowerCase().includes(q) ||
        (r.ngo?.organizationName || r.ngo?.fullName || '')
          .toLowerCase()
          .includes(q);
      return matchesStatus && matchesSearch;
    });
  }, [requests, search, status]);

  const handleDecision = async (id, decision) => {
    setActing(true);
    try {
      await AdminService.decideRequest(id, decision);
      notify(`Request ${decision.toLowerCase()}`, 'success');
      await loadData();
    } catch (err) {
      notify(err.message, 'error');
    } finally {
      setActing(false);
    }
  };

  const openAssignModal = (reqItem) => {
    setAssignTarget(reqItem);
    setSelectedVolunteer(
      reqItem.volunteer?._id || volunteers[0]?._id || ''
    );
  };

  const handleAssignSubmit = async (e) => {
    e.preventDefault();
    if (!assignTarget || !selectedVolunteer) return;
    setActing(true);
    try {
      await AdminService.assignVolunteer(assignTarget._id, selectedVolunteer);
      notify('Volunteer assigned for pickup and delivery', 'success');
      setAssignTarget(null);
      await loadData();
    } catch (err) {
      notify(err.message, 'error');
    } finally {
      setActing(false);
    }
  };

  return (
    <Dashboard title="Manage Requests">
      <div className="page-header">
        <div>
          <h1 className="page-title">NGO Request & Dispatch Control</h1>
          <p className="page-subtitle">
            Approve or reject NGO food requests, assign available volunteers,
            and monitor delivery status.
          </p>
        </div>
      </div>

      <FoodFilters
        search={search}
        onSearchChange={setSearch}
        status={status}
        onStatusChange={setStatus}
        statusOptions={REQUEST_STATUSES}
        showCategory={false}
        showStatus
        searchPlaceholder="Search by food name or NGO..."
      />

      {error && <div className="alert alert-error">{error}</div>}

      {loading ? (
        <Loader label="Loading NGO requests..." />
      ) : filtered.length === 0 ? (
        <div className="card empty-state">
          <p>No requests match your filters.</p>
        </div>
      ) : (
        <div className="card table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th>Food Item</th>
                <th>NGO</th>
                <th>Requested</th>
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
                      Donor: {r.donor?.fullName}
                    </div>
                  </td>
                  <td>
                    <div style={{ fontWeight: 500 }}>
                      {r.ngo?.organizationName || r.ngo?.fullName}
                    </div>
                    <div
                      style={{
                        fontSize: '0.78rem',
                        color: 'var(--text-secondary)',
                      }}
                    >
                      {r.ngo?.phone}
                    </div>
                  </td>
                  <td>
                    {r.requestedQuantity} {r.donation?.unit || 'units'}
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
                    <div
                      style={{
                        display: 'flex',
                        gap: '6px',
                        flexWrap: 'wrap',
                      }}
                    >
                      <Button
                        size="sm"
                        variant="outline"
                        icon={Eye}
                        onClick={() => setInspectReq(r)}
                      >
                        View
                      </Button>

                      {r.status === 'Pending' && (
                        <>
                          <Button
                            size="sm"
                            disabled={acting}
                            onClick={() => handleDecision(r._id, 'Approved')}
                          >
                            Approve
                          </Button>
                          <Button
                            size="sm"
                            variant="danger"
                            disabled={acting}
                            onClick={() => handleDecision(r._id, 'Rejected')}
                          >
                            Reject
                          </Button>
                        </>
                      )}

                      {['Pending', 'Approved', 'Assigned'].includes(
                        r.status
                      ) && (
                        <Button
                          size="sm"
                          variant="secondary"
                          icon={UserPlus}
                          onClick={() => openAssignModal(r)}
                        >
                          {r.volunteer ? 'Reassign' : 'Assign Volunteer'}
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

      <Model
        isOpen={Boolean(inspectReq)}
        onClose={() => setInspectReq(null)}
        title="Request Details"
      >
        {inspectReq && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', fontSize: '0.9rem' }}>
            <div>
              <strong>Food:</strong> {inspectReq.donation?.foodName} (
              {inspectReq.requestedQuantity} {inspectReq.donation?.unit})
            </div>
            <div>
              <strong>NGO:</strong>{' '}
              {inspectReq.ngo?.organizationName || inspectReq.ngo?.fullName}
            </div>
            <div>
              <strong>Pickup Address:</strong>{' '}
              {inspectReq.donation?.pickupAddress}
            </div>
            <div>
              <strong>Delivery Address:</strong> {inspectReq.deliveryAddress}
            </div>
            <div>
              <strong>Collection Plan:</strong>{' '}
              {inspectReq.expectedCollectionDetails}
            </div>
            {inspectReq.message && (
              <div>
                <strong>Message:</strong> {inspectReq.message}
              </div>
            )}
            <div>
              <strong>Deadline:</strong>{' '}
              {formatDateTime(inspectReq.donation?.collectionDeadline)}
            </div>
            <div>
              <strong>Status:</strong> <StatusBadge status={inspectReq.status} />
            </div>
          </div>
        )}
      </Model>

      <Model
        isOpen={Boolean(assignTarget)}
        onClose={() => setAssignTarget(null)}
        title="Assign Volunteer"
      >
        {volunteers.length === 0 ? (
          <p style={{ color: 'var(--text-secondary)' }}>
            No active volunteers are currently registered.
          </p>
        ) : (
          <form onSubmit={handleAssignSubmit}>
            <Input
              label="Select Active Volunteer"
              name="volunteerId"
              as="select"
              required
              value={selectedVolunteer}
              onChange={(e) => setSelectedVolunteer(e.target.value)}
              options={volunteers.map((v) => ({
                value: v._id,
                label: `${v.fullName} (${v.phone}) — ${v.address}`,
              }))}
            />
            <div
              style={{
                display: 'flex',
                justifyContent: 'flex-end',
                gap: '10px',
              }}
            >
              <Button
                variant="outline"
                onClick={() => setAssignTarget(null)}
              >
                Cancel
              </Button>
              <Button type="submit" loading={acting}>
                Assign Volunteer
              </Button>
            </div>
          </form>
        )}
      </Model>
    </Dashboard>
  );
}
