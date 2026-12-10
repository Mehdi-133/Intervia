import api from './api.js';

export async function getSites(token, signal) {
  const { data } = await api.get('/sites', {
    signal,
    headers: { Authorization: `Bearer ${token}` },
  });
  return data.sites;
}

export async function createSite(token, payload) {
  const { data } = await api.post('/sites', payload, {
    headers: { Authorization: `Bearer ${token}` },
  });
  return data.site;
}
