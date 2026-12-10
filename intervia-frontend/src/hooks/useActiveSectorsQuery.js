import { useQuery } from '@tanstack/react-query';
import { getActiveSectors } from '../services/sector.service.js';

export function useActiveSectorsQuery(token) {
  return useQuery({
    queryKey: ['sectors', 'active'],
    queryFn: ({ signal }) => getActiveSectors(token, signal),
    enabled: Boolean(token),
    retry: false,
  });
}
