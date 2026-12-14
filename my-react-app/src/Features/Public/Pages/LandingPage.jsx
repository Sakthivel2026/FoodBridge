import {
  ArrowRight,
  Building2,
  CheckCircle2,
  Globe,
  HeartHandshake,
  Leaf,
  Mail,
  MapPin,
  Menu,
  PackageCheck,
  Phone,
  ShieldCheck,
  Store,
  Utensils,
  X,
} from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import ngoService from '../../../components/Features/Auth/ngo/ngoService';
import useAuth from '../../../components/hooks/useAuth';
import { ROLE_DASHBOARD_PATHS } from '../../../components/utils/constant';
import './LandingPage.css';

const HERO_VEG_IMAGE = '/images/home/hero-vegetables.jpg';
const HERO_VIDEO_WEB = '/videos/Foodbridge-hero-web.mp4';
const HERO_VIDEO_ORIGINAL = '/videos/Foodbridge-hero.mp4';
const HERO_VIDEO_POSTER = '/images/home/hero-video-poster.jpg';

const HOW_IT_WORKS_STEPS = [
  {
    step: 'Step 01',
    title: 'Donate Surplus Food',
    desc: 'Restaurants, hostels, bakeries, and caterers list safe surplus food with quantities, storage instructions, and pickup deadlines.',
    image: '/images/home/step-donate.jpg',
    alt: 'Assorted fresh surplus fruits and vegetables ready for donation',
  },
  {
    step: 'Step 02',
    title: 'NGOs Request Food',
    desc: 'Verified NGOs discover nearby free or subsidized surplus food and request exact quantities needed for their kitchens.',
    image: '/images/home/step-ngo.jpg',
    alt: 'Food bank coordinators packing fresh crates of produce and bread',
  },
  {
    step: 'Step 03',
    title: 'Volunteers Collect Food',
    desc: 'Local volunteers claim collection tasks, follow donor instructions, and hand off crates before the pickup deadline.',
    image: '/images/home/step-volunteer.jpg',
    alt: 'Volunteer handing over a wooden crate of fresh vegetables',
  },
  {
    step: 'Step 04',
    title: 'Distribute to Communities',
    desc: 'NGOs confirm safe handover upon arrival so nutritious meals reach shelters and community members with zero waste.',
    image: '/images/home/step-community.jpg',
    alt: 'Community volunteer handing fresh food bags to local residents',
  },
];

const MISSION_PILLARS = [
  {
    title: 'Reduce food waste',
    desc: 'Intercept perfectly edible surplus meals and fresh produce before they end up in urban landfills.',
    icon: Leaf,
  },
  {
    title: 'Feed communities',
    desc: 'Channel wholesome cooked meals, bakery goods, fruits, and dairy directly to neighborhoods that need nourishment.',
    icon: Utensils,
  },
  {
    title: 'Support NGOs',
    desc: 'Equip verified shelters and community kitchens with real-time food discovery, pricing clarity, and dispatch tracking.',
    icon: Building2,
  },
  {
    title: 'Build a sustainable future',
    desc: 'Lower methane emissions from food waste and strengthen climate-resilient local food recovery networks.',
    icon: Globe,
  },
];

