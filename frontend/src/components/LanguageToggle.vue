<template>
  <div class="inline-flex rounded-full border border-white/60 bg-white/70 p-1 shadow-soft backdrop-blur">
    <button
      v-for="item in locales"
      :key="item.value"
      type="button"
      class="rounded-full px-3 py-2 text-xs font-semibold transition sm:px-4"
      :class="
        locale === item.value
          ? 'bg-ink-950 text-white shadow-lg shadow-ink-950/20'
          : 'text-slate-500 hover:text-ink-950'
      "
      @click="setLocale(item.value)"
    >
      {{ item.label }}
    </button>
  </div>
</template>

<script setup lang="ts">
import { computed } from "vue";

import { useI18n } from "@/i18n";
import type { Locale } from "@/i18n/messages";

const { locale, setLocale, t } = useI18n();

const locales = computed<{ value: Locale; label: string }[]>(() => [
  { value: "th", label: t("common.localeThai") },
  { value: "en", label: t("common.localeEnglish") },
]);
</script>
