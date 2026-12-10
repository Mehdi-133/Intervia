import { MapContainer, TileLayer, ZoomControl } from 'react-leaflet';

export const CASABLANCA_POSITION = [33.5731, -7.5898];

export default function MapView({ label, children, overlay, center = CASABLANCA_POSITION }) {
  return (
    <div className="catalog-map" role="region" aria-label={label}>
      <MapContainer center={center} zoom={14} scrollWheelZoom={false} zoomControl={false}>
        <TileLayer
          attribution={'&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap contributors</a>'}
          url={import.meta.env.VITE_MAP_TILE_URL || 'https://tile.openstreetmap.org/{z}/{x}/{y}.png'}
        />
        <ZoomControl position="topright" />
        {children}
      </MapContainer>
      {overlay}
    </div>
  );
}
