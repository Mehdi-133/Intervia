import api from './api.js';

export async function getSectorStatistics(token, period, signal) {
  const { data } = await api.get('/statistiques/secteurs', {
    params: period,
    signal,
    headers: { Authorization: `Bearer ${token}` },
  });

  return data.sectors;
}
