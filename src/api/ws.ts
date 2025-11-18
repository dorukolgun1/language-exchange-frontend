import AsyncStorage from "@react-native-async-storage/async-storage";
import Constants from "expo-constants";
import { Client, IMessage, StompSubscription } from "@stomp/stompjs";

const API_BASE_URL =
  Constants.expoConfig?.extra?.API_BASE_URL || "http://localhost:8080";

const WS_BASE_URL =
  Constants.expoConfig?.extra?.WS_BASE_URL ||
  API_BASE_URL.replace(/^http/, "ws");

const DEFAULT_WS_ENDPOINT = Constants.expoConfig?.extra?.WS_ENDPOINT || "/ws";
const APP_DEST_PREFIX = Constants.expoConfig?.extra?.WS_APP_PREFIX || "/app";

class WebSocketService {
  private client: Client | null = null;
  private isConnecting = false;

  get connected(): boolean {
    return !!this.client && this.client.connected === true;
  }

  async connect(): Promise<void> {
    if (this.connected || this.isConnecting) return;
    this.isConnecting = true;

    const token = (await AsyncStorage.getItem("accessToken")) || undefined;
    const brokerURL = `${WS_BASE_URL}${DEFAULT_WS_ENDPOINT}`;

    this.client = new Client({
      brokerURL,
      connectHeaders: token ? { Authorization: `Bearer ${token}` } : {},
      reconnectDelay: 3000,
      heartbeatIncoming: 10000,
      heartbeatOutgoing: 10000,
      webSocketFactory: () => new WebSocket(brokerURL),
      onConnect: () => {
        this.isConnecting = false;
      },
      onStompError: () => {},
      onWebSocketClose: () => {
        this.isConnecting = false;
      },
      onWebSocketError: () => {
        this.isConnecting = false;
      },
    });

    this.client.activate();
  }

  disconnect(): void {
    if (!this.client) return;
    try {
      this.client.deactivate();
    } finally {
      this.client = null;
      this.isConnecting = false;
    }
  }

  subscribe(
    destination: string,
    onMessage: (msg: IMessage) => void
  ): StompSubscription | null {
    if (!this.client || !this.connected) return null;
    return this.client.subscribe(destination, onMessage);
  }

  send(destination: string, body?: object | string): void {
    if (!this.client || !this.connected) return;
    const payload =
      typeof body === "string" ? body : JSON.stringify(body ?? {});
    this.client.publish({ destination, body: payload });
  }

  appSend(path: string, body?: object | string): void {
    this.send(`${APP_DEST_PREFIX}${path}`, body);
  }
}

export const wsService = new WebSocketService();
