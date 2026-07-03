import { useQuery } from "@tanstack/react-query";
import apiClient from "../api/client";
import { StatsResponse } from "../types";

/**
 * React Query hook for GET /api/stats/:code.
 * Refetches every 30 seconds to show live click counts.
 */
export function useStats(code: string) {
  return useQuery<StatsResponse, Error>({
    queryKey: ["stats", code],
    queryFn: async () => {
      const { data } = await apiClient.get<StatsResponse>(
        `/api/stats/${code}`
      );
      return data;
    },
    enabled: Boolean(code),
    refetchInterval: 30_000,
    staleTime: 10_000,
  });
}
