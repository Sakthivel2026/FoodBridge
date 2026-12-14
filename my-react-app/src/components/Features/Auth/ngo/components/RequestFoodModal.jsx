import { AlertTriangle, CheckCircle2, Clock, MapPin } from 'lucide-react';
import { useState } from 'react';
import useAuth from '../../../../hooks/useAuth';
import Button from '../../../../common/Button';
import Input from '../../../../common/Input';
import Model from '../../../../common/Model';
import { formatDateTime } from '../../../../utils/formatDate';
import {
  formatCurrency,
  getExpiryStatus,
  getFoodImageUrl,
} from '../../../../utils/Statushealpers';
import ngoService from '../ngoService';

export default function RequestFoodModal({
  donation,
  isOpen,
  onClose,
  onSuccess,
}) {
  const { user, notify } = useAuth();

  const availableQty = donation
    ? Number(donation.remainingQuantity ?? donation.quantity ?? 0)
    : 0;
  const isFree = donation?.isFree !== false;
  const unitPrice = isFree ? 0 : Number(donation?.pricePerUnit || 0);
  const expiry = getExpiryStatus(donation?.collectionDeadline);
  const canRequest = Boolean(
    donation &&
      ['Available', 'Requested'].includes(donation.status) &&
      availableQty > 0 &&
      !expiry.expired
  );

  const [requestedQuantity, setRequestedQuantity] = useState(
    availableQty > 0 ? String(Math.min(2, availableQty)) : '1'
  );
  const [expectedCollectionDetails, setExpectedCollectionDetails] = useState(
    'Insulated food van pickup before collection deadline'
  );
  const [deliveryAddress, setDeliveryAddress] = useState(user?.address || '');
  const [message, setMessage] = useState('');
  const [step, setStep] = useState('form');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  if (!donation) return null;

  const numericQty = Number(requestedQuantity);
  const computedTotal =
    Number.isFinite(numericQty) && numericQty > 0 ? unitPrice * numericQty : 0;

  const validateAndProceed = (e) => {
    e.preventDefault();
    setError('');

    if (!canRequest) {
      setError('This food listing is expired or no longer available.');
      return;
    }

    if (!Number.isFinite(numericQty) || numericQty <= 0) {
      setError('Requested quantity must be greater than zero.');
      return;
    }

    if (numericQty > availableQty) {
      setError(
        `Requested quantity cannot exceed available stock (${availableQty} ${donation.unit}).`
      );
      return;
    }

    if (!expectedCollectionDetails.trim() || !deliveryAddress.trim()) {
      setError('Please enter expected collection details and delivery address.');
      return;
    }

    setStep('confirm');
  };

  const handleConfirmSubmit = async () => {
    setError('');
    setSubmitting(true);
    try {
      const res = await ngoService.submitRequest({
        donationId: donation._id,
        requestedQuantity: numericQty,
        expectedCollectionDetails: expectedCollectionDetails.trim(),
        deliveryAddress: deliveryAddress.trim(),
        message: message.trim(),
      });
      const successMsg =
        res.message || 'Your food request has been submitted successfully!';
      notify(successMsg, 'success');
      onSuccess?.({
        message: `Your request for ${numericQty} ${donation.unit} of ${donation.foodName} has been submitted!`,
        request: res.request,
        donation: res.donation,
      });
      onClose?.();
    } catch (err) {
      const msg = err.message || 'Failed to submit food request';
      setError(msg);
      setStep('form');
      notify(msg, 'error');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Model
      isOpen={isOpen}
      onClose={() => !submitting && onClose?.()}
      title={step === 'confirm' ? 'Confirm Food Request' : `Request ${donation.foodName}`}
    >
      {/* Food Summary Strip */}
      <div
        style={{
          display: 'flex',
          gap: '14px',
          alignItems: 'center',
          padding: '12px',
          borderRadius: '12px',
          background: 'var(--bg)',
          border: '1px solid var(--border)',
          marginBottom: '16px',
        }}
      >
        <img
          src={getFoodImageUrl(donation)}
          alt={donation.foodName}
          style={{
            width: '72px',
            height: '62px',
            borderRadius: '10px',
            objectFit: 'cover',
            flexShrink: 0,
          }}
        />
        <div style={{ flex: 1, minWidth: 0 }}>
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: '8px',
            }}
          >
            <strong style={{ fontSize: '1rem', color: 'var(--text-main)' }}>
              {donation.foodName}
            </strong>
            <span
              className={`status-badge`}
              style={{
                background: isFree ? '#22c55e' : 'var(--accent-orange)',
                color: '#ffffff',
              }}
            >
              {isFree
                ? 'FREE'
                : `${formatCurrency(unitPrice)} / ${donation.unit}`}
            </span>
          </div>
          <div
            style={{
              fontSize: '0.8rem',
              color: 'var(--text-secondary)',
              display: 'flex',
              alignItems: 'center',
              gap: '10px',
              flexWrap: 'wrap',
              marginTop: '4px',
            }}
          >
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
              <MapPin size={13} /> {donation.pickupAddress}
            </span>
            <span className={`expiry-pill ${expiry.tone}`} style={{ marginTop: 0 }}>
              <Clock size={13} /> {expiry.text}
            </span>
          </div>
          <div
            style={{
              fontSize: '0.8rem',
              fontWeight: 600,
              color: 'var(--primary)',
              marginTop: '3px',
            }}
          >
            Available: {availableQty} {donation.unit} · Deadline:{' '}
            {formatDateTime(donation.collectionDeadline)}
          </div>
        </div>
      </div>

      {!canRequest && (
        <div className="alert alert-error">
          <AlertTriangle size={18} style={{ flexShrink: 0 }} />
          <span>
            This food donation is expired, unavailable, or fully allocated and
            cannot be requested.
          </span>
        </div>
      )}

      {error && (
        <div className="alert alert-error">
          <AlertTriangle size={18} style={{ flexShrink: 0 }} />
          <span>{error}</span>
        </div>
      )}

      {step === 'form' ? (
        <form onSubmit={validateAndProceed}>
          <div className="form-grid-2">
            <Input
              label={`Requested Quantity (${donation.unit})`}
              name="requestedQuantity"
              type="number"
              min="1"
              max={Math.max(1, availableQty)}
              required
              disabled={!canRequest}
              value={requestedQuantity}
              onChange={(e) => setRequestedQuantity(e.target.value)}
            />

            <div
              style={{
                padding: '12px 14px',
                borderRadius: '10px',
                background: isFree ? '#e8f5e9' : 'var(--accent-orange-soft)',
                border: `1px solid ${isFree ? '#bbf7d0' : '#fed7aa'}`,
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'center',
                marginBottom: '16px',
              }}
            >
              <span
                style={{
                  fontSize: '0.75rem',
                  fontWeight: 600,
                  color: 'var(--text-secondary)',
                }}
              >
                Estimated Total Amount
              </span>
              <strong
                style={{
                  fontSize: '1.2rem',
                  color: isFree ? '#15803d' : '#c2410c',
                }}
              >
                {isFree ? 'FREE' : formatCurrency(computedTotal)}
              </strong>
            </div>
          </div>

          <Input
            label="Expected Collection Details"
            name="expectedCollectionDetails"
            required
            disabled={!canRequest}
            value={expectedCollectionDetails}
            onChange={(e) => setExpectedCollectionDetails(e.target.value)}
            placeholder="Vehicle type, team arrival window, containers..."
          />

          <Input
            label="NGO Delivery Address"
            name="deliveryAddress"
            required
            disabled={!canRequest}
            value={deliveryAddress}
            onChange={(e) => setDeliveryAddress(e.target.value)}
          />

          <Input
            label="Message for Donor (Optional)"
            name="message"
            as="textarea"
            rows={2}
            disabled={!canRequest}
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            placeholder="Share community distribution details..."
          />

          <div
            style={{
              display: 'flex',
              justifyContent: 'flex-end',
              gap: '10px',
              marginTop: '6px',
            }}
          >
            <Button variant="outline" onClick={onClose}>
              Cancel
            </Button>
            <Button type="submit" disabled={!canRequest}>
              Review &amp; Confirm Request
            </Button>
          </div>
        </form>
      ) : (
        <div>
          <div
            style={{
              padding: '16px',
              borderRadius: '12px',
              background: '#f7f8f2',
              border: '1px solid var(--border)',
              marginBottom: '18px',
            }}
          >
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
                fontSize: '1rem',
                fontWeight: 800,
                color: 'var(--primary)',
                marginBottom: '12px',
              }}
            >
              <CheckCircle2 size={20} color="#15803d" />
              <span>Are you sure you want to request this food?</span>
            </div>

            <div
              style={{
                display: 'grid',
                gridTemplateColumns: '1fr 1fr',
                gap: '10px',
                fontSize: '0.86rem',
              }}
            >
              <div>
                <div className="stat-label">Food Item</div>
                <strong>{donation.foodName}</strong>
              </div>
              <div>
                <div className="stat-label">Requested Quantity</div>
                <strong>
                  {numericQty} {donation.unit}
                </strong>
              </div>
              <div>
                <div className="stat-label">Total Cost</div>
                <strong
                  style={{ color: isFree ? '#15803d' : '#c2410c' }}
                >
                  {isFree ? 'FREE' : formatCurrency(computedTotal)}
                </strong>
              </div>
              <div>
                <div className="stat-label">Pickup Location</div>
                <strong>{donation.pickupAddress}</strong>
              </div>
              <div style={{ gridColumn: '1 / -1' }}>
                <div className="stat-label">Collection &amp; Delivery Plan</div>
                <div>
                  {expectedCollectionDetails} → {deliveryAddress}
                </div>
              </div>
            </div>
          </div>

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px' }}>
            <Button
              variant="outline"
              disabled={submitting}
              onClick={() => setStep('form')}
            >
              Back to Edit
            </Button>
            <Button
              variant="outline"
              disabled={submitting}
              onClick={onClose}
            >
              Cancel
            </Button>
            <Button
              variant="primary"
              loading={submitting}
              onClick={handleConfirmSubmit}
            >
              Confirm Request
            </Button>
          </div>
        </div>
      )}
    </Model>
  );
}
