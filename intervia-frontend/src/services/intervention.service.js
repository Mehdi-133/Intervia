import api from './api.js';

export async function createIntervention(token, payload) {
  const { data } = await api.post('/interventions', payload, {
    headers: { Authorization: `Bearer ${token}` },
  });
  return data.intervention;
}
