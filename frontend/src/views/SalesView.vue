<template>
  <div class="page-shell">
    <ModuleHero
      :eyebrow="t('sales.eyebrow')"
      :title="t('sales.title')"
      :description="t('sales.description')"
    />

    <div class="grid gap-6 2xl:grid-cols-[1.1fr_0.9fr]">
      <DataTableCard
        :title="t('sales.tableTitle')"
        :subtitle="t('sales.tableSubtitle')"
        :column-defs="salesColumns"
        :row-data="sales"
        :loading="loading"
        :error-title="t('sales.loadErrorTitle')"
        :error-message="loadError"
        :empty-title="t('sales.emptyTitle')"
        :empty-description="t('sales.emptyDescription')"
      >
        <template #state-action>
          <Button :label="t('common.retry')" icon="pi pi-refresh" severity="secondary" @click="loadSalesData" />
        </template>
      </DataTableCard>

      <section class="app-surface p-5">
        <h4 class="section-title">{{ t("sales.formTitle") }}</h4>
        <p class="mt-2 text-sm leading-6 text-slate-500">{{ t("sales.formSubtitle") }}</p>

        <form class="mt-5 space-y-4" @submit.prevent="createSale">
          <div class="space-y-2">
            <label class="text-sm font-medium">{{ t("sales.customerLabel") }}</label>
            <select
              v-model="draft.customerId"
              class="w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm"
              :class="draftErrors.customerId ? 'border-red-400' : ''"
            >
              <option value="">{{ t("sales.customerLabel") }}</option>
              <option v-for="customer in customers" :key="customer.id" :value="customer.id">
                {{ customer.name }}
              </option>
            </select>
            <small v-if="draftErrors.customerId" class="text-red-500">{{ draftErrors.customerId }}</small>
          </div>

          <div class="grid gap-4 md:grid-cols-[minmax(0,1fr)_140px]">
            <div class="space-y-2">
              <label class="text-sm font-medium">{{ t("sales.productLabel") }}</label>
              <select
                v-model="draft.productId"
                class="w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm"
                :class="draftErrors.productId ? 'border-red-400' : ''"
              >
                <option value="">{{ t("sales.productLabel") }}</option>
                <option v-for="product in products" :key="product.id" :value="product.id">
                  {{ product.name }} ({{ product.sku }})
                </option>
              </select>
              <small v-if="draftErrors.productId" class="text-red-500">{{ draftErrors.productId }}</small>
              <small v-if="selectedProduct" class="text-slate-500">
                {{ t("sales.availableStock", { count: selectedProduct.stockQty }) }}
              </small>
            </div>

            <div class="space-y-2">
              <label class="text-sm font-medium">{{ t("sales.quantityLabel") }}</label>
              <InputNumber v-model="draft.quantity" input-class="w-full" class="w-full" :min="1" />
              <small v-if="draftErrors.quantity" class="text-red-500">{{ draftErrors.quantity }}</small>
            </div>
          </div>

          <div class="flex justify-end">
            <Button
              type="button"
              :label="t('sales.addItem')"
              icon="pi pi-plus"
              severity="secondary"
              @click="addDraftItem"
            />
          </div>

          <Message v-if="submitError" severity="error" :closable="false">{{ submitError }}</Message>
        </form>

        <div class="mt-6">
          <div class="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h4 class="section-title">{{ t("sales.previewTitle") }}</h4>
              <p class="mt-1 text-sm text-slate-500">{{ t("sales.itemCount", { count: draftItems.length }) }}</p>
            </div>
          </div>

          <div v-if="draftItems.length" class="mt-4 space-y-3">
            <div
              v-for="item in draftItems"
              :key="item.productId"
              class="rounded-[22px] border border-slate-200 bg-slate-50/80 px-4 py-4"
            >
              <div class="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
                <div>
                  <p class="font-medium text-ink-950">{{ item.name }}</p>
                  <p class="mt-1 text-sm text-slate-500">
                    {{ t("sales.quantityText", { sku: item.sku, quantity: item.quantity }) }}
                  </p>
                  <p class="mt-2 text-sm text-slate-500">
                    {{ t("sales.unitPrice") }}: <span class="font-medium text-ink-950">{{ formatCurrency(item.price) }}</span>
                  </p>
                </div>

                <div class="flex flex-col gap-3 sm:flex-row sm:items-center">
                  <div class="rounded-2xl border border-slate-200 bg-white p-2">
                    <p class="px-2 pb-2 text-xs font-medium uppercase tracking-[0.18em] text-slate-400">
                      {{ t("sales.draftQtyLabel") }}
                    </p>
                    <div class="flex items-center gap-2">
                      <Button
                        icon="pi pi-minus"
                        rounded
                        text
                        severity="secondary"
                        :disabled="item.quantity <= 1"
                        @click="decreaseDraftItem(item.productId)"
                      />
                      <InputNumber
                        :model-value="item.quantity"
                        input-class="w-20 text-center"
                        class="w-20"
                        :min="1"
                        :use-grouping="false"
                        @update:model-value="updateDraftQuantity(item.productId, $event)"
                      />
                      <Button
                        icon="pi pi-plus"
                        rounded
                        text
                        severity="secondary"
                        @click="increaseDraftItem(item.productId)"
                      />
                    </div>
                  </div>

                  <div class="min-w-[130px] text-right">
                    <p class="text-xs font-medium uppercase tracking-[0.18em] text-slate-400">{{ t("sales.lineTotal") }}</p>
                    <p class="mt-2 text-lg font-semibold text-ink-950">{{ formatCurrency(item.subtotal) }}</p>
                  </div>

                  <Button
                    icon="pi pi-trash"
                    text
                    rounded
                    severity="danger"
                    @click="removeDraftItem(item.productId)"
                  />
                </div>
              </div>
            </div>
          </div>

          <div
            v-else
            class="mt-4 rounded-[22px] border border-dashed border-slate-200 bg-slate-50/60 px-4 py-6 text-center"
          >
            <p class="font-medium text-ink-950">{{ t("sales.draftEmpty") }}</p>
            <p class="mt-2 text-sm leading-6 text-slate-500">{{ t("sales.draftEmptyDescription") }}</p>
          </div>

          <div class="mt-5 rounded-[24px] bg-brand-500 px-5 py-4 text-white">
            <p class="text-sm text-white/70">{{ t("sales.totalAmount") }}</p>
            <p class="mt-2 text-3xl font-semibold">{{ formatCurrency(totalAmount) }}</p>
          </div>

          <div class="mt-4 flex justify-end">
            <Button
              :label="t('sales.createSale')"
              icon="pi pi-check"
              :loading="saving"
              @click="createSale"
            />
          </div>
        </div>
      </section>
    </div>

    <Dialog v-model:visible="detailDialogVisible" modal :header="t('sales.detailTitle')" class="w-[95vw] max-w-5xl">
      <template v-if="selectedSale">
        <div class="space-y-6">
          <div class="flex flex-col gap-4 rounded-[28px] bg-slate-50 p-5 lg:flex-row lg:items-start lg:justify-between">
            <div>
              <p class="text-sm font-semibold uppercase tracking-[0.22em] text-brand-600">{{ t("sales.detailTitle") }}</p>
              <h3 class="mt-2 text-2xl font-semibold text-ink-950">{{ selectedSale.saleNo }}</h3>
              <p class="mt-2 max-w-2xl text-sm leading-6 text-slate-500">{{ t("sales.detailSubtitle") }}</p>
            </div>

            <div class="grid gap-4 text-sm text-slate-600 sm:grid-cols-2">
              <div class="rounded-2xl bg-white px-4 py-3">
                <p class="text-xs uppercase tracking-[0.18em] text-slate-400">{{ t("sales.customerLabel") }}</p>
                <p class="mt-2 font-semibold text-ink-950">{{ selectedSale.customerName || t("sales.customerWalkIn") }}</p>
              </div>
              <div class="rounded-2xl bg-white px-4 py-3">
                <p class="text-xs uppercase tracking-[0.18em] text-slate-400">{{ t("sales.saleDate") }}</p>
                <p class="mt-2 font-semibold text-ink-950">{{ formatDateTime(selectedSale.createdAt) }}</p>
              </div>
            </div>
          </div>

          <div id="sale-print-area" class="overflow-hidden rounded-[28px] border border-slate-200">
            <div class="border-b border-slate-200 bg-white px-5 py-4">
              <div class="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <p class="text-xs uppercase tracking-[0.18em] text-slate-400">{{ t("sales.invoiceNo") }}</p>
                  <p class="mt-2 text-lg font-semibold text-ink-950">{{ selectedSale.saleNo }}</p>
                </div>
                <div class="text-sm text-slate-500">
                  {{ t("sales.itemCount", { count: selectedSale.items.length }) }}
                </div>
              </div>
            </div>

            <div class="overflow-x-auto bg-white">
              <table class="min-w-full divide-y divide-slate-200 text-sm">
                <thead class="bg-slate-50 text-left text-slate-500">
                  <tr>
                    <th class="px-5 py-3 font-medium">{{ t("sales.productLabel") }}</th>
                    <th class="px-5 py-3 font-medium">{{ t("sales.quantityLabel") }}</th>
                    <th class="px-5 py-3 font-medium">{{ t("sales.unitPrice") }}</th>
                    <th class="px-5 py-3 text-right font-medium">{{ t("sales.lineTotal") }}</th>
                  </tr>
                </thead>
                <tbody class="divide-y divide-slate-100">
                  <tr v-for="item in selectedSale.items" :key="`${selectedSale.id}-${item.sku}-${item.name}`">
                    <td class="px-5 py-4">
                      <p class="font-medium text-ink-950">{{ item.name }}</p>
                      <p class="mt-1 text-xs text-slate-400">{{ item.sku }}</p>
                    </td>
                    <td class="px-5 py-4 text-slate-600">{{ item.quantity }}</td>
                    <td class="px-5 py-4 text-slate-600">{{ formatCurrency(item.price) }}</td>
                    <td class="px-5 py-4 text-right font-semibold text-ink-950">{{ formatCurrency(item.subtotal) }}</td>
                  </tr>
                </tbody>
              </table>
            </div>

            <div class="border-t border-slate-200 bg-slate-50 px-5 py-4">
              <div class="flex justify-end">
                <div class="min-w-[220px] rounded-2xl bg-white px-4 py-3 text-right">
                  <p class="text-xs uppercase tracking-[0.18em] text-slate-400">{{ t("sales.totalAmount") }}</p>
                  <p class="mt-2 text-2xl font-semibold text-ink-950">{{ formatCurrency(selectedSale.totalAmount) }}</p>
                </div>
              </div>
            </div>
          </div>

          <div class="flex flex-col gap-3 sm:flex-row sm:justify-end">
            <Button :label="t('common.close')" severity="secondary" text @click="detailDialogVisible = false" />
            <Button :label="t('sales.printInvoice')" icon="pi pi-print" @click="printSelectedSale" />
          </div>
        </div>
      </template>
    </Dialog>
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted, reactive, ref } from "vue";
import axios from "axios";
import type { ColDef } from "ag-grid-community";
import Button from "primevue/button";
import Dialog from "primevue/dialog";
import InputNumber from "primevue/inputnumber";
import Message from "primevue/message";
import { useToast } from "primevue/usetoast";

