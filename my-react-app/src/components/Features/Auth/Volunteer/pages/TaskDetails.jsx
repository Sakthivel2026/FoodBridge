import {
  AlertTriangle,
  ArrowLeft,
  Building2,
  CheckCircle2,
  PackageCheck,
  Phone,
  Truck,
  User,
} from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import Button from '../../../../common/Button';
import DonationStatus from '../../../../common/Food/DonationStatus';
import Dashboard from '../../../../common/Layouts/Dashboard';
import Loader from '../../../../common/Loader';
import StatusBadge from '../../../../common/StatusBadge';
import useAuth from '../../../../hooks/useAuth';
import { formatDateTime } from '../../../../utils/formatDate';
import {
  getValidNextVolunteerStatuses,
  isDeadlinePassed,
} from '../../../../utils/Statushealpers';
import VolunteerService from '../VolunteerService';
import DeliveryMapPreview from '../components/DeliveryMapPreview';

export default function TaskDetails() {
  const { id } = useParams();
  const { notify } = useAuth();
  const [task, setTask] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [updating, setUpdating] = useState(false);
  const [handoverConfirmed, setHandoverConfirmed] = useState(false);

  const loadTask = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const data = await VolunteerService.getTaskById(id);
      setTask(data.task);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    let active = true;
    VolunteerService.getTaskById(id)
      .then((data) => {
        if (active) setTask(data.task);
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
  }, [id]);

  const deadlinePassed = isDeadlinePassed(task?.donation?.collectionDeadline);
  const nextStatuses = getValidNextVolunteerStatuses(task?.status);

  const handleTransition = async (nextStatus) => {
    if (nextStatus === 'Collected' && deadlinePassed) {
      notify(
        'Collection is blocked because the collection deadline has passed.',
        'error'
      );
      return;
    }
    if (nextStatus === 'Delivered' && !handoverConfirmed) {
      notify(
        'Please confirm the NGO handover checkbox before marking Delivered.',
        'error'
      );
      return;
    }

    setUpdating(true);
    try {
      await VolunteerService.updateTaskStatus(task._id, {
        status: nextStatus,
        handoverConfirmed: nextStatus === 'Delivered' ? handoverConfirmed : false,
      });
      notify(`Task marked as ${nextStatus}`, 'success');
      await loadTask();
    } catch (err) {
      notify(err.message, 'error');
    } finally {
      setUpdating(false);
    }
  };

  return (
    <Dashboard title="Task Details">
      <div className="page-header">
        <div>
          <h1 className="page-title">Pickup & Delivery Task</h1>
          <p className="page-subtitle">
            Verify contacts, respect collection deadlines, and confirm NGO
            handover.
          </p>
        </div>
        <Link to="/volunteer/my-tasks" className="btn btn-outline">
          <ArrowLeft size={16} /> Back to My Tasks
        </Link>
      </div>

      {error && <div className="alert alert-error">{error}</div>}

      {loading ? (
        <Loader label="Loading task details..." />
      ) : (
        task && (
          <div className="dashboard-two-col">
            <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
              <div className="card">
                <div className="card-header">
                  <div>
                    <h3 className="card-title">
                      {task.donation?.foodName || 'Food Donation'}
                    </h3>
                    <span
                      style={{
                        fontSize: '0.84rem',
                        color: 'var(--text-secondary)',
                      }}
                    >
                      {task.requestedQuantity}{' '}
                      {task.donation?.unit || 'units'} ·{' '}
                      {task.donation?.category}
                    </span>
                  </div>
                  <StatusBadge status={task.status} />
                </div>

                {deadlinePassed &&
                  ['Approved', 'Assigned'].includes(task.status) && (
                    <div className="alert alert-error">
                      <AlertTriangle size={18} style={{ flexShrink: 0 }} />
                      <div>
                        <strong>Deadline Passed:</strong> Food collection is
                        disabled after{' '}
                        {formatDateTime(task.donation?.collectionDeadline)} for
                        food safety compliance.
                      </div>
                    </div>
                  )}

                <div className="form-grid-2" style={{ gap: '16px' }}>
                  <div
                    style={{
                      padding: '14px',
                      background: 'var(--bg)',
                      borderRadius: '10px',
                    }}
                  >
                    <div className="stat-label">Pickup From (Donor)</div>
                    <div
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: '6px',
                        fontWeight: 600,
                        marginTop: '6px',
                      }}
                    >
                      <User size={15} color="#15803d" />
                      {task.donor?.fullName}
                    </div>
                    <div
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: '6px',
                        fontSize: '0.86rem',
                        color: 'var(--text-secondary)',
                        marginTop: '4px',
                      }}
                    >
                      <Phone size={14} /> {task.donor?.phone}
                    </div>
                    <div
                      style={{
                        fontSize: '0.86rem',
                        marginTop: '6px',
                        fontWeight: 500,
                      }}
                    >
                      {task.donation?.pickupAddress}
                    </div>
                  </div>

                  <div
                    style={{
                      padding: '14px',
                      background: 'var(--bg)',
                      borderRadius: '10px',
                    }}
                  >
                    <div className="stat-label">Deliver To (NGO)</div>
                    <div
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: '6px',
                        fontWeight: 600,
                        marginTop: '6px',
                      }}
                    >
                      <Building2 size={15} color="#0284c7" />
                      {task.ngo?.organizationName || task.ngo?.fullName}
                    </div>
                    <div
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: '6px',
                        fontSize: '0.86rem',
                        color: 'var(--text-secondary)',
                        marginTop: '4px',
                      }}
                    >
                      <Phone size={14} /> {task.ngo?.phone}
                    </div>
                    <div
                      style={{
                        fontSize: '0.86rem',
                        marginTop: '6px',
                        fontWeight: 500,
                      }}
                    >
                      {task.deliveryAddress}
                    </div>
                  </div>
                </div>

                <DeliveryMapPreview />
                <div className="volunteer-payment-note">
                  Vehicle: {task.volunteerVehicle || 'Not recorded'} · Estimated
                  payout:{' '}
                  {task.estimatedPayout == null
                    ? 'Not configured'
                    : `₹${Number(task.estimatedPayout).toLocaleString('en-IN')}`}
                  {task.confirmedPayout != null &&
                    ` · Confirmed: ₹${Number(task.confirmedPayout).toLocaleString('en-IN')}`}
                </div>

                <div
                  style={{
                    marginTop: '14px',
                    padding: '12px',
                    borderRadius: '8px',
                    background: '#fef3c7',
                    color: '#92400e',
                    fontSize: '0.88rem',
                    fontWeight: 600,
                  }}
                >
                  Collection Deadline:{' '}
                  {formatDateTime(task.donation?.collectionDeadline)}
                </div>

                {/* Action Panel */}
                <div
                  style={{
                    marginTop: '18px',
                    paddingTop: '16px',
                    borderTop: '1px solid var(--border)',
                  }}
                >
                  {nextStatuses.includes('Assigned') && (
                    <Button
                      icon={Truck}
                      loading={updating}
                      onClick={() => handleTransition('Assigned')}
                    >
                      Accept Assigned Task
                    </Button>
                  )}

                  {nextStatuses.includes('Collected') && (
                    <Button
                      icon={PackageCheck}
                      loading={updating}
                      disabled={deadlinePassed}
                      onClick={() => handleTransition('Collected')}
                    >
                      Mark as Collected
                    </Button>
                  )}

                  {nextStatuses.includes('In Transit') && (
                    <Button
                      icon={Truck}
                      loading={updating}
                      onClick={() => handleTransition('In Transit')}
                    >
                      Mark as In Transit
                    </Button>
                  )}

                  {nextStatuses.includes('Delivered') && (
                    <div
                      style={{
                        display: 'flex',
                        flexDirection: 'column',
                        gap: '12px',
                      }}
                    >
                      <label
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          gap: '10px',
                          padding: '12px',
                          borderRadius: '8px',
                          border: '1px solid var(--border)',
                          background: 'var(--bg)',
                          cursor: 'pointer',
                          fontSize: '0.9rem',
                        }}
                      >
                        <input
                          type="checkbox"
                          checked={handoverConfirmed}
                          onChange={(e) =>
                            setHandoverConfirmed(e.target.checked)
                          }
                        />
                        <span>
                          <strong>Confirm Handover:</strong> NGO representative
                          received all items in safe condition.
                        </span>
                      </label>

                      <Button
                        icon={CheckCircle2}
                        loading={updating}
                        disabled={!handoverConfirmed}
                        onClick={() => handleTransition('Delivered')}
                      >
                        Mark as Delivered & Confirm Handover
                      </Button>
                    </div>
                  )}

                  {task.status === 'Delivered' && (
                    <div
                      className="alert alert-success"
                      style={{ marginBottom: 0 }}
                    >
                      <CheckCircle2 size={18} />
                      <span>
                        Delivery completed and handover confirmed on{' '}
                        {formatDateTime(task.deliveredAt)}.
                      </span>
                    </div>
                  )}
                </div>
              </div>
            </div>

            <DonationStatus
              title="Task Timeline"
              statusHistory={task.statusHistory}
              currentStatus={task.status}
            />
          </div>
        )
      )}
    </Dashboard>
  );
}
