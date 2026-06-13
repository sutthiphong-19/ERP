<template>
  <div class="page-shell">
    <ModuleHero
      :eyebrow="t('purchases.eyebrow')"
      :title="t('purchases.title')"
      :description="t('purchases.description')"
    />

    <div class="grid gap-6 2xl:grid-cols-[1.12fr_0.88fr]">
      <DataTableCard
        :title="t('purchases.tableTitle')"
        :subtitle="t('purchases.tableSubtitle')"
        :column-defs="purchaseColumns"
        :row-data="filteredPurchases"
        :loading="loading"
        :error-title="t('purchases.loadErrorTitle')"
        :error-message="loadError"
        :empty-title="t('purchases.emptyTitle')"
        :empty-description="t('purchases.emptyDescription')"
      >
        <template #toolbar>
          <div class="flex w-full flex-col gap-3 xl:flex-row">
            <select v-model="vendorFilter" class="rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm">
              <option value="">{{ t("purchases.vendorLabel") }}</option>
              <option v-for="vendor in vendors" :key="vendor.id" :value="vendor.id">{{ vendor.name }}</option>
            </select>
            <select v-model="statusFilter" class="rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm">
              <option value="ALL">{{ t("purchases.statusAll") }}</option>
              <option value="PAID">{{ t("purchases.statusPaid") }}</option>
              <option value="PARTIAL">{{ t("purchases.statusPartial") }}</option>
              <option value="UNPAID">{{ t("purchases.statusUnpaid") }}</option>
            </select>
            <InputText v-model="dateFrom" type="date" class="xl:w-[170px]" />
            <InputText v-model="dateTo" type="date" class="xl:w-[170px]" />
          </div>
        </template>

        <template #state-action>
          <Button :label="t('common.retry')" icon="pi pi-refresh" severity="secondary" @click="loadPurchasingData" />
        </template>
      </DataTableCard>

      <section class="app-surface p-5">
        <div class="flex items-center justify-between gap-3">
          <div>
            <h4 class="section-title">{{ t("purchases.formTitle") }}</h4>
            <p class="mt-2 text-sm leading-6 text-slate-500">{{ t("purchases.formSubtitle") }}</p>
          </div>
          <Button :label="t('purchases.addVendor')" icon="pi pi-building" severity="secondary" @click="vendorDialogVisible = true" />
        </div>

        <form class="mt-5 space-y-4" @submit.prevent="createPurchase">
          <div class="grid gap-4 md:grid-cols-2">
            <div class="space-y-2">
              <label class="text-sm font-medium">{{ t("purchases.sourceLabel") }}</label>
              <select v-model="purchaseForm.source" class="w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm">
                <option value="MANUAL">{{ t("purchases.sourceManual") }}</option>
                <option value="RECEIVED_DOCUMENT">{{ t("purchases.sourceReceived") }}</option>
              </select>
            </div>
            <div class="space-y-2">
              <label class="text-sm font-medium">{{ t("purchases.vendorLabel") }}</label>
              <select
                v-model="purchaseForm.vendorId"
                class="w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm"
                :class="purchaseErrors.vendorId ? 'border-red-400' : ''"
              >
                <option value="">{{ t("purchases.vendorLabel") }}</option>
                <option v-for="vendor in vendors" :key="vendor.id" :value="vendor.id">{{ vendor.name }}</option>
              </select>
              <small v-if="purchaseErrors.vendorId" class="text-red-500">{{ purchaseErrors.vendorId }}</small>
            </div>
            <div class="space-y-2">
              <label class="text-sm font-medium">{{ t("purchases.purchaseDate") }}</label>
              <InputText v-model="purchaseForm.purchaseDate" type="date" />
            </div>
            <div class="space-y-2">
              <label class="text-sm font-medium">{{ t("purchases.dueDate") }}</label>
              <InputText v-model="purchaseForm.dueDate" type="date" />
            </div>
            <div class="space-y-2 md:col-span-2">
              <label class="text-sm font-medium">{{ t("purchases.picLabel") }}</label>
              <InputText v-model="purchaseForm.picName" />
            </div>
          </div>

          <div
            v-if="purchaseForm.source === 'RECEIVED_DOCUMENT'"
            class="rounded-[24px] border border-slate-200 bg-slate-50/70 p-4"
          >
            <p class="text-sm font-medium text-ink-950">{{ t("purchases.receiveDocHint") }}</p>
            <div class="mt-4 grid gap-4 md:grid-cols-3">
              <div class="space-y-2">
                <label class="text-sm font-medium">{{ t("purchases.sourceDocumentLabel") }}</label>
                <InputText v-model="purchaseForm.sourceDocumentNo" />
              </div>
              <div class="space-y-2">
                <label class="text-sm font-medium">{{ t("purchases.emailFromLabel") }}</label>
                <InputText v-model="purchaseForm.sourceEmailFrom" />
              </div>
              <div class="space-y-2">
                <label class="text-sm font-medium">{{ t("purchases.emailSubjectLabel") }}</label>
                <InputText v-model="purchaseForm.sourceEmailSubject" />
              </div>
            </div>
          </div>

          <div class="rounded-[24px] border border-slate-200 bg-slate-50/80 p-4">
            <div class="grid gap-4 md:grid-cols-[minmax(0,1fr)_110px_140px]">
              <div class="space-y-2">
                <label class="text-sm font-medium">{{ t("purchases.productLabel") }}</label>
                <select
                  v-model="draftItem.productId"
                  class="w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm"
                  :class="purchaseErrors.productId ? 'border-red-400' : ''"
                >
                  <option value="">{{ t("purchases.productLabel") }}</option>
                  <option v-for="product in products" :key="product.id" :value="product.id">
                    {{ product.name }} ({{ product.sku }})
                  </option>
                </select>
              </div>
              <div class="space-y-2">
                <label class="text-sm font-medium">{{ t("purchases.quantityLabel") }}</label>
                <InputNumber v-model="draftItem.quantity" input-class="w-full" class="w-full" :min="1" />
              </div>
              <div class="space-y-2">
                <label class="text-sm font-medium">{{ t("purchases.costLabel") }}</label>
                <InputNumber v-model="draftItem.cost" input-class="w-full" class="w-full" :min="0" />
              </div>
            </div>

            <div class="mt-4 flex justify-end">
              <Button :label="t('purchases.addItem')" icon="pi pi-plus" severity="secondary" type="button" @click="addDraftItem" />
            </div>
          </div>

          <Message v-if="submitError" severity="error" :closable="false">{{ submitError }}</Message>

          <div v-if="draftItems.length" class="space-y-3">
            <div v-for="item in draftItems" :key="item.productId" class="flex items-center justify-between rounded-[22px] bg-slate-50 px-4 py-3">
              <div>
                <p class="font-medium text-ink-950">{{ item.name }}</p>
                <p class="mt-1 text-sm text-slate-500">{{ item.sku }} x {{ item.quantity }}</p>
              </div>
              <div class="flex items-center gap-3">
                <p class="font-semibold text-ink-950">{{ formatCurrency(item.subtotal) }}</p>
                <Button icon="pi pi-trash" text rounded severity="danger" @click="removeDraftItem(item.productId)" />
              </div>
            </div>
          </div>
          <div v-else class="rounded-[22px] border border-dashed border-slate-200 bg-slate-50/60 px-4 py-6 text-center">
            <p class="font-medium text-ink-950">{{ t("purchases.draftEmpty") }}</p>
            <p class="mt-2 text-sm leading-6 text-slate-500">{{ t("purchases.draftEmptyDescription") }}</p>
          </div>

          <div class="rounded-[24px] bg-brand-500 px-5 py-4 text-white">
            <p class="text-sm text-white/70">{{ t("purchases.totalAmount") }}</p>
            <p class="mt-2 text-3xl font-semibold">{{ formatCurrency(purchaseTotal) }}</p>
          </div>

          <div class="flex justify-end">
            <Button :label="t('purchases.createPurchase')" icon="pi pi-check" :loading="savingPurchase" type="submit" />
          </div>
        </form>
      </section>
    </div>

    <DataTableCard
      :title="t('purchases.vendorTitle')"
      :subtitle="t('purchases.vendorSubtitle')"
      :column-defs="vendorColumns"
      :row-data="vendors"
      :loading="loading"
      :error-title="t('purchases.loadErrorTitle')"
      :error-message="loadError"
      :empty-title="t('purchases.vendorEmptyTitle')"
      :empty-description="t('purchases.vendorEmptyDescription')"
    >
      <template #state-action>
        <Button :label="t('common.retry')" icon="pi pi-refresh" severity="secondary" @click="loadPurchasingData" />
      </template>
    </DataTableCard>

    <Dialog v-model:visible="vendorDialogVisible" modal :header="t('purchases.addVendor')" class="w-[94vw] max-w-2xl">
      <form class="grid gap-4 md:grid-cols-2" @submit.prevent="createVendor">
        <div class="space-y-2">
          <label class="text-sm font-medium">{{ t("purchases.vendorName") }}</label>
          <InputText v-model="vendorForm.name" />
        </div>
        <div class="space-y-2">
          <label class="text-sm font-medium">{{ t("purchases.vendorEmail") }}</label>
          <InputText v-model="vendorForm.email" />
        </div>
        <div class="space-y-2">
          <label class="text-sm font-medium">{{ t("purchases.vendorPhone") }}</label>
          <InputText v-model="vendorForm.phone" />
        </div>
        <div class="space-y-2">
          <label class="text-sm font-medium">{{ t("purchases.picLabel") }}</label>
          <InputText v-model="vendorForm.picName" />
        </div>
        <div class="space-y-2 md:col-span-2">
          <label class="text-sm font-medium">{{ t("purchases.vendorAddress") }}</label>
          <InputText v-model="vendorForm.address" />
        </div>
        <div class="flex justify-end gap-3 pt-2 md:col-span-2">
          <Button type="button" :label="t('common.cancel')" severity="secondary" text @click="vendorDialogVisible = false" />
          <Button type="submit" :label="t('common.save')" :loading="savingVendor" />
        </div>
      </form>
    </Dialog>

    <Dialog v-model:visible="detailDialogVisible" modal :header="t('purchases.detailTitle')" class="w-[96vw] max-w-5xl">
      <template v-if="selectedPurchase">
        <div class="space-y-6">
          <div class="rounded-[28px] bg-slate-50 p-5">
            <div class="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
              <div>
                <p class="text-sm font-semibold uppercase tracking-[0.22em] text-brand-600">{{ selectedPurchase.purchaseNo }}</p>
                <h3 class="mt-2 text-2xl font-semibold text-ink-950">{{ selectedPurchase.vendor.name }}</h3>
                <p class="mt-2 text-sm leading-6 text-slate-500">{{ t("purchases.detailSubtitle") }}</p>
              </div>
              <div class="rounded-2xl bg-white px-4 py-3 text-right">
                <p class="text-xs uppercase tracking-[0.18em] text-slate-400">{{ t("purchases.vendorOutstanding") }}</p>
                <p class="mt-2 text-2xl font-semibold text-ink-950">{{ formatCurrency(selectedPurchase.outstandingAmount) }}</p>
              </div>
            </div>
          </div>

          <div class="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
            <div class="rounded-[22px] border border-slate-200 bg-white p-4">
              <p class="text-xs uppercase tracking-[0.18em] text-slate-400">{{ t("purchases.purchaseDate") }}</p>
              <p class="mt-2 font-semibold text-ink-950">{{ formatDate(selectedPurchase.purchaseDate) }}</p>
            </div>
            <div class="rounded-[22px] border border-slate-200 bg-white p-4">
              <p class="text-xs uppercase tracking-[0.18em] text-slate-400">{{ t("purchases.tablePaid") }}</p>
              <p class="mt-2 font-semibold text-ink-950">{{ formatCurrency(selectedPurchase.paidAmount) }}</p>
            </div>
            <div class="rounded-[22px] border border-slate-200 bg-white p-4">
              <p class="text-xs uppercase tracking-[0.18em] text-slate-400">{{ t("purchases.tableSource") }}</p>
              <p class="mt-2 font-semibold text-ink-950">{{ purchaseSourceLabel(selectedPurchase.source) }}</p>
            </div>
            <div class="rounded-[22px] border border-slate-200 bg-white p-4">
              <p class="text-xs uppercase tracking-[0.18em] text-slate-400">{{ t("purchases.picLabel") }}</p>
              <p class="mt-2 font-semibold text-ink-950">{{ selectedPurchase.picName || "-" }}</p>
            </div>
          </div>

          <div class="overflow-hidden rounded-[24px] border border-slate-200">
            <table class="min-w-full divide-y divide-slate-200 text-sm">
              <thead class="bg-slate-50 text-left text-slate-500">
                <tr>
                  <th class="px-5 py-3 font-medium">{{ t("purchases.productLabel") }}</th>
                  <th class="px-5 py-3 font-medium">{{ t("purchases.quantityLabel") }}</th>
                  <th class="px-5 py-3 font-medium">{{ t("purchases.costLabel") }}</th>
                  <th class="px-5 py-3 text-right font-medium">{{ t("purchases.totalAmount") }}</th>
                </tr>
              </thead>
              <tbody class="divide-y divide-slate-100 bg-white">
                <tr v-for="item in selectedPurchase.items" :key="`${selectedPurchase.id}-${item.productId}`">
                  <td class="px-5 py-4">
                    <p class="font-medium text-ink-950">{{ item.name }}</p>
                    <p class="mt-1 text-xs text-slate-400">{{ item.sku }}</p>
                  </td>
                  <td class="px-5 py-4">{{ item.quantity }}</td>
                  <td class="px-5 py-4">{{ formatCurrency(item.cost) }}</td>
                  <td class="px-5 py-4 text-right font-semibold text-ink-950">{{ formatCurrency(item.subtotal) }}</td>
                </tr>
              </tbody>
            </table>
          </div>

          <div class="grid gap-6 xl:grid-cols-[1.15fr_0.85fr]">
            <div class="space-y-3">
              <h4 class="section-title">{{ t("purchases.paymentTitle") }}</h4>
              <div
                v-for="payment in selectedPurchase.payments"
                :key="payment.id"
                class="rounded-[22px] border border-slate-200 bg-slate-50/70 px-4 py-3"
              >
                <div class="flex items-center justify-between gap-3">
                  <div>
                    <p class="font-medium text-ink-950">{{ payment.paymentNo }}</p>
                    <p class="mt-1 text-sm text-slate-500">{{ formatDate(payment.paymentDate) }} · {{ paymentMethodLabel(payment.method) }}</p>
                  </div>
                  <p class="font-semibold text-ink-950">{{ formatCurrency(payment.amount) }}</p>
                </div>
              </div>
              <div v-if="!selectedPurchase.payments.length" class="rounded-[22px] border border-dashed border-slate-200 bg-slate-50/60 px-4 py-5 text-sm text-slate-500">
                {{ t("purchases.statusUnpaid") }}
              </div>
            </div>

            <form class="space-y-4 rounded-[24px] border border-slate-200 bg-white p-4" @submit.prevent="createPayment">
              <div class="space-y-2">
                <label class="text-sm font-medium">{{ t("purchases.paymentAmount") }}</label>
                <InputNumber v-model="paymentForm.amount" input-class="w-full" class="w-full" :min="0.01" />
              </div>
              <div class="space-y-2">
                <label class="text-sm font-medium">{{ t("purchases.paymentDateLabel") }}</label>
                <InputText v-model="paymentForm.paymentDate" type="date" />
              </div>
              <div class="space-y-2">
                <label class="text-sm font-medium">{{ t("purchases.paymentMethod") }}</label>
                <select v-model="paymentForm.method" class="w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm">
                  <option value="BANK_TRANSFER">{{ t("purchases.paymentMethodBank") }}</option>
                  <option value="CASH">{{ t("purchases.paymentMethodCash") }}</option>
                  <option value="CHECK">{{ t("purchases.paymentMethodCheck") }}</option>
                  <option value="OTHER">{{ t("purchases.paymentMethodOther") }}</option>
                </select>
              </div>
              <div class="space-y-2">
                <label class="text-sm font-medium">{{ t("purchases.picLabel") }}</label>
                <InputText v-model="paymentForm.picName" />
              </div>
              <div class="space-y-2">
                <label class="text-sm font-medium">{{ t("purchases.paymentNote") }}</label>
                <InputText v-model="paymentForm.note" />
              </div>
              <div class="flex flex-col gap-3 sm:flex-row sm:justify-end">
                <Button type="button" :label="t('purchases.shareEmail')" icon="pi pi-envelope" severity="secondary" @click="sharePurchaseByEmail" />
                <Button type="submit" :label="t('purchases.savePayment')" icon="pi pi-wallet" :loading="savingPayment" />
              </div>
            </form>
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
import InputText from "primevue/inputtext";
import Message from "primevue/message";
import { useToast } from "primevue/usetoast";

