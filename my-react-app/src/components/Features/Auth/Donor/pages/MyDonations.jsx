import { Edit3, Eye, LayoutGrid, List, PlusCircle, XCircle } from 'lucide-react';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import Button from '../../../../common/Button';
import ConfirmDialog from '../../../../common/ConfirmDialog';
import FoodCart from '../../../../common/Food/FoodCart';
import FoodFilters from '../../../../common/Food/FoodFilters';
import FoodForm from '../../../../common/Food/FoodForm';
import Dashboard from '../../../../common/Layouts/Dashboard';
import Loader from '../../../../common/Loader';
import Model from '../../../../common/Model';
import StatusBadge from '../../../../common/StatusBadge';
import useAuth from '../../../../hooks/useAuth';
import { DONATION_STATUSES } from '../../../../utils/constant';
import { formatDateOnly, formatDateTime } from '../../../../utils/formatDate';
import {
  canCancelDonation,
  canEditDonation,
} from '../../../../utils/Statushealpers';
import DonorService from '../DonorService';

export default function MyDonations() {
  const { notify } = useAuth();
  const [donations, setDonations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('All');
  const [status, setStatus] = useState('All');
  const [viewMode, setViewMode] = useState('cards');

  const [editingItem, setEditingItem] = useState(null);
  const [editSaving, setEditSaving] = useState(false);

  const [cancelTarget, setCancelTarget] = useState(null);
  const [cancelling, setCancelling] = useState(false);

  const loadDonations = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const data = await DonorService.getMyDonations();
      setDonations(data.donations || []);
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
      const matchesSearch =
        !search ||
        d.foodName.toLowerCase().includes(search.toLowerCase()) ||
        d.pickupAddress.toLowerCase().includes(search.toLowerCase());
      const matchesCategory = category === 'All' || d.category === category;
      const matchesStatus = status === 'All' || d.status === status;
      return matchesSearch && matchesCategory && matchesStatus;
    });
  }, [donations, search, category, status]);

  const handleEditSave = async (values) => {
    if (!editingItem) return;
    setEditSaving(true);
    try {
      await DonorService.updateDonation(editingItem._id, values);
      notify('Donation updated successfully', 'success');
      setEditingItem(null);
      await loadDonations();
    } catch (err) {
      notify(err.message, 'error');
    } finally {
      setEditSaving(false);
    }
  };

  const handleConfirmCancel = async () => {
    if (!cancelTarget) return;
    setCancelling(true);
    try {
      await DonorService.cancelDonation(cancelTarget._id);
      notify('Donation cancelled', 'info');
      setCancelTarget(null);
      await loadDonations();
    } catch (err) {
      notify(err.message, 'error');
    } finally {
      setCancelling(false);
    }
  };

  return (
    <Dashboard title="My Donations">
      <div className="page-header">
        <div>
          <h1 className="page-title">My Food Donations</h1>
          <p className="page-subtitle">
            Track active listings, update details before collection, or cancel
            when needed.
          </p>
        </div>

        <div style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
          <div
            style={{
              display: 'inline-flex',
              border: '1px solid var(--border)',
              borderRadius: '8px',
              overflow: 'hidden',
              background: '#fff',
            }}
          >
            <button
              type="button"
              className={`btn btn-sm ${
                viewMode === 'cards' ? 'btn-primary' : 'btn-ghost'
              }`}
              onClick={() => setViewMode('cards')}
              aria-label="Card view"
            >
              <LayoutGrid size={15} />
            </button>
            <button
              type="button"
              className={`btn btn-sm ${
                viewMode === 'table' ? 'btn-primary' : 'btn-ghost'
              }`}
              onClick={() => setViewMode('table')}
              aria-label="Table view"
            >
              <List size={15} />
            </button>
          </div>

          <Link to="/donor/create-donation" className="btn btn-primary">
            <PlusCircle size={16} /> New Donation
          </Link>
        </div>
      </div>

      <FoodFilters
        search={search}
        onSearchChange={setSearch}
        category={category}
        onCategoryChange={setCategory}
        status={status}
        onStatusChange={setStatus}
        statusOptions={DONATION_STATUSES}
        showStatus
      />

      {error && <div className="alert alert-error">{error}</div>}

      {loading ? (
        <Loader label="Loading your donations..." />
      ) : filtered.length === 0 ? (
        <div className="card empty-state">
          <p>No food donations match your filters.</p>
        </div>
      ) : viewMode === 'cards' ? (
        <div className="cards-grid">
          {filtered.map((d) => (
            <FoodCart
              key={d._id}
              donation={d}
              showDonor={false}
              actions={
                <>
                  <Link
                    to={`/donor/donations/${d._id}`}
                    className="btn btn-outline btn-sm"
                  >
                    <Eye size={14} /> View Details
                  </Link>
                  {canEditDonation(d) && (
                    <Button
                      size="sm"
                      variant="outline"
                      icon={Edit3}
                      onClick={() => setEditingItem(d)}
                    >
                      Edit
                    </Button>
                  )}
                  {canCancelDonation(d) && (
                    <Button
                      size="sm"
                      variant="danger"
                      icon={XCircle}
                      onClick={() => setCancelTarget(d)}
                    >
                      Cancel
                    </Button>
                  )}
                </>
              }
            />
          ))}
        </div>
      ) : (
        <div className="card table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th>Food Item</th>
                <th>Quantity</th>
                <th>Created</th>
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
                  <td>
                    {d.remainingQuantity}/{d.quantity} {d.unit}
                  </td>
                  <td>{formatDateOnly(d.createdAt)}</td>
                  <td>{formatDateTime(d.collectionDeadline)}</td>
                  <td>
                    <StatusBadge status={d.status} />
                  </td>
                  <td>
                    <div style={{ display: 'flex', gap: '6px' }}>
                      <Link
                        to={`/donor/donations/${d._id}`}
                        className="btn btn-outline btn-sm"
                      >
                        Details
                      </Link>
                      {canEditDonation(d) && (
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => setEditingItem(d)}
                        >
                          Edit
                        </Button>
                      )}
                      {canCancelDonation(d) && (
                        <Button
                          size="sm"
                          variant="danger"
                          onClick={() => setCancelTarget(d)}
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

      <Model
        isOpen={Boolean(editingItem)}
        onClose={() => setEditingItem(null)}
        title={`Edit: ${editingItem?.foodName || ''}`}
      >
        {editingItem && (
          <FoodForm
            initialValues={editingItem}
            onSubmit={handleEditSave}
            loading={editSaving}
            isEditing
            submitLabel="Save Changes"
          />
        )}
      </Model>

      <ConfirmDialog
        isOpen={Boolean(cancelTarget)}
        onClose={() => setCancelTarget(null)}
        onConfirm={handleConfirmCancel}
        loading={cancelling}
        title="Cancel Donation"
        message={`Are you sure you want to cancel "${cancelTarget?.foodName}"? Any pending NGO requests will also be cancelled.`}
        confirmText="Yes, Cancel Donation"
      />
    </Dashboard>
  );
}
