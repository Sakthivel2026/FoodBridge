import { ArrowLeft, Building2, Phone, Truck } from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import Button from '../../../../common/Button';
import DonationStatus from '../../../../common/Food/DonationStatus';
import FoodDetails from '../../../../common/Food/FoodDetails';
import Dashboard from '../../../../common/Layouts/Dashboard';
import Loader from '../../../../common/Loader';
import StatusBadge from '../../../../common/StatusBadge';
import useAuth from '../../../../hooks/useAuth';
import DonorService from '../DonorService';

export default function DonationDetails() {
  const { id } = useParams();
  const { notify } = useAuth();
  const [donation, setDonation] = useState(null);
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [actingId, setActingId] = useState(null);

  const loadDetails = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const data = await DonorService.getDonationById(id);
      setDonation(data.donation);
      setRequests(data.requests || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    let active = true;
    DonorService.getDonationById(id)
      .then((data) => {
        if (active) {
          setDonation(data.donation);
          setRequests(data.requests || []);
        }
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

  const handleDecision = async (reqId, decision) => {
    setActingId(reqId);
    try {
      await DonorService.decideRequest(reqId, decision);
      notify(`Request ${decision.toLowerCase()}`, 'success');
      await loadDetails();
    } catch (err) {
      notify(err.message, 'error');
    } finally {
      setActingId(null);
    }
  };

  return (
    <Dashboard title="Donation Details">
      <div className="page-header">
        <div>
          <h1 className="page-title">Donation Overview</h1>
          <p className="page-subtitle">
            Complete food safety details, NGO requests, volunteer dispatch, and
            status history.
          </p>
        </div>
        <Link to="/donor/my-donations" className="btn btn-outline">
          <ArrowLeft size={16} /> Back to My Donations
        </Link>
      </div>

      {error && <div className="alert alert-error">{error}</div>}

      {loading ? (
        <Loader label="Loading donation details..." />
      ) : (
        donation && (
          <div className="dashboard-two-col">
            <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
              <FoodDetails donation={donation} />

              {/* NGO Requests */}
              <div className="card">
                <div className="card-header">
                  <h3 className="card-title">NGO Requests</h3>
                  <span
                    style={{
                      fontSize: '0.84rem',
                      color: 'var(--text-secondary)',
                    }}
                  >
                    {requests.length} total
                  </span>
                </div>

                {requests.length === 0 ? (
                  <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
                    No NGOs have requested this donation yet.
                  </p>
                ) : (
                  <div
                    style={{
                      display: 'flex',
                      flexDirection: 'column',
                      gap: '12px',
                    }}
                  >
                    {requests.map((r) => (
                      <div
                        key={r._id}
                        style={{
                          padding: '14px',
                          borderRadius: '10px',
                          border: '1px solid var(--border)',
                        }}
                      >
                        <div
                          style={{
                            display: 'flex',
                            justifyContent: 'space-between',
                            alignItems: 'center',
                            gap: '8px',
                          }}
                        >
                          <div
                            style={{
                              display: 'flex',
                              alignItems: 'center',
                              gap: '8px',
                              fontWeight: 600,
                            }}
                          >
                            <Building2 size={16} color="#15803d" />
                            <span>
                              {r.ngo?.organizationName || r.ngo?.fullName}
                            </span>
                          </div>
                          <StatusBadge status={r.status} />
                        </div>

                        <p
                          style={{
                            fontSize: '0.86rem',
                            color: 'var(--text-secondary)',
                            marginTop: '6px',
                          }}
                        >
                          Requested: <strong>{r.requestedQuantity}</strong>{' '}
                          {donation.unit} · Collection:{' '}
                          {r.expectedCollectionDetails}
                        </p>
                        {r.message && (
                          <p
                            style={{
                              fontSize: '0.84rem',
                              marginTop: '4px',
                              fontStyle: 'italic',
                            }}
                          >
                            &ldquo;{r.message}&rdquo;
                          </p>
                        )}

                        {r.status === 'Pending' && (
                          <div
                            style={{
                              display: 'flex',
                              gap: '8px',
                              marginTop: '10px',
                            }}
                          >
                            <Button
                              size="sm"
                              loading={actingId === r._id}
                              onClick={() => handleDecision(r._id, 'Approved')}
                            >
                              Approve Request
                            </Button>
                            <Button
                              size="sm"
                              variant="outline"
                              loading={actingId === r._id}
                              onClick={() => handleDecision(r._id, 'Rejected')}
                            >
                              Reject
                            </Button>
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
              {/* Assigned Volunteer */}
              <div className="card">
                <div className="card-header">
                  <h3 className="card-title">Assigned Volunteer</h3>
                </div>
                {donation.assignedVolunteer ? (
                  <div
                    style={{
                      display: 'flex',
                      flexDirection: 'column',
                      gap: '8px',
                      fontSize: '0.9rem',
                    }}
                  >
                    <div
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: '8px',
                        fontWeight: 600,
                      }}
                    >
                      <Truck size={17} color="#15803d" />
                      <span>{donation.assignedVolunteer.fullName}</span>
                    </div>
                    <div
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: '8px',
                        color: 'var(--text-secondary)',
                      }}
                    >
                      <Phone size={15} />
                      <span>{donation.assignedVolunteer.phone}</span>
                    </div>
                    <div style={{ color: 'var(--text-secondary)' }}>
                      {donation.assignedVolunteer.email}
                    </div>
                  </div>
                ) : (
                  <p
                    style={{
                      fontSize: '0.88rem',
                      color: 'var(--text-secondary)',
                    }}
                  >
                    No volunteer assigned yet. Once an NGO request is approved,
                    an administrator will dispatch a volunteer.
                  </p>
                )}
              </div>

              <DonationStatus
                statusHistory={donation.statusHistory}
                currentStatus={donation.status}
              />
            </div>
          </div>
        )
      )}
    </Dashboard>
  );
}
