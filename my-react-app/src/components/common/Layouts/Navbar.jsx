import { Bell, LogOut, Menu } from 'lucide-react';
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import useAuth from '../../hooks/useAuth';
import { ROLE_LABELS } from '../../utils/constant';

export default function Navbar({ onToggleSidebar, pageTitle = 'Dashboard' }) {
  const { user, logout, notifications, markAllNotificationsRead } = useAuth();
  const [showNotifs, setShowNotifs] = useState(false);
  const navigate = useNavigate();

  const unreadCount = notifications.filter((n) => !n.read).length;
  const initials = (user?.fullName || 'U')
    .split(' ')
    .map((p) => p[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  const handleToggleNotifs = () => {
    setShowNotifs((prev) => {
      const next = !prev;
      if (next && unreadCount > 0) {
        markAllNotificationsRead();
      }
      return next;
    });
  };

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <header className="app-topbar">
      <div className="topbar-left">
        <button
          type="button"
          className="topbar-menu-btn"
          onClick={onToggleSidebar}
          aria-label="Toggle navigation menu"
        >
          <Menu size={20} />
        </button>
        <span className="topbar-title">{pageTitle}</span>
      </div>

      <div className="topbar-right">
        <button
          type="button"
          className="icon-btn"
          onClick={handleToggleNotifs}
          aria-label="Notifications"
        >
          <Bell size={18} />
          {unreadCount > 0 && <span className="notif-dot" />}
        </button>

        {showNotifs && (
          <div className="notif-popover">
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                marginBottom: '10px',
              }}
            >
              <strong style={{ fontSize: '0.9rem' }}>Notifications</strong>
              <span
                style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}
              >
                {notifications.length} recent
              </span>
            </div>
            <div
              style={{
                display: 'flex',
                flexDirection: 'column',
                gap: '8px',
                maxHeight: '260px',
                overflowY: 'auto',
              }}
            >
              {notifications.map((n) => (
                <div
                  key={n.id}
                  style={{
                    padding: '8px 10px',
                    borderRadius: '8px',
                    background: 'var(--bg)',
                    fontSize: '0.82rem',
                  }}
                >
                  <div
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      fontWeight: 600,
                    }}
                  >
                    <span>{n.title}</span>
                    <span style={{ color: 'var(--text-secondary)' }}>
                      {n.time}
                    </span>
                  </div>
                  <p
                    style={{
                      color: 'var(--text-secondary)',
                      marginTop: '2px',
                    }}
                  >
                    {n.message}
                  </p>
                </div>
              ))}
            </div>
          </div>
        )}

        <div className="user-pill">
          <div className="user-avatar">{initials}</div>
          <div className="user-meta">
            <span className="user-name">{user?.fullName}</span>
            <span className="user-role">
              {ROLE_LABELS[user?.role] || user?.role}
            </span>
          </div>
        </div>

        <button
          type="button"
          className="icon-btn"
          onClick={handleLogout}
          title="Log out"
          aria-label="Log out"
        >
          <LogOut size={17} />
        </button>
      </div>
    </header>
  );
}
