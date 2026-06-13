import { computed, ref } from "vue";
import { defineStore } from "pinia";

import { authApi } from "@/services/auth";
import type { AppModulePermission, LoginPayload, SessionUser } from "@/types/auth";

const TOKEN_KEY = "erp-token";
const USER_KEY = "erp-user";

export const useAuthStore = defineStore("auth", () => {
  const token = ref<string | null>(localStorage.getItem(TOKEN_KEY));
  const user = ref<SessionUser | null>(
    localStorage.getItem(USER_KEY)
      ? JSON.parse(localStorage.getItem(USER_KEY) as string)
      : null
  );
  const initialized = ref(false);
  const loading = ref(false);
  const employeeDefaultModules: AppModulePermission[] = ["products", "inventory", "customers"];

  const isAuthenticated = computed(() => Boolean(token.value));
  const isAdmin = computed(() => user.value?.role === "ADMIN");
  const accessibleModules = computed<AppModulePermission[]>(() =>
    isAdmin.value ? employeeDefaultModules : user.value?.permissions ?? [],
  );

  function setSession(nextToken: string | null, nextUser: SessionUser | null) {
    token.value = nextToken;
    user.value = nextUser
      ? {
          ...nextUser,
          permissions: nextUser.role === "ADMIN" ? employeeDefaultModules : nextUser.permissions ?? [],
        }
      : null;

    if (nextToken) {
      localStorage.setItem(TOKEN_KEY, nextToken);
    } else {
      localStorage.removeItem(TOKEN_KEY);
    }

    if (nextUser) {
      localStorage.setItem(USER_KEY, JSON.stringify(nextUser));
    } else {
      localStorage.removeItem(USER_KEY);
    }
  }

  async function bootstrap() {
    if (!token.value) {
      initialized.value = true;
      return;
    }

    try {
      const response = await authApi.me(token.value);
      setSession(token.value, response.user);
    } catch {
      setSession(null, null);
    } finally {
      initialized.value = true;
    }
  }

  async function login(payload: LoginPayload) {
    loading.value = true;

    try {
      const response = await authApi.login(payload);
      setSession(response.token, response.user);
    } finally {
      loading.value = false;
    }
  }

  function logout() {
    setSession(null, null);
  }

  function canAccessModule(module: AppModulePermission) {
    return isAdmin.value || accessibleModules.value.includes(module);
  }

  function getDefaultRouteName() {
    if (isAdmin.value) {
      return "dashboard";
    }

    return accessibleModules.value[0] ?? "login";
  }

  return {
    initialized,
    loading,
    token,
    user,
    isAuthenticated,
    isAdmin,
    accessibleModules,
    bootstrap,
    login,
    logout,
    canAccessModule,
    getDefaultRouteName,
  };
});