import DataTableCard from "@/components/DataTableCard.vue";
import ModuleHero from "@/components/ModuleHero.vue";
import { useI18n } from "@/i18n";
import { productApi } from "@/services/products";
import { purchaseApi, type PurchasePayload, type VendorPaymentPayload } from "@/services/purchases";
import type { Product, Purchase, PurchaseDraftItem, Vendor } from "@/types/domain";
import { formatCurrency, formatDate } from "@/utils/formatters";

const { t } = useI18n();
const toast = useToast();

const loading = ref(false);
const savingPurchase = ref(false);
const savingVendor = ref(false);
const savingPayment = ref(false);
const loadError = ref("");
const submitError = ref("");
const vendors = ref<Vendor[]>([]);
const products = ref<Product[]>([]);
const purchases = ref<Purchase[]>([]);
const selectedPurchase = ref<Purchase | null>(null);
const detailDialogVisible = ref(false);
const vendorDialogVisible = ref(false);
const vendorFilter = ref("");
const statusFilter = ref<"ALL" | Purchase["status"]>("ALL");
const dateFrom = ref("");
const dateTo = ref("");

const purchaseForm = reactive({
  vendorId: "",
  source: "MANUAL" as Purchase["source"],
  purchaseDate: new Date().toISOString().slice(0, 10),
  dueDate: "",
  picName: "",
  sourceDocumentNo: "",
  sourceEmailFrom: "",
  sourceEmailSubject: "",
});

