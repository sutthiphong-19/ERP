<template>
  <section class="app-surface overflow-hidden p-5 sm:p-6">
    <div class="absolute inset-y-0 right-0 hidden w-1/3 bg-gradient-to-l from-brand-100/40 to-transparent lg:block" />
    <div class="relative flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
      <div class="max-w-3xl">
        <p class="info-kicker">{{ eyebrow }}</p>
        <h3 class="hero-heading mt-3 text-3xl font-bold text-ink-950 sm:text-4xl">{{ title }}</h3>
        <p class="mt-3 max-w-2xl text-sm leading-7 text-slate-600 sm:text-[15px]">{{ description }}</p>
      </div>
      <div class="flex flex-wrap items-center gap-3">
        <slot name="action" />
      </div>
    </div>
  </section>
</template>

<script setup lang="ts">
defineProps<{
  eyebrow: string;
  title: string;
  description: string;
}>();
</script>
