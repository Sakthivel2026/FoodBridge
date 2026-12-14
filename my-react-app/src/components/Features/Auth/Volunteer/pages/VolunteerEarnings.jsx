import { CircleDollarSign, Clock3, PackageCheck, WalletCards } from 'lucide-react';
import { useEffect, useState } from 'react';
import Dashboard from '../../../../common/Layouts/Dashboard';
import Loader from '../../../../common/Loader';
import VolunteerService from '../VolunteerService';

const formatMoney = (amount) =>
  new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 2,
  }).format(Number(amount || 0));

export default function VolunteerEarnings() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    VolunteerService.getEarnings()
      .then((response) => {
        if (active) setData(response);
      })
      .catch((err) => {
        if (active) setError(err.message || 'Unable to load earnings');
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  return (
    <Dashboard title="Earnings">
      <div className="page-header">
        <div>
          <h1 className="page-title">Volunteer earnings</h1>
          <p className="page-subtitle">
            Earnings and payment statuses are shown only when confirmed by the
            platform.
          </p>
        </div>
      </div>
      {error && <div className="alert alert-error">{error}</div>}
      {loading ? (
        <Loader label="Loading your earnings..." />
      ) : (
        <>
          <section className="volunteer-earnings-stats">
            <article>
              <CircleDollarSign />
              <span>Total paid</span>
              <strong>{formatMoney(data?.earnings?.totalPaid)}</strong>
            </article>
            <article>
              <WalletCards />
              <span>Paid this week</span>
              <strong>{formatMoney(data?.earnings?.weekPaid)}</strong>
            </article>
            <article>
              <Clock3 />
              <span>Pending payment</span>
              <strong>{formatMoney(data?.earnings?.pending)}</strong>
            </article>
            <article>
              <PackageCheck />
              <span>Completed deliveries</span>
              <strong>{data?.completedDeliveries || 0}</strong>
            </article>
          </section>

          {data?.earnings?.unconfigured > 0 && (
            <div className="volunteer-info-banner">
              {data.earnings.unconfigured} completed delivery record(s) have no
              configured route distance or payout rates. No amount has been
              assumed or marked as paid.
            </div>
          )}

          <section className="card volunteer-payment-history">
            <h2 className="card-title">Payment history</h2>
            {!data?.payments?.length ? (
              <div className="volunteer-empty-state compact">
                <p>No completed deliveries have payment records yet.</p>
              </div>
            ) : (
              <div className="table-wrap">
                <table className="data-table">
                  <thead>
                    <tr>
                      <th>Delivery</th>
                      <th>Completed</th>
                      <th>Vehicle</th>
                      <th>Distance</th>
                      <th>Estimated</th>
                      <th>Confirmed payment</th>
                      <th>Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {data.payments.map((payment) => (
                      <tr key={payment.id}>
                        <td>{payment.foodName}</td>
                        <td>
                          {payment.deliveredAt
                            ? new Date(payment.deliveredAt).toLocaleDateString()
                            : '—'}
                        </td>
                        <td>{payment.vehicle || '—'}</td>
                        <td>
                          {payment.distanceKm != null &&
                          Number.isFinite(Number(payment.distanceKm))
                            ? `${payment.distanceKm} km`
                            : 'Not available'}
                        </td>
                        <td>
                          {payment.estimatedPayout == null
                            ? 'Not configured'
                            : formatMoney(payment.estimatedPayout)}
                        </td>
                        <td>
                          {payment.confirmedPayout == null
                            ? 'Not confirmed'
                            : formatMoney(payment.confirmedPayout)}
                        </td>
                        <td>{payment.status}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        </>
      )}
    </Dashboard>
  );
}
