import { ArrowRight, CheckCircle2, Eye, UtensilsCrossed, X } from 'lucide-react';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Button from '../../../../common/Button';
import FoodCart from '../../../../common/Food/FoodCart';
import FoodFilters from '../../../../common/Food/FoodFilters';
import Dashboard from '../../../../common/Layouts/Dashboard';
import Loader from '../../../../common/Loader';
import { isDonationEligibleForRequest } from '../../../../utils/Statushealpers';
import RequestFoodModal from '../components/RequestFoodModal';
import ngoService from '../ngoService';

export default function AvailableFood() {
  const navigate = useNavigate();

  const [donations, setDonations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('All');
  const [pricing, setPricing] = useState('all');
  const [location, setLocation] = useState('');
  const [minQuantity, setMinQuantity] = useState('');
  const [sort, setSort] = useState('newest');

  const [selectedDonation, setSelectedDonation] = useState(null);
  const [toastBanner, setToastBanner] = useState('');

  const fetchAvailable = useCallback(async () => {
    setError('');
    try {
      const data = await ngoService.getAvailableFood({
        search: search || undefined,
        category: category !== 'All' ? category : undefined,
        pricing: pricing !== 'all' ? pricing : undefined,
        location: location || undefined,
        minQuantity: minQuantity || undefined,
        sort,
      });
      setDonations(data.donations || []);
    } catch (err) {
      setError(err.message || 'Failed to load available food');
    } finally {
      setLoading(false);
    }
  }, [search, category, pricing, location, minQuantity, sort]);

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchAvailable();
    }, 200);
    return () => clearTimeout(timer);
  }, [fetchAvailable]);

  const eligibleDonations = useMemo(
    () => donations.filter(isDonationEligibleForRequest),
    [donations]
  );

  const handleRequestSuccess = async ({ message }) => {
    setToastBanner(message);
    await fetchAvailable();
  };

  return (
    <Dashboard title="Available Foods">
      <div className="page-header" style={{ marginBottom: '16px' }}>
        <div>
          <h1 className="page-title">Available Foods</h1>
          <p className="page-subtitle">
            Discover fresh surplus food available near you.
          </p>
        </div>

        <div className="filter-pills">
          {[
            { id: 'all', label: 'All Listings' },
            { id: 'free', label: 'Free Food' },
            { id: 'paid', label: 'Paid / Subsidized' },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              className={`filter-pill-btn ${pricing === tab.id ? 'active' : ''}`}
              onClick={() => setPricing(tab.id)}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {toastBanner && (
        <div
          className="inline-toast-banner"
          style={{ marginTop: 0, marginBottom: '18px' }}
          role="status"
        >
          <span style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <CheckCircle2 size={18} color="#15803d" />
            {toastBanner}
          </span>
          <button
            type="button"
            onClick={() => setToastBanner('')}
            aria-label="Dismiss notification"
            style={{
              background: 'transparent',
              border: 'none',
              cursor: 'pointer',
              color: '#123B2A',
            }}
          >
            <X size={16} />
          </button>
        </div>
      )}

      <FoodFilters
        search={search}
        onSearchChange={setSearch}
        category={category}
        onCategoryChange={setCategory}
        pricing={pricing}
        onPricingChange={setPricing}
        location={location}
        onLocationChange={setLocation}
        minQuantity={minQuantity}
        onMinQuantityChange={setMinQuantity}
        sort={sort}
        onSortChange={setSort}
        showPricing
        showLocation
        showQuantity
        showSort
        searchPlaceholder="Search apples, rice, bread..."
      />

      {error && <div className="alert alert-error">{error}</div>}

      {loading ? (
        <Loader message="Discovering fresh surplus food near you..." />
      ) : eligibleDonations.length === 0 ? (
        <div className="card">
          <div className="empty-state">
            <div className="empty-state-icon">
              <UtensilsCrossed size={24} />
            </div>
            <h3>No Matching Surplus Food Available</h3>
            <p style={{ marginTop: '6px' }}>
              Try adjusting your search, category, pricing, or location filters.
            </p>
          </div>
        </div>
      ) : (
        <div className="ngo-market-grid-4">
          {eligibleDonations.map((donation) => (
            <FoodCart
              key={donation._id}
              donation={donation}
              actions={
                <>
                  <Button
                    variant="soft-sage"
                    size="sm"
                    onClick={() => navigate(`/ngo/food/${donation._id}`)}
                  >
                    <Eye size={14} /> View Details
                  </Button>
                  <Button
                    variant="primary"
                    size="sm"
                    onClick={() => setSelectedDonation(donation)}
                  >
                    Request Food <ArrowRight size={14} />
                  </Button>
                </>
              }
            />
          ))}
        </div>
      )}

      <RequestFoodModal
        key={selectedDonation?._id || 'none'}
        donation={selectedDonation}
        isOpen={Boolean(selectedDonation)}
        onClose={() => setSelectedDonation(null)}
        onSuccess={handleRequestSuccess}
      />
    </Dashboard>
  );
}
