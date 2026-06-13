<template>
  <header class="app-surface flex flex-col gap-5 p-5 sm:p-6">
    <div class="flex flex-col gap-4 xl:flex-row xl:items-start xl:justify-between">
      <div class="flex items-start gap-3">
        <Button
          icon="pi pi-bars"
          text
          rounded
          class="mt-1 lg:hidden"
          :aria-label="t('common.openMenu')"
          @click="$emit('toggle-sidebar')"
        />

        <div>
          <p class="text-sm font-medium text-slate-500">{{ t("common.welcomeBack") }}</p>
          <h2 class="hero-heading mt-2 text-2xl font-bold text-ink-950 sm:text-3xl">{{ title }}</h2>
          <p class="mt-2 max-w-2xl text-sm leading-6 text-slate-500">{{ subtitle }}</p>
        </div>
      </div>

      <div class="flex flex-wrap items-center gap-3">
        <LanguageToggle />
        <div class="metric-chip">
          <span class="text-slate-400">{{ t("common.todayFocus") }}</span>
          <span class="ml-2 text-slate-700">{{ todayLabel }}</span>
        </div>
      </div>
    </div>

    <div class="flex flex-col gap-3 rounded-[24px] border border-slate-100 bg-slate-50/80 p-4 sm:flex-row sm:items-center sm:justify-between">
      <div>
        <p class="text-sm font-semibold text-ink-950">{{ authStore.user?.username ?? "-" }}</p>
        <p class="mt-1 text-sm text-slate-500">{{ t(`auth.roles.${authStore.user?.role ?? "EMPLOYEE"}`) }}</p>
      </div>

      <div class="flex items-center gap-3">
        <div class="rounded-2xl bg-white px-4 py-3 text-right shadow-sm">
          <p class="text-xs uppercase tracking-[0.25em] text-brand-600">{{ t("common.role") }}</p>
          <p class="text-sm font-semibold text-brand-700">
            {{ t(`auth.roles.${authStore.user?.role ?? "EMPLOYEE"}`) }}
          </p>
        </div>

        <Button
          icon="pi pi-sign-out"
          :label="t('common.signOut')"
          severity="contrast"
          rounded
          @click="handleLogout"
        />
      </div>
    </div>
  </header>
</template>

<script setup lang="ts">
import { computed } from "vue";
import Button from "primevue/button";
import { useRouter } from "vue-router";

import LanguageToggle from "@/components/LanguageToggle.vue";
import { currentLocale, useI18n } from "@/i18n";
import { useAuthStore } from "@/stores/auth";

defineEmits<{
  (event: "toggle-sidebar"): void;
}>();

defineProps<{
  title: string;
  subtitle: string;
}>();

const authStore = useAuthStore();
const router = useRouter();
const { t } = useI18n();

const todayLabel = computed(() =>
  new Intl.DateTimeFormat(currentLocale.value === "th" ? "th-TH" : "en-US", {
    weekday: "long",
    day: "numeric",
    month: "short",
  }).format(new Date()),
);

function handleLogout() {
  authStore.logout();
  router.push("/login");
}
</script>
