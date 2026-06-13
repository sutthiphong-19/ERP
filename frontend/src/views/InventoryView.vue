<template>
  <div class="page-shell">
    <ModuleHero
      :eyebrow="t('inventory.eyebrow')"
      :title="t('inventory.title')"
      :description="t('inventory.description')"
    />

    <div class="grid gap-6 2xl:grid-cols-[1.1fr_0.9fr]">
      <DataTableCard
        :title="t('inventory.tableTitle')"
        :subtitle="t('inventory.tableSubtitle')"
        :column-defs="transactionColumns"
        :row-data="filteredTransactions"
        :loading="loading"
        :error-title="t('inventory.loadErrorTitle')"
        :error-message="loadError"
        :empty-title="search || typeFilter !== 'ALL' || selectedStockProductId ? t('inventory.stockEmptyFilterTitle') : t('inventory.movementEmptyTitle')"
        :empty-description="search || typeFilter !== 'ALL' || selectedStockProductId ? t('inventory.stockEmptyFilterDescription') : t('inventory.movementEmptyDescription')"
      >
        <template #toolbar>
          <div class="flex w-full flex-col gap-3 xl:flex-row">
            <IconField>
              <InputIcon class="pi pi-search" />
              <InputText
                v-model="search"
                :placeholder="t('inventory.searchPlaceholder')"
                class="w-full xl:w-[280px]"
              />
            </IconField>

            <select
              v-model="typeFilter"
              class="rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-700"
            >
              <option value="ALL">{{ t("inventory.filterAll") }}</option>
              <option value="IN">{{ t("inventory.type.IN") }}</option>
              <option value="OUT">{{ t("inventory.type.OUT") }}</option>
              <option value="SALE">{{ t("inventory.type.SALE") }}</option>
              <option value="ADJUST">{{ t("inventory.type.ADJUST") }}</option>
            </select>
          </div>

          <div v-if="selectedStockProduct" class="mt-3 flex flex-wrap items-center gap-3 rounded-2xl bg-slate-50 px-4 py-3">
            <p class="text-sm font-medium text-ink-950">
              {{ t("inventory.activeProductFilter", { product: `${selectedStockProduct.name} (${selectedStockProduct.sku})` }) }}
            </p>
            <Button
              :label="t('inventory.clearProductFilter')"
              icon="pi pi-times"
              severity="secondary"
              text
              @click="clearProductFilter"
            />
          </div>
        </template>

        <template #state-action>
          <Button :label="t('common.retry')" icon="pi pi-refresh" severity="secondary" @click="loadInventoryData" />
        </template>
      </DataTableCard>

      <section class="app-surface p-5">
        <div class="flex flex-wrap gap-3">
          <Button
            :label="t('inventory.createInbound')"
            icon="pi pi-download"
            :severity="form.type === 'IN' ? undefined : 'secondary'"
            @click="form.type = 'IN'"
          />
          <Button
            :label="t('inventory.createOutbound')"
            icon="pi pi-upload"
            :severity="form.type === 'OUT' ? undefined : 'secondary'"
            @click="form.type = 'OUT'"
          />
        </div>

        <h4 class="section-title mt-5">{{ t("inventory.movementTitle") }}</h4>
        <p class="mt-2 text-sm leading-6 text-slate-500">{{ t("inventory.movementSubtitle") }}</p>

        <form class="mt-5 space-y-4" @submit.prevent="saveMovement">
          <div class="space-y-2">
            <label class="text-sm font-medium">{{ t("inventory.productLabel") }}</label>
            <select
              v-model="form.productId"
              class="w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm"
              :class="formErrors.productId ? 'border-red-400' : ''"
            >
              <option value="">{{ t("inventory.productLabel") }}</option>
              <option v-for="product in products" :key="product.id" :value="product.id">
                {{ product.name }} ({{ product.sku }})
              </option>
            </select>
            <small v-if="formErrors.productId" class="text-red-500">{{ formErrors.productId }}</small>
            <small v-if="selectedProduct" class="text-slate-500">
              {{ t("inventory.stockAvailable", { count: selectedProduct.stockQty }) }}
            </small>
          </div>

          <div class="grid gap-4 md:grid-cols-[140px_minmax(0,1fr)]">
            <div class="space-y-2">
              <label class="text-sm font-medium">{{ t("inventory.quantityLabel") }}</label>
              <InputNumber v-model="form.quantity" input-class="w-full" class="w-full" :min="1" />
              <small v-if="formErrors.quantity" class="text-red-500">{{ formErrors.quantity }}</small>
            </div>

            <div class="space-y-2">
              <label class="text-sm font-medium">{{ t("inventory.noteLabel") }}</label>
              <InputText v-model="form.note" />
            </div>
          </div>

          <Message v-if="submitError" severity="error" :closable="false">{{ submitError }}</Message>

          <div class="rounded-[24px] border border-slate-200 bg-slate-50/70 p-4">
            <div class="flex items-center justify-between gap-4">
              <div>
                <p class="text-xs font-medium uppercase tracking-[0.18em] text-slate-400">
                  {{ t("inventory.typeLabel") }}
                </p>
                <p class="mt-2 text-lg font-semibold text-ink-950">
                  {{ t(`inventory.type.${form.type}`) }}
                </p>
              </div>
              <div class="rounded-2xl bg-white px-4 py-3 text-right">
                <p class="text-xs font-medium uppercase tracking-[0.18em] text-slate-400">
                  {{ t("inventory.quantityLabel") }}
                </p>
                <p class="mt-2 text-2xl font-semibold text-ink-950">{{ form.quantity || 0 }}</p>
              </div>
            </div>
          </div>

          <div class="flex justify-end">
            <Button :label="t('inventory.saveMovement')" icon="pi pi-check" :loading="saving" type="submit" />
          </div>
        </form>
      </section>
    </div>

    <DataTableCard
      :title="t('inventory.stockTitle')"
      :subtitle="t('inventory.stockSubtitle')"
      :column-defs="stockColumns"
      :row-data="products"
      :loading="loading"
      :error-title="t('inventory.loadErrorTitle')"
      :error-message="loadError"
      :empty-title="t('inventory.stockEmptyTitle')"
      :empty-description="t('inventory.stockEmptyDescription')"
    >
      <template #state-action>
        <Button :label="t('common.retry')" icon="pi pi-refresh" severity="secondary" @click="loadInventoryData" />
      </template>
    </DataTableCard>

    <Dialog v-model:visible="detailDialogVisible" modal :header="t('inventory.detailTitle')" class="w-[95vw] max-w-4xl">
      <template v-if="selectedTransaction">
        <div class="space-y-6">
          <div class="rounded-[28px] bg-slate-50 p-5">
            <p class="text-sm font-semibold uppercase tracking-[0.22em] text-brand-600">{{ t("inventory.detailTitle") }}</p>
            <h3 class="mt-2 text-2xl font-semibold text-ink-950">{{ selectedTransaction.transactionNo }}</h3>
            <p class="mt-2 max-w-2xl text-sm leading-6 text-slate-500">{{ t("inventory.detailSubtitle") }}</p>
          </div>

          <div id="inventory-print-area" class="grid gap-4 md:grid-cols-2">
            <div class="rounded-[24px] border border-slate-200 bg-white p-5">
              <p class="text-xs uppercase tracking-[0.18em] text-slate-400">{{ t("inventory.movementNo") }}</p>
              <p class="mt-2 text-lg font-semibold text-ink-950">{{ selectedTransaction.transactionNo }}</p>
            </div>
            <div class="rounded-[24px] border border-slate-200 bg-white p-5">
              <p class="text-xs uppercase tracking-[0.18em] text-slate-400">{{ t("inventory.movementDate") }}</p>
              <p class="mt-2 text-lg font-semibold text-ink-950">{{ formatDateTime(selectedTransaction.createdAt) }}</p>
            </div>
            <div class="rounded-[24px] border border-slate-200 bg-white p-5">
              <p class="text-xs uppercase tracking-[0.18em] text-slate-400">{{ t("inventory.tableProduct") }}</p>
              <p class="mt-2 text-lg font-semibold text-ink-950">{{ selectedTransaction.productName }}</p>
              <p class="mt-1 text-sm text-slate-500">{{ selectedTransaction.productSku }}</p>
            </div>
            <div class="rounded-[24px] border border-slate-200 bg-white p-5">
              <p class="text-xs uppercase tracking-[0.18em] text-slate-400">{{ t("inventory.tableType") }}</p>
              <p class="mt-2 text-lg font-semibold text-ink-950">{{ t(`inventory.type.${selectedTransaction.type}`) }}</p>
            </div>
            <div class="rounded-[24px] border border-slate-200 bg-white p-5">
              <p class="text-xs uppercase tracking-[0.18em] text-slate-400">{{ t("inventory.tableQuantity") }}</p>
              <p class="mt-2 text-3xl font-semibold text-ink-950">{{ selectedTransaction.quantity }}</p>
            </div>
            <div class="rounded-[24px] border border-slate-200 bg-white p-5">
              <p class="text-xs uppercase tracking-[0.18em] text-slate-400">{{ t("inventory.resultingStock") }}</p>
              <p class="mt-2 text-3xl font-semibold text-ink-950">{{ selectedTransaction.currentStockQty }}</p>
            </div>
            <div class="rounded-[24px] border border-slate-200 bg-white p-5 md:col-span-2">
              <p class="text-xs uppercase tracking-[0.18em] text-slate-400">{{ t("inventory.tableNote") }}</p>
              <p class="mt-2 text-base text-ink-950">{{ selectedTransaction.note || "-" }}</p>
            </div>
          </div>

          <div class="flex flex-col gap-3 sm:flex-row sm:justify-end">
            <Button :label="t('common.close')" severity="secondary" text @click="detailDialogVisible = false" />
            <Button :label="t('inventory.printSlip')" icon="pi pi-print" @click="printSelectedTransaction" />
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
import IconField from "primevue/iconfield";
import InputIcon from "primevue/inputicon";
import InputNumber from "primevue/inputnumber";
import InputText from "primevue/inputtext";
import Message from "primevue/message";
import { useToast } from "primevue/usetoast";

