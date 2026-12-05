import { getStatusBadgeClass } from '../utils/Statushealpers';

export default function StatusBadge({ status }) {
  return (
    <span className={`status-badge ${getStatusBadgeClass(status)}`}>
      {status}
    </span>
  );
}
