<template>
  <div class="page-shell">
    <ModuleHero
      :eyebrow="t('employees.eyebrow')"
      :title="t('employees.title')"
      :description="t('employees.description')"
    >
      <template #action>
        <Button
          v-if="authStore.isAdmin"
          :label="t('employees.addEmployee')"
          icon="pi pi-plus"
          rounded
          @click="openCreateDialog"
        />
      </template>
    </ModuleHero>

    <DataTableCard
      :title="t('employees.tableTitle')"
      :subtitle="t('employees.tableSubtitle')"
      :column-defs="columnDefs"
      :row-data="employees"
      :loading="loading"
      :error-title="t('employees.loadErrorTitle')"
      :error-message="loadError"
      :empty-title="t('employees.emptyTitle')"
      :empty-description="t('employees.emptyDescription')"
    >
      <template #toolbar>
        <div class="flex w-full flex-col gap-3 md:flex-row">
          <IconField>
            <InputIcon class="pi pi-search" />
            <InputText
              v-model="search"
              :placeholder="t('employees.searchPlaceholder')"
              class="w-full md:w-[260px]"
              @keyup.enter="loadEmployees"
            />
          </IconField>
          <Button
            :label="t('employees.searchAction')"
            icon="pi pi-search"
            severity="secondary"
            :loading="loading"
            @click="loadEmployees"
          />
        </div>
      </template>

      <template #state-action>
        <Button :label="t('common.retry')" icon="pi pi-refresh" severity="secondary" @click="loadEmployees" />
      </template>
    </DataTableCard>

    <Dialog
      v-model:visible="dialogVisible"
      modal
      :header="editingId ? t('employees.dialogEdit') : t('employees.dialogCreate')"
      class="w-[94vw] max-w-3xl"
    >
      <form class="grid gap-4 md:grid-cols-2" @submit.prevent="saveEmployee">
        <div class="space-y-2">
          <label class="text-sm font-medium">{{ t("employees.employeeCode") }}</label>
          <InputText v-model="form.employeeCode" :invalid="Boolean(formErrors.employeeCode)" />
          <small v-if="formErrors.employeeCode" class="text-red-500">{{ formErrors.employeeCode }}</small>
        </div>
        <div class="space-y-2">
          <label class="text-sm font-medium">{{ t("employees.fullName") }}</label>
          <InputText v-model="form.fullName" :invalid="Boolean(formErrors.fullName)" />
          <small v-if="formErrors.fullName" class="text-red-500">{{ formErrors.fullName }}</small>
        </div>
        <div class="space-y-2">
          <label class="text-sm font-medium">{{ t("employees.position") }}</label>
          <InputText v-model="form.position" :invalid="Boolean(formErrors.position)" />
          <small v-if="formErrors.position" class="text-red-500">{{ formErrors.position }}</small>
        </div>
        <div class="space-y-2">
          <label class="text-sm font-medium">{{ t("employees.phone") }}</label>
          <InputText v-model="form.phone" :invalid="Boolean(formErrors.phone)" />
          <small v-if="formErrors.phone" class="text-red-500">{{ formErrors.phone }}</small>
        </div>
        <div class="space-y-2 md:col-span-2">
          <label class="text-sm font-medium">{{ t("employees.startDate") }}</label>
          <InputText v-model="form.startDate" type="date" :invalid="Boolean(formErrors.startDate)" />
          <small v-if="formErrors.startDate" class="text-red-500">{{ formErrors.startDate }}</small>
        </div>

        <div class="rounded-[24px] border border-slate-200 bg-slate-50/70 p-4 md:col-span-2">
          <div class="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p class="text-sm font-semibold text-ink-950">{{ t("employees.accountSection") }}</p>
              <p class="mt-1 text-sm text-slate-500">
                {{ form.account.enabled ? t("employees.accountActive") : t("employees.accountInactive") }}
              </p>
            </div>

            <label class="flex items-center gap-3 text-sm font-medium text-ink-950">
              <input
                v-model="form.account.enabled"
                type="checkbox"
                class="h-4 w-4 rounded border-slate-300 text-brand-600 focus:ring-brand-500"
              />
              <span>{{ t("employees.accountEnabled") }}</span>
            </label>
          </div>

          <div v-if="form.account.enabled" class="mt-4 grid gap-4 md:grid-cols-2">
            <div class="space-y-2">
              <label class="text-sm font-medium">{{ t("employees.accountUsername") }}</label>
              <InputText v-model="form.account.username" :invalid="Boolean(formErrors.accountUsername)" />
              <small v-if="formErrors.accountUsername" class="text-red-500">{{ formErrors.accountUsername }}</small>
            </div>
            <div class="space-y-2">
              <label class="text-sm font-medium">{{ t("employees.accountPassword") }}</label>
              <InputText v-model="form.account.password" type="password" :invalid="Boolean(formErrors.accountPassword)" />
              <small v-if="formErrors.accountPassword" class="text-red-500">{{ formErrors.accountPassword }}</small>
              <small v-else-if="editingId" class="text-slate-500">{{ t("employees.accountPasswordHint") }}</small>
            </div>
            <div class="space-y-2 md:col-span-2">
              <label class="text-sm font-medium">{{ t("employees.modulePermissions") }}</label>
              <div class="grid gap-3 sm:grid-cols-3">
                <label
                  v-for="permission in permissionOptions"
                  :key="permission"
                  class="flex items-center gap-3 rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm text-ink-950"
                >
                  <input
                    :checked="form.account.permissions.includes(permission)"
                    type="checkbox"
                    class="h-4 w-4 rounded border-slate-300 text-brand-600 focus:ring-brand-500"
                    @change="togglePermission(permission)"
                  />
                  <span>{{ permissionLabel(permission) }}</span>
                </label>
              </div>
              <small v-if="formErrors.accountPermissions" class="text-red-500">{{ formErrors.accountPermissions }}</small>
            </div>
          </div>
        </div>

        <Message v-if="submitError" severity="error" :closable="false" class="md:col-span-2">
          {{ submitError }}
        </Message>

        <div class="flex justify-end gap-3 pt-2 md:col-span-2">
          <Button type="button" :label="t('common.cancel')" severity="secondary" text @click="dialogVisible = false" />
          <Button type="submit" :label="t('employees.save')" icon="pi pi-check" :loading="saving" />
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
import InputText from "primevue/inputtext";
import Message from "primevue/message";
import { useConfirm } from "primevue/useconfirm";
import { useToast } from "primevue/usetoast";