import DataTableCard from "@/components/DataTableCard.vue";
import ModuleHero from "@/components/ModuleHero.vue";
import { useI18n } from "@/i18n";
import { inventoryApi, type InventoryTransactionPayload } from "@/services/inventory";
import { productApi } from "@/services/products";
import type { InventoryTransaction, Product } from "@/types/domain";
import { formatDateTime } from "@/utils/formatters";

type InventoryFilter = "ALL" | InventoryTransaction["type"];

const { t } = useI18n();
const toast = useToast();

const products = ref<Product[]>([]);
const transactions = ref<InventoryTransaction[]>([]);
const loading = ref(false);
const saving = ref(false);
const loadError = ref("");
const submitError = ref("");
const search = ref("");
const typeFilter = ref<InventoryFilter>("ALL");
const selectedStockProductId = ref("");
const detailDialogVisible = ref(false);
const selectedTransaction = ref<InventoryTransaction | null>(null);

const form = reactive<InventoryTransactionPayload>({
  productId: "",
  type: "IN",
  quantity: 1,
  note: "",
});

const formErrors = reactive({
  productId: "",
  quantity: "",
});

const selectedProduct = computed(() => products.value.find((product) => product.id === form.productId) ?? null);
const selectedStockProduct = computed(() => products.value.find((product) => product.id === selectedStockProductId.value) ?? null);

