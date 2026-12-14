import {
  ArrowLeftRight,
  ArrowRight,
  CheckCircle2,
  Clock,
  Eye,
  History,
  Leaf,
  Package,
  Sprout,
  X,
} from 'lucide-react';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import heroBannerImg from '../../../../../assets/images/ngo-hero-banner.jpg';
import Button from '../../../../common/Button';
import FoodCart from '../../../../common/Food/FoodCart';
import Dashboard from '../../../../common/Layouts/Dashboard';
import Loader from '../../../../common/Loader';
import StatusBadge from '../../../../common/StatusBadge';
import useAuth from '../../../../hooks/useAuth';
import { formatDateTime } from '../../../../utils/formatDate';
import {
  formatCurrency,
  getFoodImageUrl,
  isDonationEligibleForRequest,
} from '../../../../utils/Statushealpers';
import RequestFoodModal from '../components/RequestFoodModal';
import ngoService from '../ngoService';

export default function NGODashboard() {
  const { switchRole, notify } = useAuth();
  const navigate = useNavigate();

  const [available, setAvailable] = useState([]);
  const [requests, setRequests] = useState([]);
  const [sortBy, setSortBy] = useState('newest');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [selectedDonation, setSelectedDonation] = useState(null);
  const [toastMessage, setToastMessage] = useState('');
  const [switchingToDonor, setSwitchingToDonor] = useState(false);

  const fetchDashboardData = useCallback(async () => {
    try {
      const [availRes, reqRes] = await Promise.all([
        ngoService.getAvailableFood(),
        ngoService.getMyRequests(),
      ]);
      const eligible = (availRes.donations || []).filter(
        isDonationEligibleForRequest
      );
      setAvailable(eligible);
      setRequests(reqRes.requests || []);
      setError('');
    } catch (err) {
      setError(err.message || 'Failed to load NGO dashboard data');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    Promise.all([ngoService.getAvailableFood(), ngoService.getMyRequests()])
      .then(([availRes, reqRes]) => {
        if (!active) return;
        const eligible = (availRes.donations || []).filter(
          isDonationEligibleForRequest
        );
        setAvailable(eligible);
        setRequests(reqRes.requests || []);
        setError('');
      })
      .catch((err) => {
        if (active) {
          setError(err.message || 'Failed to load NGO dashboard data');
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const sortedAvailable = useMemo(() => {
    const list = [...available];
    if (sortBy === 'newest') {
      list.sort(
        (a, b) =>
          new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
      );
    } else if (sortBy === 'expiry') {
      list.sort(
        (a, b) =>
          new Date(a.collectionDeadline).getTime() -
          new Date(b.collectionDeadline).getTime()
      );
    } else if (sortBy === 'free') {
      list.sort((a, b) => Number(b.isFree !== false) - Number(a.isFree !== false));
    }
    return list.slice(0, 6);
  }, [available, sortBy]);

  const stats = useMemo(() => {
    const approved = requests.filter((r) =>
      ['Approved', 'Assigned', 'Collected', 'Delivered'].includes(r.status)
    ).length;
    const pending = requests.filter((r) => r.status === 'Pending').length;
    return {
      availableFoods: available.length,
      totalRequests: requests.length,
      approvedRequests: approved,
      pendingRequests: pending,
    };
  }, [available.length, requests]);

  const handleDonatePromoClick = async () => {
    setSwitchingToDonor(true);
    try {
      await switchRole('donor');
      navigate('/donor/create-donation');
    } catch (err) {
      notify(err.message || 'Unable to switch to Donor portal', 'error');
    } finally {
      setSwitchingToDonor(false);
    }
  };

  const handleRequestSuccess = async ({ message }) => {
    setToastMessage(message);
    await fetchDashboardData();
  };

  return (
    <Dashboard title="NGO Dashboard">
      {loading ? (
        <Loader message="Loading your NGO food marketplace..." />
      ) : (
        <>
          {error && <div className="alert alert-error">{error}</div>}

          {/* Hero Banner */}
          <section className="ngo-hero-banner" aria-label="Featured mission banner">
            <div
              className="ngo-hero-bg"
              style={{ backgroundImage: `url(${heroBannerImg})` }}
            />
            <div className="ngo-hero-overlay" />
            <div className="ngo-hero-content">
              <h1 className="ngo-hero-title">
                Good Food.
                <br />
                <span>Better Tomorrow.</span>
              </h1>
              <p className="ngo-hero-desc">
                Share surplus food and help those in need.
              </p>
              <Link to="/ngo/available-food" className="ngo-hero-btn">
                <span>Learn More</span>
                <ArrowRight size={16} />
              </Link>
            </div>
          </section>

          {/* 4 Statistics Cards */}
          <section className="ngo-stats-grid" aria-label="NGO Statistics">
            <div className="ngo-stat-card">
              <div
                className="ngo-stat-circle"
                style={{ background: '#dcfce7', color: '#16a34a' }}
              >
                <Package size={24} />
              </div>
              <div>
                <div className="ngo-stat-label">Available Foods</div>
                <div className="ngo-stat-value">{stats.availableFoods}</div>
              </div>
            </div>

            <div className="ngo-stat-card">
              <div
                className="ngo-stat-circle"
                style={{ background: '#fff1e6', color: '#ff8a36' }}
              >
                <ArrowLeftRight size={24} />
              </div>
              <div>
                <div className="ngo-stat-label">Total Requests</div>
                <div className="ngo-stat-value">{stats.totalRequests}</div>
              </div>
            </div>

            <div className="ngo-stat-card">
              <div
                className="ngo-stat-circle"
                style={{ background: '#dcfce7', color: '#15803d' }}
              >
                <CheckCircle2 size={24} />
              </div>
              <div>
                <div className="ngo-stat-label">Approved Requests</div>
                <div className="ngo-stat-value">{stats.approvedRequests}</div>
              </div>
            </div>

            <div className="ngo-stat-card">
              <div
                className="ngo-stat-circle"
                style={{ background: '#fef3c7', color: '#d97706' }}
              >
                <Clock size={24} />
              </div>
              <div>
                <div className="ngo-stat-label">Pending Requests</div>
                <div className="ngo-stat-value">{stats.pendingRequests}</div>
              </div>
            </div>
          </section>

          {/* Main 2-Column Content */}
          <div className="ngo-main-grid">
            {/* Left Column: Available Foods Preview */}
            <section>
              <div className="ngo-section-bar">
                <div className="ngo-section-heading">
                  <div
                    style={{
                      width: '34px',
                      height: '34px',
                      borderRadius: '10px',
                      background: '#e8f0e8',
                      color: '#123B2A',
                      display: 'grid',
                      placeItems: 'center',
                    }}
                  >
                    <Leaf size={18} />
                  </div>
                  <div>
                    <h2
                      style={{
                        fontSize: '1.18rem',
                        fontWeight: 800,
                        color: 'var(--text-main)',
                      }}
                    >
                      Available Foods
                    </h2>
                    <p
                      style={{
                        fontSize: '0.82rem',
                        color: 'var(--text-secondary)',
                      }}
                    >
                      Fresh food, ready to be shared
                    </p>
                  </div>
                </div>

                <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                  <select
                    aria-label="Sort available foods"
                    className="form-control"
                    value={sortBy}
                    onChange={(e) => setSortBy(e.target.value)}
                    style={{
                      width: 'auto',
                      padding: '7px 12px',
                      fontSize: '0.84rem',
                      borderRadius: '10px',
                    }}
                  >
                    <option value="newest">Sort by: Newest</option>
                    <option value="expiry">Sort by: Expiry Time</option>
                    <option value="free">Sort by: Free First</option>
                  </select>

                  <Link to="/ngo/available-food">
                    <Button variant="outline" size="sm">
                      View All
                    </Button>
                  </Link>
                </div>
              </div>

              {sortedAvailable.length === 0 ? (
                <div className="card">
                  <div className="empty-state">
                    <div className="empty-state-icon">
                      <Package size={24} />
                    </div>
                    <h3>No Surplus Food Listed Right Now</h3>
                    <p style={{ marginTop: '6px' }}>
                      New donations from nearby kitchens and bakeries will
                      appear here automatically.
                    </p>
                  </div>
                </div>
              ) : (
                <div className="ngo-market-grid">
                  {sortedAvailable.map((donation) => (
                    <FoodCart
                      key={donation._id}
                      donation={donation}
                      compact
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

              {toastMessage && (
                <div className="inline-toast-banner" role="status">
                  <span style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <CheckCircle2 size={18} color="#15803d" />
                    {toastMessage}
                  </span>
                  <button
                    type="button"
                    onClick={() => setToastMessage('')}
                    aria-label="Dismiss message"
                    style={{
                      background: 'transparent',
                      border: 'none',
                      cursor: 'pointer',
                      color: '#123B2A',
                      display: 'grid',
                      placeItems: 'center',
                    }}
                  >
                    <X size={16} />
                  </button>
                </div>
              )}
            </section>

            {/* Right Column: Recent Requests + Donate Food Promo */}
            <aside className="ngo-right-stack">
              <div className="card" style={{ padding: '18px' }}>
                <div className="card-header" style={{ marginBottom: '14px' }}>
                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '8px',
                    }}
                  >
                    <History size={18} color="#123B2A" />
                    <h2 className="card-title" style={{ fontWeight: 800 }}>
                      Recent Requests
                    </h2>
                  </div>
                  <Link
                    to="/ngo/my-requests"
                    style={{
                      fontSize: '0.82rem',
                      fontWeight: 700,
                      color: 'var(--primary)',
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '4px',
                    }}
                  >
                    View All <ArrowRight size={14} />
                  </Link>
                </div>

                {requests.length === 0 ? (
                  <p
                    style={{
                      fontSize: '0.86rem',
                      color: 'var(--text-secondary)',
                      textAlign: 'center',
                      padding: '18px 0',
                    }}
                  >
                    No requests submitted yet. Request surplus food to track
                    approvals here.
                  </p>
                ) : (
                  <div className="recent-req-list">
                    {requests.slice(0, 4).map((reqItem) => {
                      const food = reqItem.donation || {};
                      return (
                        <Link
                          key={reqItem._id}
                          to={`/ngo/requests/${reqItem._id}`}
                          className="recent-req-item"
                        >
                          <img
                            src={getFoodImageUrl(food)}
                            alt={food.foodName || 'Food item'}
                            className="recent-req-thumb"
                          />
                          <div style={{ flex: 1, minWidth: 0 }}>
                            <div
                              style={{
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'space-between',
                                gap: '6px',
                              }}
                            >
                              <strong
                                style={{
                                  fontSize: '0.88rem',
                                  overflow: 'hidden',
                                  textOverflow: 'ellipsis',
                                  whiteSpace: 'nowrap',
                                }}
                              >
                                {food.foodName || 'Food Request'}
                              </strong>
                              <StatusBadge status={reqItem.status} />
                            </div>
                            <div
                              style={{
                                fontSize: '0.75rem',
                                color: 'var(--text-secondary)',
                                marginTop: '2px',
                              }}
                            >
                              {formatDateTime(reqItem.createdAt)}
                            </div>
                            <div
                              style={{
                                fontSize: '0.78rem',
                                fontWeight: 600,
                                color: 'var(--primary)',
                                marginTop: '2px',
                              }}
                            >
                              {reqItem.requestedQuantity}{' '}
                              {food.unit || 'units'}
                              {reqItem.totalAmount > 0
                                ? ` · ${formatCurrency(reqItem.totalAmount)}`
                                : ' · Free'}
                            </div>
                          </div>
                        </Link>
                      );
                    })}
                  </div>
                )}
              </div>

              <div className="donate-promo-card">
                <div
                  style={{
                    width: '48px',
                    height: '48px',
                    borderRadius: '14px',
                    background: '#123B2A',
                    color: '#A3E635',
                    display: 'grid',
                    placeItems: 'center',
                  }}
                >
                  <Sprout size={24} />
                </div>
                <h3
                  style={{
                    fontSize: '1.08rem',
                    fontWeight: 800,
                    color: '#123B2A',
                  }}
                >
                  Reduce Food Waste
                </h3>
                <p
                  style={{
                    fontSize: '0.88rem',
                    fontWeight: 600,
                    color: '#1D6040',
                  }}
                >
                  Build a Greener Future
                </p>
                <Button
                  variant="primary"
                  loading={switchingToDonor}
                  onClick={handleDonatePromoClick}
                  style={{
                    borderRadius: '999px',
                    padding: '10px 22px',
                    marginTop: '4px',
                  }}
                >
                  <span>Donate Food</span>
                  <ArrowRight size={16} />
                </Button>
              </div>
            </aside>
          </div>
        </>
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
