import { useCallback, useEffect, useState } from 'react';
import authService from '../Features/Auth/authService';
import { AuthContext } from '../hooks/useAuth';
import {
  clearStoredAuth,
  getStoredToken,
  setStoredToken,
} from '../Services/api';

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(() => Boolean(getStoredToken()));
  const [toasts, setToasts] = useState([]);
  const [notifications, setNotifications] = useState([
    {
      id: 'welcome-1',
      title: 'Welcome to FoodBridge',
      message: 'Track surplus food pickups, NGO requests, and deliveries live.',
      time: 'Just now',
      read: false,
    },
  ]);

  const notify = useCallback((message, type = 'info') => {
    const id = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
    setToasts((prev) => [...prev, { id, message, type }]);
    setNotifications((prev) => [
      {
        id,
        title:
          type === 'error'
            ? 'Alert'
            : type === 'success'
              ? 'Update'
              : 'Notice',
        message,
        time: new Date().toLocaleTimeString([], {
          hour: '2-digit',
          minute: '2-digit',
        }),
        read: false,
      },
      ...prev.slice(0, 9),
    ]);

    setTimeout(() => {
      setToasts((prev) => prev.filter((item) => item.id !== id));
    }, 4000);
  }, []);

  const markAllNotificationsRead = useCallback(() => {
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
  }, []);

  const refreshUser = useCallback(async () => {
    const token = getStoredToken();
    if (!token) {
      setUser(null);
      setLoading(false);
      return;
    }
    try {
      const data = await authService.getMe();
      setUser(data.user);
    } catch {
      clearStoredAuth();
      setUser(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    const token = getStoredToken();
    if (!token) return;

    authService
      .getMe()
      .then((data) => {
        if (active) setUser(data.user);
      })
      .catch(() => {
        clearStoredAuth();
        if (active) setUser(null);
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    const handleUnauthorized = () => {
      setUser(null);
      setLoading(false);
    };
    window.addEventListener('fwm:unauthorized', handleUnauthorized);
    return () => {
      window.removeEventListener('fwm:unauthorized', handleUnauthorized);
    };
  }, []);

  const login = async ({ email, password, remember = true }) => {
    const data = await authService.login({ email, password });
    setStoredToken(data.token, remember);
    setUser(data.user);
    notify(`Signed in as ${data.user.fullName}`, 'success');
    return data.user;
  };

  const register = async (payload) => {
    const data = await authService.register(payload);
    setStoredToken(data.token, true);
    setUser(data.user);
    notify('Registration completed successfully!', 'success');
    return data.user;
  };

  const logout = () => {
    clearStoredAuth();
    setUser(null);
    notify('You have been logged out.', 'info');
  };

  const switchRole = async (targetRole, organizationName = '') => {
    const data = await authService.switchRole({ targetRole, organizationName });
    const remember = Boolean(localStorage.getItem('fwm_token'));
    setStoredToken(data.token, remember);
    setUser(data.user);
    notify(`Switched portal to ${targetRole.toUpperCase()}`, 'success');
    return data.user;
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        isAuthenticated: Boolean(user),
        login,
        register,
        logout,
        switchRole,
        refreshUser,
        notify,
        notifications,
        markAllNotificationsRead,
      }}
    >
      {children}
      {toasts.length > 0 && (
        <div className="toast-stack" role="status" aria-live="polite">
          {toasts.map((toast) => (
            <div key={toast.id} className={`toast-item ${toast.type}`}>
              <span>{toast.message}</span>
            </div>
          ))}
        </div>
      )}
    </AuthContext.Provider>
  );
}