const filteredTransactions = computed(() => {
  const keyword = search.value.trim().toLowerCase();

  return transactions.value.filter((transaction) => {
    const matchesType = typeFilter.value === "ALL" || transaction.type === typeFilter.value;
    const matchesProduct = !selectedStockProductId.value || transaction.productId === selectedStockProductId.value;

    const matchesSearch =
      !keyword ||
      transaction.transactionNo.toLowerCase().includes(keyword) ||
      transaction.productName.toLowerCase().includes(keyword) ||
      transaction.productSku.toLowerCase().includes(keyword) ||
      transaction.note.toLowerCase().includes(keyword);

    return matchesType && matchesProduct && matchesSearch;
  });
});

const transactionColumns = computed<ColDef[]>(() => [
  { field: "transactionNo", headerName: t("inventory.transactionNo"), minWidth: 220 },
  { field: "productName", headerName: t("inventory.tableProduct"), minWidth: 180 },
  { field: "productSku", headerName: t("inventory.tableSku"), minWidth: 130 },
  {
    field: "type",
    headerName: t("inventory.tableType"),
    minWidth: 120,
    valueFormatter: (params) => t(`inventory.type.${String(params.value ?? "IN")}`),
  },
  { field: "quantity", headerName: t("inventory.tableQuantity"), minWidth: 110 },
  { field: "currentStockQty", headerName: t("inventory.tableStockQty"), minWidth: 150 },
  { field: "note", headerName: t("inventory.tableNote"), minWidth: 180 },
  {
    field: "createdAt",
    headerName: t("inventory.tableCreatedAt"),
    minWidth: 170,
    valueFormatter: (params) => formatDateTime(String(params.value ?? "")),
  },
  {
    headerName: t("common.actions"),
    field: "id",
    sortable: false,
    filter: false,
    minWidth: 170,
    cellRenderer: (params: { data: InventoryTransaction }) => {
      const button = document.createElement("button");
      button.className = "rounded-lg bg-slate-100 px-3 py-1.5 text-xs font-medium text-slate-700";
      button.textContent = t("inventory.viewDetail");
      button.onclick = () => openTransactionDetail(params.data);
      return button;
    },
  },
]);