const purchaseErrors = reactive({
  vendorId: "",
  productId: "",
  quantity: "",
  cost: "",
});

const draftItem = reactive({
  productId: "",
  quantity: 1,
  cost: 0,
});

const draftItems = ref<PurchaseDraftItem[]>([]);

const vendorForm = reactive({
  name: "",
  email: "",
  phone: "",
  address: "",
  picName: "",
});

const paymentForm = reactive({
  amount: 0,
  paymentDate: new Date().toISOString().slice(0, 10),
  method: "BANK_TRANSFER" as VendorPaymentPayload["method"],
  note: "",
  picName: "",
});

const filteredPurchases = computed(() =>
  purchases.value.filter((purchase) => {
    const matchesVendor = !vendorFilter.value || purchase.vendor.id === vendorFilter.value;
    const matchesStatus = statusFilter.value === "ALL" || purchase.status === statusFilter.value;
    const matchesFrom = !dateFrom.value || purchase.purchaseDate.slice(0, 10) >= dateFrom.value;
    const matchesTo = !dateTo.value || purchase.purchaseDate.slice(0, 10) <= dateTo.value;
    return matchesVendor && matchesStatus && matchesFrom && matchesTo;
  }),
);

const purchaseTotal = computed(() => draftItems.value.reduce((sum, item) => sum + item.subtotal, 0));