export default function LandingPage() {
  const { user, isAuthenticated } = useAuth();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const heroSectionRef = useRef(null);
  const heroVideoRef = useRef(null);
  const [videoReady, setVideoReady] = useState(false);

  const [impactStats, setImpactStats] = useState(null);
  const [statsLoading, setStatsLoading] = useState(true);
  const [statsError, setStatsError] = useState(false);

  useEffect(() => {
    const videoEl = heroVideoRef.current;
    const sectionEl = heroSectionRef.current;
    if (!videoEl || !sectionEl) return undefined;

    videoEl.muted = true;
    videoEl.defaultMuted = true;

    const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    let isHeroVisible = true;

    const syncPlayback = () => {
      if (motionQuery.matches || document.hidden || !isHeroVisible) {
        videoEl.pause();
        return;
      }
      const playPromise = videoEl.play();
      if (playPromise && typeof playPromise.catch === 'function') {
        playPromise.catch(() => {});
      }
    };

    const observer = new IntersectionObserver(
      (entries) => {
        isHeroVisible = entries[0]?.isIntersecting ?? true;
        syncPlayback();
      },
      { threshold: 0.05 }
    );

    observer.observe(sectionEl);
    document.addEventListener('visibilitychange', syncPlayback);
    motionQuery.addEventListener?.('change', syncPlayback);
    syncPlayback();

    return () => {
      observer.disconnect();
      document.removeEventListener('visibilitychange', syncPlayback);
      motionQuery.removeEventListener?.('change', syncPlayback);
    };
  }, []);

  useEffect(() => {
    let active = true;
    ngoService
      .getPublicStats()
      .then((res) => {
        if (!active) return;
        setImpactStats(res?.stats || null);
        setStatsError(false);
      })
      .catch(() => {
        if (active) setStatsError(true);
      })
      .finally(() => {
        if (active) setStatsLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const dashboardHref =
    user?.role && ROLE_DASHBOARD_PATHS[user.role]
      ? ROLE_DASHBOARD_PATHS[user.role]
      : '/login';

  const donateTarget =
    isAuthenticated && user?.role === 'donor'
      ? '/donor/create-donation'
      : '/donate';

  const ngoJoinTarget =
    isAuthenticated && user?.role === 'ngo'
      ? '/ngo/dashboard'
      : '/register?role=ngo';

  const formatMetric = (value) => {
    if (statsLoading) return '...';
    if (statsError || value === null || value === undefined) return '—';
    return Number(value).toLocaleString('en-IN');
  };

  return (
    <div className="lp-root" id="home">
      {/* 1. Navigation Bar */}
      <header className="lp-nav-wrap">
        <div className="lp-container lp-nav">
          <Link
            to="/"
            className="lp-logo"
            onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
          >
            <span className="lp-logo-badge">
              <Leaf size={20} />
            </span>
            <span>FoodBridge</span>
          </Link>

          <nav className="lp-nav-links" aria-label="Primary navigation">
            <a href="#home">Home</a>
            <a href="#about">About Us</a>
            <a href="#how-it-works">How It Works</a>
            <a href="#contact">Contact</a>
          </nav>

          <div className="lp-nav-actions">
            {isAuthenticated ? (
              <Link to={dashboardHref} className="lp-btn lp-btn-forest">
                Go to Dashboard <ArrowRight size={16} />
              </Link>
            ) : (
              <>
                <Link to="/login" className="lp-btn lp-btn-ghost-dark">
                  Login
                </Link>
                <Link to="/register" className="lp-btn lp-btn-forest">
                  Get Started
                </Link>
              </>
            )}
          </div>

          <button
            type="button"
            className="lp-mobile-toggle"
            aria-label="Toggle navigation menu"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
          >
            {mobileMenuOpen ? <X size={21} /> : <Menu size={21} />}
          </button>
        </div>

        <div className={`lp-mobile-menu ${mobileMenuOpen ? 'open' : ''}`}>
          <a href="#home" onClick={() => setMobileMenuOpen(false)}>
            Home
          </a>
          <a href="#about" onClick={() => setMobileMenuOpen(false)}>
            About Us
          </a>
          <a href="#how-it-works" onClick={() => setMobileMenuOpen(false)}>
            How It Works
          </a>
          <a href="#contact" onClick={() => setMobileMenuOpen(false)}>
            Contact
          </a>
          <div style={{ display: 'flex', gap: '10px', marginTop: '6px' }}>
            {isAuthenticated ? (
              <Link
                to={dashboardHref}
                className="lp-btn lp-btn-forest"
                onClick={() => setMobileMenuOpen(false)}
              >
                Go to Dashboard
              </Link>
            ) : (
              <>
                <Link
                  to="/login"
                  className="lp-btn lp-btn-ghost-dark"
                  onClick={() => setMobileMenuOpen(false)}
                >
                  Login
                </Link>
                <Link
                  to="/register"
                  className="lp-btn lp-btn-forest"
                  onClick={() => setMobileMenuOpen(false)}
                >
                  Get Started
                </Link>
              </>
            )}
          </div>
        </div>
      </header>

      {/* 2. Hero Section */}
      <section
        ref={heroSectionRef}
        className="lp-hero"
        aria-label="Hero showcase"
      >
        <video
          ref={heroVideoRef}
          className={`lp-hero-video ${videoReady ? 'is-ready' : ''}`}
          autoPlay
          muted
          loop
          playsInline
          preload="auto"
          poster={HERO_VIDEO_POSTER}
          disablePictureInPicture
          aria-hidden="true"
          onCanPlay={() => setVideoReady(true)}
          onLoadedData={() => setVideoReady(true)}
        >
          <source src={HERO_VIDEO_WEB} type="video/mp4" />
          <source src={HERO_VIDEO_ORIGINAL} type="video/mp4" />
        </video>
        <div className="lp-hero-overlay" />

        <div className="lp-container">
          <div className="lp-hero-inner">
            <h1 className="lp-hero-title">
              Rescue Food.
              <br />
              <span>Share Hope.</span>
            </h1>
            <p className="lp-hero-desc">
              Connecting surplus food with communities who need it.
            </p>
            <div className="lp-hero-actions">
              <Link to={donateTarget} className="lp-btn lp-btn-orange lp-btn-lg">
                <span>Donate Food</span>
                <ArrowRight size={18} />
              </Link>
              <Link
                to={ngoJoinTarget}
                className="lp-btn lp-btn-outline-light lp-btn-lg"
              >
                <span>Join as NGO</span>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* 3. Live Impact Statistics (from backend MongoDB API) */}
      <section className="lp-stats-section" aria-label="Live platform statistics">
        <div className="lp-container">
          <div className="lp-stats-bar">
            <div className="lp-stat-item">
              <div
                className="lp-stat-icon"
                style={{ background: '#e8f5e9', color: '#123b2a' }}
              >
                <Utensils size={24} />
              </div>
              <div>
                <div className="lp-stat-num">
                  {formatMetric(impactStats?.mealsRescued)}
                </div>
                <div className="lp-stat-lbl">Meals Rescued</div>
              </div>
            </div>

            <div className="lp-stat-item">
              <div
                className="lp-stat-icon"
                style={{ background: '#ecfccb', color: '#1d6040' }}
              >
                <Building2 size={24} />
              </div>
              <div>
                <div className="lp-stat-num">
                  {formatMetric(impactStats?.activeNgos)}
                </div>
                <div className="lp-stat-lbl">Active NGOs</div>
              </div>
            </div>

            <div className="lp-stat-item">
              <div
                className="lp-stat-icon"
                style={{ background: '#fff1e6', color: '#ff8a36' }}
              >
                <Store size={24} />
              </div>
              <div>
                <div className="lp-stat-num">
                  {formatMetric(impactStats?.foodDonors)}
                </div>
                <div className="lp-stat-lbl">Food Donors</div>
              </div>
            </div>

            <div className="lp-stat-item">
              <div
                className="lp-stat-icon"
                style={{ background: '#e8f0e8', color: '#123b2a' }}
              >
                <PackageCheck size={24} />
              </div>
              <div>
                <div className="lp-stat-num">
                  {formatMetric(impactStats?.completedDonations)}
                </div>
                <div className="lp-stat-lbl">Completed Donations</div>
              </div>
            </div>
          </div>
          {statsError && (
            <p
              style={{
                textAlign: 'center',
                fontSize: '0.82rem',
                color: '#59665d',
                marginTop: '10px',
              }}
            >
              Live platform statistics will appear once the backend server is
              reachable.
            </p>
          )}
        </div>
      </section>

      {/* 4. How It Works */}
      <section id="how-it-works" className="lp-section">
        <div className="lp-container">
          <div className="lp-section-head">
            <span className="lp-eyebrow">How It Works</span>
            <h2 className="lp-section-title">
              Four Simple Steps From Surplus to Community Plates
            </h2>
            <p className="lp-section-sub">
              Every listing moves through a fast, safety-checked rescue workflow
              connecting donors, NGOs, and volunteer drivers in real time.
            </p>
          </div>

          <div className="lp-steps-grid">
            {HOW_IT_WORKS_STEPS.map((item) => (
              <article key={item.step} className="lp-step-card">
                <div className="lp-step-media">
                  <img src={item.image} alt={item.alt} loading="lazy" />
                  <span className="lp-step-badge">{item.step}</span>
                </div>
                <div className="lp-step-body">
                  <h3 className="lp-step-title">{item.title}</h3>
                  <p className="lp-step-desc">{item.desc}</p>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* 5. About FoodBridge */}
      <section id="about" className="lp-section lp-section-white">
        <div className="lp-container lp-about-grid">
          <div className="lp-about-gallery">
            <div className="lp-about-photo-main">
              <img
                src="/images/home/step-community.jpg"
                alt="Community volunteer handing fresh groceries and food bags at a distribution center"
                loading="lazy"
              />
            </div>

            <div className="lp-about-photo-col">
              <div className="lp-about-photo-sub">
                <img
                  src="/images/home/step-ngo.jpg"
                  alt="NGO food bank volunteers sharing crates of apples, bread, and fresh produce"
                  loading="lazy"
                />
              </div>

              <div className="lp-about-chip">
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '8px',
                    color: '#a3e635',
                    fontSize: '0.8rem',
                    fontWeight: 700,
                    marginBottom: '6px',
                  }}
                >
                  <ShieldCheck size={16} />
                  <span>SAFETY VERIFIED</span>
                </div>
                <div style={{ fontSize: '0.92rem', fontWeight: 700 }}>
                  Prep-time, cold storage & amp; deadline checked on every
                  listing.
                </div>
              </div>
            </div>
          </div>

          <div>
            <span className="lp-eyebrow">About FoodBridge</span>
            <h2 className="lp-section-title" style={{ textAlign: 'left' }}>
              Bridging the Gap Between Edible Surplus and Community Hunger
            </h2>
            <p
              style={{
                color: '#59665d',
                fontSize: '0.98rem',
                lineHeight: 1.68,
              }}
            >
              Every day, tons of fresh vegetables, bakery batches, dairy, and
              nutritious cooked meals go unused across hostels, restaurants, and
              caterers simply because there is no fast logistics bridge to local
              shelters. FoodBridge solves this problem with verified safety
              disclosures, instant quantity reservation, and coordinated
              volunteer handovers.
            </p>

            <div className="lp-about-points">
              <div className="lp-about-point">
                <CheckCircle2
                  size={20}
                  color="#123b2a"
                  style={{ flexShrink: 0, marginTop: '2px' }}
                />
                <div>
                  <strong style={{ color: '#123b2a', fontSize: '0.94rem' }}>
                    Atomic Quantity Protection
                  </strong>
                  <p style={{ fontSize: '0.86rem', color: '#59665d', marginTop: '2px' }}>
                    Prevents double-booking when multiple NGOs claim surplus
                    batches at the same time.
                  </p>
                </div>
              </div>

              <div className="lp-about-point">
                <HeartHandshake
                  size={20}
                  color="#123b2a"
                  style={{ flexShrink: 0, marginTop: '2px' }}
                />
                <div>
                  <strong style={{ color: '#123b2a', fontSize: '0.94rem' }}>
                    Free & amp; Subsidized Food Discovery
                  </strong>
                  <p style={{ fontSize: '0.86rem', color: '#59665d', marginTop: '2px' }}>
                    NGOs filter free donations or low-cost surplus supplies by
                    urgency, category, and location.
                  </p>
                </div>
              </div>
            </div>

            <div style={{ marginTop: '24px', display: 'flex', gap: '12px', flexWrap: 'wrap' }}>
              <Link to="/find-food" className="lp-btn lp-btn-forest">
                Explore Live Surplus <ArrowRight size={16} />
              </Link>
              <Link to="/join-volunteer" className="lp-btn lp-btn-ghost-dark">
                Join as Volunteer
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* 6. Our Mission */}
      <section className="lp-section lp-mission-section">
        <div className="lp-container">
          <div className="lp-section-head">
            <span
              className="lp-eyebrow"
              style={{ background: 'rgba(163, 230, 53, 0.16)', color: '#a3e635' }}
            >
              Our Mission
            </span>
            <h2 className="lp-section-title" style={{ color: '#ffffff' }}>
              Designed for Measurable Food Sustainability
            </h2>
            <p className="lp-section-sub" style={{ color: 'rgba(255,255,255,0.78)' }}>
              Four commitments driving every food pickup and community delivery
              on FoodBridge.
            </p>
          </div>

          <div className="lp-mission-grid">
            {MISSION_PILLARS.map((pillar) => {
              const Icon = pillar.icon;
              return (
                <div key={pillar.title} className="lp-mission-card">
                  <div className="lp-mission-icon">
                    <Icon size={22} />
                  </div>
                  <h3>{pillar.title}</h3>
                  <p>{pillar.desc}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 7. Call to Action */}
      <section className="lp-section">
        <div className="lp-container">
          <div className="lp-cta-box">
            <div
              className="lp-cta-bg"
              style={{ backgroundImage: `url(${HERO_VEG_IMAGE})` }}
            />
            <div className="lp-cta-content">
              <span
                className="lp-eyebrow"
                style={{
                  background: 'rgba(163, 230, 53, 0.18)',
                  color: '#a3e635',
                }}
              >
                Take Action Today
              </span>
              <h2 className="lp-cta-title">
                Have Extra Food? Someone Needs It.
              </h2>
              <p
                style={{
                  color: 'rgba(255, 255, 255, 0.85)',
                  fontSize: '1rem',
                  lineHeight: 1.6,
                }}
              >
                Post surplus food from your kitchen in minutes or register your
                NGO to receive verified local deliveries.
              </p>
            </div>

            <div className="lp-cta-actions">
              <Link to={donateTarget} className="lp-btn lp-btn-orange lp-btn-lg">
                Start Donating <ArrowRight size={17} />
              </Link>
              <Link to={ngoJoinTarget} className="lp-btn lp-btn-lime lp-btn-lg">
                Join Our NGO Network
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* 8. Footer */}
      <footer id="contact" className="lp-footer">
        <div className="lp-container">
          <div className="lp-footer-grid">
            <div>
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '10px',
                  color: '#ffffff',
                  fontWeight: 800,
                  fontSize: '1.2rem',
                  marginBottom: '12px',
                }}
              >
                <span
                  className="lp-logo-badge"
                  style={{ width: '36px', height: '36px' }}
                >
                  <Leaf size={18} />
                </span>
                <span>FoodBridge</span>
              </div>
              <p
                style={{
                  fontSize: '0.9rem',
                  color: 'rgba(255,255,255,0.74)',
                  maxWidth: '310px',
                  lineHeight: 1.6,
                }}
              >
                Connecting surplus food donors, verified NGOs, and community
                volunteers to build zero-waste cities.
              </p>

              <div className="lp-social-row" aria-label="Social links">
                <a
                  href="https://linkedin.com"
                  target="_blank"
                  rel="noreferrer"
                  className="lp-social-link"
                  aria-label="LinkedIn"
                >
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z" />
                    <rect width="4" height="12" x="2" y="9" />
                    <circle cx="4" cy="4" r="2" />
                  </svg>
                </a>
                <a
                  href="https://instagram.com"
                  target="_blank"
                  rel="noreferrer"
                  className="lp-social-link"
                  aria-label="Instagram"
                >
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <rect width="20" height="20" x="2" y="2" rx="5" ry="5" />
                    <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
                    <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />
                  </svg>
                </a>
                <a
                  href="https://x.com"
                  target="_blank"
                  rel="noreferrer"
                  className="lp-social-link"
                  aria-label="X"
                >
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <path d="M4 4l16 16" />
                    <path d="M20 4L4 20" />
                  </svg>
                </a>
              </div>
            </div>

            <div>
              <h4>Quick Navigation</h4>
              <a href="#home">Home</a>
              <a href="#about">About Us</a>
              <a href="#how-it-works">How It Works</a>
              <Link to="/find-food">Available Surplus</Link>
            </div>

            <div>
              <h4>Get Involved</h4>
              <Link to="/donate">Donate Food</Link>
              <Link to="/register?role=ngo">Join as NGO</Link>
              <Link to="/join-volunteer">Volunteer Delivery</Link>
              <Link to="/login">Partner Login</Link>
            </div>

            <div>
              <h4>Contact Information</h4>
              <a
                href="mailto:support@foodbridge.org"
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px',
                }}
              >
                <Mail size={15} color="#a3e635" />
                <span>support@foodbridge.org</span>
              </a>
              <a
                href="tel:+919876543210"
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px',
                }}
              >
                <Phone size={15} color="#a3e635" />
                <span>+91 98765 43210</span>
              </a>
              <p
                style={{
                  display: 'flex',
                  alignItems: 'flex-start',
                  gap: '8px',
                  fontSize: '0.88rem',
                  color: 'rgba(255,255,255,0.74)',
                  marginTop: '6px',
                }}
              >
                <MapPin
                  size={15}
                  color="#a3e635"
                  style={{ flexShrink: 0, marginTop: '3px' }}
                />
                <span>RS Puram Rescue Hub, Coimbatore, Tamil Nadu</span>
              </p>
            </div>
          </div>

          <div
            style={{
              borderTop: '1px solid rgba(255, 255, 255, 0.12)',
              paddingTop: '22px',
              display: 'flex',
              justifyContent: 'space-between',
              flexWrap: 'wrap',
              gap: '12px',
              fontSize: '0.82rem',
              color: 'rgba(255, 255, 255, 0.62)',
            }}
          >
            <span>
              © {new Date().getFullYear()} FoodBridge — Share • Support •
              Reduce.
            </span>
            <span>Real-time surplus food rescue platform.</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
