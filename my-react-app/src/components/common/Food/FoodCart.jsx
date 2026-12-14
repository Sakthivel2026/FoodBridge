import { Clock, MapPin, Package, Store } from 'lucide-react';
import {
  formatCurrency,
  getExpiryStatus,
  getFoodImageUrl,
} from '../../utils/Statushealpers';

export default function FoodCart({
  donation,
  actions,
  showDonor = true,
  compact = false,
}) {
  const donorName = donation.donor?.fullName || 'Verified Donor';
  const isFree = donation.isFree !== false;
  const priceLabel = isFree ? 'Free' : formatCurrency(donation.pricePerUnit);
  const expiry = getExpiryStatus(donation.collectionDeadline);
  const availableQty = donation.remainingQuantity ?? donation.quantity;

  return (
    <article className="market-food-card">
      <div
        className="market-food-media"
        style={compact ? { height: '132px' } : undefined}
      >
        <img
          src={getFoodImageUrl(donation)}
          alt={donation.foodName}
          loading="lazy"
        />
        <span className={`market-price-badge ${isFree ? 'free' : 'paid'}`}>
          {priceLabel}
        </span>
        {!compact && donation.category && (
          <span className="market-category-chip">{donation.category}</span>
        )}
      </div>

      <div className="market-food-body">
        <h3 className="market-food-title">{donation.foodName}</h3>

        {!compact && donation.description && (
          <p
            style={{
              fontSize: '0.82rem',
              color: 'var(--text-secondary)',
              display: '-webkit-box',
              WebkitLineClamp: 2,
              WebkitBoxOrient: 'vertical',
              overflow: 'hidden',
              marginBottom: '2px',
            }}
          >
            {donation.description}
          </p>
        )}

        <div className="market-food-meta">
          <MapPin size={14} color="#59665D" style={{ flexShrink: 0 }} />
          <span
            style={{
              overflow: 'hidden',
              textOverflow: 'ellipsis',
              whiteSpace: 'nowrap',
            }}
            title={donation.pickupAddress}
          >
            {donation.pickupAddress}
          </span>
        </div>

        {!compact && showDonor && (
          <div className="market-food-meta">
            <Store size={14} color="#1D6040" style={{ flexShrink: 0 }} />
            <span>{donorName}</span>
          </div>
        )}

        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '8px',
            flexWrap: 'wrap',
            marginTop: 'auto',
            paddingTop: '4px',
          }}
        >
          <span className={`expiry-pill ${expiry.tone}`}>
            <Clock size={14} />
            {expiry.text}
          </span>

          <span
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '4px',
              fontSize: '0.78rem',
              fontWeight: 700,
              color: 'var(--primary)',
            }}
          >
            <Package size={13} />
            {availableQty} {donation.unit}
          </span>
        </div>
      </div>

      {actions && <div className="market-food-actions">{actions}</div>}
    </article>
  );
}
