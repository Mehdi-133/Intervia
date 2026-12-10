import api from './api.js';

export async function getActiveSectors(token, signal) {
  const { data } = await api.get('/secteurs', {
    signal,
    headers: { Authorization: `Bearer ${token}` },
  });
  return data.sectors.filter((sector) => sector.active);
}
