import {
  CheckCircle2,
  ClipboardCheck,
  Clock,
  MapPin,
  PackageCheck,
  Truck,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import Dashboard from '../../../../common/Layouts/Dashboard';
import Loader from '../../../../common/Loader';
import StatusBadge from '../../../../common/StatusBadge';
import useAuth from '../../../../hooks/useAuth';
import { formatDateTime } from '../../../../utils/formatDate';
import VolunteerService from '../VolunteerService';

export default function VolunteerDashboad() {
  const { user } = useAuth();
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    VolunteerService.getMyTasks()
      .then((data) => {
        if (active) setTasks(data.tasks || []);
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

  const stats = {
    assigned: tasks.length,
    pendingCollections: tasks.filter((t) =>
      ['Approved', 'Assigned'].includes(t.status)
    ).length,
    completedCollections: tasks.filter((t) =>
      ['Collected', 'Delivered'].includes(t.status)
    ).length,
    pendingDeliveries: tasks.filter((t) => t.status === 'Collected').length,
    completedDeliveries: tasks.filter((t) => t.status === 'Delivered').length,
  };

  return (
    <Dashboard title="Volunteer Dashboard">
      <div className="page-header">
        <div>
          <h1 className="page-title">Volunteer Dispatch — {user?.fullName}</h1>
          <p className="page-subtitle">
            Manage food pickups, monitor collection deadlines, and confirm NGO
            handovers.
          </p>
        </div>
        <Link to="/volunteer/my-tasks" className="btn btn-primary">
          <Truck size={17} /> View All Tasks
        </Link>
      </div>

      {error && <div className="alert alert-error">{error}</div>}

      {loading ? (
        <Loader label="Loading your volunteer tasks..." />
      ) : (
        <>
          <div className="stats-grid">
            <div className="stat-card">
              <div>
                <div className="stat-label">Assigned Tasks</div>
                <div className="stat-value">{stats.assigned}</div>
              </div>
              <div
                className="stat-icon"
                style={{ background: '#e0f2fe', color: '#0369a1' }}
              >
                <ClipboardCheck size={20} />
              </div>
            </div>

            <div className="stat-card">
              <div>
                <div className="stat-label">Pending Collections</div>
                <div className="stat-value">{stats.pendingCollections}</div>
              </div>
              <div
                className="stat-icon"
                style={{ background: '#fef3c7', color: '#b45309' }}
              >
                <Clock size={20} />
              </div>
            </div>

            <div className="stat-card">
              <div>
                <div className="stat-label">Completed Collections</div>
                <div className="stat-value">{stats.completedCollections}</div>
              </div>
              <div
                className="stat-icon"
                style={{ background: '#d1fae5', color: '#047857' }}
              >
                <PackageCheck size={20} />
              </div>
            </div>

            <div className="stat-card">
              <div>
                <div className="stat-label">Pending Deliveries</div>
                <div className="stat-value">{stats.pendingDeliveries}</div>
              </div>
              <div
                className="stat-icon"
                style={{ background: '#e0f2fe', color: '#0369a1' }}
              >
                <Truck size={20} />
              </div>
            </div>

            <div className="stat-card">
              <div>
                <div className="stat-label">Completed Deliveries</div>
                <div className="stat-value">{stats.completedDeliveries}</div>
              </div>
              <div
                className="stat-icon"
                style={{ background: '#dcfce7', color: '#15803d' }}
              >
                <CheckCircle2 size={20} />
              </div>
            </div>
          </div>

          <div className="card">
            <div className="card-header">
              <h3 className="card-title">Recent Task Activity</h3>
              <Link
                to="/volunteer/my-tasks"
                style={{
                  fontSize: '0.86rem',
                  fontWeight: 600,
                  color: 'var(--primary)',
                }}
              >
                Open Task Queue
              </Link>
            </div>

            {tasks.length === 0 ? (
              <div className="empty-state">
                <p>No pickup or delivery tasks are assigned to you yet.</p>
              </div>
            ) : (
              <div
                style={{
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '12px',
                }}
              >
                {tasks.slice(0, 6).map((task) => (
                  <div
                    key={task._id}
                    style={{
                      padding: '14px 16px',
                      borderRadius: '10px',
                      border: '1px solid var(--border)',
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      gap: '12px',
                      flexWrap: 'wrap',
                    }}
                  >
                    <div>
                      <div
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          gap: '10px',
                        }}
                      >
                        <strong style={{ fontSize: '1rem' }}>
                          {task.donation?.foodName || 'Food Rescue Task'}
                        </strong>
                        <StatusBadge status={task.status} />
                      </div>
                      <div
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          gap: '6px',
                          fontSize: '0.84rem',
                          color: 'var(--text-secondary)',
                          marginTop: '5px',
                        }}
                      >
                        <MapPin size={14} color="#15803d" />
                        <span>
                          Pickup: {task.donation?.pickupAddress} → Dropoff:{' '}
                          {task.deliveryAddress}
                        </span>
                      </div>
                      <div
                        style={{
                          fontSize: '0.8rem',
                          color: '#b45309',
                          marginTop: '3px',
                        }}
                      >
                        Deadline:{' '}
                        {formatDateTime(task.donation?.collectionDeadline)}
                      </div>
                    </div>

                    <Link
                      to={`/volunteer/tasks/${task._id}`}
                      className="btn btn-primary btn-sm"
                    >
                      Open Task
                    </Link>
                  </div>
                ))}
              </div>
            )}
          </div>
        </>
      )}
    </Dashboard>
  );
}
