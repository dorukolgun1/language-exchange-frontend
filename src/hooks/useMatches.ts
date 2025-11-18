import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { matchesApi } from "../api/matches";
import { LikeRequest, PassRequest } from "../types";

export const useMatches = () => {
  return useQuery({
    queryKey: ["matches"],
    queryFn: matchesApi.getMatches,
  });
};

export const useLike = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: LikeRequest) => matchesApi.like(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["matches"] });
      queryClient.invalidateQueries({ queryKey: ["discovery"] });
    },
  });
};

export const usePass = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: PassRequest) => matchesApi.pass(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["discovery"] });
    },
  });
};

export const useUnmatch = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: LikeRequest) => matchesApi.unmatch(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["matches"] });
      queryClient.invalidateQueries({ queryKey: ["discovery"] });
    },
  });
};
