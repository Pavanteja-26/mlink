import { useMutation, useQueryClient } from "@tanstack/react-query";
import apiClient from "../api/client";
import { ShortenRequest, ShortenResponse } from "../types";
import { addToHistory } from "./useHistory";

/**
 * React Query mutation for POST /api/shorten.
 * On success, automatically adds the result to localStorage history.
 */
export function useShorten() {
  const queryClient = useQueryClient();

  return useMutation<ShortenResponse, Error, ShortenRequest>({
    mutationFn: async (payload) => {
      const { data } = await apiClient.post<ShortenResponse>(
        "/api/shorten",
        payload
      );
      return data;
    },
    onSuccess: (data) => {
      // Add to session history
      addToHistory({
        id: data.id,
        code: data.code,
        longUrl: data.longUrl,
        shortUrl: data.shortUrl,
        customAlias: data.customAlias,
        createdAt: data.createdAt,
        expiresAt: data.expiresAt,
      });

      // Invalidate history query so the panel re-renders
      queryClient.invalidateQueries({ queryKey: ["history"] });
    },
  });
}
