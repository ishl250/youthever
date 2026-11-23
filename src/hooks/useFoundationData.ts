import { useQuery } from '@tanstack/react-query';
import { adminApi, publicApi } from '../services/api';
import { useAuth } from '../app/authContext';

export function usePublicBootstrap() {
  return useQuery({
    queryKey: ['public-bootstrap'],
    queryFn: publicApi.getBootstrap,
    staleTime: 30_000,
  });
}

export function useAdminOverview() {
  const { adminToken } = useAuth();
  return useQuery({
    queryKey: ['admin-overview', adminToken],
    queryFn: () => adminApi.getOverview(adminToken!),
    enabled: Boolean(adminToken),
  });
}
