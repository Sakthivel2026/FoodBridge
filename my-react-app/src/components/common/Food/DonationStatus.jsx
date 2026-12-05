import { CheckCircle2, Clock } from 'lucide-react';
import { formatDateTime } from '../../utils/formatDate';
import StatusBadge from '../StatusBadge';

export default function DonationStatus({
  statusHistory = [],
  currentStatus,
  title = 'Status Timeline',
}) {
  return (
    <div className="card">
      <div className="card-header">
        <h3 className="card-title">{title}</h3>
        {currentStatus && <StatusBadge status={currentStatus} />}
      </div>

      {statusHistory.length === 0 ? (
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
            color: 'var(--text-secondary)',
            fontSize: '0.9rem',
          }}
        >
          <Clock size={16} />
          <span>No status updates recorded yet.</span>
        </div>
      ) : (
        <div className="timeline-list">
          {statusHistory.map((item, idx) => (
            <div key={`${item.status}-${idx}`} className="timeline-item">
              <div className="timeline-dot" />
              <div style={{ flex: 1 }}>
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: '8px',
                    flexWrap: 'wrap',
                  }}
                >
                  <span style={{ fontWeight: 600, fontSize: '0.92rem' }}>
                    <CheckCircle2
                      size={14}
                      style={{
                        verticalAlign: '-2px',
                        marginRight: '6px',
                        color: 'var(--primary)',
                      }}
                    />
                    {item.status}
                  </span>
                  <span
                    style={{
                      fontSize: '0.78rem',
                      color: 'var(--text-secondary)',
                    }}
                  >
                    {formatDateTime(item.timestamp)}
                  </span>
                </div>
                {item.note && (
                  <p
                    style={{
                      fontSize: '0.85rem',
                      color: 'var(--text-secondary)',
                      marginTop: '3px',
                    }}
                  >
                    {item.note}
                  </p>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
