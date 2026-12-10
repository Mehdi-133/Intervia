import { divIcon } from 'leaflet';
import { Check, LocateFixed } from 'lucide-react';
import { Marker, useMapEvents } from 'react-leaflet';
import MapView from './MapView.jsx';

const positionIcon = divIcon({ className: 'catalog-position-pin', iconSize: [32, 32], iconAnchor: [16, 36] });

function PositionPicker({ position, onSelect, locked }) {
  const map = useMapEvents({ click: (event) => { if (!locked) onSelect(event.latlng); } });

  return (
    <>
      {!locked && <button type="button" className="catalog-map__recenter" aria-label="Use map center as site position"
        title="Use map center" onClick={() => onSelect(map.getCenter())}>
        <LocateFixed size={17} aria-hidden="true" />
      </button>}
      {position && (
        <Marker position={position} icon={positionIcon} alt="Selected site position" draggable={!locked}
          eventHandlers={{ dragend: (event) => onSelect(event.target.getLatLng()) }} />
      )}
    </>
  );
}

export default function LocationPicker({ label, position, onSelect, locked = false, center }) {
  return (
    <MapView label={label} center={center} overlay={(
      <>
        <div className="catalog-map__tip">{locked ? 'Location is locked after the first report.' : 'Click the map or drag the pin.'}</div>
        {position && (
          <div className="catalog-map__caption catalog-map__caption--position" role="status">
            <Check size={19} aria-hidden="true" />
            <div>
              <strong>Position selected.</strong>
              <span>{position.lat.toFixed(5)}, {position.lng.toFixed(5)}</span>
            </div>
          </div>
        )}
      </>
    )}>
      <PositionPicker position={position} onSelect={onSelect} locked={locked} />
    </MapView>
  );
}
