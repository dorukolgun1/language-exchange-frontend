import { create } from "zustand";
import * as SecureStore from "expo-secure-store";
import { api } from "../api/client";

export type User = { id: number; email: string; name: string };

type AuthState = {
  user: User | null;
  token: string | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (name: string, email: string, password: string) => Promise<void>;
  me: () => Promise<void>;
  logout: () => Promise<void>;
  hydrate: () => Promise<void>;
};

export const useAuth = create<AuthState>((set, get) => ({
  user: null,
  token: null,
  loading: false,

  async hydrate() {
    const token = await SecureStore.getItemAsync("token");
    if (token) {
      api.defaults.headers.common.Authorization = `Bearer ${token}`;
      set({ token });
      await get().me();
    }
  },

  async login(email, password) {
    set({ loading: true });
    try {
      const { data } = await api.post<{ token: string }>("/api/v1/auth/login", {
        email,
        password,
      });
      const token = data?.token;
      await SecureStore.setItemAsync("token", token);
      api.defaults.headers.common.Authorization = `Bearer ${token}`;
      set({ token });
      await get().me();
    } finally {
      set({ loading: false });
    }
  },

  async register(name, email, password) {
    set({ loading: true });
    try {
      await api.post("/api/v1/auth/register", { name, email, password });
      await get().login(email, password);
    } finally {
      set({ loading: false });
    }
  },

  async me() {
    try {
      const { data } = await api.get<User>("/api/v1/auth/me");
      set({ user: data });
    } catch {
      set({ user: null, token: null });
    }
  },

  async logout() {
    await SecureStore.deleteItemAsync("token");
    delete api.defaults.headers.common.Authorization;
    set({ user: null, token: null });
  },
}));
