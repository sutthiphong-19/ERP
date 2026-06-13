<template>
  <div class="page-shell">
    <ModuleHero
      :eyebrow="t('products.eyebrow')"
      :title="t('products.title')"
      :description="t('products.description')"
    >
      <template #action>
        <Button
          v-if="authStore.isAdmin"
          :label="t('products.addProduct')"
          icon="pi pi-plus"
          rounded
          @click="openCreateDialog"
        />
      </template>
    </ModuleHero>

    <DataTableCard
      :title="t('products.tableTitle')"
      :subtitle="t('products.tableSubtitle')"
      :column-defs="columnDefs"
      :row-data="products"
      :loading="loading"
      :error-title="t('products.loadErrorTitle')"
      :error-message="loadError"
      :empty-title="t('products.emptyTitle')"
      :empty-description="t('products.emptyDescription')"
    >
      <template #toolbar>
        <div class="flex w-full flex-col gap-3 md:flex-row">
          <IconField>
            <InputIcon class="pi pi-search" />
            <InputText
              v-model="search"
              :placeholder="t('products.searchPlaceholder')"
              class="w-full md:w-[260px]"
              @keyup.enter="loadProducts"
            />
          </IconField>
          <Button
            :label="t('products.searchAction')"
            icon="pi pi-search"
            severity="secondary"
            :loading="loading"
            @click="loadProducts"
          />
        </div>
      </template>

      <template #state-action>
        <Button :label="t('common.retry')" icon="pi pi-refresh" severity="secondary" @click="loadProducts" />
      </template>
    </DataTableCard>

    <Dialog
      v-model:visible="dialogVisible"
      modal
      :header="editingId ? t('products.dialogEdit') : t('products.dialogCreate')"
      class="w-[94vw] max-w-3xl"
    >
      <form class="grid gap-4 md:grid-cols-2" @submit.prevent="saveProduct">
        <div class="space-y-2">
          <label class="text-sm font-medium">{{ t("products.sku") }}</label>
          <InputText v-model="form.sku" :invalid="Boolean(formErrors.sku)" />
          <small v-if="formErrors.sku" class="text-red-500">{{ formErrors.sku }}</small>
        </div>
        <div class="space-y-2">
          <label class="text-sm font-medium">{{ t("products.name") }}</label>
          <InputText v-model="form.name" :invalid="Boolean(formErrors.name)" />
          <small v-if="formErrors.name" class="text-red-500">{{ formErrors.name }}</small>
        </div>
        <div class="space-y-2">
          <label class="text-sm font-medium">{{ t("products.category") }}</label>
          <InputText v-model="form.category" :invalid="Boolean(formErrors.category)" />
          <small v-if="formErrors.category" class="text-red-500">{{ formErrors.category }}</small>
        </div>
        <div class="space-y-2">
          <label class="text-sm font-medium">{{ t("products.stockQty") }}</label>
          <InputNumber v-model="form.stockQty" input-class="w-full" class="w-full" :min="0" />
          <small v-if="formErrors.stockQty" class="text-red-500">{{ formErrors.stockQty }}</small>
        </div>
        <div class="space-y-2">
          <label class="text-sm font-medium">{{ t("products.cost") }}</label>
          <InputNumber
            v-model="form.cost"
            input-class="w-full"
            class="w-full"
            mode="currency"
            currency="THB"
            locale="th-TH"
            :min="0"
          />
          <small v-if="formErrors.cost" class="text-red-500">{{ formErrors.cost }}</small>
        </div>
        <div class="space-y-2">
          <label class="text-sm font-medium">{{ t("products.price") }}</label>
          <InputNumber
            v-model="form.price"
            input-class="w-full"
            class="w-full"
            mode="currency"
            currency="THB"
            locale="th-TH"
            :min="0"
          />
          <small v-if="formErrors.price" class="text-red-500">{{ formErrors.price }}</small>
        </div>

        <Message v-if="submitError" severity="error" :closable="false" class="md:col-span-2">
          {{ submitError }}
        </Message>

        <div class="flex justify-end gap-3 pt-2 md:col-span-2">
          <Button type="button" :label="t('common.cancel')" severity="secondary" text @click="dialogVisible = false" />
          <Button type="submit" :label="t('common.save')" icon="pi pi-check" :loading="saving" />
        </div>
      </form>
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
import { useConfirm } from "primevue/useconfirm";
import { useToast } from "primevue/usetoast";

import DataTableCard from "@/components/DataTableCard.vue";
import ModuleHero from "@/components/ModuleHero.vue";
import { useI18n } from "@/i18n";
import { productApi, type ProductPayload } from "@/services/products";
import { useAuthStore } from "@/stores/auth";
import type { Product } from "@/types/domain";
import { formatCurrency } from "@/utils/formatters";

const authStore = useAuthStore();
const { t } = useI18n();
const confirm = useConfirm();
const toast = useToast();

const products = ref<Product[]>([]);
const search = ref("");
const dialogVisible = ref(false);
const editingId = ref<string | null>(null);
const saving = ref(false);
const loading = ref(false);
const loadError = ref("");
const submitError = ref("");

const form = reactive<ProductPayload>({
  sku: "",
  name: "",
  category: "",
  cost: 0,
  price: 0,
  stockQty: 0,
});