import DataTableCard from "@/components/DataTableCard.vue";
import ModuleHero from "@/components/ModuleHero.vue";
import { useI18n } from "@/i18n";
import { employeeApi, type EmployeePayload } from "@/services/employees";
import { useAuthStore } from "@/stores/auth";
import type { AppModulePermission } from "@/types/auth";
import type { Employee } from "@/types/domain";
import { formatDate } from "@/utils/formatters";

const authStore = useAuthStore();
const { t } = useI18n();
const confirm = useConfirm();
const toast = useToast();
const permissionOptions: AppModulePermission[] = ["products", "inventory", "customers"];

const employees = ref<Employee[]>([]);
const search = ref("");
const dialogVisible = ref(false);
const editingId = ref<string | null>(null);
const saving = ref(false);
const loading = ref(false);
const loadError = ref("");
const submitError = ref("");

const form = reactive<{
  employeeCode: string;
  fullName: string;
  position: string;
  phone: string;
  startDate: string;
  account: {
    enabled: boolean;
    username: string;
    password: string;
    permissions: AppModulePermission[];
  };
}>({
  employeeCode: "",
  fullName: "",
  position: "",
  phone: "",
  startDate: "",
  account: {
    enabled: false,
    username: "",
    password: "",
    permissions: ["products", "inventory", "customers"],
  },
});

