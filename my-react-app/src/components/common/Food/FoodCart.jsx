import { Calendar, Clock, MapPin, Package, UtensilsCrossed } from 'lucide-react';
import { formatDateTime } from '../../utils/formatDate';
import StatusBadge from '../StatusBadge';

export default function FoodCart({ donation, actions, showDonor = true }) {
  const donorName = donation.donor?.fullName || 'Verified Donor';

  return (
    <article className="food-card">
      <div className="food-card-media">
        {donation.imageUrl ? (
          <img src={donation.imageUrl} alt={donation.foodName} />
        ) : (
          <div
            style={{
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              gap: '6px',
              color: 'var(--text-secondary)',
            }}
          >
            <UtensilsCrossed size={32} color="#15803d" />
            <span style={{ fontSize: '0.78rem', fontWeight: 500 }}>
              {donation.category}
            </span>
          </div>
        )}
        <div style={{ position: 'absolute', top: 10, right: 10 }}>
          <StatusBadge status={donation.status} />
        </div>
      </div>

      <div className="food-card-body">
        <div>
          <span
            style={{
              fontSize: '0.75rem',
              fontWeight: 600,
              color: 'var(--primary)',
              textTransform: 'uppercase',
              letterSpacing: '0.04em',
            }}
          >
            {donation.category}
          </span>
          <h3
            style={{
              fontSize: '1.08rem',
              fontWeight: 700,
              marginTop: '2px',
              color: 'var(--text-main)',
            }}
          >
            {donation.foodName}
          </h3>
        </div>

        <p
          style={{
            fontSize: '0.86rem',
            color: 'var(--text-secondary)',
            display: '-webkit-box',
            WebkitLineClamp: 2,
            WebkitBoxOrient: 'vertical',
            overflow: 'hidden',
          }}
        >
          {donation.description}
        </p>

        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            gap: '6px',
            fontSize: '0.83rem',
            color: 'var(--text-secondary)',
            marginTop: 'auto',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '7px' }}>
            <Package size={15} color="#15803d" />
            <span>
              <strong>
                {donation.remainingQuantity ?? donation.quantity}
              </strong>{' '}
              of {donation.quantity} {donation.unit} available
            </span>
          </div>

          {showDonor && (
            <div style={{ display: 'flex', alignItems: 'center', gap: '7px' }}>
              <MapPin size={15} color="#15803d" />
              <span>
                {donorName} · {donation.pickupAddress}
              </span>
            </div>
          )}

          {!showDonor && (
            <div style={{ display: 'flex', alignItems: 'center', gap: '7px' }}>
              <MapPin size={15} color="#15803d" />
              <span>{donation.pickupAddress}</span>
            </div>
          )}

          <div style={{ display: 'flex', alignItems: 'center', gap: '7px' }}>
            <Clock size={15} color="#64748b" />
            <span>Prep: {formatDateTime(donation.preparationTime)}</span>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '7px' }}>
            <Calendar size={15} color="#f59e0b" />
            <span>Deadline: {formatDateTime(donation.collectionDeadline)}</span>
          </div>
        </div>
      </div>

      {actions && <div className="food-card-footer">{actions}</div>}
    </article>
  );
}
