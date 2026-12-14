import {
  Calendar,
  Clock,
  MapPin,
  Package,
  Phone,
  ShieldCheck,
  ThermometerSnowflake,
  User,
} from 'lucide-react';
import { formatDateTime } from '../../utils/formatDate';
import {
  formatCurrency,
  getExpiryStatus,
  getFoodImageUrl,
} from '../../utils/Statushealpers';
import StatusBadge from '../StatusBadge';

export default function FoodDetails({ donation }) {
  if (!donation) return null;

  const isFree = donation.isFree !== false;
  const expiry = getExpiryStatus(donation.collectionDeadline);
  const imageSrc = getFoodImageUrl(donation);

  return (
    <div className="card">
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'flex-start',
          gap: '12px',
          flexWrap: 'wrap',
          marginBottom: '16px',
        }}
      >
        <div>
          <span
            style={{
              fontSize: '0.78rem',
              fontWeight: 700,
              color: 'var(--secondary)',
              textTransform: 'uppercase',
            }}
          >
            {donation.category}
          </span>
          <h2 style={{ fontSize: '1.4rem', fontWeight: 800, marginTop: '4px' }}>
            {donation.foodName}
          </h2>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
          <span
            className="status-badge"
            style={{
              background: isFree ? '#22c55e' : 'var(--accent-orange)',
              color: '#ffffff',
              fontSize: '0.82rem',
            }}
          >
            {isFree
              ? 'FREE'
              : `${formatCurrency(donation.pricePerUnit)} / ${donation.unit}`}
          </span>
          <span className={`expiry-pill ${expiry.tone}`} style={{ padding: '4px 10px', borderRadius: '999px', background: 'var(--bg)' }}>
            {expiry.text}
          </span>
          <StatusBadge status={donation.status} />
        </div>
      </div>

      <div
        style={{
          marginBottom: '16px',
          borderRadius: '14px',
          overflow: 'hidden',
          maxHeight: '280px',
          background: 'var(--surface-muted)',
        }}
      >
        <img
          src={imageSrc}
          alt={donation.foodName}
          style={{ width: '100%', height: '260px', objectFit: 'cover' }}
        />
      </div>

      <p
        style={{
          color: 'var(--text-secondary)',
          fontSize: '0.95rem',
          marginBottom: '20px',
        }}
      >
        {donation.description}
      </p>

      <div className="form-grid-2" style={{ gap: '14px', marginBottom: '18px' }}>
        <div
          style={{
            padding: '12px',
            background: 'var(--bg)',
            borderRadius: '8px',
          }}
        >
          <div className="stat-label">Quantity Available</div>
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
              marginTop: '4px',
              fontWeight: 600,
            }}
          >
            <Package size={16} color="#15803d" />
            <span>
              {donation.remainingQuantity ?? donation.quantity} /{' '}
              {donation.quantity} {donation.unit}
            </span>
          </div>
        </div>

        <div
          style={{
            padding: '12px',
            background: 'var(--bg)',
            borderRadius: '8px',
          }}
        >
          <div className="stat-label">Pickup Address</div>
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
              marginTop: '4px',
              fontWeight: 600,
            }}
          >
            <MapPin size={16} color="#15803d" />
            <span>{donation.pickupAddress}</span>
          </div>
        </div>

        <div
          style={{
            padding: '12px',
            background: 'var(--bg)',
            borderRadius: '8px',
          }}
        >
          <div className="stat-label">Preparation & Packing Time</div>
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
              marginTop: '4px',
              fontSize: '0.9rem',
            }}
          >
            <Clock size={16} color="#64748b" />
            <span>
              Prep: {formatDateTime(donation.preparationTime)}
              {donation.packingTime
                ? ` · Packed: ${formatDateTime(donation.packingTime)}`
                : ''}
            </span>
          </div>
        </div>

        <div
          style={{
            padding: '12px',
            background: 'var(--bg)',
            borderRadius: '8px',
          }}
        >
          <div className="stat-label">Collection Deadline</div>
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
              marginTop: '4px',
              fontWeight: 600,
              color: '#b45309',
            }}
          >
            <Calendar size={16} color="#f59e0b" />
            <span>{formatDateTime(donation.collectionDeadline)}</span>
          </div>
        </div>
      </div>

      {donation.storageInstructions && (
        <div className="alert alert-info" style={{ marginBottom: '14px' }}>
          <ThermometerSnowflake size={18} style={{ flexShrink: 0 }} />
          <div>
            <strong>Storage Instructions:</strong>{' '}
            {donation.storageInstructions}
          </div>
        </div>
      )}

      <div className="alert alert-success" style={{ marginBottom: '16px' }}>
        <ShieldCheck size={18} style={{ flexShrink: 0 }} />
        <div>
          <strong>Food Safety Confirmed:</strong> Donor verified this food was
          hygienically prepared, stored safely, and fit for consumption.
        </div>
      </div>

      {donation.donor && (
        <div
          style={{
            borderTop: '1px solid var(--border)',
            paddingTop: '14px',
            display: 'flex',
            flexWrap: 'wrap',
            gap: '18px',
            fontSize: '0.88rem',
            color: 'var(--text-secondary)',
          }}
        >
          <span style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
            <User size={15} color="#15803d" />
            <strong>Donor:</strong> {donation.donor.fullName}
          </span>
          {donation.donor.phone && (
            <span style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
              <Phone size={15} color="#15803d" />
              {donation.donor.phone}
            </span>
          )}
        </div>
      )}
    </div>
  );
}