const stockColumns = computed<ColDef[]>(() => [
  { field: "sku", headerName: t("inventory.tableSku"), minWidth: 140 },
  { field: "name", headerName: t("inventory.tableProduct"), minWidth: 220 },
  { field: "category", headerName: t("products.tableCategory"), minWidth: 170 },
  { field: "stockQty", headerName: t("inventory.tableStockQty"), minWidth: 150 },
  {
    headerName: t("common.actions"),
    field: "id",
    sortable: false,
    filter: false,
    minWidth: 170,
    cellRenderer: (params: { data: Product }) => {
      const button = document.createElement("button");
      button.className = "rounded-lg bg-slate-100 px-3 py-1.5 text-xs font-medium text-slate-700";
      button.textContent = t("inventory.viewMovements");
      button.onclick = () => focusProductMovements(params.data);
      return button;
    },
  },
]);

onMounted(loadInventoryData);

async function loadInventoryData() {
  loading.value = true;
  loadError.value = "";

  try {
    const [productData, transactionData] = await Promise.all([productApi.list(), inventoryApi.list()]);
    products.value = productData;
    transactions.value = transactionData;

    if (selectedTransaction.value) {
      selectedTransaction.value =
        transactionData.find((transaction) => transaction.id === selectedTransaction.value?.id) ?? selectedTransaction.value;
    }
  } catch {
    products.value = [];
    transactions.value = [];
    loadError.value = t("inventory.loadErrorDescription");
  } finally {
    loading.value = false;
  }
}

async function saveMovement() {
  clearErrors();
  submitError.value = "";

  if (!form.productId) {
    formErrors.productId = t("inventory.productRequired");
  }

  if (!form.quantity || form.quantity < 1) {
    formErrors.quantity = t("inventory.quantityRequired");
  }

  if (formErrors.productId || formErrors.quantity) {
    submitError.value = t("common.formInvalid");
    return;
  }

  saving.value = true;

  try {
    await inventoryApi.create({
      productId: form.productId,
      type: form.type,
      quantity: form.quantity,
      note: form.note?.trim() || undefined,
    });

    toast.add({
      severity: "success",
      summary: t("common.success"),
      detail: form.type === "IN" ? t("inventory.saveSuccessIn") : t("inventory.saveSuccessOut"),
      life: 3000,
    });

    form.productId = "";
    form.quantity = 1;
    form.note = "";
    form.type = "IN";

    await loadInventoryData();
  } catch (error) {
    submitError.value = axios.isAxiosError(error)
      ? String(error.response?.data?.message || t("inventory.saveError"))
      : t("inventory.saveError");

    toast.add({
      severity: "error",
      summary: t("common.error"),
      detail: t("inventory.saveError"),
      life: 3500,
    });
  } finally {
    saving.value = false;
  }
}

