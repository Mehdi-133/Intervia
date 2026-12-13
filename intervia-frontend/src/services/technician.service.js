import api from './api.js';

const positionPath = '/techniciens/me/position';

export async function getTechnicianPosition(token, signal) {
  const { data } = await api.get(positionPath, {
    signal,
    headers: { Authorization: `Bearer ${token}` },
  });
  return data;
}

export async function saveTechnicianPosition(token, { lat, lng }) {
  const { data } = await api.patch(positionPath, {
    location: { type: 'Point', coordinates: [lng, lat] },
  }, {
    headers: { Authorization: `Bearer ${token}` },
  });
  return data;
}

const availabilityPath = '/techniciens/me/disponibilite';

export async function getTechnicianAvailability(token, signal) {
  const { data } = await api.get(availabilityPath, {
    signal,
    headers: { Authorization: `Bearer ${token}` },
  });
  return data.availability;
}

export async function saveTechnicianAvailability(token, availability) {
  const { data } = await api.patch(availabilityPath, { availability }, {
    headers: { Authorization: `Bearer ${token}` },
  });
  return data.availability;
}

export async function getNearbyReports(token, radiusKm, signal) {
  const { data } = await api.get('/interventions/proches', {
    params: { radiusKm },
    signal,
    headers: { Authorization: `Bearer ${token}` },
  });
  return data.interventions;
}

export async function claimNearbyReport(token, id, radiusKm) {
  const { data } = await api.patch(`/interventions/${encodeURIComponent(id)}/prise-en-charge`, { radiusKm }, {
    headers: { Authorization: `Bearer ${token}` },
  });
  return data.intervention;
}

export async function updateMissionStatus(token, id, status) {
  const { data } = await api.patch(`/interventions/${encodeURIComponent(id)}/statut`, { status }, {
    headers: { Authorization: `Bearer ${token}` },
  });
  return data.intervention;
}
