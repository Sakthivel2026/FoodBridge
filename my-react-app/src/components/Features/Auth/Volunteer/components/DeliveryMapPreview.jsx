import { MapPinned } from 'lucide-react';

export default function DeliveryMapPreview() {
  return (
    <div className="volunteer-route-preview" role="status">
      <MapPinned size={20} aria-hidden="true" />
      <div>
        <strong>Live route tracking is not connected</strong>
        <p>
          Pickup and destination addresses are available above. Coordinates and
          a live location provider are required to display a real route.
        </p>
      </div>
    </div>
  );
}