function clearErrors() {
  formErrors.productId = "";
  formErrors.quantity = "";
}

function focusProductMovements(product: Product) {
  selectedStockProductId.value = product.id;
  search.value = "";
  window.scrollTo({
    top: 0,
    behavior: "smooth",
  });
}

function clearProductFilter() {
  selectedStockProductId.value = "";
}

function openTransactionDetail(transaction: InventoryTransaction) {
  selectedTransaction.value = transaction;
  detailDialogVisible.value = true;
}

function printSelectedTransaction() {
  if (!selectedTransaction.value || typeof window === "undefined") {
    return;
  }

  const transaction = selectedTransaction.value;
  const printWindow = window.open("", "_blank", "width=920,height=680");

  if (!printWindow) {
    return;
  }

  printWindow.document.write(`
    <!doctype html>
    <html lang="en">
      <head>
        <meta charset="utf-8" />
        <title>${escapeHtml(transaction.transactionNo)}</title>
        <style>
          body {
            margin: 0;
            padding: 32px;
            font-family: "Segoe UI", Arial, sans-serif;
            color: #0f172a;
            background: #ffffff;
          }
          .sheet {
            max-width: 860px;
            margin: 0 auto;
          }
          .hero, .card {
            border: 1px solid #e2e8f0;
            border-radius: 22px;
            background: #ffffff;
          }
          .hero {
            padding: 28px;
            background: #f8fafc;
          }
          .grid {
            display: grid;
            grid-template-columns: repeat(2, minmax(0, 1fr));
            gap: 16px;
            margin-top: 24px;
          }
          .card {
            padding: 18px;
          }
          .wide {
            grid-column: span 2;
          }
          .label {
            font-size: 11px;
            letter-spacing: 0.18em;
            text-transform: uppercase;
            color: #64748b;
          }
          .value {
            margin-top: 8px;
            font-size: 18px;
            font-weight: 600;
            color: #0f172a;
          }
          .large {
            font-size: 28px;
          }
        </style>
      </head>
      <body>
        <div class="sheet">
          <div class="hero">
            <div class="label">${escapeHtml(t("inventory.detailTitle"))}</div>
            <h1 style="margin: 10px 0 0; font-size: 34px;">${escapeHtml(transaction.transactionNo)}</h1>
            <p style="margin: 12px 0 0; color: #475569; line-height: 1.7;">
              ${escapeHtml(t("inventory.detailSubtitle"))}
            </p>
          </div>

          <div class="grid">
            <div class="card">
              <div class="label">${escapeHtml(t("inventory.movementNo"))}</div>
              <div class="value">${escapeHtml(transaction.transactionNo)}</div>
            </div>
            <div class="card">
              <div class="label">${escapeHtml(t("inventory.movementDate"))}</div>
              <div class="value">${escapeHtml(formatDateTime(transaction.createdAt))}</div>
            </div>
            <div class="card">
              <div class="label">${escapeHtml(t("inventory.tableProduct"))}</div>
              <div class="value">${escapeHtml(transaction.productName)}</div>
              <div style="margin-top: 6px; color: #64748b;">${escapeHtml(transaction.productSku)}</div>
            </div>
            <div class="card">
              <div class="label">${escapeHtml(t("inventory.tableType"))}</div>
              <div class="value">${escapeHtml(t(`inventory.type.${transaction.type}`))}</div>
            </div>
            <div class="card">
              <div class="label">${escapeHtml(t("inventory.tableQuantity"))}</div>
              <div class="value large">${transaction.quantity}</div>
            </div>
            <div class="card">
              <div class="label">${escapeHtml(t("inventory.resultingStock"))}</div>
              <div class="value large">${transaction.currentStockQty}</div>
            </div>
            <div class="card wide">
              <div class="label">${escapeHtml(t("inventory.tableNote"))}</div>
              <div class="value">${escapeHtml(transaction.note || "-")}</div>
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
