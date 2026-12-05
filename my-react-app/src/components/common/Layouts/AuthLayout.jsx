import { Leaf, ShieldCheck, Truck, Users } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function AuthLayout({ title, subtitle, children }) {
  return (
    <div className="auth-page">
      <aside className="auth-brand-panel">
        <div>
          <Link
            to="/"
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '10px',
              color: '#ffffff',
              fontWeight: 700,
              fontSize: '1.2rem',
            }}
          >
            <span
              style={{
                width: '40px',
                height: '40px',
                borderRadius: '10px',
                background: 'rgba(255,255,255,0.16)',
                display: 'grid',
                placeItems: 'center',
              }}
            >
              <Leaf size={22} />
            </span>
            <span>FoodBridge</span>
          </Link>
        </div>

        <div style={{ maxWidth: '420px' }}>
          <h1
            style={{
              fontSize: '2.2rem',
              lineHeight: 1.2,
              fontWeight: 700,
              marginBottom: '16px',
            }}
          >
            Save Food. Feed People. Reduce Waste.
          </h1>
          <p style={{ opacity: 0.9, fontSize: '1rem', marginBottom: '28px' }}>
            Connecting surplus food donors with verified NGOs and dedicated
            volunteers to ensure nutritious meals reach communities on time.
          </p>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
              <ShieldCheck size={20} />
              <span>Verified food safety & collection deadlines</span>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
              <Users size={20} />
              <span>Direct coordination between Donors & NGOs</span>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
              <Truck size={20} />
              <span>Real-time volunteer pickup & delivery tracking</span>
            </div>
          </div>
        </div>

        <p style={{ fontSize: '0.84rem', opacity: 0.75 }}>
          FoodBridge Surplus Redistribution Network · Zero-Waste Initiative
        </p>
      </aside>

      <main className="auth-form-panel">
        <div className="auth-card">
          <div style={{ marginBottom: '24px' }}>
            <h2
              style={{
                fontSize: '1.5rem',
                fontWeight: 700,
                color: 'var(--text-main)',
              }}
            >
              {title}
            </h2>
            {subtitle && (
              <p
                style={{
                  color: 'var(--text-secondary)',
                  fontSize: '0.9rem',
                  marginTop: '6px',
                }}
              >
                {subtitle}
              </p>
            )}
          </div>
          {children}
        </div>
      </main>
    </div>
  );
}
