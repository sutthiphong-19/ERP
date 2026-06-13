<template>
  <div class="page-shell">
    <ModuleHero
      :eyebrow="t('customers.eyebrow')"
      :title="t('customers.title')"
      :description="t('customers.description')"
    />

    <DataTableCard
      :title="t('customers.tableTitle')"
      :subtitle="t('customers.tableSubtitle')"
      :column-defs="columnDefs"
      :row-data="customerRows"
    />
  </div>
</template>

<script setup lang="ts">
import { computed } from "vue";
import type { ColDef } from "ag-grid-community";

import DataTableCard from "@/components/DataTableCard.vue";
import ModuleHero from "@/components/ModuleHero.vue";
import { useI18n } from "@/i18n";
import { mockCustomers } from "@/services/mock-data";

const { t } = useI18n();

const customerRows = computed(() =>
  mockCustomers.map((customer) => ({
    ...customer,
    name: t(`data.customers.${customer.id}`),
    address:
      customer.address === "Bangkok"
        ? t("data.addresses.bangkok")
        : customer.address === "Chiang Mai"
          ? t("data.addresses.chiangMai")
          : t("data.addresses.rayong"),
  })),
);

const columnDefs = computed<ColDef[]>(() => [
  { field: "name", headerName: t("customers.tableName") },
  { field: "phone", headerName: t("customers.tablePhone") },
  { field: "email", headerName: t("customers.tableEmail") },
  { field: "address", headerName: t("customers.tableAddress") },
]);
</script>