const purchaseColumns = computed<ColDef[]>(() => [
  { field: "purchaseNo", headerName: t("purchases.tablePurchaseNo"), minWidth: 170 },
  { field: "vendor.name", headerName: t("purchases.tableVendor"), minWidth: 180, valueGetter: (params) => params.data.vendor.name },
  { field: "totalAmount", headerName: t("purchases.tableTotal"), minWidth: 130, valueFormatter: (params) => formatCurrency(Number(params.value ?? 0)) },
  { field: "paidAmount", headerName: t("purchases.tablePaid"), minWidth: 130, valueFormatter: (params) => formatCurrency(Number(params.value ?? 0)) },
  { field: "outstandingAmount", headerName: t("purchases.tableOutstanding"), minWidth: 140, valueFormatter: (params) => formatCurrency(Number(params.value ?? 0)) },
  { field: "purchaseDate", headerName: t("purchases.tableDate"), minWidth: 140, valueFormatter: (params) => formatDate(String(params.value ?? "")) },
  { field: "picName", headerName: t("purchases.tablePic"), minWidth: 130 },
  { field: "source", headerName: t("purchases.tableSource"), minWidth: 150, valueFormatter: (params) => purchaseSourceLabel(String(params.value) as Purchase["source"]) },
  { field: "status", headerName: t("purchases.tableStatus"), minWidth: 140, valueFormatter: (params) => purchaseStatusLabel(String(params.value) as Purchase["status"]) },
  {
    headerName: t("purchases.tableAction"),
    field: "id",
    sortable: false,
    filter: false,
    minWidth: 170,
    cellRenderer: (params: { data: Purchase }) => {
      const button = document.createElement("button");
      button.className = "rounded-lg bg-slate-100 px-3 py-1.5 text-xs font-medium text-slate-700";
      button.textContent = t("purchases.viewDetail");
      button.onclick = () => openPurchaseDetail(params.data);
      return button;
    },
  },
]);

