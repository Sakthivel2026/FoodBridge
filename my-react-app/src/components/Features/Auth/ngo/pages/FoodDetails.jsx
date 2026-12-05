import { ArrowLeft, Send, ShieldAlert } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import Button from '../../../../common/Button';
import FoodDetailsCard from '../../../../common/Food/FoodDetails';
import Input from '../../../../common/Input';
import Dashboard from '../../../../common/Layouts/Dashboard';
import Loader from '../../../../common/Loader';
import useAuth from '../../../../hooks/useAuth';
import { isDonationEligibleForRequest } from '../../../../utils/Statushealpers';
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
    expectedCollectionDetails: '',
    deliveryAddress: user?.address || '',
    message: '',
  });
  const [formErrors, setFormErrors] = useState({});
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
            requestedQuantity: String(data.donation?.remainingQuantity || ''),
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

  const validate = () => {
    const next = {};
    const qty = Number(form.requestedQuantity);
    if (!qty || qty < 1 || qty > (donation?.remainingQuantity || 0)) {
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

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!eligible || !validate()) return;

    setSubmitting(true);
    try {
      await ngoService.submitRequest({
        donationId: donation._id,
        requestedQuantity: Number(form.requestedQuantity),
        expectedCollectionDetails: form.expectedCollectionDetails.trim(),
        deliveryAddress: form.deliveryAddress.trim(),
        message: form.message.trim(),
      });
      notify('Food donation requested successfully!', 'success');
      navigate('/ngo/my-requests');
    } catch (err) {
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
            Inspect food safety guidelines, pickup address, and submit a request.
          </p>
        </div>
        <Link to="/ngo/available-food" className="btn btn-outline">
          <ArrowLeft size={16} /> Back to Available Food
        </Link>
      </div>

      {error && <div className="alert alert-error">{error}</div>}

      {loading ? (
        <Loader label="Loading food details..." />
      ) : (
        donation && (
          <div className="dashboard-two-col">
            <FoodDetailsCard donation={donation} />

            <div className="card" style={{ alignSelf: 'start' }}>
              <div className="card-header">
                <h3 className="card-title">Request This Donation</h3>
              </div>

              {!eligible ? (
                <div className="alert alert-warning" style={{ marginBottom: 0 }}>
                  <ShieldAlert size={18} style={{ flexShrink: 0 }} />
                  <div>
                    This donation is unavailable for requests (status:{' '}
                    <strong>{donation.status}</strong>, remaining:{' '}
                    <strong>{donation.remainingQuantity}</strong>).
                  </div>
                </div>
              ) : (
                <form onSubmit={handleSubmit} noValidate>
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
                    Submit Donation Request
                  </Button>
                </form>
              )}
            </div>
          </div>
        )
      )}
    </Dashboard>
  );
}
