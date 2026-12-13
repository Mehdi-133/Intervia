import api from './api.js';

export async function createIntervention(token, payload) {
  const { data } = await api.post('/interventions', payload, {
    headers: { Authorization: `Bearer ${token}` },
  });
  return data.intervention;
}

export async function getInterventions(token, filters, signal) {
  const { data } = await api.get('/interventions', {
    params: filters,
    signal,
    headers: { Authorization: `Bearer ${token}` },
  });
  return data.interventions;
}

export async function getIntervention(token, id, signal) {
  const { data } = await api.get(`/interventions/${encodeURIComponent(id)}`, {
    signal,
    headers: { Authorization: `Bearer ${token}` },
  });
  return data.intervention;
}

export async function addInterventionNote(token, id, text) {
  const { data } = await api.post(`/interventions/${encodeURIComponent(id)}/notes`, { text }, {
    headers: { Authorization: `Bearer ${token}` },
  });
  return data.note;
}
