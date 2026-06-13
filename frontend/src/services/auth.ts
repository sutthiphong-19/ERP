import { api } from "@/services/http";
import type { LoginPayload, SessionUser } from "@/types/auth";

interface LoginResponse {
  token: string;
  user: SessionUser;
}

interface MeResponse {
  user: SessionUser;
}

interface RegisterAdminPayload {
  username: string;
  password: string;
}

export const authApi = {
  async login(payload: LoginPayload) {
    const { data } = await api.post<LoginResponse>("/auth/login", payload);
    return data;
  },
  async registerAdmin(payload: RegisterAdminPayload) {
    const { data } = await api.post("/auth/register-admin", payload);
    return data;
  },
  async me(token?: string) {
    const { data } = await api.get<MeResponse>("/auth/me", {
      headers: token ? { Authorization: `Bearer ${token}` } : undefined,
    });
    return data;
  },
};
