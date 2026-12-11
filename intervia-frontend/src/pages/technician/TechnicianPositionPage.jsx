import { useMemo, useRef, useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { LocateFixed, MapPin } from 'lucide-react';
import SessionExpiredState from '../../components/auth/SessionExpiredState.jsx';
import LocationPicker from '../../components/map/LocationPicker.jsx';
import Button from '../../components/ui/Button.jsx';
import { useAuth } from '../../hooks/useAuth.js';
import { getTechnicianPosition, saveTechnicianPosition } from '../../services/technician.service.js';

const dateTime = new Intl.DateTimeFormat(undefined, { dateStyle: 'medium', timeStyle: 'short' });

export default function TechnicianPositionPage() {
  const { user, token, logout } = useAuth();
  const queryClient = useQueryClient();
  const queryKey = ['technician-position', user.id];
  const [draft, setDraft] = useState(null);
  const [focusPosition, setFocusPosition] = useState(null);
  const [locating, setLocating] = useState(false);
  const [locationMessage, setLocationMessage] = useState('');
  const locationRequest = useRef(0);

  const saved = useQuery({
    queryKey,
    queryFn: ({ signal }) => getTechnicianPosition(token, signal),
    retry: false,
  });
  const save = useMutation({
    mutationFn: (position) => saveTechnicianPosition(token, position),
    onSuccess: (position) => queryClient.setQueryData(queryKey, position),
  });

  const [lng, lat] = saved.data?.location?.coordinates ?? [];
  const savedPosition = useMemo(() => Number.isFinite(lat) && Number.isFinite(lng) ? { lat, lng } : null, [lat, lng]);
  const position = draft ?? savedPosition;
  const changed = draft && (draft.lat !== savedPosition?.lat || draft.lng !== savedPosition?.lng);
  const timestamp = saved.data?.positionUpdatedAt;
  const sessionExpired = [saved.error, save.error].some((error) => error?.response?.status === 401);

  function selectPosition(nextPosition) {
    locationRequest.current += 1;
    setLocating(false);
    setLocationMessage('');
    setDraft(nextPosition);
    save.reset();
  }

  function locate() {
    if (!navigator.geolocation) {
      setLocationMessage('Browser location is unavailable. Choose a point on the map.');
      return;
    }

    const requestId = ++locationRequest.current;
    setLocating(true);
    setLocationMessage('');
    navigator.geolocation.getCurrentPosition(
      ({ coords }) => {
        if (requestId !== locationRequest.current) return;
        const next = { lat: coords.latitude, lng: coords.longitude };
        selectPosition(next);
        setFocusPosition(next);
      },
      ({ code }) => {
        if (requestId !== locationRequest.current) return;
        setLocating(false);
        setLocationMessage(code === 1
          ? 'Location permission was denied. Choose a point on the map.'
          : 'Could not get your location. Choose a point on the map.');
      },
      { timeout: 10000 },
    );
  }

  return (
    <>
      {sessionExpired ? <SessionExpiredState onSignIn={logout} /> : (
        <>
          <div className="catalog-heading">
            <div><h1>My position</h1><p>Use your current location or place a pin on the map.</p></div>
          </div>
          <div className="catalog-grid catalog-grid--form">
            <section className="dashboard-card catalog-details" aria-labelledby="technician-position-heading">
              <div className="catalog-details__heading">
                <span className="icon-tile icon-tile--apricot"><MapPin size={20} aria-hidden="true" /></span>
                <h2 id="technician-position-heading">Last saved position</h2>
              </div>
              <div aria-live="polite">
                {timestamp && <time dateTime={timestamp}>{dateTime.format(new Date(timestamp))}</time>}
                {saved.isPending && <p className="catalog-footer-note">Loading saved position…</p>}
                {saved.isSuccess && !timestamp && <p className="catalog-footer-note">No position saved yet.</p>}
                {changed && <p className="catalog-footer-note">The new pin is ready to save.</p>}
              </div>
              {saved.isError && (
                <div className="catalog-notice" role="alert">
                  <span>Could not load your saved position.</span>
                  <Button variant="secondary" onClick={() => saved.refetch()}>Try again</Button>
                </div>
              )}
              <div className="technician-position__actions">
                <Button variant="secondary" onClick={locate} loading={locating} disabled={save.isPending}>
                  <LocateFixed size={17} aria-hidden="true" /> {locating ? 'Finding location…' : 'Use my location'}
                </Button>
                <Button onClick={() => save.mutate(draft)} disabled={!changed || locating || saved.isFetching} loading={save.isPending}>
                  {save.isPending ? 'Saving…' : 'Save position'}
                </Button>
              </div>
              {locationMessage && <p className="catalog-footer-note" role="status">{locationMessage}</p>}
              {save.isError && <p className="catalog-submit-error" role="alert">{save.error.response?.data?.message || 'Could not save your position.'}</p>}
              {save.isSuccess && !changed && <p className="catalog-notice catalog-notice--success" role="status">Position saved</p>}
            </section>
            <section className="dashboard-card sites-map-card" aria-labelledby="technician-map-heading">
              <h2 id="technician-map-heading">Choose your position</h2>
              <LocationPicker
                label="Technician position map"
                position={position}
                onSelect={selectPosition}
                focusPosition={focusPosition ?? savedPosition}
                locked={save.isPending}
                lockedHint="Saving position…"
              />
            </section>
          </div>
        </>
      )}
    </>
  );
}
