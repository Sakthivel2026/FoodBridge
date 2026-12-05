import { ArrowLeft, CheckCircle2, Leaf, PlusCircle, ShieldCheck, Utensils } from 'lucide-react';
import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import Button from '../../../components/common/Button';
import useAuth from '../../../components/hooks/useAuth';
import './LandingPage.css';

export default function DonateFoodPage() {
  const { user, isAuthenticated, switchRole, notify } = useAuth();
  const navigate = useNavigate();
  const [switching, setSwitching] = useState(false);

  const handleEnterDonor = async () => {
    if (!isAuthenticated) {
      navigate('/register?role=donor');
      return;
    }
    if (user?.role === 'donor') {
      navigate('/donor/create-donation');
      return;
    }
    if (user?.role === 'admin') {
      navigate('/admin/donations');
      return;
    }

    setSwitching(true);
    try {
      await switchRole('donor');
      navigate('/donor/create-donation');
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
            <Link to="/find-food" className="btn btn-ghost">
              Find Food
            </Link>
            <Link to="/join-volunteer" className="btn btn-ghost">
              Join as Volunteer
            </Link>
          </div>
        </div>
      </header>

      <main className="lp-section">
        <div className="lp-container" style={{ maxWidth: '920px' }}>
          <div className="lp-card" style={{ padding: '36px' }}>
            <div className="lp-eyebrow">
              <Utensils size={15} /> Food Donor Portal
            </div>
            <h1 className="lp-section-title" style={{ marginBottom: '12px' }}>
              Donate Surplus Food &amp; Receive NGO Requests
            </h1>
            <p className="lp-section-sub" style={{ marginBottom: '26px' }}>
              List fresh excess meals, bakery items, groceries, or packaged
              goods. Once posted, NGOs request the portions they need and you
              can approve requests directly from your Donor Dashboard.
            </p>

            <div className="lp-grid-3" style={{ marginBottom: '28px' }}>
              {[
                {
                  title: '1. Post Food Details',
                  desc: 'Add quantity, preparation time, collection deadline, and pickup location.',
                },
                {
                  title: '2. Receive NGO Requests',
                  desc: 'Verified NGOs submit quantity requests and pickup availability.',
                },
                {
                  title: '3. Approve & Track',
                  desc: 'Approve a request and track volunteer collection through delivery.',
                },
              ].map((step) => (
                <div
                  key={step.title}
                  style={{
                    padding: '16px',
                    borderRadius: '12px',
                    background: '#f8fafc',
                    border: '1px solid #e2e8f0',
                  }}
                >
                  <CheckCircle2
                    size={18}
                    color="#15803d"
                    style={{ marginBottom: '8px' }}
                  />
                  <h3 style={{ fontSize: '0.98rem', fontWeight: 700 }}>
                    {step.title}
                  </h3>
                  <p
                    style={{
                      fontSize: '0.86rem',
                      color: '#64748b',
                      marginTop: '4px',
                    }}
                  >
                    {step.desc}
                  </p>
                </div>
              ))}
            </div>

            <div className="alert alert-success" style={{ marginBottom: '24px' }}>
              <ShieldCheck size={18} style={{ flexShrink: 0 }} />
              <span>
                All donations include food safety confirmation, storage notes,
                and automatic expiry protection.
              </span>
            </div>

            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '12px' }}>
              {isAuthenticated ? (
                <>
                  <Button
                    icon={PlusCircle}
                    size="lg"
                    loading={switching}
                    onClick={handleEnterDonor}
                  >
                    {user?.role === 'donor'
                      ? 'Create Food Donation'
                      : 'Switch to Donor & Create Donation'}
                  </Button>
                  {user?.role === 'donor' && (
                    <Link to="/donor/dashboard" className="btn btn-outline btn-lg">
                      Open Donor Dashboard
                    </Link>
                  )}
                </>
              ) : (
                <>
                  <Link
                    to="/register?role=donor"
                    className="btn btn-primary btn-lg"
                  >
                    Register to Donate Food
                  </Link>
                  <Link to="/login" className="btn btn-outline btn-lg">
                    Sign In to Existing Account
                  </Link>
                </>
              )}
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
