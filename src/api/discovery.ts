import { apiClient } from "./client";
import { User, DiscoveryParams } from "../types";

export const discoveryApi = {
  getUsers: async (params?: DiscoveryParams): Promise<User[]> => {
    const response = await apiClient.get<User[]>("/api/v1/discovery", {
      params,
    });
    return response.data;
  },
};
