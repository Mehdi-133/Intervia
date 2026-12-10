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

export async function getSite(token, siteId, signal) {
  const { data } = await api.get(`/sites/${encodeURIComponent(siteId)}`, {
    signal,
    headers: { Authorization: `Bearer ${token}` },
  });
  return data.site;
}

export async function updateSite(token, siteId, changes) {
  const { data } = await api.patch(`/sites/${encodeURIComponent(siteId)}`, changes, {
    headers: { Authorization: `Bearer ${token}` },
  });
  return data.site;
}
