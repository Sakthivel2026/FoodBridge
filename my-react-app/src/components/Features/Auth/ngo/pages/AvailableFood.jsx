import { Eye, Send } from 'lucide-react';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import Button from '../../../../common/Button';
import FoodCart from '../../../../common/Food/FoodCart';
import FoodFilters from '../../../../common/Food/FoodFilters';
import Input from '../../../../common/Input';
import Dashboard from '../../../../common/Layouts/Dashboard';
import Loader from '../../../../common/Loader';
import Model from '../../../../common/Model';
import useAuth from '../../../../hooks/useAuth';
import { isDonationEligibleForRequest } from '../../../../utils/Statushealpers';
import ngoService from '../ngoService';

export default function AvailableFood() {
  const { user, notify } = useAuth();
  const [donations, setDonations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('All');
  const [location, setLocation] = useState('');
  const [minQuantity, setMinQuantity] = useState('');
  const [sort, setSort] = useState('deadline_asc');

  const [selectedDonation, setSelectedDonation] = useState(null);
  const [reqForm, setReqForm] = useState({
    requestedQuantity: '',
    expectedCollectionDetails: '',
    deliveryAddress: user?.address || '',
    message: '',
  });
  const [submitting, setSubmitting] = useState(false);

  const loadFood = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const data = await ngoService.getAvailableFood();
      setDonations(data.donations || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    ngoService
      .getAvailableFood()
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

  const eligibleAndFiltered = useMemo(() => {
    const list = donations.filter((d) => {
      if (!isDonationEligibleForRequest(d)) return false;
      const matchesSearch =
        !search ||
        d.foodName.toLowerCase().includes(search.toLowerCase()) ||
        d.description.toLowerCase().includes(search.toLowerCase());
      const matchesCategory = category === 'All' || d.category === category;
      const matchesLocation =
        !location ||
        d.pickupAddress.toLowerCase().includes(location.toLowerCase());
      const matchesQty =
        !minQuantity || Number(d.remainingQuantity) >= Number(minQuantity);
      return (
        matchesSearch && matchesCategory && matchesLocation && matchesQty
      );
    });

    return [...list].sort((a, b) => {
      if (sort === 'deadline_desc') {
        return new Date(b.collectionDeadline) - new Date(a.collectionDeadline);
      }
      if (sort === 'quantity_desc') {
        return Number(b.remainingQuantity) - Number(a.remainingQuantity);
      }
      return new Date(a.collectionDeadline) - new Date(b.collectionDeadline);
    });
  }, [donations, search, category, location, minQuantity, sort]);

  const openRequestModal = (donation) => {
    setSelectedDonation(donation);
    setReqForm({
      requestedQuantity: String(donation.remainingQuantity),
      expectedCollectionDetails: '',
      deliveryAddress: user?.address || '',
      message: '',
    });
  };

  const handleQuickRequest = async (e) => {
    e.preventDefault();
    if (!selectedDonation) return;

    const qty = Number(reqForm.requestedQuantity);
    if (!qty || qty < 1 || qty > selectedDonation.remainingQuantity) {
      notify(
        `Enter a quantity between 1 and ${selectedDonation.remainingQuantity}`,
        'error'
      );
      return;
    }
    if (!reqForm.expectedCollectionDetails.trim()) {
      notify('Please enter expected collection details', 'error');
      return;
    }

    setSubmitting(true);
    try {
      await ngoService.submitRequest({
        donationId: selectedDonation._id,
        requestedQuantity: qty,
        expectedCollectionDetails: reqForm.expectedCollectionDetails.trim(),
        deliveryAddress: reqForm.deliveryAddress.trim() || user?.address,
        message: reqForm.message.trim(),
      });
      notify('Food request submitted successfully!', 'success');
      setSelectedDonation(null);
      await loadFood();
    } catch (err) {
      notify(err.message, 'error');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Dashboard title="Available Food">
      <div className="page-header">
        <div>
          <h1 className="page-title">Available Surplus Food</h1>
          <p className="page-subtitle">
            Browse verified donations eligible for immediate request before
            their collection deadlines.
          </p>
        </div>
      </div>

      <FoodFilters
        search={search}
        onSearchChange={setSearch}
        category={category}
        onCategoryChange={setCategory}
        location={location}
        onLocationChange={setLocation}
        minQuantity={minQuantity}
        onMinQuantityChange={setMinQuantity}
        sort={sort}
        onSortChange={setSort}
        showLocation
        showQuantity
        showSort
      />

      {error && <div className="alert alert-error">{error}</div>}

      {loading ? (
        <Loader label="Searching available donations..." />
      ) : eligibleAndFiltered.length === 0 ? (
        <div className="card empty-state">
          <p>No eligible food donations match your current filters.</p>
        </div>
      ) : (
        <div className="cards-grid">
          {eligibleAndFiltered.map((d) => (
            <FoodCart
              key={d._id}
              donation={d}
              actions={
                <>
                  <Link
                    to={`/ngo/food/${d._id}`}
                    className="btn btn-outline btn-sm"
                  >
                    <Eye size={14} /> View Details
                  </Link>
                  <Button
                    size="sm"
                    icon={Send}
                    onClick={() => openRequestModal(d)}
                  >
                    Request Food
                  </Button>
                </>
              }
            />
          ))}
        </div>
      )}

      <Model
        isOpen={Boolean(selectedDonation)}
        onClose={() => setSelectedDonation(null)}
        title={`Request: ${selectedDonation?.foodName || ''}`}
      >
        {selectedDonation && (
          <form onSubmit={handleQuickRequest}>
            <Input
              label={`Requested Quantity (Max ${selectedDonation.remainingQuantity} ${selectedDonation.unit})`}
              name="requestedQuantity"
              type="number"
              min="1"
              max={selectedDonation.remainingQuantity}
              required
              value={reqForm.requestedQuantity}
              onChange={(e) =>
                setReqForm((prev) => ({
                  ...prev,
                  requestedQuantity: e.target.value,
                }))
              }
            />

            <Input
              label="Expected Collection Details"
              name="expectedCollectionDetails"
              required
              placeholder="e.g., Ready for volunteer pickup today 4–6 PM"
              value={reqForm.expectedCollectionDetails}
              onChange={(e) =>
                setReqForm((prev) => ({
                  ...prev,
                  expectedCollectionDetails: e.target.value,
                }))
              }
            />

            <Input
              label="Delivery Address"
              name="deliveryAddress"
              required
              value={reqForm.deliveryAddress}
              onChange={(e) =>
                setReqForm((prev) => ({
                  ...prev,
                  deliveryAddress: e.target.value,
                }))
              }
            />

            <Input
              label="Additional Message (Optional)"
              name="message"
              as="textarea"
              rows={2}
              placeholder="Any notes for the donor or volunteer..."
              value={reqForm.message}
              onChange={(e) =>
                setReqForm((prev) => ({ ...prev, message: e.target.value }))
              }
            />

            <div
              style={{
                display: 'flex',
                justifyContent: 'flex-end',
                gap: '10px',
              }}
            >
              <Button
                variant="outline"
                onClick={() => setSelectedDonation(null)}
              >
                Cancel
              </Button>
              <Button type="submit" loading={submitting}>
                Submit Request
              </Button>
            </div>
          </form>
        )}
      </Model>
    </Dashboard>
  );
}
