import { Eye, Trash2 } from 'lucide-react';
import { useCallback, useEffect, useMemo, useState } from 'react';
import Button from '../../../../common/Button';
import ConfirmDialog from '../../../../common/ConfirmDialog';
import FoodDetails from '../../../../common/Food/FoodDetails';
import FoodFilters from '../../../../common/Food/FoodFilters';
import Dashboard from '../../../../common/Layouts/Dashboard';
import Loader from '../../../../common/Loader';
import Model from '../../../../common/Model';
import StatusBadge from '../../../../common/StatusBadge';
import useAuth from '../../../../hooks/useAuth';
import { DONATION_STATUSES } from '../../../../utils/constant';
import { formatDateTime } from '../../../../utils/formatDate';
import AdminService from '../AdminService';

export default function ManageDonationations() {
  const { notify } = useAuth();
  const [donations, setDonations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('All');

  const [inspectItem, setInspectItem] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const loadDonations = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const data = await AdminService.getDonations();
      setDonations(data.donations || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    AdminService.getDonations()
      .then((data) => {
        if (active) setDonations(data.donations || []);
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
    return donations.filter((d) => {
      const matchesStatus = status === 'All' || d.status === status;
      const q = search.toLowerCase();
      const matchesSearch =
        !q ||
        d.foodName.toLowerCase().includes(q) ||
        d.pickupAddress.toLowerCase().includes(q) ||
        (d.donor?.fullName || '').toLowerCase().includes(q);
      return matchesStatus && matchesSearch;
    });
  }, [donations, search, status]);

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await AdminService.deleteDonation(deleteTarget._id);
      notify('Donation post removed', 'info');
      setDeleteTarget(null);
      await loadDonations();
    } catch (err) {
      notify(err.message, 'error');
    } finally {
      setDeleting(false);
    }
  };

  return (
    <Dashboard title="Manage Donations">
      <div className="page-header">
        <div>
          <h1 className="page-title">Donation Moderation & Monitoring</h1>
          <p className="page-subtitle">
            Monitor expired donations, track completed deliveries, and remove
            inappropriate listings.
          </p>
        </div>
      </div>

      <FoodFilters
        search={search}
        onSearchChange={setSearch}
        status={status}
        onStatusChange={setStatus}
        statusOptions={DONATION_STATUSES}
        showCategory={false}
        showStatus
        searchPlaceholder="Search by food, donor, or pickup address..."
      />

      {error && <div className="alert alert-error">{error}</div>}

      {loading ? (
        <Loader label="Loading all donations..." />
      ) : filtered.length === 0 ? (
        <div className="card empty-state">
          <p>No donations match your filters.</p>
        </div>
      ) : (
        <div className="card table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th>Food Item</th>
                <th>Donor</th>
                <th>Quantity</th>
                <th>Deadline</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((d) => (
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
                  <td>{d.donor?.fullName || 'Donor'}</td>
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
                    <div style={{ display: 'flex', gap: '8px' }}>
                      <Button
                        size="sm"
                        variant="outline"
                        icon={Eye}
                        onClick={() => setInspectItem(d)}
                      >
                        View
                      </Button>
                      <Button
                        size="sm"
                        variant="danger"
                        icon={Trash2}
                        onClick={() => setDeleteTarget(d)}
                      >
                        Remove
                      </Button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <Model
        isOpen={Boolean(inspectItem)}
        onClose={() => setInspectItem(null)}
        title="Donation Inspection"
      >
        {inspectItem && <FoodDetails donation={inspectItem} />}
      </Model>

      <ConfirmDialog
        isOpen={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
        loading={deleting}
        title="Remove Donation Post"
        message={`Permanently remove "${deleteTarget?.foodName}" and its associated requests?`}
        confirmText="Remove Post"
      />
    </Dashboard>
  );
}
