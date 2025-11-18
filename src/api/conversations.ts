import { apiClient } from "./client";
import {
  Conversation,
  CreateConversationRequest,
  Message,
  SendMessageRequest,
} from "../types";

export const conversationsApi = {
  getAll: async (): Promise<Conversation[]> => {
    const response = await apiClient.get<Conversation[]>(
      "/api/v1/conversations"
    );
    return response.data;
  },

  create: async (data: CreateConversationRequest): Promise<Conversation> => {
    const response = await apiClient.post<Conversation>(
      "/api/v1/conversations",
      data
    );
    return response.data;
  },

  getMessages: async (conversationId: number): Promise<Message[]> => {
    const response = await apiClient.get<Message[]>(
      `/api/v1/conversations/${conversationId}/messages`
    );
    return response.data;
  },

  sendMessage: async (data: SendMessageRequest): Promise<Message> => {
    const response = await apiClient.post<Message>("/api/v1/messages", data);
    return response.data;
  },
};
