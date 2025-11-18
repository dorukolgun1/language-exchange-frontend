import { apiClient } from "./client";

export interface VideoCallTokenRequest {
  channelName: string;
  uid: number;
}

export interface VideoCallTokenResponse {
  token: string;
  channelName: string;
  uid: number;
}

export interface InitiateCallRequest {
  recipientId: number;
}

export interface InitiateCallResponse {
  channelName: string;
}

export const videocallApi = {
  getToken: async (
    request: VideoCallTokenRequest
  ): Promise<VideoCallTokenResponse> => {
    const { data } = await apiClient.post<VideoCallTokenResponse>(
      "/api/v1/videocall/token",
      request
    );
    return data;
  },

  initiateCall: async (
    request: InitiateCallRequest
  ): Promise<InitiateCallResponse> => {
    const { data } = await apiClient.post<InitiateCallResponse>(
      "/api/v1/videocall/initiate",
      request
    );
    return data;
  },
};