const vendorColumns = computed<ColDef[]>(() => [
  { field: "name", headerName: t("purchases.vendorName"), minWidth: 180 },
  { field: "email", headerName: t("purchases.vendorEmail"), minWidth: 200 },
  { field: "phone", headerName: t("purchases.vendorPhone"), minWidth: 150 },
  { field: "picName", headerName: t("purchases.picLabel"), minWidth: 140 },
  { field: "totalPurchases", headerName: t("purchases.vendorTotalPurchases"), minWidth: 150, valueFormatter: (params) => formatCurrency(Number(params.value ?? 0)) },
  { field: "totalPaid", headerName: t("purchases.vendorTotalPaid"), minWidth: 150, valueFormatter: (params) => formatCurrency(Number(params.value ?? 0)) },
  { field: "outstandingAmount", headerName: t("purchases.vendorOutstanding"), minWidth: 160, valueFormatter: (params) => formatCurrency(Number(params.value ?? 0)) },
]);

onMounted(loadPurchasingData);

async function loadPurchasingData() {
  loading.value = true;
  loadError.value = "";

  try {
    const [vendorData, productData, purchaseData] = await Promise.all([
      purchaseApi.listVendors(),
      productApi.list(),
      purchaseApi.list(),
    ]);

    vendors.value = vendorData;
    products.value = productData;
    purchases.value = purchaseData;

    if (selectedPurchase.value) {
      selectedPurchase.value = purchaseData.find((item) => item.id === selectedPurchase.value?.id) ?? selectedPurchase.value;
    }
  } catch {
    vendors.value = [];
    products.value = [];
    purchases.value = [];
    loadError.value = t("purchases.loadErrorDescription");
  } finally {
    loading.value = false;
  }
}