const formErrors = reactive({
  employeeCode: "",
  fullName: "",
  position: "",
  phone: "",
  startDate: "",
  accountUsername: "",
  accountPassword: "",
  accountPermissions: "",
});

const columnDefs = computed<ColDef[]>(() => {
  const base: ColDef[] = [
    { field: "employeeCode", headerName: t("employees.tableCode") },
    { field: "fullName", headerName: t("employees.tableName") },
    { field: "position", headerName: t("employees.tablePosition") },
    { field: "phone", headerName: t("employees.tablePhone") },
    {
      field: "user",
      headerName: t("employees.tableAccount"),
      minWidth: 220,
      valueFormatter: (params) =>
        params.value?.username
          ? `${t("employees.accountActive")} - ${params.value.username} (${formatPermissions(params.value.permissions)})`
          : t("employees.accountInactive"),
    },
    {
      field: "startDate",
      headerName: t("employees.tableStartDate"),
      valueFormatter: (params) => formatDate(String(params.value ?? "")),
    },
  ];

  if (authStore.isAdmin) {
    base.push({
      headerName: t("employees.tableAction"),
      field: "id",
      sortable: false,
      filter: false,
      minWidth: 180,
      cellRenderer: (params: { data: Employee }) => {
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

onMounted(loadEmployees);

async function loadEmployees() {
  loading.value = true;
  loadError.value = "";

  try {
    employees.value = await employeeApi.list(search.value);
  } catch {
    employees.value = [];
    loadError.value = t("employees.loadErrorDescription");
  } finally {
    loading.value = false;
  }
}

function resetForm() {
  form.employeeCode = "";
  form.fullName = "";
  form.position = "";
  form.phone = "";
  form.startDate = "";
  form.account.enabled = false;
  form.account.username = "";
  form.account.password = "";
  form.account.permissions = ["products", "inventory", "customers"];
  editingId.value = null;
  submitError.value = "";
  clearFormErrors();
}

function openCreateDialog() {
  resetForm();
  dialogVisible.value = true;
}

function openEditDialog(employee: Employee) {
  editingId.value = employee.id;
  form.employeeCode = employee.employeeCode;
  form.fullName = employee.fullName;
  form.position = employee.position;
  form.phone = employee.phone;
  form.startDate = employee.startDate.slice(0, 10);
  form.account.enabled = Boolean(employee.user);
  form.account.username = employee.user?.username ?? "";
  form.account.password = "";
  form.account.permissions = employee.user?.permissions?.length
    ? [...employee.user.permissions]
    : ["products", "inventory", "customers"];
  submitError.value = "";
  clearFormErrors();
  dialogVisible.value = true;
}

async function saveEmployee() {
  clearFormErrors();
  submitError.value = "";

  if (!validateForm()) {
    submitError.value = t("common.formInvalid");
    return;
  }

  const payload: EmployeePayload = {
    employeeCode: form.employeeCode.trim(),
    fullName: form.fullName.trim(),
    position: form.position.trim(),
    phone: form.phone.trim(),
    startDate: form.startDate,
    account: form.account.enabled
      ? {
          enabled: true,
          username: form.account.username.trim(),
          password: form.account.password.trim() || undefined,
          permissions: [...form.account.permissions],
        }
      : {
          enabled: false,
        },
  };

  saving.value = true;

  try {
    if (editingId.value) {
      await employeeApi.update(editingId.value, payload);
      toast.add({
        severity: "success",
        summary: t("common.success"),
        detail: t("employees.updateSuccess"),
        life: 3000,
      });
    } else {
      await employeeApi.create(payload);
      toast.add({
        severity: "success",
        summary: t("common.success"),
        detail: t("employees.createSuccess"),
        life: 3000,
      });
    }

    dialogVisible.value = false;
    await loadEmployees();
    resetForm();
  } catch (error) {
    submitError.value = axios.isAxiosError(error)
      ? String(error.response?.data?.message || t("employees.saveError"))
      : error instanceof Error
        ? error.message
        : t("employees.saveError");

    toast.add({
      severity: "error",
      summary: t("common.error"),
      detail: t("employees.saveError"),
      life: 3500,
    });
  } finally {
    saving.value = false;
  }
}

function validateForm() {
  let valid = true;
  const phonePattern = /^[0-9+\-\s()]{8,20}$/;

  if (!form.employeeCode.trim()) {
    formErrors.employeeCode = t("common.required");
    valid = false;
  }

  if (!form.fullName.trim()) {
    formErrors.fullName = t("common.required");
    valid = false;
  }

  if (!form.position.trim()) {
    formErrors.position = t("common.required");
    valid = false;
  }

  if (!form.phone.trim()) {
    formErrors.phone = t("common.required");
    valid = false;
  } else if (!phonePattern.test(form.phone.trim())) {
    formErrors.phone = t("common.invalidPhone");
    valid = false;
  }

  if (!form.startDate.trim()) {
    formErrors.startDate = t("common.required");
    valid = false;
  }

  if (form.account.enabled) {
    if (!form.account.username.trim()) {
      formErrors.accountUsername = t("employees.usernameRequired");
      valid = false;
    } else if (form.account.username.trim().length < 3) {
      formErrors.accountUsername = t("employees.usernameMinLength");
      valid = false;
    }

    const needsPassword = !editingId.value || !employees.value.find((employee) => employee.id === editingId.value)?.user;

    if (needsPassword && !form.account.password.trim()) {
      formErrors.accountPassword = t("employees.passwordRequired");
      valid = false;
    } else if (form.account.password.trim() && form.account.password.trim().length < 6) {
      formErrors.accountPassword = t("employees.passwordMinLength");
      valid = false;
    }

    if (!form.account.permissions.length) {
      formErrors.accountPermissions = t("employees.permissionsRequired");
      valid = false;
    }
  }

  return valid;
}

function clearFormErrors() {
  formErrors.employeeCode = "";
  formErrors.fullName = "";
  formErrors.position = "";
  formErrors.phone = "";
  formErrors.startDate = "";
  formErrors.accountUsername = "";
  formErrors.accountPassword = "";
  formErrors.accountPermissions = "";
}

function togglePermission(permission: AppModulePermission) {
  if (form.account.permissions.includes(permission)) {
    form.account.permissions = form.account.permissions.filter((item) => item !== permission);
    return;
  }

  form.account.permissions = [...form.account.permissions, permission];
}

function permissionLabel(permission: AppModulePermission) {
  if (permission === "products") {
    return t("employees.moduleProducts");
  }

  if (permission === "inventory") {
    return t("employees.moduleInventory");
  }

  return t("employees.moduleCustomers");
}

function formatPermissions(permissions: AppModulePermission[] = []) {
  return permissions.map((permission) => permissionLabel(permission)).join(", ");
}

function confirmDelete(employee: Employee) {
  confirm.require({
    header: t("common.deleteConfirmHeader"),
    message: `${employee.fullName} - ${t("common.deleteConfirmMessage")}`,
    icon: "pi pi-trash",
    acceptClass: "p-button-danger",
    acceptLabel: t("common.delete"),
    rejectLabel: t("common.cancel"),
    accept: async () => {
      try {
        await employeeApi.remove(employee.id);
        await loadEmployees();
        toast.add({
          severity: "success",
          summary: t("common.success"),
          detail: t("employees.deleteSuccess"),
          life: 3000,
        });
      } catch {
        toast.add({
          severity: "error",
          summary: t("common.error"),
          detail: t("employees.deleteError"),
          life: 3500,
        });
      }
    },
  });
}
</script>
