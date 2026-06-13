<template>
  <div class="page-shell">
    <ModuleHero
      :eyebrow="t('dashboard.eyebrow')"
      :title="t('dashboard.title')"
      :description="t('dashboard.description')"
    />

    <section class="grid gap-4 md:grid-cols-2 2xl:grid-cols-4">
      <StatCard
        :label="t('dashboard.statEmployees')"
        :value="String(employeeCount)"
        :hint="t('dashboard.statEmployeesHint')"
        icon="pi pi-users"
      />
      <StatCard
        :label="t('dashboard.statProducts')"
        :value="String(mockProducts.length)"
        :hint="t('dashboard.statProductsHint')"
        icon="pi pi-box"
      />
      <StatCard
        :label="t('dashboard.statCustomers')"
        :value="String(mockCustomers.length)"
        :hint="t('dashboard.statCustomersHint')"
        icon="pi pi-address-book"
      />
      <StatCard
        :label="t('dashboard.statMonthlySales')"
        :value="formatCurrency(monthlySales)"
        :hint="t('dashboard.statMonthlySalesHint')"
        icon="pi pi-chart-line"
      />
    </section>

    <div class="grid gap-6 2xl:grid-cols-[1.25fr_0.75fr]">
      <DataTableCard
        :title="t('dashboard.recentSalesTitle')"
        :subtitle="t('dashboard.recentSalesSubtitle')"
        :column-defs="salesColumns"
        :row-data="salesRows"
      />

      <section class="space-y-4">
        <div class="app-surface p-5">
          <h4 class="section-title">{{ t("dashboard.permissionsTitle") }}</h4>
          <div class="mt-4 space-y-3 text-sm text-slate-600">
            <div class="rounded-[22px] bg-slate-50 p-4">
              <p class="font-medium text-ink-950">{{ t("dashboard.permissionsAdminTitle") }}</p>
              <p class="mt-2 leading-6">{{ t("dashboard.permissionsAdminDescription") }}</p>
            </div>
            <div class="rounded-[22px] bg-slate-50 p-4">
              <p class="font-medium text-ink-950">{{ t("dashboard.permissionsEmployeeTitle") }}</p>
              <p class="mt-2 leading-6">{{ t("dashboard.permissionsEmployeeDescription") }}</p>
            </div>
          </div>
        </div>

        <div class="app-surface p-5">
          <h4 class="section-title">{{ t("dashboard.inventoryPulseTitle") }}</h4>
          <div class="mt-4 space-y-3">
            <div
              v-for="product in localizedProducts"
              :key="product.id"
              class="rounded-[22px] border border-slate-100 p-4"
            >
              <div class="flex items-center justify-between gap-3">
                <p class="font-medium text-ink-950">{{ product.name }}</p>
                <Tag
                  :severity="product.stockQty > 15 ? 'success' : 'warn'"
                  :value="t('dashboard.stockUnit', { count: product.stockQty })"
                />
              </div>
              <p class="mt-2 text-sm text-slate-500">
                {{ t("dashboard.inventoryPulseHint", { sku: product.sku }) }}
              </p>
            </div>
          </div>
        </div>
      </section>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted, ref } from "vue";
import type { ColDef } from "ag-grid-community";
import Tag from "primevue/tag";

import DataTableCard from "@/components/DataTableCard.vue";
import ModuleHero from "@/components/ModuleHero.vue";
import StatCard from "@/components/StatCard.vue";
import { useI18n } from "@/i18n";
import { employeeApi } from "@/services/employees";
import { mockCustomers, mockProducts, mockSales } from "@/services/mock-data";
import { formatCurrency, formatDate } from "@/utils/formatters";

const { t } = useI18n();
const employeeCount = ref(0);

onMounted(async () => {
  try {
    const employees = await employeeApi.list();
    employeeCount.value = employees.length;
  } catch {
    employeeCount.value = 0;
  }
});

const monthlySales = computed(() =>
  mockSales.reduce((sum, sale) => {
    const saleDate = new Date(sale.createdAt);
    const currentDate = new Date("2026-06-10T00:00:00.000Z");
    const isSameMonth =
      saleDate.getUTCFullYear() === currentDate.getUTCFullYear() &&
      saleDate.getUTCMonth() === currentDate.getUTCMonth();

    return isSameMonth ? sum + sale.totalAmount : sum;
  }, 0),
);

const localizedProducts = computed(() =>
  mockProducts.map((product) => ({
    ...product,
    name: t(`data.products.${product.id}`),
  })),
);

const salesRows = computed(() =>
  mockSales.map((sale) => ({
    ...sale,
    customerName: translateCustomer(sale.customerName),
  })),
);

const salesColumns = computed<ColDef[]>(() => [
  { field: "saleNo", headerName: t("dashboard.tableSaleNo") },
  { field: "customerName", headerName: t("dashboard.tableCustomer") },
  {
    field: "totalAmount",
    headerName: t("dashboard.tableTotal"),
    valueFormatter: (params) => formatCurrency(Number(params.value ?? 0)),
  },
  {
    field: "createdAt",
    headerName: t("dashboard.tableCreatedAt"),
    valueFormatter: (params) => formatDate(String(params.value ?? "")),
  },
]);

function translateCustomer(name: string) {
  const mapping: Record<string, string> = {
    "Somsak Trading": t("data.customers.c1"),
    "Northwind Retail": t("data.customers.c2"),
    "Urban Space": t("data.customers.c3"),
  };

  return mapping[name] ?? name;
}
</script>
