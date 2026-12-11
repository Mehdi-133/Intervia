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
