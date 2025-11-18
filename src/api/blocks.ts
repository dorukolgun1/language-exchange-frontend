import { apiClient } from "./client";

export const blocksApi = {
  block: async (targetUserId: number): Promise<void> => {
    await apiClient.post("/api/v1/blocks", { targetUserId });
  },

  unblock: async (targetUserId: number): Promise<void> => {
    await apiClient.delete("/api/v1/blocks", { data: { targetUserId } });
  },
};
