import { ArrowLeft, Send, ShieldAlert } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import Button from '../../../../common/Button';
import ConfirmDialog from '../../../../common/ConfirmDialog';
import FoodDetailsCard from '../../../../common/Food/FoodDetails';
import Input from '../../../../common/Input';
import Dashboard from '../../../../common/Layouts/Dashboard';
import Loader from '../../../../common/Loader';
import useAuth from '../../../../hooks/useAuth';
import {
  formatCurrency,
  isDonationEligibleForRequest,
} from '../../../../utils/Statushealpers';
import ngoService from '../ngoService';

export default function FoodDetails() {
  const { id } = useParams();
  const { user, notify } = useAuth();
  const navigate = useNavigate();

  const [donation, setDonation] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [form, setForm] = useState({
    requestedQuantity: '',
    expectedCollectionDetails: 'Insulated van pickup before deadline',
    deliveryAddress: user?.address || '',
    message: '',
  });
  const [formErrors, setFormErrors] = useState({});
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    let active = true;
    ngoService
      .getDonationById(id)
      .then((data) => {
        if (active) {
          setDonation(data.donation);
          setForm((prev) => ({
            ...prev,
            requestedQuantity: String(
              Math.min(2, Number(data.donation?.remainingQuantity || 1))
            ),
            deliveryAddress: prev.deliveryAddress || user?.address || '',
          }));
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
  }, [id, user?.address]);

  const eligible = isDonationEligibleForRequest(donation);
  const isFree = donation?.isFree !== false;
  const unitPrice = isFree ? 0 : Number(donation?.pricePerUnit || 0);
  const numericQty = Number(form.requestedQuantity);
  const totalCost =
    Number.isFinite(numericQty) && numericQty > 0 ? unitPrice * numericQty : 0;

  const validate = () => {
    const next = {};
    if (!numericQty || numericQty < 1 || numericQty > (donation?.remainingQuantity || 0)) {
      next.requestedQuantity = `Enter a quantity between 1 and ${donation?.remainingQuantity}`;
    }
    if (!form.expectedCollectionDetails.trim()) {
      next.expectedCollectionDetails =
        'Expected collection details are required';
    }
    if (!form.deliveryAddress.trim()) {
      next.deliveryAddress = 'Delivery address is required';
    }
    setFormErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleOpenConfirm = (e) => {
    e.preventDefault();
    if (!eligible || !validate()) return;
    setConfirmOpen(true);
  };

  const handleConfirmSubmit = async () => {
    setSubmitting(true);
    try {
      const res = await ngoService.submitRequest({
        donationId: donation._id,
        requestedQuantity: numericQty,
        expectedCollectionDetails: form.expectedCollectionDetails.trim(),
        deliveryAddress: form.deliveryAddress.trim(),
        message: form.message.trim(),
      });
      setConfirmOpen(false);
      notify(
        res.message || 'Your food request has been submitted successfully!',
        'success'
      );
      navigate('/ngo/my-requests');
    } catch (err) {
      setConfirmOpen(false);
      notify(err.message, 'error');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Dashboard title="Food Details">
      <div className="page-header">
        <div>
          <h1 className="page-title">Food Donation Details</h1>
          <p className="page-subtitle">
            Inspect food safety guidelines, pricing, pickup address, and request
            surplus quantity.
          </p>
        </div>
        <Link to="/ngo/available-food" className="btn btn-outline">
          <ArrowLeft size={16} /> Back to Available Food
        </Link>
      </div>

      {error && <div className="alert alert-error">{error}</div>}

      {loading ? (
        <Loader message="Loading food details..." />
      ) : (
        donation && (
          <div className="dashboard-two-col">
            <FoodDetailsCard donation={donation} />

            <div className="card" style={{ alignSelf: 'start' }}>
              <div className="card-header">
                <h3 className="card-title">Request This Food</h3>
              </div>

              {!eligible ? (
                <div className="alert alert-warning" style={{ marginBottom: 0 }}>
                  <ShieldAlert size={18} style={{ flexShrink: 0 }} />
                  <div>
                    This food listing is unavailable for requests (status:{' '}
                    <strong>{donation.status}</strong>, remaining:{' '}
                    <strong>{donation.remainingQuantity}</strong>).
                  </div>
                </div>
              ) : (
                <form onSubmit={handleOpenConfirm} noValidate>
                  <Input
                    label={`Requested Quantity (${donation.unit})`}
                    name="requestedQuantity"
                    type="number"
                    min="1"
                    max={donation.remainingQuantity}
                    required
                    value={form.requestedQuantity}
                    onChange={(e) =>
                      setForm((prev) => ({
                        ...prev,
                        requestedQuantity: e.target.value,
                      }))
                    }
                    error={formErrors.requestedQuantity}
                  />

                  <div
                    style={{
                      padding: '12px 14px',
                      borderRadius: '10px',
                      background: isFree
                        ? '#e8f5e9'
                        : 'var(--accent-orange-soft)',
                      border: `1px solid ${isFree ? '#bbf7d0' : '#fed7aa'}`,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      marginBottom: '16px',
                    }}
                  >
                    <span
                      style={{
                        fontSize: '0.84rem',
                        fontWeight: 600,
                        color: 'var(--text-secondary)',
                      }}
                    >
                      Total Payable Amount
                    </span>
                    <strong
                      style={{
                        fontSize: '1.12rem',
                        color: isFree ? '#15803d' : '#c2410c',
                      }}
                    >
                      {isFree ? 'FREE' : formatCurrency(totalCost)}
                    </strong>
                  </div>

                  <Input
                    label="Expected Collection Details"
                    name="expectedCollectionDetails"
                    required
                    placeholder="e.g., Volunteer pickup or NGO van arriving by 5:30 PM"
                    value={form.expectedCollectionDetails}
                    onChange={(e) =>
                      setForm((prev) => ({
                        ...prev,
                        expectedCollectionDetails: e.target.value,
                      }))
                    }
                    error={formErrors.expectedCollectionDetails}
                  />

                  <Input
                    label="NGO Delivery Address"
                    name="deliveryAddress"
                    required
                    value={form.deliveryAddress}
                    onChange={(e) =>
                      setForm((prev) => ({
                        ...prev,
                        deliveryAddress: e.target.value,
                      }))
                    }
                    error={formErrors.deliveryAddress}
                  />

                  <Input
                    label="Additional Message"
                    name="message"
                    as="textarea"
                    rows={3}
                    placeholder="Share meal distribution context or special handling notes..."
                    value={form.message}
                    onChange={(e) =>
                      setForm((prev) => ({ ...prev, message: e.target.value }))
                    }
                  />

                  <Button
                    type="submit"
                    icon={Send}
                    loading={submitting}
                    style={{ width: '100%' }}
                  >
                    Request Food
                  </Button>
                </form>
              )}
            </div>
          </div>
        )
      )}

      <ConfirmDialog
        isOpen={confirmOpen}
        title="Are you sure you want to request this food?"
        message={`Food: ${donation?.foodName || ''} • Quantity: ${numericQty} ${donation?.unit || ''} • Total Cost: ${isFree ? 'FREE' : formatCurrency(totalCost)} • Pickup: ${donation?.pickupAddress || ''}`}
        confirmText="Confirm Request"
        cancelText="Cancel"
        loading={submitting}
        onCancel={() => setConfirmOpen(false)}
        onConfirm={handleConfirmSubmit}
      />
    </Dashboard>
  );
}
