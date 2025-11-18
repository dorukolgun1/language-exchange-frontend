import { apiClient } from "./client";
import { Match, LikeRequest, PassRequest } from "../types";

export const matchesApi = {
  getMatches: async (): Promise<Match[]> => {
    const response = await apiClient.get<Match[]>("/api/v1/matches");
    const matches = response.data || [];

    const truncatedMatches = matches.map((m) => ({
      ...m,
      otherProfilePhotoUrl: m.otherProfilePhotoUrl
        ? m.otherProfilePhotoUrl.length > 50
          ? m.otherProfilePhotoUrl.substring(0, 50) +
            `... (${m.otherProfilePhotoUrl.length} chars)`
          : m.otherProfilePhotoUrl
        : null,
    }));
    console.log(
      "Raw matches API response:",
      JSON.stringify(truncatedMatches, null, 2)
    );

    return matches.filter(
      (match) =>
        typeof match.matchId === "number" &&
        match.matchId > 0 &&
        match.matchedAt &&
        match.matchedAt !== ""
    );
  },

  like: async (data: LikeRequest): Promise<Match | null> => {
    const response = await apiClient.post<Match>("/api/v1/matches/like", data);
    const match = response.data;

    if (!match || !("matchId" in match) || !("matchedAt" in match)) {
      return null;
    }

    if (
      typeof match.matchId === "number" &&
      match.matchId > 0 &&
      match.matchedAt &&
      match.matchedAt !== ""
    ) {
      return match;
    }

    return null;
  },

  pass: async (data: PassRequest): Promise<void> => {
    await apiClient.post("/api/v1/matches/pass", data);
  },

  unmatch: async (data: LikeRequest): Promise<void> => {
    await apiClient.delete("/api/v1/matches", { data });
  },
};