function addDraftItem() {
  clearPurchaseErrors();
  submitError.value = "";

  if (!draftItem.productId) {
    purchaseErrors.productId = t("purchases.productRequired");
  }

  if (!draftItem.quantity || draftItem.quantity < 1) {
    purchaseErrors.quantity = t("purchases.quantityRequired");
  }

  if (draftItem.cost < 0) {
    purchaseErrors.cost = t("purchases.costRequired");
  }

  if (purchaseErrors.productId || purchaseErrors.quantity || purchaseErrors.cost) {
    return;
  }

  const product = products.value.find((item) => item.id === draftItem.productId);

  if (!product) {
    purchaseErrors.productId = t("purchases.productRequired");
    return;
  }

  const subtotal = draftItem.quantity * draftItem.cost;
  draftItems.value.push({
    productId: product.id,
    sku: product.sku,
    name: product.name,
    quantity: draftItem.quantity,
    cost: draftItem.cost,
    subtotal,
  });

  draftItem.productId = "";
  draftItem.quantity = 1;
  draftItem.cost = 0;
}

function removeDraftItem(productId: string) {
  draftItems.value = draftItems.value.filter((item) => item.productId !== productId);
}

async function createPurchase() {
  clearPurchaseErrors();
  submitError.value = "";

  if (!purchaseForm.vendorId) {
    purchaseErrors.vendorId = t("purchases.vendorRequired");
  }

  if (!draftItems.value.length) {
    submitError.value = t("purchases.itemsRequired");
  }

  if (purchaseErrors.vendorId || submitError.value) {
    return;
  }

  savingPurchase.value = true;

  try {
    const payload: PurchasePayload = {
      vendorId: purchaseForm.vendorId,
      source: purchaseForm.source,
      purchaseDate: new Date(`${purchaseForm.purchaseDate}T00:00:00.000Z`).toISOString(),
      dueDate: purchaseForm.dueDate ? new Date(`${purchaseForm.dueDate}T00:00:00.000Z`).toISOString() : undefined,
      picName: purchaseForm.picName.trim() || undefined,
      sourceDocumentNo: purchaseForm.sourceDocumentNo.trim() || undefined,
      sourceEmailFrom: purchaseForm.sourceEmailFrom.trim() || undefined,
      sourceEmailSubject: purchaseForm.sourceEmailSubject.trim() || undefined,
      items: draftItems.value.map((item) => ({
        productId: item.productId,
        quantity: item.quantity,
        cost: item.cost,
      })),
    };

    await purchaseApi.create(payload);

    toast.add({
      severity: "success",
      summary: t("common.success"),
      detail: t("purchases.purchaseCreated"),
      life: 3000,
    });

    resetPurchaseForm();
    await loadPurchasingData();
  } catch (error) {
    submitError.value = axios.isAxiosError(error)
      ? String(error.response?.data?.message || t("purchases.saveError"))
      : t("purchases.saveError");
  } finally {
    savingPurchase.value = false;
  }
}