import DataTableCard from "@/components/DataTableCard.vue";
import ModuleHero from "@/components/ModuleHero.vue";
import { useI18n } from "@/i18n";
import { customerApi } from "@/services/customers";
import { productApi } from "@/services/products";
import { saleApi } from "@/services/sales";
import type { Customer, Product, Sale, SaleItem } from "@/types/domain";
import { formatCurrency, formatDate, formatDateTime } from "@/utils/formatters";

type DraftSaleItem = SaleItem & { productId: string };

const { t } = useI18n();
const toast = useToast();

const customers = ref<Customer[]>([]);
const products = ref<Product[]>([]);
const sales = ref<Sale[]>([]);
const loading = ref(false);
const saving = ref(false);
const loadError = ref("");
const submitError = ref("");
const detailDialogVisible = ref(false);
const selectedSale = ref<Sale | null>(null);

const draft = reactive({
  customerId: "",
  productId: "",
  quantity: 1,
});

const draftErrors = reactive({
  customerId: "",
  productId: "",
  quantity: "",
});

const draftItems = ref<DraftSaleItem[]>([]);

const selectedProduct = computed(() => products.value.find((item) => item.id === draft.productId) ?? null);

const salesColumns = computed<ColDef[]>(() => [
  { field: "saleNo", headerName: t("sales.tableSaleNo"), minWidth: 160 },
  { field: "customerName", headerName: t("sales.tableCustomer"), minWidth: 180 },
  {
    field: "totalAmount",
    headerName: t("sales.tableTotal"),
    minWidth: 150,
    valueFormatter: (params) => formatCurrency(Number(params.value ?? 0)),
  },
  {
    field: "createdAt",
    headerName: t("sales.tableDate"),
    minWidth: 150,
    valueFormatter: (params) => formatDate(String(params.value ?? "")),
  },
  {
    headerName: t("sales.tableAction"),
    field: "id",
    sortable: false,
    filter: false,
    minWidth: 170,
    cellRenderer: (params: { data: Sale }) => {
      const button = document.createElement("button");
      button.className = "rounded-lg bg-slate-100 px-3 py-1.5 text-xs font-medium text-slate-700";
      button.textContent = t("sales.viewDetail");
      button.onclick = () => openSaleDetail(params.data);
      return button;
    },
  },
]);

