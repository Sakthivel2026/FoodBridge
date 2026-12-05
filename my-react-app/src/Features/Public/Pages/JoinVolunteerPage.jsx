import { ArrowLeft, CheckCircle2, Clock, Leaf, Truck } from 'lucide-react';
import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import Button from '../../../components/common/Button';
import useAuth from '../../../components/hooks/useAuth';
import './LandingPage.css';

export default function JoinVolunteerPage() {
  const { user, isAuthenticated, switchRole, notify } = useAuth();
  const navigate = useNavigate();
  const [joining, setJoining] = useState(false);

  const handleJoinVolunteer = async () => {
    if (!isAuthenticated) {
      navigate('/register?role=volunteer');
      return;
    }
    if (user?.role === 'volunteer') {
      navigate('/volunteer/dashboard');
      return;
    }
    if (user?.role === 'admin') {
      navigate('/admin/requests');
      return;
    }

    setJoining(true);
    try {
      await switchRole('volunteer');
      navigate('/volunteer/dashboard');
    } catch (err) {
      notify(err.message, 'error');
    } finally {
      setJoining(false);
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
            <Link to="/find-food" className="btn btn-ghost">
              Find Food
            </Link>
          </div>
        </div>
      </header>

      <main className="lp-section">
        <div className="lp-container" style={{ maxWidth: '920px' }}>
          <div className="lp-card" style={{ padding: '36px' }}>
            <div className="lp-eyebrow">
              <Truck size={15} /> Volunteer Network
            </div>
            <h1 className="lp-section-title" style={{ marginBottom: '12px' }}>
              Join as a Volunteer &amp; Deliver Meals Safely
            </h1>
            <p className="lp-section-sub" style={{ marginBottom: '26px' }}>
              Volunteers bridge the gap between surplus donors and shelters.
              Accept assigned collection tasks, pick up food before deadlines,
              and confirm safe handovers.
            </p>

            <div className="lp-grid-3" style={{ marginBottom: '28px' }}>
              {[
                {
                  icon: Truck,
                  title: 'Accept Pickup Tasks',
                  desc: 'Review donor pickup addresses, NGO destinations, and contact numbers.',
                },
                {
                  icon: Clock,
                  title: 'Beat the Deadline',
                  desc: 'Collect fresh food on schedule before the safety deadline expires.',
                },
                {
                  icon: CheckCircle2,
                  title: 'Confirm Handover',
                  desc: 'Deliver directly to the NGO and confirm handover in one click.',
                },
              ].map((item) => {
                const Icon = item.icon;
                return (
                  <div
                    key={item.title}
                    style={{
                      padding: '16px',
                      borderRadius: '12px',
                      background: '#f8fafc',
                      border: '1px solid #e2e8f0',
                    }}
                  >
                    <Icon
                      size={18}
                      color="#15803d"
                      style={{ marginBottom: '8px' }}
                    />
                    <h3 style={{ fontSize: '0.98rem', fontWeight: 700 }}>
                      {item.title}
                    </h3>
                    <p
                      style={{
                        fontSize: '0.86rem',
                        color: '#64748b',
                        marginTop: '4px',
                      }}
                    >
                      {item.desc}
                    </p>
                  </div>
                );
              })}
            </div>

            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '12px' }}>
              {isAuthenticated ? (
                <>
                  <Button
                    icon={Truck}
                    size="lg"
                    loading={joining}
                    onClick={handleJoinVolunteer}
                  >
                    {user?.role === 'volunteer'
                      ? 'Open Volunteer Dashboard'
                      : 'Add Me as a Volunteer'}
                  </Button>
                  {user?.role === 'volunteer' && (
                    <Link
                      to="/volunteer/my-tasks"
                      className="btn btn-outline btn-lg"
                    >
                      View My Tasks
                    </Link>
                  )}
                </>
              ) : (
                <>
                  <Link
                    to="/register?role=volunteer"
                    className="btn btn-primary btn-lg"
                  >
                    Register as Volunteer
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
