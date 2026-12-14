import { ArrowLeft, MapPin, Phone, Truck, User } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import DonationStatus from '../../../../common/Food/DonationStatus';
import Dashboard from '../../../../common/Layouts/Dashboard';
import Loader from '../../../../common/Loader';
import StatusBadge from '../../../../common/StatusBadge';
import { formatDateTime } from '../../../../utils/formatDate';
import {
  formatCurrency,
  getFoodImageUrl,
} from '../../../../utils/Statushealpers';
import ngoService from '../ngoService';

export default function RequestDetails() {
  const { id } = useParams();
  const [request, setRequest] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    ngoService
      .getRequestById(id)
      .then((data) => {
        if (active) setRequest(data.request);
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

  return (
    <Dashboard title="Request Details">
      <div className="page-header">
        <div>
          <h1 className="page-title">Request Tracking & History</h1>
          <p className="page-subtitle">
            Full request summary, volunteer assignment, and live delivery
            timeline.
          </p>
        </div>
        <Link to="/ngo/my-requests" className="btn btn-outline">
          <ArrowLeft size={16} /> Back to My Requests
        </Link>
      </div>

      {error && <div className="alert alert-error">{error}</div>}

      {loading ? (
        <Loader label="Loading request details..." />
      ) : (
        request && (
          <div className="dashboard-two-col">
            <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
              <div className="card">
                <div className="card-header">
                  <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                    <img
                      src={getFoodImageUrl(request.donation)}
                      alt={request.donation?.foodName || 'Food'}
                      style={{
                        width: '56px',
                        height: '56px',
                        borderRadius: '12px',
                        objectFit: 'cover',
                        flexShrink: 0,
                      }}
                    />
                    <div>
                      <h3 className="card-title">
                        {request.donation?.foodName || 'Food Donation'}
                      </h3>
                      <span
                        style={{
                          fontSize: '0.82rem',
                          color: 'var(--text-secondary)',
                        }}
                      >
                        {request.donation?.category}
                      </span>
                    </div>
                  </div>
                  <StatusBadge
                    status={
                      request.status === 'Delivered'
                        ? 'Completed'
                        : request.status
                    }
                  />
                </div>

                <div className="form-grid-2" style={{ gap: '12px' }}>
                  <div>
                    <div className="stat-label">Requested Quantity</div>
                    <div style={{ fontWeight: 600 }}>
                      {request.requestedQuantity}{' '}
                      {request.donation?.unit || 'units'}
                    </div>
                  </div>
                  <div>
                    <div className="stat-label">Total Cost</div>
                    <div
                      style={{
                        fontWeight: 700,
                        color:
                          request.totalAmount > 0 ? '#c2410c' : '#15803d',
                      }}
                    >
                      {request.totalAmount > 0
                        ? formatCurrency(request.totalAmount)
                        : 'FREE'}
                    </div>
                  </div>
                  <div>
                    <div className="stat-label">Collection Deadline</div>
                    <div style={{ fontWeight: 600 }}>
                      {formatDateTime(request.donation?.collectionDeadline)}
                    </div>
                  </div>
                  <div>
                    <div className="stat-label">Pickup Address</div>
                    <div style={{ fontSize: '0.9rem' }}>
                      {request.donation?.pickupAddress}
                    </div>
                  </div>
                  <div>
                    <div className="stat-label">Delivery Address</div>
                    <div style={{ fontSize: '0.9rem' }}>
                      {request.deliveryAddress}
                    </div>
                  </div>
                </div>

                <div
                  style={{
                    marginTop: '14px',
                    paddingTop: '14px',
                    borderTop: '1px solid var(--border)',
                    fontSize: '0.9rem',
                  }}
                >
                  <div>
                    <strong>Collection Plan:</strong>{' '}
                    {request.expectedCollectionDetails}
                  </div>
                  {request.message && (
                    <div style={{ marginTop: '6px' }}>
                      <strong>Message:</strong> {request.message}
                    </div>
                  )}
                  {request.rejectionReason && (
                    <div
                      className="alert alert-error"
                      style={{ marginTop: '10px', marginBottom: 0 }}
                    >
                      <strong>Rejection Reason:</strong>{' '}
                      {request.rejectionReason}
                    </div>
                  )}
                </div>
              </div>

              <div className="card">
                <div className="card-header">
                  <h3 className="card-title">Donor & Volunteer Contacts</h3>
                </div>
                <div className="form-grid-2">
                  <div>
                    <div className="stat-label">Donor</div>
                    <div
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: '6px',
                        fontWeight: 600,
                        marginTop: '4px',
                      }}
                    >
                      <User size={15} color="#15803d" />
                      {request.donor?.fullName}
                    </div>
                    <div
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: '6px',
                        fontSize: '0.85rem',
                        color: 'var(--text-secondary)',
                        marginTop: '4px',
                      }}
                    >
                      <Phone size={14} /> {request.donor?.phone}
                    </div>
                    <div
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: '6px',
                        fontSize: '0.85rem',
                        color: 'var(--text-secondary)',
                        marginTop: '4px',
                      }}
                    >
                      <MapPin size={14} /> {request.donor?.address}
                    </div>
                  </div>

                  <div>
                    <div className="stat-label">Assigned Volunteer</div>
                    {request.volunteer ? (
                      <>
                        <div
                          style={{
                            display: 'flex',
                            alignItems: 'center',
                            gap: '6px',
                            fontWeight: 600,
                            marginTop: '4px',
                          }}
                        >
                          <Truck size={15} color="#15803d" />
                          {request.volunteer.fullName}
                        </div>
                        <div
                          style={{
                            display: 'flex',
                            alignItems: 'center',
                            gap: '6px',
                            fontSize: '0.85rem',
                            color: 'var(--text-secondary)',
                            marginTop: '4px',
                          }}
                        >
                          <Phone size={14} /> {request.volunteer.phone}
                        </div>
                      </>
                    ) : (
                      <p
                        style={{
                          fontSize: '0.88rem',
                          color: 'var(--text-secondary)',
                          marginTop: '6px',
                        }}
                      >
                        Awaiting volunteer assignment.
                      </p>
                    )}
                  </div>
                </div>
              </div>
            </div>

            <DonationStatus
              title="Request Status History"
              statusHistory={request.statusHistory}
              currentStatus={request.status}
            />
          </div>
        )
      )}
    </Dashboard>
  );
}
