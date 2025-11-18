import { apiClient } from "./client";

export type ReportCategory =
  | "HATE_SPEECH"
  | "PROFANITY"
  | "SPAM"
  | "HARASSMENT"
  | "OTHER";

export interface ReportUserRequest {
  targetUserId: number;
  category: ReportCategory;
  reason?: string;
}

export const reportsApi = {
  report: async (data: ReportUserRequest): Promise<void> => {
    await apiClient.post("/api/v1/reports", data);
  },
};
