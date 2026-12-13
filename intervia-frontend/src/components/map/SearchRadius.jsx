import { useEffect, useRef } from 'react';
import { Circle, CircleMarker, Tooltip, useMap } from 'react-leaflet';

export default function SearchRadius({ center, radiusKm }) {
  const map = useMap();
  const circle = useRef(null);

  useEffect(() => {
    if (radiusKm && circle.current) {
      map.fitBounds(circle.current.getBounds(), { padding: [24, 24], maxZoom: 17 });
    } else {
      map.setView(center, 14);
    }
  }, [center, map, radiusKm]);

  return (
    <>
      {radiusKm && (
        <Circle ref={circle} center={center} radius={radiusKm * 1000}
          pathOptions={{ color: '#24574e', fillOpacity: 0.13, weight: 2 }} />
      )}
      <CircleMarker center={center} radius={7} pathOptions={{ color: '#fff', fillColor: '#24574e', fillOpacity: 1 }}>
        <Tooltip>Your saved position</Tooltip>
      </CircleMarker>
    </>
  );
}
