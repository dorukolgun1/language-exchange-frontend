import React, { createContext, useState, useEffect, ReactNode } from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { authApi } from "../api/auth";
import { User, LoginRequest, RegisterRequest, JwtResponse } from "../types";
import { wsService } from "../api/ws";

interface AuthContextType {
  user: User | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  login: (data: LoginRequest) => Promise<void>;
  register: (data: RegisterRequest) => Promise<void>;
  logout: () => Promise<void>;
  refreshUser: () => Promise<void>;
}

export const AuthContext = createContext<AuthContextType | undefined>(
  undefined
);

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    checkAuth();
  }, []);

  useEffect(() => {
    if (user) {
      wsService.connect();
    } else {
      wsService.disconnect();
    }
  }, [user]);

  const checkAuth = async () => {
    try {
      const token = await AsyncStorage.getItem("accessToken");
      if (token) {
        const userData = await authApi.getMe();
        setUser(userData);
      }
    } catch {
      await AsyncStorage.multiRemove(["accessToken", "tokenType", "expiresAt"]);
    } finally {
      setIsLoading(false);
    }
  };

  const login = async (data: LoginRequest) => {
    try {
      const response: JwtResponse = await authApi.login(data);
      await AsyncStorage.multiSet([
        ["accessToken", response.accessToken],
        ["tokenType", response.tokenType],
        ["expiresAt", response.expiresAtEpochSeconds.toString()],
      ]);
      const userData = await authApi.getMe();
      setUser(userData);
      wsService.connect();
    } catch (error) {
      throw error;
    }
  };

  const register = async (data: RegisterRequest) => {
    try {
      await authApi.register(data);
      await login({ email: data.email, password: data.password });
    } catch (error) {
      throw error;
    }
  };

  const logout = async () => {
    await AsyncStorage.multiRemove(["accessToken", "tokenType", "expiresAt"]);
    setUser(null);
    wsService.disconnect();
  };

  const refreshUser = async () => {
    try {
      const userData = await authApi.getMe();
      setUser(userData);
    } catch {}
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        isLoading,
        isAuthenticated: !!user,
        login,
        register,
        logout,
        refreshUser,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};
