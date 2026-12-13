import { useQuery } from '@tanstack/react-query';
import { getIntervention, getInterventions } from '../services/intervention.service.js';

export const interventionQueryKey = (userId, id) => ['intervention', userId, id];
export const interventionsQueryKey = (clientId) => ['interventions', clientId];

export function useInterventionsQuery(clientId, token, filters) {
  return useQuery({
    queryKey: [...interventionsQueryKey(clientId), filters],
    queryFn: ({ signal }) => getInterventions(token, filters, signal),
    retry: false,
  });
}

export function useInterventionQuery(clientId, token, id) {
  return useQuery({
    queryKey: interventionQueryKey(clientId, id),
    queryFn: ({ signal }) => getIntervention(token, id, signal),
    retry: false,
  });
}
