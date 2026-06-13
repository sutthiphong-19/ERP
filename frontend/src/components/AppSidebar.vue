<template>
  <aside class="app-surface flex h-full flex-col gap-4 p-4 sm:p-5">
    <div class="rounded-[26px] bg-ink-950 px-5 py-6 text-white">
      <p class="text-xs uppercase tracking-[0.3em] text-white/60">{{ t("shell.sidebarBadge") }}</p>
      <h1 class="hero-heading mt-3 text-2xl font-bold">{{ t("shell.sidebarTitle") }}</h1>
      <p class="mt-3 text-sm leading-6 text-white/70">{{ t("shell.sidebarDescription") }}</p>
    </div>

    <nav class="flex flex-1 flex-col gap-2">
      <RouterLink
        v-for="item in menuItems"
        :key="item.to"
        :to="item.to"
        class="flex items-center gap-3 rounded-2xl px-4 py-3 text-sm font-medium text-slate-600 transition hover:bg-brand-50 hover:text-brand-700"
        active-class="bg-brand-500 text-white shadow-lg shadow-brand-500/20 hover:bg-brand-500 hover:text-white"
        @click="$emit('navigate')"
      >
        <i :class="item.icon" class="text-base" />
        <span>{{ item.label }}</span>
      </RouterLink>
    </nav>

    <div class="rounded-[24px] border border-slate-100 bg-slate-50/85 p-4">
      <p class="info-kicker">{{ t("shell.workspaceLabel") }}</p>
      <p class="mt-3 text-lg font-semibold text-ink-950">{{ t("shell.workspaceTitle") }}</p>
      <p class="mt-2 text-sm leading-6 text-slate-500">{{ t("shell.workspaceDescription") }}</p>
      <div class="mt-4 rounded-2xl bg-white p-4 shadow-sm">
        <p class="text-sm font-semibold text-ink-950">{{ t("shell.quickStats") }}</p>
        <p class="mt-2 text-2xl font-bold text-brand-700">{{ t("shell.quickStatsValue") }}</p>
        <p class="mt-2 text-sm leading-6 text-slate-500">{{ t("shell.quickStatsHint") }}</p>
      </div>
    </div>
  </aside>
</template>

<script setup lang="ts">
import { computed } from "vue";
import { RouterLink } from "vue-router";

import { useI18n } from "@/i18n";
import { useAuthStore } from "@/stores/auth";

defineEmits<{
  (event: "navigate"): void;
}>();

const authStore = useAuthStore();
const { t } = useI18n();

const menuItems = computed(() => {
  const items = [
    { label: t("nav.dashboard"), to: "/dashboard", icon: "pi pi-chart-bar" },
    { label: t("nav.employees"), to: "/employees", icon: "pi pi-users" },
    { label: t("nav.products"), to: "/products", icon: "pi pi-box" },
    { label: t("nav.inventory"), to: "/inventory", icon: "pi pi-warehouse" },
    { label: t("nav.customers"), to: "/customers", icon: "pi pi-address-book" },
    { label: t("nav.sales"), to: "/sales", icon: "pi pi-shopping-cart" },
    { label: t("nav.purchases"), to: "/purchases", icon: "pi pi-receipt" },
  ];

  if (authStore.isAdmin) {
    return items;
  }

  return items.filter((item) => {
    if (item.to === "/products") {
      return authStore.canAccessModule("products");
    }

    if (item.to === "/inventory") {
      return authStore.canAccessModule("inventory");
    }

    if (item.to === "/customers") {
      return authStore.canAccessModule("customers");
    }

    return false;
  });
});
</script>