const formErrors = reactive({
  sku: "",
  name: "",
  category: "",
  cost: "",
  price: "",
  stockQty: "",
});

const columnDefs = computed<ColDef[]>(() => {
  const base: ColDef[] = [
    { field: "sku", headerName: t("products.tableSku") },
    { field: "name", headerName: t("products.tableName") },
    { field: "category", headerName: t("products.tableCategory") },
    {
      field: "cost",
      headerName: t("products.tableCost"),
      valueFormatter: (params) => formatCurrency(Number(params.value ?? 0)),
    },
    {
      field: "price",
      headerName: t("products.tablePrice"),
      valueFormatter: (params) => formatCurrency(Number(params.value ?? 0)),
    },
    { field: "stockQty", headerName: t("products.tableStockQty") },
  ];

  if (authStore.isAdmin) {
    base.push({
      headerName: t("products.tableAction"),
      field: "id",
      sortable: false,
      filter: false,
      minWidth: 180,
      cellRenderer: (params: { data: Product }) => {
        const wrapper = document.createElement("div");
        wrapper.className = "flex gap-2 py-2";

        const editButton = document.createElement("button");
        editButton.className = "rounded-lg bg-slate-100 px-3 py-1 text-xs font-medium";
        editButton.textContent = t("common.edit");
        editButton.onclick = () => openEditDialog(params.data);

        const deleteButton = document.createElement("button");
        deleteButton.className = "rounded-lg bg-red-50 px-3 py-1 text-xs font-medium text-red-600";
        deleteButton.textContent = t("common.delete");
        deleteButton.onclick = () => confirmDelete(params.data);

        wrapper.append(editButton, deleteButton);
        return wrapper;
      },
    });
  }

  return base;
});

onMounted(loadProducts);

async function loadProducts() {
  loading.value = true;
  loadError.value = "";

  try {
    products.value = await productApi.list(search.value);
  } catch {
    products.value = [];
    loadError.value = t("products.loadErrorDescription");
  } finally {
    loading.value = false;
  }
}

function resetForm() {
  form.sku = "";
  form.name = "";
  form.category = "";
  form.cost = 0;
  form.price = 0;
  form.stockQty = 0;
  editingId.value = null;
  submitError.value = "";
  clearFormErrors();
}

function openCreateDialog() {
  resetForm();
  dialogVisible.value = true;
}

function openEditDialog(product: Product) {
  editingId.value = product.id;
  form.sku = product.sku;
  form.name = product.name;
  form.category = product.category;
  form.cost = product.cost;
  form.price = product.price;
  form.stockQty = product.stockQty;
  submitError.value = "";
  clearFormErrors();
  dialogVisible.value = true;
}

async function saveProduct() {
  clearFormErrors();
  submitError.value = "";

  if (!validateForm()) {
    submitError.value = t("common.formInvalid");
    return;
  }

  saving.value = true;

  try {
    if (editingId.value) {
      await productApi.update(editingId.value, { ...form });
      toast.add({
        severity: "success",
        summary: t("common.success"),
        detail: t("products.updateSuccess"),
        life: 3000,
      });
    } else {
      await productApi.create({ ...form });
      toast.add({
        severity: "success",
        summary: t("common.success"),
        detail: t("products.createSuccess"),
        life: 3000,
      });
    }

    dialogVisible.value = false;
    await loadProducts();
    resetForm();
  } catch (error) {
    submitError.value = axios.isAxiosError(error)
      ? String(error.response?.data?.message || t("products.saveError"))
      : error instanceof Error
        ? error.message
        : t("products.saveError");

    toast.add({
      severity: "error",
      summary: t("common.error"),
      detail: t("products.saveError"),
      life: 3500,
    });
  } finally {
    saving.value = false;
  }
}

function validateForm() {
  let valid = true;

  if (!form.sku.trim()) {
    formErrors.sku = t("common.required");
    valid = false;
  }

  if (!form.name.trim()) {
    formErrors.name = t("common.required");
    valid = false;
  }

  if (!form.category.trim()) {
    formErrors.category = t("common.required");
    valid = false;
  }

  if (form.cost < 0) {
    formErrors.cost = t("common.required");
    valid = false;
  }

  if (form.price < 0) {
    formErrors.price = t("common.required");
    valid = false;
  }

  if (form.stockQty < 0) {
    formErrors.stockQty = t("common.required");
    valid = false;
  }

  return valid;
}

function clearFormErrors() {
  formErrors.sku = "";
  formErrors.name = "";
  formErrors.category = "";
  formErrors.cost = "";
  formErrors.price = "";
  formErrors.stockQty = "";
}

function confirmDelete(product: Product) {
  confirm.require({
    header: t("common.deleteConfirmHeader"),
    message: `${product.name} - ${t("common.deleteConfirmMessage")}`,
    icon: "pi pi-trash",
    acceptClass: "p-button-danger",
    acceptLabel: t("common.delete"),
    rejectLabel: t("common.cancel"),
    accept: async () => {
      try {
        await productApi.remove(product.id);
        await loadProducts();
        toast.add({
          severity: "success",
          summary: t("common.success"),
          detail: t("products.deleteSuccess"),
          life: 3000,
        });
      } catch {
        toast.add({
          severity: "error",
          summary: t("common.error"),
          detail: t("products.deleteError"),
          life: 3500,
        });
      }
    },
  });
}
</script>
