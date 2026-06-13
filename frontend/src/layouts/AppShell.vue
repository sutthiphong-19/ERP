<template>
  <div class="relative min-h-screen overflow-hidden">
    <div class="floating-orb floating-orb-a" />
    <div class="floating-orb floating-orb-b" />

    <div class="app-shell-grid">
      <div
        v-if="sidebarOpen"
        class="fixed inset-0 z-30 bg-slate-950/40 backdrop-blur-sm lg:hidden"
        @click="sidebarOpen = false"
      />

      <div
        class="fixed inset-y-4 left-4 z-40 w-[min(86vw,320px)] transition duration-300 lg:static lg:w-auto"
        :class="sidebarOpen ? 'translate-x-0' : '-translate-x-[120%] lg:translate-x-0'"
      >
        <AppSidebar @navigate="sidebarOpen = false" />
      </div>

      <div class="space-y-5 lg:space-y-6">
        <AppHeader
          :title="pageCopy.title"
          :subtitle="pageCopy.subtitle"
          @toggle-sidebar="sidebarOpen = true"
        />
        <main>
          <RouterView />
        </main>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, ref } from "vue";
import { RouterView } from "vue-router";
import { useRoute } from "vue-router";

import AppHeader from "@/components/AppHeader.vue";
import AppSidebar from "@/components/AppSidebar.vue";
import { useI18n } from "@/i18n";

const route = useRoute();
const { t } = useI18n();
const sidebarOpen = ref(false);

const pageCopy = computed(() => {
  const key = route.name?.toString();

  const mapping: Record<string, { title: string; subtitle: string }> = {
    dashboard: {
      title: t("dashboard.title"),
      subtitle: t("dashboard.description"),
    },
    employees: {
      title: t("employees.title"),
      subtitle: t("employees.description"),
    },
    products: {
      title: t("products.title"),
      subtitle: t("products.description"),
    },
    inventory: {
      title: t("inventory.title"),
      subtitle: t("inventory.description"),
    },
    customers: {
      title: t("customers.title"),
      subtitle: t("customers.description"),
    },
    sales: {
      title: t("sales.title"),
      subtitle: t("sales.description"),
    },
  };

  return (
    (key ? mapping[key] : null) ?? {
      title: t("shell.headerTitle"),
      subtitle: t("shell.headerSubtitle"),
    }
  );
});
</script>