async function createVendor() {
  savingVendor.value = true;

  try {
    await purchaseApi.createVendor({ ...vendorForm });
    toast.add({
      severity: "success",
      summary: t("common.success"),
      detail: t("purchases.vendorCreated"),
      life: 3000,
    });
    vendorDialogVisible.value = false;
    vendorForm.name = "";
    vendorForm.email = "";
    vendorForm.phone = "";
    vendorForm.address = "";
    vendorForm.picName = "";
    await loadPurchasingData();
  } catch {
    toast.add({
      severity: "error",
      summary: t("common.error"),
      detail: t("purchases.vendorError"),
      life: 3500,
    });
  } finally {
    savingVendor.value = false;
  }
}

function openPurchaseDetail(purchase: Purchase) {
  selectedPurchase.value = purchase;
  paymentForm.amount = 0;
  paymentForm.paymentDate = new Date().toISOString().slice(0, 10);
  paymentForm.method = "BANK_TRANSFER";
  paymentForm.note = "";
  paymentForm.picName = purchase.picName || purchase.vendor.picName || "";
  detailDialogVisible.value = true;
}

async function createPayment() {
  if (!selectedPurchase.value) {
    return;
  }

  if (!paymentForm.amount || paymentForm.amount <= 0) {
    toast.add({
      severity: "error",
      summary: t("common.error"),
      detail: t("purchases.amountRequired"),
      life: 3000,
    });
    return;
  }

  savingPayment.value = true;

  try {
    await purchaseApi.createPayment({
      purchaseId: selectedPurchase.value.id,
      amount: paymentForm.amount,
      paymentDate: new Date(`${paymentForm.paymentDate}T00:00:00.000Z`).toISOString(),
      method: paymentForm.method,
      note: paymentForm.note.trim() || undefined,
      picName: paymentForm.picName.trim() || undefined,
    });

    toast.add({
      severity: "success",
      summary: t("common.success"),
      detail: t("purchases.paymentCreated"),
      life: 3000,
    });

    await loadPurchasingData();
  } catch {
    toast.add({
      severity: "error",
      summary: t("common.error"),
      detail: t("purchases.paymentError"),
      life: 3500,
    });
  } finally {
    savingPayment.value = false;
  }
}

