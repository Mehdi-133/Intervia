import { useQuery } from '@tanstack/react-query';
import { getSites } from '../services/site.service.js';

export function sitesQueryKey(clientId) {
  return ['sites', clientId];
}

export function useSitesQuery(clientId, token) {
  return useQuery({
    queryKey: sitesQueryKey(clientId),
    queryFn: ({ signal }) => getSites(token, signal),
    enabled: Boolean(token),
    retry: false,
  });
}
