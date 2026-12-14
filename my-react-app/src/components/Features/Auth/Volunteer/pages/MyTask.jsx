import { Eye, MapPin, Phone } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import Dashboard from '../../../../common/Layouts/Dashboard';
import Loader from '../../../../common/Loader';
import StatusBadge from '../../../../common/StatusBadge';
import { formatDateTime } from '../../../../utils/formatDate';
import VolunteerService from '../VolunteerService';

const TASK_FILTERS = [
  'All',
  'Accepted',
  'Pickup Pending',
  'Picked Up',
  'In Transit',
  'Delivered',
  'Cancelled',
];

export default function MyTask() {
  const [tasks, setTasks] = useState([]);
  const [filter, setFilter] = useState('All');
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

  const filteredTasks = useMemo(() => {
    if (filter === 'All') return tasks;
    if (filter === 'Accepted') {
      return tasks.filter((task) =>
        ['Assigned', 'Collected', 'In Transit', 'Delivered'].includes(task.status)
      );
    }
    const statusByFilter = {
      'Pickup Pending': 'Assigned',
      'Picked Up': 'Collected',
    };
    return tasks.filter(
      (task) => task.status === (statusByFilter[filter] || filter)
    );
  }, [tasks, filter]);

  return (
    <Dashboard title="My Tasks">
      <div className="page-header">
        <div>
          <h1 className="page-title">My delivery tasks</h1>
          <p className="page-subtitle">
            Review pickup and delivery locations, deadlines, and donor/NGO
            contacts.
          </p>
        </div>

        <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
          {TASK_FILTERS.map((tab) => (
            <button
              key={tab}
              type="button"
              onClick={() => setFilter(tab)}
              className={`btn btn-sm ${
                filter === tab ? 'btn-primary' : 'btn-outline'
              }`}
            >
              {tab}
            </button>
          ))}
        </div>
      </div>

      {error && <div className="alert alert-error">{error}</div>}

      {loading ? (
        <Loader label="Loading your tasks..." />
      ) : filteredTasks.length === 0 ? (
        <div className="card empty-state">
          <p>No tasks found for the &ldquo;{filter}&rdquo; filter.</p>
        </div>
      ) : (
        <div className="cards-grid">
          {filteredTasks.map((task) => (
            <article key={task._id} className="card" style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'flex-start',
                  gap: '8px',
                }}
              >
                <div>
                  <h3 style={{ fontSize: '1.05rem', fontWeight: 700 }}>
                    {task.donation?.foodName || 'Food Donation'}
                  </h3>
                  <span
                    style={{
                      fontSize: '0.82rem',
                      color: 'var(--text-secondary)',
                    }}
                  >
                    {task.requestedQuantity}{' '}
                    {task.donation?.unit || 'units'}
                  </span>
                </div>
                <StatusBadge status={task.status} />
              </div>

              <div
                style={{
                  fontSize: '0.85rem',
                  color: 'var(--text-secondary)',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '6px',
                }}
              >
                <div>
                  <strong>Donor:</strong> {task.donor?.fullName} (
                  <Phone size={12} style={{ verticalAlign: '-1px' }} />{' '}
                  {task.donor?.phone})
                </div>
                <div style={{ display: 'flex', gap: '6px' }}>
                  <MapPin size={15} color="#15803d" style={{ flexShrink: 0, marginTop: '2px' }} />
                  <span>
                    <strong>Pickup:</strong> {task.donation?.pickupAddress}
                  </span>
                </div>
                <div>
                  <strong>NGO:</strong>{' '}
                  {task.ngo?.organizationName || task.ngo?.fullName}
                </div>
                <div style={{ display: 'flex', gap: '6px' }}>
                  <MapPin size={15} color="#0284c7" style={{ flexShrink: 0, marginTop: '2px' }} />
                  <span>
                    <strong>Delivery:</strong> {task.deliveryAddress}
                  </span>
                </div>
                <div style={{ color: '#b45309', fontWeight: 600 }}>
                  Deadline: {formatDateTime(task.donation?.collectionDeadline)}
                </div>
              </div>

              <div style={{ marginTop: 'auto', paddingTop: '8px' }}>
                <Link
                  to={`/volunteer/tasks/${task._id}`}
                  className="btn btn-primary btn-sm"
                  style={{ width: '100%' }}
                >
                  <Eye size={14} /> View Task & Update Status
                </Link>
              </div>
            </article>
          ))}
        </div>
      )}
    </Dashboard>
  );
}
