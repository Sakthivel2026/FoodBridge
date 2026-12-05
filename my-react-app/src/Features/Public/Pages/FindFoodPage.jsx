import { ArrowLeft, Leaf, Send, UtensilsCrossed } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import Button from '../../../components/common/Button';
import FoodCart from '../../../components/common/Food/FoodCart';
import FoodFilters from '../../../components/common/Food/FoodFilters';
import Input from '../../../components/common/Input';
import Loader from '../../../components/common/Loader';
import Model from '../../../components/common/Model';
import ngoService from '../../../components/Features/Auth/ngo/ngoService';
import useAuth from '../../../components/hooks/useAuth';
import './LandingPage.css';

export default function FindFoodPage() {
  const { user, isAuthenticated, switchRole, notify } = useAuth();
  const navigate = useNavigate();

  const [donations, setDonations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('All');
  const [location, setLocation] = useState('');

  const [orgModalDonation, setOrgModalDonation] = useState(null);
  const [orgName, setOrgName] = useState('');
  const [switching, setSwitching] = useState(false);

  useEffect(() => {
    let active = true;
    ngoService
      .getPublicAvailableFood()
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

  const filtered = useMemo(() => {
    return donations.filter((d) => {
      if (isAuthenticated && String(d.donor?._id) === String(user?.id)) {
        return false;
      }
      const matchesSearch =
        !search ||
        d.foodName.toLowerCase().includes(search.toLowerCase()) ||
        d.description.toLowerCase().includes(search.toLowerCase());
      const matchesCategory = category === 'All' || d.category === category;
      const matchesLocation =
        !location ||
        d.pickupAddress.toLowerCase().includes(location.toLowerCase());
      return matchesSearch && matchesCategory && matchesLocation;
    });
  }, [donations, search, category, location, isAuthenticated, user?.id]);

  const handleRequestClick = async (donation) => {
    if (!isAuthenticated) {
      navigate('/register?role=ngo');
      return;
    }
    if (user?.role === 'ngo') {
      navigate(`/ngo/food/${donation._id}`);
      return;
    }
    if (user?.role === 'admin') {
      navigate('/admin/requests');
      return;
    }
    if (user?.organizationName) {
      setSwitching(true);
      try {
        await switchRole('ngo', user.organizationName);
        navigate(`/ngo/food/${donation._id}`);
      } catch (err) {
        notify(err.message, 'error');
      } finally {
        setSwitching(false);
      }
    } else {
      setOrgName(user?.fullName ? `${user.fullName} Community Group` : '');
      setOrgModalDonation(donation);
    }
  };

  const handleConfirmSwitchToNgo = async (e) => {
    e.preventDefault();
    if (!orgName.trim()) {
      notify('Please enter your NGO or community group name', 'error');
      return;
    }
    setSwitching(true);
    try {
      await switchRole('ngo', orgName.trim());
      const targetId = orgModalDonation?._id;
      setOrgModalDonation(null);
      navigate(targetId ? `/ngo/food/${targetId}` : '/ngo/available-food');
    } catch (err) {
      notify(err.message, 'error');
    } finally {
      setSwitching(false);
    }
  };

  return (
    <div className="lp-root">
      <header className="lp-nav-wrap">
        <div className="lp-container lp-nav">
          <Link to="/" className="lp-logo">
            <span className="lp-logo-badge">
              <Leaf size={20} />
            </span>
            <span>FoodBridge</span>
          </Link>
          <div style={{ display: 'flex', gap: '10px' }}>
            <Link to="/" className="btn btn-outline">
              <ArrowLeft size={16} /> Home
            </Link>
            <Link to="/donate" className="btn btn-ghost">
              Donate Food
            </Link>
            <Link to="/join-volunteer" className="btn btn-ghost">
              Join as Volunteer
            </Link>
          </div>
        </div>
      </header>

      <main className="lp-section">
        <div className="lp-container">
          <div className="page-header">
            <div>
              <div className="lp-eyebrow">
                <UtensilsCrossed size={15} /> Available Surplus Food
              </div>
              <h1 className="page-title">
                Browse &amp; Request Available Food From Donors
              </h1>
              <p className="page-subtitle">
                Live surplus listings posted by other donors. Select any
                eligible item to submit a pickup request.
              </p>
            </div>
            {!isAuthenticated && (
              <Link to="/register?role=ngo" className="btn btn-primary">
                Register as NGO to Request
              </Link>
            )}
          </div>

          <FoodFilters
            search={search}
            onSearchChange={setSearch}
            category={category}
            onCategoryChange={setCategory}
            location={location}
            onLocationChange={setLocation}
            showLocation
          />

          {error && <div className="alert alert-error">{error}</div>}

          {loading ? (
            <Loader label="Loading live food donations..." />
          ) : filtered.length === 0 ? (
            <div className="card empty-state">
              <p>No eligible surplus food donations from other donors right now.</p>
            </div>
          ) : (
            <div className="cards-grid">
              {filtered.map((d) => (
                <FoodCart
                  key={d._id}
                  donation={d}
                  actions={
                    <Button
                      size="sm"
                      icon={Send}
                      loading={switching}
                      onClick={() => handleRequestClick(d)}
                    >
                      Request Food
                    </Button>
                  }
                />
              ))}
            </div>
          )}
        </div>
      </main>

      <Model
        isOpen={Boolean(orgModalDonation)}
        onClose={() => setOrgModalDonation(null)}
        title="Enable Food Request Mode"
      >
        <form onSubmit={handleConfirmSwitchToNgo}>
          <p
            style={{
              fontSize: '0.9rem',
              color: 'var(--text-secondary)',
              marginBottom: '14px',
            }}
          >
            Enter your NGO or community organization name to switch to the Food
            Request portal and request{' '}
            <strong>{orgModalDonation?.foodName}</strong>.
          </p>
          <Input
            label="NGO / Community Organization Name"
            name="organizationName"
            required
            value={orgName}
            onChange={(e) => setOrgName(e.target.value)}
            placeholder="e.g., Hope Community Kitchen"
          />
          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px' }}>
            <Button
              variant="outline"
              onClick={() => setOrgModalDonation(null)}
            >
              Cancel
            </Button>
            <Button type="submit" loading={switching}>
              Continue to Request Food
            </Button>
          </div>
        </form>
      </Model>
    </div>
  );
}