const totalAmount = computed(() => draftItems.value.reduce((sum, item) => sum + item.subtotal, 0));

onMounted(loadSalesData);

async function loadSalesData() {
  loading.value = true;
  loadError.value = "";

  try {
    const [customerData, productData, saleData] = await Promise.all([
      customerApi.list(),
      productApi.list(),
      saleApi.list(),
    ]);

    customers.value = customerData;
    products.value = productData;
    sales.value = saleData;

    if (selectedSale.value) {
      selectedSale.value = saleData.find((item) => item.id === selectedSale.value?.id) ?? selectedSale.value;
    }
  } catch {
    customers.value = [];
    products.value = [];
    sales.value = [];
    loadError.value = t("sales.loadErrorDescription");
  } finally {
    loading.value = false;
  }
}

function clearDraftErrors() {
  draftErrors.customerId = "";
  draftErrors.productId = "";
  draftErrors.quantity = "";
}

function addDraftItem() {
  clearDraftErrors();
  submitError.value = "";

  if (!draft.productId) {
    draftErrors.productId = t("sales.productRequired");
  }

  if (!draft.quantity || draft.quantity < 1) {
    draftErrors.quantity = t("sales.quantityRequired");
  }

  if (draftErrors.productId || draftErrors.quantity) {
    return;
  }

  const product = products.value.find((item) => item.id === draft.productId);

  if (!product) {
    draftErrors.productId = t("sales.productRequired");
    return;
  }

  const existingItem = draftItems.value.find((item) => item.productId === product.id);

  if (existingItem) {
    updateDraftQuantity(product.id, existingItem.quantity + draft.quantity);
  } else {
    draftItems.value.push({
      productId: product.id,
      sku: product.sku,
      name: product.name,
      quantity: normalizeQuantity(draft.quantity),
      price: product.price,
      subtotal: product.price * normalizeQuantity(draft.quantity),
    });
  }

  draft.productId = "";
  draft.quantity = 1;
}

