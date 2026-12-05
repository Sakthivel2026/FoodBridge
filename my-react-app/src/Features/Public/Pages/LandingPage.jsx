import {
  ArrowRight,
  Building2,
  CheckCircle2,
  Clock,
  HeartHandshake,
  Leaf,
  Mail,
  MapPin,
  Menu,
  Phone,
  ShieldCheck,
  Sparkles,
  Truck,
  Users,
  Utensils,
  X,
} from 'lucide-react';
import { useState } from 'react';
import { Link } from 'react-router-dom';
import useAuth from '../../../components/hooks/useAuth';
import { ROLE_DASHBOARD_PATHS } from '../../../components/utils/constant';
import './LandingPage.css';

export default function LandingPage() {
  const { user, isAuthenticated } = useAuth();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const dashboardHref =
    user?.role && ROLE_DASHBOARD_PATHS[user.role]
      ? ROLE_DASHBOARD_PATHS[user.role]
      : '/login';

  return (
    <div className="lp-root">
      {/* 1. Responsive Navbar */}
      <header className="lp-nav-wrap">
        <div className="lp-container lp-nav">
          <Link to="/" className="lp-logo">
            <span className="lp-logo-badge">
              <Leaf size={20} />
            </span>
            <span>FoodBridge</span>
          </Link>

          <nav className="lp-nav-links" aria-label="Primary navigation">
            <a href="#how-it-works">How It Works</a>
            <a href="#roles">User Roles</a>
            <a href="#impact">Impact</a>
            <a href="#why-us">Why Choose Us</a>
          </nav>

          <div className="lp-nav-actions">
            {isAuthenticated ? (
              <Link to={dashboardHref} className="btn btn-primary">
                Go to Dashboard
              </Link>
            ) : (
              <>
                <Link to="/login" className="btn btn-outline">
                  Login
                </Link>
                <Link to="/register" className="btn btn-primary">
                  Get Started
                </Link>
              </>
            )}
          </div>

          <button
            type="button"
            className="lp-mobile-toggle"
            aria-label="Toggle menu"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
          >
            {mobileMenuOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>

        <div className={`lp-mobile-menu ${mobileMenuOpen ? 'open' : ''}`}>
          <a href="#how-it-works" onClick={() => setMobileMenuOpen(false)}>
            How It Works
          </a>
          <a href="#roles" onClick={() => setMobileMenuOpen(false)}>
            User Roles
          </a>
          <a href="#impact" onClick={() => setMobileMenuOpen(false)}>
            Impact
          </a>
          <a href="#why-us" onClick={() => setMobileMenuOpen(false)}>
            Why Choose Us
          </a>
          <div style={{ display: 'flex', gap: '10px', marginTop: '6px' }}>
            {isAuthenticated ? (
              <Link to={dashboardHref} className="btn btn-primary">
                Go to Dashboard
              </Link>
            ) : (
              <>
                <Link to="/login" className="btn btn-outline">
                  Login
                </Link>
                <Link to="/register" className="btn btn-primary">
                  Register
                </Link>
              </>
            )}
          </div>
        </div>
      </header>

      {/* 2, 3, 4. Hero Section + Supporting Description + CTA Buttons */}
      <section className="lp-hero">
        <div className="lp-container lp-hero-grid">
          <div>
            <span className="lp-eyebrow">
              <Sparkles size={15} />
              Surplus Food Rescue & Redistribution Platform
            </span>
            <h1 className="lp-hero-title">
              Save Food. Feed People. Reduce Waste.
            </h1>
            <p className="lp-hero-desc">
              FoodBridge connects restaurants, caterers, and households with
              verified NGOs and local volunteers. List surplus food with safety
              details, match requests in minutes, and track deliveries from
              kitchen to community shelter.
            </p>
            <div className="lp-hero-cta">
              <Link
                to={
                  isAuthenticated && user?.role === 'donor'
                    ? '/donor/create-donation'
                    : '/donate'
                }
                className="btn btn-primary btn-lg"
              >
                Donate Food <ArrowRight size={17} />
              </Link>
              <Link
                to={
                  isAuthenticated && user?.role === 'ngo'
                    ? '/ngo/available-food'
                    : '/find-food'
                }
                className="btn btn-secondary btn-lg"
              >
                Find Food
              </Link>
              <Link
                to={
                  isAuthenticated && user?.role === 'volunteer'
                    ? '/volunteer/dashboard'
                    : '/join-volunteer'
                }
                className="btn btn-outline btn-lg"
              >
                Join as Volunteer
              </Link>
            </div>
          </div>

          <div className="lp-hero-card">
            <h3
              style={{
                fontSize: '1rem',
                fontWeight: 700,
                marginBottom: '14px',
              }}
            >
              Live Rescue Workflow
            </h3>

            <div className="lp-flow-step">
              <div className="lp-flow-icon">
                <Utensils size={18} />
              </div>
              <div>
                <div style={{ fontWeight: 600, fontSize: '0.92rem' }}>
                  1. Surplus Listed Safely
                </div>
                <div style={{ fontSize: '0.82rem', color: '#64748b' }}>
                  Donor logs food quantity, prep time & collection deadline
                </div>
              </div>
            </div>

            <div className="lp-flow-step">
              <div className="lp-flow-icon">
                <Building2 size={18} />
              </div>
              <div>
                <div style={{ fontWeight: 600, fontSize: '0.92rem' }}>
                  2. NGO Requests & Approval
                </div>
                <div style={{ fontSize: '0.82rem', color: '#64748b' }}>
                  Verified NGOs request needed portions; donor or admin approves
                </div>
              </div>
            </div>

            <div className="lp-flow-step">
              <div className="lp-flow-icon">
                <Truck size={18} />
              </div>
              <div>
                <div style={{ fontWeight: 600, fontSize: '0.92rem' }}>
                  3. Volunteer Pickup & Delivery
                </div>
                <div style={{ fontSize: '0.82rem', color: '#64748b' }}>
                  Volunteer collects before deadline and confirms handover
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 5. How It Works */}
      <section id="how-it-works" className="lp-section">
        <div className="lp-container">
          <div className="lp-section-head">
            <div className="lp-section-tag">How It Works</div>
            <h2 className="lp-section-title">
              Four Simple Steps From Surplus to Nourishment
            </h2>
            <p className="lp-section-sub">
              Every donation follows a transparent, time-checked workflow so
              safe food reaches people while it is still fresh.
            </p>
          </div>

          <div className="lp-grid-4">
            {[
              {
                step: '01',
                title: 'Post Surplus Food',
                desc: 'Donors enter food category, quantity, prep time, storage notes, and collection deadline.',
                icon: Utensils,
              },
              {
                step: '02',
                title: 'NGOs Request Food',
                desc: 'NGOs filter eligible donations by category, location, quantity, and pickup deadline.',
                icon: HeartHandshake,
              },
              {
                step: '03',
                title: 'Approve & Dispatch',
                desc: 'Donors or Admins approve requests and assign an active volunteer for collection.',
                icon: CheckCircle2,
              },
              {
                step: '04',
                title: 'Deliver & Confirm',
                desc: 'Volunteers pick up before expiry, deliver to the NGO, and confirm handover.',
                icon: Truck,
              },
            ].map((item) => {
              const Icon = item.icon;
              return (
                <div key={item.step} className="lp-card">
                  <div
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      marginBottom: '14px',
                    }}
                  >
                    <span className="lp-flow-icon">
                      <Icon size={18} />
                    </span>
                    <span
                      style={{
                        fontSize: '0.8rem',
                        fontWeight: 700,
                        color: '#10b981',
                      }}
                    >
                      STEP {item.step}
                    </span>
                  </div>
                  <h3
                    style={{
                      fontSize: '1.05rem',
                      fontWeight: 700,
                      marginBottom: '8px',
                    }}
                  >
                    {item.title}
                  </h3>
                  <p style={{ fontSize: '0.88rem', color: '#64748b' }}>
                    {item.desc}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 6. Platform Statistics */}
      <section className="lp-section" style={{ paddingTop: 0 }}>
        <div className="lp-container">
          <div className="lp-stat-box">
            <div>
              <div className="lp-stat-num">48,500+</div>
              <div className="lp-stat-lbl">Meals Rescued & Delivered</div>
            </div>
            <div>
              <div className="lp-stat-num">320+</div>
              <div className="lp-stat-lbl">Active Food Donors</div>
            </div>
            <div>
              <div className="lp-stat-num">115+</div>
              <div className="lp-stat-lbl">Partner NGOs & Shelters</div>
            </div>
            <div>
              <div className="lp-stat-num">19.4 Tons</div>
              <div className="lp-stat-lbl">CO₂ Emissions Prevented</div>
            </div>
          </div>
        </div>
      </section>

      {/* 7. User Role Introduction */}
      <section id="roles" className="lp-section lp-section-alt">
        <div className="lp-container">
          <div className="lp-section-head">
            <div className="lp-section-tag">Dedicated Portals</div>
            <h2 className="lp-section-title">
              Tailored Dashboards for Every Participant
            </h2>
            <p className="lp-section-sub">
              Each role receives purpose-built tools, status tracking, and
              role-based permissions.
            </p>
          </div>

          <div className="lp-grid-4">
            {[
              {
                role: 'Food Donors',
                desc: 'Restaurants, caterers, and bakeries publish surplus meals with safety checks and track NGO pickup requests.',
                cta: 'Register as Donor',
                to: '/register?role=donor',
                icon: Utensils,
              },
              {
                role: 'NGOs & Shelters',
                desc: 'Browse eligible surplus food in real time, submit quantity requests, and follow volunteer delivery updates.',
                cta: 'Register as NGO',
                to: '/register?role=ngo',
                icon: Building2,
              },
              {
                role: 'Volunteers',
                desc: 'Accept pickup assignments, view donor & NGO addresses, enforce deadlines, and confirm final handover.',
                cta: 'Join as Volunteer',
                to: '/register?role=volunteer',
                icon: Truck,
              },
              {
                role: 'Administrators',
                desc: 'Oversee platform analytics, verify users, moderate listings, approve requests, and dispatch volunteers.',
                cta: 'Admin Sign In',
                to: '/login',
                icon: ShieldCheck,
              },
            ].map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.role}
                  className="lp-card"
                  style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}
                >
                  <div className="lp-flow-icon">
                    <Icon size={19} />
                  </div>
                  <h3 style={{ fontSize: '1.08rem', fontWeight: 700 }}>
                    {item.role}
                  </h3>
                  <p
                    style={{
                      fontSize: '0.88rem',
                      color: '#64748b',
                      flex: 1,
                    }}
                  >
                    {item.desc}
                  </p>
                  <Link
                    to={item.to}
                    style={{
                      color: '#15803d',
                      fontWeight: 600,
                      fontSize: '0.88rem',
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '6px',
                    }}
                  >
                    {item.cta} <ArrowRight size={15} />
                  </Link>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 8. Food Donation Impact Section */}
      <section id="impact" className="lp-section">
        <div className="lp-container lp-impact-grid">
          <div>
            <div className="lp-section-tag">Real Community Impact</div>
            <h2 className="lp-section-title">
              Turning Edible Surplus Into Dignified Meals
            </h2>
            <p
              style={{
                color: '#64748b',
                fontSize: '0.96rem',
                marginBottom: '20px',
              }}
            >
              Every kilogram of rescued food keeps organic waste out of
              landfills, lowers methane emissions, and supports local shelters
              with reliable, nutritious supplies.
            </p>
            <div
              style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}
            >
              {[
                'Automatic deadline monitoring prevents expired food dispatch',
                'Full audit timeline from donor listing to NGO handover',
                'Zero-cost coordination built for rapid urban & campus rescue',
              ].map((point) => (
                <div
                  key={point}
                  style={{ display: 'flex', alignItems: 'center', gap: '10px' }}
                >
                  <CheckCircle2 size={18} color="#15803d" />
                  <span style={{ fontSize: '0.93rem', fontWeight: 500 }}>
                    {point}
                  </span>
                </div>
              ))}
            </div>
          </div>

          <div className="lp-card" style={{ padding: '28px' }}>
            <h3
              style={{
                fontSize: '1.1rem',
                fontWeight: 700,
                marginBottom: '18px',
              }}
            >
              Monthly Rescue Snapshot
            </h3>
            {[
              { label: 'Cooked Meals Redistributed', pct: '84%', count: '1,420 portions' },
              { label: 'Fresh Produce & Bakery Saved', pct: '72%', count: '680 kg' },
              { label: 'On-Time Volunteer Handovers', pct: '96%', count: '96% SLA' },
            ].map((bar) => (
              <div key={bar.label} style={{ marginBottom: '16px' }}>
                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    fontSize: '0.86rem',
                    fontWeight: 600,
                    marginBottom: '6px',
                  }}
                >
                  <span>{bar.label}</span>
                  <span style={{ color: '#15803d' }}>{bar.count}</span>
                </div>
                <div
                  style={{
                    height: '8px',
                    borderRadius: '999px',
                    background: '#e2e8f0',
                    overflow: 'hidden',
                  }}
                >
                  <div
                    style={{
                      width: bar.pct,
                      height: '100%',
                      background: '#15803d',
                      borderRadius: '999px',
                    }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 9. Why Choose Us */}
      <section id="why-us" className="lp-section lp-section-alt">
        <div className="lp-container">
          <div className="lp-section-head">
            <div className="lp-section-tag">Why Choose FoodBridge</div>
            <h2 className="lp-section-title">
              Built for Food Safety, Speed, and Accountability
            </h2>
          </div>

          <div className="lp-grid-3">
            {[
              {
                title: 'Strict Food Safety Checks',
                desc: 'Donors verify food hygiene, preparation times, and storage instructions before any NGO can request it.',
                icon: ShieldCheck,
              },
              {
                title: 'Deadline-Enforced Pickups',
                desc: 'Collections past deadline are automatically blocked and expired listings are filtered out immediately.',
                icon: Clock,
              },
              {
                title: 'Role-Based Transparency',
                desc: 'Donors, NGOs, Volunteers, and Admins each see live status timelines and verified contact details.',
                icon: Users,
              },
            ].map((item) => {
              const Icon = item.icon;
              return (
                <div key={item.title} className="lp-card">
                  <div
                    className="lp-flow-icon"
                    style={{ marginBottom: '14px' }}
                  >
                    <Icon size={20} />
                  </div>
                  <h3
                    style={{
                      fontSize: '1.08rem',
                      fontWeight: 700,
                      marginBottom: '8px',
                    }}
                  >
                    {item.title}
                  </h3>
                  <p style={{ fontSize: '0.9rem', color: '#64748b' }}>
                    {item.desc}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 10. Footer */}
      <footer className="lp-footer">
        <div className="lp-container">
          <div className="lp-footer-grid">
            <div>
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '10px',
                  color: '#ffffff',
                  fontWeight: 700,
                  fontSize: '1.1rem',
                  marginBottom: '12px',
                }}
              >
                <Leaf size={20} color="#10b981" />
                <span>FoodBridge</span>
              </div>
              <p style={{ fontSize: '0.88rem', color: '#cbd5e1', maxWidth: '300px' }}>
                Connecting surplus food donors, NGOs, and volunteers to build
                hunger-free, zero-waste communities.
              </p>
            </div>

            <div>
              <h4>Navigation</h4>
              <a href="#how-it-works">How It Works</a>
              <a href="#roles">User Roles</a>
              <a href="#impact">Platform Impact</a>
              <a href="#why-us">Why Choose Us</a>
            </div>

            <div>
              <h4>Get Started</h4>
              <Link to="/login">Sign In</Link>
              <Link to="/donate">Donate Food</Link>
              <Link to="/find-food">Find Food</Link>
              <Link to="/join-volunteer">Join as Volunteer</Link>
            </div>

            <div>
              <h4>Contact Information</h4>
              <p
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px',
                  fontSize: '0.86rem',
                  color: '#cbd5e1',
                  marginBottom: '8px',
                }}
              >
                <Mail size={15} color="#10b981" />
                support@foodbridge.org
              </p>
              <p
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px',
                  fontSize: '0.86rem',
                  color: '#cbd5e1',
                  marginBottom: '8px',
                }}
              >
                <Phone size={15} color="#10b981" />
                +1 (555) 234-8910
              </p>
              <p
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px',
                  fontSize: '0.86rem',
                  color: '#cbd5e1',
                }}
              >
                <MapPin size={15} color="#10b981" />
                100 Civic Center Plaza, Green City
              </p>
            </div>
          </div>

          <div
            style={{
              borderTop: '1px solid rgba(255,255,255,0.12)',
              paddingTop: '20px',
              display: 'flex',
              justifyContent: 'space-between',
              flexWrap: 'wrap',
              gap: '12px',
              fontSize: '0.82rem',
              color: '#94a3b8',
            }}
          >
            <span>
              © {new Date().getFullYear()} FoodBridge — Food Waste Management
              System.
            </span>
            <span>Built for sustainable surplus food redistribution.</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