function sharePurchaseByEmail() {
  if (!selectedPurchase.value || typeof window === "undefined") {
    return;
  }

  const purchase = selectedPurchase.value;
  const subject = encodeURIComponent(t("purchases.shareSubject", { purchaseNo: purchase.purchaseNo }));
  const body = encodeURIComponent(
    [
      `${purchase.purchaseNo}`,
      `${purchase.vendor.name}`,
      `${t("purchases.tableTotal")}: ${formatCurrency(purchase.totalAmount)}`,
      `${t("purchases.tablePaid")}: ${formatCurrency(purchase.paidAmount)}`,
      `${t("purchases.tableOutstanding")}: ${formatCurrency(purchase.outstandingAmount)}`,
    ].join("\n"),
  );
  const target = purchase.vendor.email ? `${purchase.vendor.email}?subject=${subject}&body=${body}` : `?subject=${subject}&body=${body}`;
  window.location.href = `mailto:${target}`;
}

function purchaseStatusLabel(status: Purchase["status"]) {
  if (status === "PAID") return t("purchases.statusPaid");
  if (status === "PARTIAL") return t("purchases.statusPartial");
  return t("purchases.statusUnpaid");
}

function purchaseSourceLabel(source: Purchase["source"]) {
  return source === "RECEIVED_DOCUMENT" ? t("purchases.sourceReceived") : t("purchases.sourceManual");
}

function paymentMethodLabel(method: VendorPaymentPayload["method"]) {
  if (method === "CASH") return t("purchases.paymentMethodCash");
  if (method === "CHECK") return t("purchases.paymentMethodCheck");
  if (method === "OTHER") return t("purchases.paymentMethodOther");
  return t("purchases.paymentMethodBank");
}

function clearPurchaseErrors() {
  purchaseErrors.vendorId = "";
  purchaseErrors.productId = "";
  purchaseErrors.quantity = "";
  purchaseErrors.cost = "";
}

function resetPurchaseForm() {
  purchaseForm.vendorId = "";
  purchaseForm.source = "MANUAL";
  purchaseForm.purchaseDate = new Date().toISOString().slice(0, 10);
  purchaseForm.dueDate = "";
  purchaseForm.picName = "";
  purchaseForm.sourceDocumentNo = "";
  purchaseForm.sourceEmailFrom = "";
  purchaseForm.sourceEmailSubject = "";
  draftItems.value = [];
  draftItem.productId = "";
  draftItem.quantity = 1;
  draftItem.cost = 0;
}
</script>