function removeDraftItem(productId: string) {
  draftItems.value = draftItems.value.filter((item) => item.productId !== productId);
}

function increaseDraftItem(productId: string) {
  const item = draftItems.value.find((entry) => entry.productId === productId);

  if (!item) {
    return;
  }

  updateDraftQuantity(productId, item.quantity + 1);
}

function decreaseDraftItem(productId: string) {
  const item = draftItems.value.find((entry) => entry.productId === productId);

  if (!item || item.quantity <= 1) {
    return;
  }

  updateDraftQuantity(productId, item.quantity - 1);
}

function updateDraftQuantity(productId: string, nextQuantity: number | null | undefined) {
  const item = draftItems.value.find((entry) => entry.productId === productId);

  if (!item) {
    return;
  }

  item.quantity = normalizeQuantity(nextQuantity);
  item.subtotal = item.quantity * item.price;
}

function normalizeQuantity(value: number | null | undefined) {
  if (!value || Number.isNaN(value)) {
    return 1;
  }

  return Math.max(1, Math.trunc(value));
}

async function createSale() {
  clearDraftErrors();
  submitError.value = "";

  if (!draft.customerId) {
    draftErrors.customerId = t("sales.customerRequired");
  }

  if (!draftItems.value.length) {
    submitError.value = t("sales.itemsRequired");
  }

  if (draftErrors.customerId || submitError.value) {
    return;
  }

  saving.value = true;

  try {
    await saleApi.create({
      customerId: draft.customerId,
      items: draftItems.value.map((item) => ({
        productId: item.productId,
        quantity: item.quantity,
      })),
    });

    toast.add({
      severity: "success",
      summary: t("common.success"),
      detail: t("sales.saleCreated"),
      life: 3000,
    });

    draft.customerId = "";
    draft.productId = "";
    draft.quantity = 1;
    draftItems.value = [];

    await loadSalesData();
  } catch (error) {
    submitError.value = axios.isAxiosError(error)
      ? String(error.response?.data?.message || t("sales.saleCreateError"))
      : t("sales.saleCreateError");

    toast.add({
      severity: "error",
      summary: t("common.error"),
      detail: t("sales.saleCreateError"),
      life: 3500,
    });
  } finally {
    saving.value = false;
  }
}

