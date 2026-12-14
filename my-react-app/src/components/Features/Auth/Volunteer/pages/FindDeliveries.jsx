import {
  ArrowRight,
  Bike,
  CarFront,
  Clock3,
  MapPin,
  Package,
  Store,
  Truck,
} from 'lucide-react';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import Button from '../../../../common/Button';
import Dashboard from '../../../../common/Layouts/Dashboard';
import Loader from '../../../../common/Loader';
import Model from '../../../../common/Model';
import useAuth from '../../../../hooks/useAuth';
import { formatDateTime } from '../../../../utils/formatDate';
import { getFoodImageUrl } from '../../../../utils/Statushealpers';
import VolunteerService from '../VolunteerService';

const SIX_HOURS = 6 * 60 * 60 * 1000;

function isUrgent(opportunity) {
  const deadline = new Date(opportunity.donation?.collectionDeadline).getTime();
  return Number.isFinite(deadline) && deadline - Date.now() <= SIX_HOURS;
}

export default function FindDeliveries() {
  const { user, notify } = useAuth();
  const [opportunities, setOpportunities] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [filter, setFilter] = useState('All');
  const [selected, setSelected] = useState(null);
  const [accepting, setAccepting] = useState(false);

  const loadOpportunities = useCallback(async () => {
    try {
      const data = await VolunteerService.getOpportunities();
      setError('');
      setOpportunities(data.opportunities || []);
    } catch (err) {
      setError(err.message || 'Unable to load delivery opportunities');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    VolunteerService.getOpportunities()
      .then((data) => {
        if (!active) return;
        setError('');
        setOpportunities(data.opportunities || []);
      })
      .catch((err) => {
        if (active) {
          setError(err.message || 'Unable to load delivery opportunities');
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const filtered = useMemo(() => {
    if (filter === 'Urgent') return opportunities.filter(isUrgent);
    if (filter === 'Bike') {
      return ['Bicycle', 'Bike'].includes(user?.preferredVehicle)
        ? opportunities
        : [];
    }
    if (filter === 'Car/Van') {
      return ['Car', 'Van'].includes(user?.preferredVehicle)
        ? opportunities
        : [];
    }
    return opportunities;
  }, [filter, opportunities, user?.preferredVehicle]);

  const handleAccept = async () => {
    if (!selected) return;
    setAccepting(true);
    try {
      const result = await VolunteerService.acceptOpportunity(selected._id);
      notify(result.message || 'Delivery accepted', 'success');
      setSelected(null);
      await loadOpportunities();
    } catch (err) {
      notify(err.message || 'Unable to accept this delivery', 'error');
      await loadOpportunities();
    } finally {
      setAccepting(false);
    }
  };

  return (
    <Dashboard title="Find Deliveries">
      <div className="page-header">
        <div>
          <h1 className="page-title">Available deliveries</h1>
          <p className="page-subtitle">
            Donor-approved food requests waiting for a volunteer pickup.
          </p>
        </div>
        <Link to="/profile" className="btn btn-outline">
          Vehicle: {user?.preferredVehicle || 'Set in profile'}
        </Link>
      </div>

      <div className="volunteer-filter-row" role="group" aria-label="Filter deliveries">
        {['All', 'Bike', 'Car/Van', 'Urgent'].map((option) => (
          <button
            type="button"
            key={option}
            className={`volunteer-filter ${filter === option ? 'active' : ''}`}
            onClick={() => setFilter(option)}
          >
            {option === 'Bike' && <Bike size={16} />}
            {option === 'Car/Van' && <CarFront size={16} />}
            {option === 'Urgent' && <Clock3 size={16} />}
            {option}
          </button>
        ))}
      </div>

      {!user?.preferredVehicle && (
        <div className="volunteer-info-banner">
          Set your preferred vehicle in <Link to="/profile">Profile</Link> before
          accepting a delivery.
        </div>
      )}
      {error && <div className="alert alert-error">{error}</div>}

      {loading ? (
        <Loader label="Finding available deliveries..." />
      ) : filtered.length === 0 ? (
        <div className="card volunteer-empty-state">
          <Package size={28} />
          <h2>{filter === 'Urgent' ? 'No urgent deliveries' : 'No deliveries available right now'}</h2>
          <p>
            Opportunities appear here after an NGO request is approved and has
            not yet been claimed by a volunteer.
          </p>
        </div>
      ) : (
        <div className="volunteer-delivery-grid">
          {filtered.map((opportunity) => {
            const donation = opportunity.donation || {};
            const urgent = isUrgent(opportunity);
            return (
              <article className="volunteer-delivery-card" key={opportunity._id}>
                <div className="volunteer-delivery-card-top">
                  <img
                    className="volunteer-food-image"
                    src={getFoodImageUrl(donation)}
                    alt=""
                    loading="lazy"
                  />
                  <span className={`volunteer-urgency ${urgent ? 'urgent' : ''}`}>
                    {urgent ? 'Urgent' : 'Pickup'}
                  </span>
                </div>
                <h2>{donation.foodName || 'Food donation'}</h2>
                <p className="volunteer-quantity">
                  {opportunity.requestedQuantity} {donation.unit || 'units'}
                  {donation.category ? ` · ${donation.category}` : ''}
                </p>
                <div className="volunteer-route-info">
                  <div>
                    <Store size={17} />
                    <span>
                      <strong>Pickup</strong>
                      {donation.pickupAddress || 'Address not provided'}
                      {opportunity.donor?.fullName && (
                        <small>{opportunity.donor.fullName}</small>
                      )}
                    </span>
                  </div>
                  <div>
                    <MapPin size={17} />
                    <span>
                      <strong>Deliver to</strong>
                      {opportunity.deliveryAddress || opportunity.ngo?.address || 'Address not provided'}
                      <small>
                        {opportunity.ngo?.organizationName ||
                          opportunity.ngo?.fullName ||
                          'Community recipient'}
                      </small>
                    </span>
                  </div>
                </div>
                <div className="volunteer-delivery-meta">
                  <span>
                    <Clock3 size={15} />
                    Collect by {formatDateTime(donation.collectionDeadline)}
                  </span>
                  <span>
                    <Truck size={15} />
                    {user?.preferredVehicle || 'Vehicle not set'}
                  </span>
                </div>
                <div className="volunteer-payout-note">
                  Payment estimate unavailable until route distance and payout
                  rates are configured.
                </div>
                <Button
                  className="volunteer-accept-button"
                  disabled={!user?.preferredVehicle || !user?.isAvailable}
                  onClick={() => setSelected(opportunity)}
                >
                  Accept delivery <ArrowRight size={16} />
                </Button>
              </article>
            );
          })}
        </div>
      )}

      <Model
        isOpen={Boolean(selected)}
        onClose={() => !accepting && setSelected(null)}
        title="Confirm delivery acceptance"
      >
        {selected && (
          <div className="volunteer-confirmation">
            <p>
              You are accepting <strong>{selected.donation?.foodName}</strong>{' '}
              ({selected.requestedQuantity} {selected.donation?.unit || 'units'}).
            </p>
            <p>
              <strong>Pickup:</strong> {selected.donation?.pickupAddress}
            </p>
            <p>
              <strong>Destination:</strong>{' '}
              {selected.deliveryAddress || selected.ngo?.address}
            </p>
            <p>
              <strong>Collection deadline:</strong>{' '}
              {formatDateTime(selected.donation?.collectionDeadline)}
            </p>
            <p>
              <strong>Your vehicle:</strong> {user?.preferredVehicle}
            </p>
            <p className="volunteer-payout-note">
              No route distance or payout rates are currently configured, so no
              payment estimate is shown.
            </p>
            <div className="volunteer-modal-actions">
              <Button
                variant="outline"
                disabled={accepting}
                onClick={() => setSelected(null)}
              >
                Cancel
              </Button>
              <Button loading={accepting} onClick={handleAccept}>
                Confirm acceptance
              </Button>
            </div>
          </div>
        )}
      </Model>
    </Dashboard>
  );
}
