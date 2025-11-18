import { apiClient } from "./client";
import { LoginRequest, RegisterRequest, JwtResponse, User } from "../types";

export const authApi = {
  register: async (data: RegisterRequest): Promise<User> => {
    const response = await apiClient.post<User>("/api/v1/auth/register", data);
    return response.data;
  },

  login: async (data: LoginRequest): Promise<JwtResponse> => {
    const response = await apiClient.post<JwtResponse>(
      "/api/v1/auth/login",
      data
    );
    return response.data;
  },

  getMe: async (): Promise<User> => {
    const response = await apiClient.get<User>("/api/v1/auth/me");
    return response.data;
  },
};