function openSaleDetail(sale: Sale) {
  selectedSale.value = sale;
  detailDialogVisible.value = true;
}

function printSelectedSale() {
  if (!selectedSale.value || typeof window === "undefined") {
    return;
  }

  const sale = selectedSale.value;
  const printWindow = window.open("", "_blank", "width=960,height=720");

  if (!printWindow) {
    return;
  }

  const rows = sale.items
    .map(
      (item) => `
        <tr>
          <td style="padding: 14px 16px; border-bottom: 1px solid #e2e8f0;">
            <div style="font-weight: 600; color: #0f172a;">${escapeHtml(item.name)}</div>
            <div style="margin-top: 4px; font-size: 12px; color: #64748b;">${escapeHtml(item.sku)}</div>
          </td>
          <td style="padding: 14px 16px; border-bottom: 1px solid #e2e8f0; color: #334155;">${item.quantity}</td>
          <td style="padding: 14px 16px; border-bottom: 1px solid #e2e8f0; color: #334155;">${formatCurrency(item.price)}</td>
          <td style="padding: 14px 16px; border-bottom: 1px solid #e2e8f0; color: #0f172a; font-weight: 600; text-align: right;">${formatCurrency(item.subtotal)}</td>
        </tr>`,
    )
    .join("");

  printWindow.document.write(`
    <!doctype html>
    <html lang="en">
      <head>
        <meta charset="utf-8" />
        <title>${escapeHtml(sale.saleNo)}</title>
        <style>
          body {
            margin: 0;
            padding: 32px;
            font-family: "Segoe UI", Arial, sans-serif;
            color: #0f172a;
            background: #ffffff;
          }
          .sheet {
            max-width: 920px;
            margin: 0 auto;
          }
          .hero {
            display: flex;
            justify-content: space-between;
            gap: 24px;
            padding: 28px;
            border: 1px solid #e2e8f0;
            border-radius: 24px;
            background: #f8fafc;
          }
          .meta-grid {
            display: grid;
            grid-template-columns: repeat(2, minmax(0, 1fr));
            gap: 12px;
            margin-top: 24px;
          }
          .meta-card {
            border: 1px solid #e2e8f0;
            border-radius: 18px;
            padding: 16px;
            background: #ffffff;
          }
          .label {
            font-size: 11px;
            letter-spacing: 0.18em;
            text-transform: uppercase;
            color: #64748b;
          }
          .value {
            margin-top: 8px;
            font-size: 16px;
            font-weight: 600;
            color: #0f172a;
          }
          table {
            width: 100%;
            border-collapse: collapse;
            margin-top: 24px;
            border: 1px solid #e2e8f0;
            border-radius: 20px;
            overflow: hidden;
          }
          thead th {
            padding: 14px 16px;
            background: #f8fafc;
            font-size: 12px;
            color: #475569;
            text-align: left;
          }
          .summary {
            display: flex;
            justify-content: flex-end;
            margin-top: 20px;
          }
          .summary-card {
            min-width: 240px;
            border: 1px solid #e2e8f0;
            border-radius: 20px;
            padding: 16px 18px;
            text-align: right;
          }
          .summary-total {
            margin-top: 10px;
            font-size: 28px;
            font-weight: 700;
            color: #0f172a;
          }
        </style>
      </head>
      <body>
        <div class="sheet">
          <div class="hero">
            <div>
              <div class="label">${escapeHtml(t("sales.detailTitle"))}</div>
              <h1 style="margin: 10px 0 0; font-size: 34px;">${escapeHtml(sale.saleNo)}</h1>
              <p style="margin: 12px 0 0; max-width: 560px; color: #475569; line-height: 1.7;">
                ${escapeHtml(t("sales.detailSubtitle"))}
              </p>
            </div>
          </div>

          <div class="meta-grid">
            <div class="meta-card">
              <div class="label">${escapeHtml(t("sales.customerLabel"))}</div>
              <div class="value">${escapeHtml(sale.customerName || t("sales.customerWalkIn"))}</div>
            </div>
            <div class="meta-card">
              <div class="label">${escapeHtml(t("sales.saleDate"))}</div>
              <div class="value">${escapeHtml(formatDateTime(sale.createdAt))}</div>
            </div>
            <div class="meta-card">
              <div class="label">${escapeHtml(t("sales.invoiceNo"))}</div>
              <div class="value">${escapeHtml(sale.saleNo)}</div>
            </div>
            <div class="meta-card">
              <div class="label">${escapeHtml(t("sales.itemCount", { count: sale.items.length }))}</div>
              <div class="value">${sale.items.length}</div>
            </div>
          </div>

          <table>
            <thead>
              <tr>
                <th>${escapeHtml(t("sales.productLabel"))}</th>
                <th>${escapeHtml(t("sales.quantityLabel"))}</th>
                <th>${escapeHtml(t("sales.unitPrice"))}</th>
                <th style="text-align: right;">${escapeHtml(t("sales.lineTotal"))}</th>
              </tr>
            </thead>
            <tbody>${rows}</tbody>
          </table>

          <div class="summary">
            <div class="summary-card">
              <div class="label">${escapeHtml(t("sales.totalAmount"))}</div>
              <div class="summary-total">${formatCurrency(sale.totalAmount)}</div>
            </div>
          </div>
        </div>
      </body>
    </html>
  `);

  printWindow.document.close();
  printWindow.focus();
  printWindow.print();
}

function escapeHtml(value: string) {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}
</script>
