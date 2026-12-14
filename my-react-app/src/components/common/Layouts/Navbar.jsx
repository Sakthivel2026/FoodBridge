import {
  Bell,
  ChevronDown,
  Handshake,
  LogOut,
  Menu,
  Settings,
  Sprout,
  UserCircle,
} from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import useAuth from '../../hooks/useAuth';
import { ROLE_LABELS } from '../../utils/constant';

export default function Navbar({ onToggleSidebar, pageTitle = 'Dashboard' }) {
  const { user, logout, notifications, markAllNotificationsRead } = useAuth();
  const [showNotifs, setShowNotifs] = useState(false);
  const [showProfileMenu, setShowProfileMenu] = useState(false);
  const navigate = useNavigate();
  const rightRef = useRef(null);

  const unreadCount = notifications.filter((n) => !n.read).length;
  const isVolunteer = user?.role === 'volunteer';
  const hour = new Date().getHours();
  const greeting =
    hour < 12 ? 'Good morning' : hour < 18 ? 'Good afternoon' : 'Good evening';
  const initials = (user?.fullName || 'U')
    .split(' ')
    .map((p) => p[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (rightRef.current && !rightRef.current.contains(e.target)) {
        setShowNotifs(false);
        setShowProfileMenu(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleToggleNotifs = () => {
    setShowProfileMenu(false);
    setShowNotifs((prev) => {
      const next = !prev;
      if (next && unreadCount > 0) {
        markAllNotificationsRead();
      }
      return next;
    });
  };

  const handleLogout = () => {
    setShowProfileMenu(false);
    logout();
    navigate('/login');
  };

  return (
    <header className={`app-topbar ${isVolunteer ? 'volunteer-topbar' : ''}`}>
      <div className="topbar-left">
        <button
          type="button"
          className="topbar-menu-btn"
          onClick={onToggleSidebar}
          aria-label="Toggle navigation menu"
        >
          <Menu size={20} />
        </button>

        <div className="topbar-greeting">
          <div className="topbar-greeting-badge">
            {isVolunteer ? <Handshake size={20} /> : <Sprout size={20} />}
          </div>
          <div>
            <div className="topbar-greeting-title">
              {isVolunteer
                ? `${greeting}, ${user?.fullName?.split(' ')[0] || 'Volunteer'}!`
                : `Hello, ${user?.fullName || 'Partner'}!`}
            </div>
            <div className="topbar-greeting-sub">
              {isVolunteer ? (
                'Turn surplus food into meals that matter.'
              ) : (
                <>
                  Let&apos;s fight food waste together ·{' '}
                  <span style={{ fontWeight: 600, color: 'var(--primary)' }}>
                    {pageTitle}
                  </span>
                </>
              )}
            </div>
          </div>
        </div>
      </div>

      <div className="topbar-right" ref={rightRef}>
        <button
          type="button"
          className="icon-btn"
          onClick={handleToggleNotifs}
          aria-label="Notifications"
          title="Notifications"
        >
          <Bell size={18} />
          {unreadCount > 0 && (
            <span
              className="notif-dot"
              style={{
                width: '17px',
                height: '17px',
                top: '-3px',
                right: '-3px',
                fontSize: '0.65rem',
                fontWeight: 700,
                color: '#ffffff',
                display: 'grid',
                placeItems: 'center',
              }}
            >
              {unreadCount > 9 ? '9+' : unreadCount}
            </span>
          )}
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

        <div className="user-dropdown-wrap">
          <button
            type="button"
            className="user-pill"
            style={{ cursor: 'pointer' }}
            onClick={() => {
              setShowNotifs(false);
              setShowProfileMenu((prev) => !prev);
            }}
            aria-expanded={showProfileMenu}
          >
            {user?.profilePhotoUrl ? (
              <img className="user-avatar" src={user.profilePhotoUrl} alt="" />
            ) : (
              <div
                className="user-avatar"
                style={{ background: '#123B2A', color: '#A3E635' }}
              >
                {initials}
              </div>
            )}
            <div className="user-meta" style={{ textAlign: 'left' }}>
              <span className="user-name">{user?.fullName}</span>
              <span className="user-role">
                {user?.organizationName || ROLE_LABELS[user?.role] || user?.role}
              </span>
            </div>
            <ChevronDown size={15} color="#59665D" />
          </button>

          {showProfileMenu && (
            <div className="user-dropdown-menu" role="menu">
              <div
                style={{
                  padding: '6px 10px 8px',
                  borderBottom: '1px solid var(--border)',
                  marginBottom: '4px',
                }}
              >
                <div style={{ fontSize: '0.84rem', fontWeight: 700 }}>
                  {user?.fullName}
                </div>
                <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>
                  {user?.email}
                </div>
              </div>

              <button
                type="button"
                className="user-dropdown-item"
                onClick={() => {
                  setShowProfileMenu(false);
                  navigate('/profile');
                }}
              >
                <UserCircle size={16} />
                <span>My Profile</span>
              </button>

              <button
                type="button"
                className="user-dropdown-item"
                onClick={() => {
                  setShowProfileMenu(false);
                  navigate('/settings');
                }}
              >
                <Settings size={16} />
                <span>Account Settings</span>
              </button>

              <button
                type="button"
                className="user-dropdown-item danger"
                onClick={handleLogout}
              >
                <LogOut size={16} />
                <span>Sign Out</span>
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
