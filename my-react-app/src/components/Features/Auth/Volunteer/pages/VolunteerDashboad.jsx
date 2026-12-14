import {
  ArrowRight,
  Clock3,
  MapPinned,
  PackageCheck,
  Power,
  WalletCards,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import Button from '../../../../common/Button';
import Dashboard from '../../../../common/Layouts/Dashboard';
import Loader from '../../../../common/Loader';
import useAuth from '../../../../hooks/useAuth';
import { formatDateTime } from '../../../../utils/formatDate';
import { getFoodImageUrl } from '../../../../utils/Statushealpers';
import VolunteerService from '../VolunteerService';
import authService from '../../authService';

const SIX_HOURS = 6 * 60 * 60 * 1000;

const formatMoney = (amount) =>
  new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(Number(amount || 0));

export default function VolunteerDashboad() {
  const { user, refreshUser, notify } = useAuth();
  const [opportunities, setOpportunities] = useState([]);
  const [urgentCount, setUrgentCount] = useState(0);
  const [tasks, setTasks] = useState([]);
  const [earnings, setEarnings] = useState(null);
  const [loading, setLoading] = useState(true);
  const [updatingAvailability, setUpdatingAvailability] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    Promise.all([
      VolunteerService.getOpportunities(),
      VolunteerService.getMyTasks(),
      VolunteerService.getEarnings(),
    ])
      .then(([opportunityData, taskData, earningsData]) => {
        if (!active) return;
        const items = opportunityData.opportunities || [];
        const currentTime = Date.now();
        setError('');
        setOpportunities(items);
        setUrgentCount(
          items.filter((item) => {
            const remaining =
              new Date(item.donation?.collectionDeadline).getTime() -
              currentTime;
            return Number.isFinite(remaining) && remaining <= SIX_HOURS;
          }).length
        );
        setTasks(taskData.tasks || []);
        setEarnings(earningsData);
      })
      .catch((err) => {
        if (active) {
          setError(err.message || 'Unable to load volunteer dashboard');
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const toggleAvailability = async () => {
    setUpdatingAvailability(true);
    try {
      await authService.updateProfile({ isAvailable: !user?.isAvailable });
      await refreshUser();
      notify(
        `You are now ${user?.isAvailable ? 'offline' : 'online'}`,
        'success'
      );
    } catch (err) {
      notify(err.message || 'Unable to update availability', 'error');
    } finally {
      setUpdatingAvailability(false);
    }
  };

  return (
    <Dashboard title="Volunteer Dashboard">
      {loading ? (
        <Loader label="Loading your volunteer dashboard..." />
      ) : (
        <>
          <div className="volunteer-dashboard-heading">
            <div>
              <h1 className="page-title">Delivery opportunities</h1>
              <p className="page-subtitle">
                Review approved pickups and help move good food to the people
                who need it.
              </p>
            </div>
            <div className="volunteer-dashboard-actions">
              <span className="volunteer-service-area">
                {user?.address || 'Service area not set'}
              </span>
              <Button
                variant={user?.isAvailable ? 'primary' : 'outline'}
                icon={Power}
                loading={updatingAvailability}
                onClick={toggleAvailability}
                aria-pressed={Boolean(user?.isAvailable)}
              >
                {user?.isAvailable ? 'Online' : 'Go online'}
              </Button>
            </div>
          </div>

          {error && <div className="alert alert-error">{error}</div>}

          <section className="volunteer-overview">
            <article className="volunteer-map-card">
              <div className="volunteer-map-icon">
                <MapPinned size={30} />
              </div>
              <div>
                <strong>Route preview</strong>
                <p>
                  Map pins and live routes appear when pickup, destination, and
                  volunteer coordinates are connected.
                </p>
              </div>
              <span className="volunteer-map-status">Not connected</span>
            </article>
            <article className="volunteer-stat-card">
              <PackageCheck size={24} />
              <span>Available deliveries</span>
              <strong>{opportunities.length}</strong>
            </article>
            <article className="volunteer-stat-card urgent">
              <Clock3 size={24} />
              <span>Urgent before 6 hours</span>
              <strong>{urgentCount}</strong>
            </article>
            <article className="volunteer-stat-card">
              <WalletCards size={24} />
              <span>Paid this week</span>
              <strong>{formatMoney(earnings?.earnings?.weekPaid)}</strong>
            </article>
          </section>

          {!user?.preferredVehicle && (
            <div className="volunteer-info-banner">
              Add your preferred vehicle before accepting deliveries.{' '}
              <Link to="/profile">Set up volunteer profile</Link>
            </div>
          )}
          {!user?.isAvailable && (
            <div className="volunteer-info-banner">
              You are offline. Switch to Online to accept delivery opportunities.
            </div>
          )}

          <section className="volunteer-section">
            <div className="volunteer-section-heading">
              <div>
                <h2>Available deliveries</h2>
                <p>Approved requests that have not yet been claimed.</p>
              </div>
              <Link to="/volunteer/find-deliveries" className="volunteer-text-link">
                Find deliveries <ArrowRight size={16} />
              </Link>
            </div>

            {opportunities.length === 0 ? (
              <div className="volunteer-empty-state">
                <PackageCheck size={28} />
                <h3>No deliveries available right now</h3>
                <p>New approved requests will appear here when they need a volunteer.</p>
              </div>
            ) : (
              <div className="volunteer-delivery-grid">
                {opportunities.slice(0, 3).map((item) => (
                  <article className="volunteer-delivery-card" key={item._id}>
                    <div className="volunteer-delivery-card-top">
                      <img
                        className="volunteer-food-image"
                        src={getFoodImageUrl(item.donation)}
                        alt=""
                        loading="lazy"
                      />
                      <span className="volunteer-urgency">
                        {formatDateTime(item.donation?.collectionDeadline)}
                      </span>
                    </div>
                    <h3>{item.donation?.foodName || 'Food delivery'}</h3>
                    <p className="volunteer-quantity">
                      {item.requestedQuantity} {item.donation?.unit || 'units'}
                    </p>
                    <div className="volunteer-route-info">
                      <div>
                        <MapPinned size={17} />
                        <span>
                          <strong>Pickup</strong>
                          {item.donation?.pickupAddress || 'Address not provided'}
                        </span>
                      </div>
                      <div>
                        <MapPinned size={17} />
                        <span>
                          <strong>Destination</strong>
                          {item.deliveryAddress || item.ngo?.address || 'Address not provided'}
                        </span>
                      </div>
                    </div>
                    <Link
                      to="/volunteer/find-deliveries"
                      className="btn btn-primary volunteer-accept-button"
                    >
                      View opportunity <ArrowRight size={15} />
                    </Link>
                  </article>
                ))}
              </div>
            )}
          </section>

          <section className="volunteer-section">
            <div className="volunteer-section-heading">
              <div>
                <h2>My active tasks</h2>
                <p>Track deliveries you have accepted.</p>
              </div>
              <Link to="/volunteer/my-tasks" className="volunteer-text-link">
                View all tasks <ArrowRight size={16} />
              </Link>
            </div>
            {tasks.filter((task) => task.status !== 'Delivered').length === 0 ? (
              <div className="volunteer-empty-state compact">
                <p>You do not have any active delivery tasks.</p>
              </div>
            ) : (
              <div className="volunteer-active-list">
                {tasks
                  .filter((task) => task.status !== 'Delivered')
                  .slice(0, 4)
                  .map((task) => (
                    <Link
                      className="volunteer-active-row"
                      to={`/volunteer/tasks/${task._id}`}
                      key={task._id}
                    >
                      <div>
                        <strong>{task.donation?.foodName || 'Food delivery'}</strong>
                        <span>
                          {task.donation?.pickupAddress || 'Pickup'} →{' '}
                          {task.deliveryAddress || 'Destination'}
                        </span>
                      </div>
                      <span className="volunteer-status-pill">{task.status}</span>
                    </Link>
                  ))}
              </div>
            )}
          </section>
        </>
      )}
    </Dashboard>
  );
}
