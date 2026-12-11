import { useEffect, useMemo } from 'react';
import { divIcon } from 'leaflet';
import { LocateFixed } from 'lucide-react';
import { Marker, useMap } from 'react-leaflet';
import MapView, { CASABLANCA_POSITION } from '../map/MapView.jsx';

function getMapPosition(site) {
  const [longitude, latitude] = site.location?.coordinates ?? [];
  if (!Number.isFinite(latitude) || !Number.isFinite(longitude)) return null;
  return [latitude, longitude];
}

const mapPadding = { paddingTopLeft: [28, 30], paddingBottomRight: [54, 86], animate: false };

function fitSites(map, markers) {
  if (markers.length) {
    map.fitBounds(markers.map(({ position }) => position), { ...mapPadding, maxZoom: 15 });
  } else {
    map.setView(CASABLANCA_POSITION, 14, { animate: false });
  }
}

function MapFocus({ markers, focusedId, itemName }) {
  const map = useMap();

  useEffect(() => {
    fitSites(map, markers);
  }, [map, markers]);

  useEffect(() => {
    const marker = markers.find(({ site }) => site._id === focusedId);
    if (marker) map.panInside(marker.position, mapPadding);
  }, [map, markers, focusedId]);

  return (
    <button type="button" className="catalog-map__recenter" aria-label={`Fit all ${itemName}s on the map`} onClick={() => fitSites(map, markers)}>
      <LocateFixed size={17} aria-hidden="true" />
    </button>
  );
}

export default function SitesMap({ sites, selectedSite, focusedId, sectorLabel, onSelect, itemName = 'site', title = 'Your sites on the map' }) {
  const markers = useMemo(() => sites.flatMap((site) => {
    const position = getMapPosition(site);
    return position ? [{ site, position }] : [];
  }), [sites]);

  return (
    <aside className="dashboard-card sites-map-card" aria-labelledby="sites-map-title">
      <h2 id="sites-map-title">{title}</h2>
      <MapView label={title} overlay={(
        <div className="catalog-map__caption">
          <strong>{selectedSite.name}</strong>
          <span>{sectorLabel || selectedSite.address}</span>
        </div>
      )}>
        <MapFocus markers={markers} focusedId={focusedId} itemName={itemName} />
        {markers.map(({ site, position }, index) => {
          const selected = selectedSite._id === site._id;
          return (
            <Marker
              key={site._id}
              position={position}
              alt={site.name}
              title={site.name}
              zIndexOffset={selected ? 1000 : 0}
              icon={divIcon({
                className: `catalog-marker${selected ? ' catalog-marker--selected' : ''}`,
                html: String(index + 1),
                iconSize: [30, 30],
              })}
              eventHandlers={{ click: () => onSelect(site._id) }}
            />
          );
        })}
      </MapView>
      <ul className="sites-map-legend" aria-label="Map marker legend">
        {markers.map(({ site }, index) => (
          <li key={site._id}>
            <button type="button" onClick={() => onSelect(site._id)} aria-pressed={selectedSite._id === site._id}>
              <span aria-hidden="true">{index + 1}</span>{site.name}
            </button>
          </li>
        ))}
      </ul>
      <p className="sites-map-hint">Select a {itemName} to highlight its position.</p>
    </aside>
  );
}
