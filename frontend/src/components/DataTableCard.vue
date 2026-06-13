<template>
  <section class="app-surface p-4 sm:p-5">
    <div class="mb-4 flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
      <div>
        <h4 class="text-lg font-semibold text-ink-950">{{ title }}</h4>
        <p class="text-sm leading-6 text-slate-500">{{ subtitle }}</p>
      </div>
      <div class="flex flex-wrap items-center gap-3">
        <slot name="toolbar" />
      </div>
    </div>

    <div v-if="loading" class="grid min-h-[420px] gap-3 rounded-[20px] border border-slate-100 bg-slate-50/70 p-4">
      <Skeleton v-for="index in 7" :key="index" height="3.5rem" border-radius="18px" />
    </div>

    <div
      v-else-if="errorMessage"
      class="flex min-h-[420px] flex-col items-center justify-center rounded-[20px] border border-dashed border-red-200 bg-red-50/60 px-6 text-center"
    >
      <i class="pi pi-exclamation-circle text-3xl text-red-500" />
      <h5 class="mt-4 text-lg font-semibold text-ink-950">{{ errorTitle || title }}</h5>
      <p class="mt-2 max-w-md text-sm leading-6 text-slate-500">{{ errorMessage }}</p>
      <div class="mt-5">
        <slot name="state-action" />
      </div>
    </div>

    <div
      v-else-if="!rowData.length"
      class="flex min-h-[420px] flex-col items-center justify-center rounded-[20px] border border-dashed border-slate-200 bg-slate-50/50 px-6 text-center"
    >
      <i class="pi pi-inbox text-3xl text-slate-400" />
      <h5 class="mt-4 text-lg font-semibold text-ink-950">{{ emptyTitle || title }}</h5>
      <p class="mt-2 max-w-md text-sm leading-6 text-slate-500">{{ emptyDescription }}</p>
      <div class="mt-5">
        <slot name="state-action" />
      </div>
    </div>

    <div v-else class="ag-theme-quartz min-h-[420px] w-full rounded-[20px] overflow-hidden">
      <AgGridVue
        :column-defs="columnDefs"
        :default-col-def="defaultColDef"
        :row-data="rowData"
        :pagination="true"
        :pagination-page-size="10"
        :pagination-page-size-selector="[10, 20, 50, 100]"
        dom-layout="autoHeight"
      />
    </div>
  </section>
</template>

<script setup lang="ts">
import type { ColDef } from "ag-grid-community";
import { AgGridVue } from "ag-grid-vue3";
import Skeleton from "primevue/skeleton";

defineProps<{
  title: string;
  subtitle: string;
  columnDefs: ColDef[];
  rowData: unknown[];
  loading?: boolean;
  errorTitle?: string;
  errorMessage?: string;
  emptyTitle?: string;
  emptyDescription?: string;
}>();

const defaultColDef: ColDef = {
  flex: 1,
  minWidth: 140,
  sortable: true,
  filter: true,
  resizable: true,
};
</script>
