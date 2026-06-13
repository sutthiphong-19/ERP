import { createRouter, createWebHistory } from "vue-router";

import { useAuthStore } from "@/stores/auth";
import type { AppModulePermission } from "@/types/auth";

const router = createRouter({
  history: createWebHistory(),
  routes: [
    {
      path: "/login",
      name: "login",
      component: () => import("@/views/LoginView.vue"),
      meta: { guestOnly: true },
    },
    {
      path: "/",
      component: () => import("@/layouts/AppShell.vue"),
      meta: { requiresAuth: true },
      children: [
        {
          path: "",
          redirect: "/dashboard",
        },
        {
          path: "dashboard",
          name: "dashboard",
          component: () => import("@/views/DashboardView.vue"),
          meta: { module: "dashboard" },
        },
        {
          path: "employees",
          name: "employees",
          component: () => import("@/views/EmployeesView.vue"),
          meta: { module: "employees" },
        },
        {
          path: "products",
          name: "products",
          component: () => import("@/views/ProductsView.vue"),
          meta: { module: "products" },
        },
        {
          path: "inventory",
          name: "inventory",
          component: () => import("@/views/InventoryView.vue"),
          meta: { module: "inventory" },
        },
        {
          path: "customers",
          name: "customers",
          component: () => import("@/views/CustomersView.vue"),
          meta: { module: "customers" },
        },
        {
          path: "sales",
          name: "sales",
          component: () => import("@/views/SalesView.vue"),
          meta: { module: "sales" },
        },
        {
          path: "purchases",
          name: "purchases",
          component: () => import("@/views/PurchasesView.vue"),
          meta: { module: "purchases" },
        },
      ],
    },
  ],
});

router.beforeEach(async (to) => {
  const authStore = useAuthStore();

  if (!authStore.initialized) {
    await authStore.bootstrap();
  }

  if (to.meta.requiresAuth && !authStore.isAuthenticated) {
    return { name: "login" };
  }

  if (to.meta.guestOnly && authStore.isAuthenticated) {
    return { name: authStore.getDefaultRouteName() };
  }

  const moduleName = to.meta.module as string | undefined;

  if (!authStore.isAdmin && moduleName) {
    const allowedModules: AppModulePermission[] = ["products", "inventory", "customers"];

    if (!allowedModules.includes(moduleName as AppModulePermission)) {
      return { name: authStore.getDefaultRouteName() };
    }

    if (!authStore.canAccessModule(moduleName as AppModulePermission)) {
      return { name: authStore.getDefaultRouteName() };
    }
  }

  return true;
});

export default router;
