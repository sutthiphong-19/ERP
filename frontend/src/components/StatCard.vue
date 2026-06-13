<template>
  <article class="app-surface p-5">
    <div class="flex items-start justify-between gap-4">
      <div>
        <p class="text-sm font-medium text-slate-500">{{ label }}</p>
        <p class="mt-3 text-3xl font-semibold text-ink-950 sm:text-[2rem]">{{ value }}</p>
      </div>
      <div class="rounded-[20px] bg-gradient-to-br from-brand-100 to-white p-3 text-brand-700 shadow-inner">
        <i :class="icon" class="text-xl" />
      </div>
    </div>
    <p class="mt-4 text-sm leading-6 text-slate-500">{{ hint }}</p>
  </article>
</template>

<script setup lang="ts">
defineProps<{
  label: string;
  value: string;
  hint: string;
  icon: string;
}>();
</script>
