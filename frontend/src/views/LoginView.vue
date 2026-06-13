<template>
  <div class="relative flex min-h-screen items-center justify-center overflow-hidden p-4 sm:p-6">
    <div class="floating-orb floating-orb-a" />
    <div class="floating-orb floating-orb-b" />

    <div class="grid w-full max-w-7xl overflow-hidden rounded-[36px] border border-white/70 bg-white/[0.82] shadow-soft backdrop-blur-xl lg:grid-cols-[1.05fr_0.95fr]">
      <section class="hidden bg-ink-950 p-8 text-white lg:flex lg:flex-col lg:justify-between xl:p-10">
        <div>
          <div class="flex items-center justify-between gap-4">
            <div>
              <p class="text-sm uppercase tracking-[0.35em] text-white/60">{{ t("common.platformLabel") }}</p>
              <h1 class="hero-heading mt-4 text-5xl font-bold leading-tight">
                {{ t("auth.showcaseTitle") }}
              </h1>
            </div>
            <LanguageToggle />
          </div>

          <div class="mt-10 grid gap-4">
            <div class="rounded-[28px] border border-white/10 bg-white/5 p-5">
              <p class="text-sm text-white/60">{{ t("auth.showcaseCardModules") }}</p>
              <p class="mt-2 text-lg leading-8">{{ t("auth.showcaseModules") }}</p>
            </div>
            <div class="rounded-[28px] border border-white/10 bg-white/5 p-5">
              <p class="text-sm text-white/60">{{ t("auth.showcaseCardAccess") }}</p>
              <p class="mt-2 text-lg leading-8">{{ t("auth.showcaseAccess") }}</p>
            </div>
          </div>
        </div>

        <div class="rounded-[28px] border border-white/10 bg-white/5 p-5">
          <p class="text-sm text-white/60">{{ t("auth.helperTitle") }}</p>
          <p class="mt-2 text-lg leading-8 text-white/90">{{ t("auth.helperDescription") }}</p>
        </div>
      </section>

      <section class="p-6 sm:p-8 lg:p-10">
        <div class="mx-auto max-w-md">
          <div class="flex items-center justify-between gap-3 lg:hidden">
            <p class="text-sm uppercase tracking-[0.35em] text-brand-600">{{ t("auth.signInEyebrow") }}</p>
            <LanguageToggle />
          </div>
          <p class="hidden text-sm uppercase tracking-[0.35em] text-brand-600 lg:block">{{ t("auth.signInEyebrow") }}</p>
          <h2 class="hero-heading mt-4 text-3xl font-bold text-ink-950 sm:text-4xl">{{ t("auth.signInTitle") }}</h2>
          <p class="mt-3 text-sm leading-7 text-slate-500 sm:text-[15px]">{{ t("auth.signInDescription") }}</p>

          <form class="mt-8 space-y-4" @submit.prevent="handleSubmit">
            <div class="space-y-2">
              <label class="text-sm font-medium text-slate-700">{{ t("auth.username") }}</label>
              <InputText v-model="form.username" class="w-full" size="large" :invalid="Boolean(loginErrors.username)" />
              <small v-if="loginErrors.username" class="text-red-500">{{ loginErrors.username }}</small>
            </div>
            <div class="space-y-2">
              <label class="text-sm font-medium text-slate-700">{{ t("auth.password") }}</label>
              <Password
                v-model="form.password"
                input-class="w-full"
                class="w-full"
                toggle-mask
                :feedback="false"
                :invalid="Boolean(loginErrors.password)"
              />
              <small v-if="loginErrors.password" class="text-red-500">{{ loginErrors.password }}</small>
            </div>

            <Message v-if="errorMessage" severity="error" :closable="false">{{ errorMessage }}</Message>

            <Button
              type="submit"
              :label="t('auth.login')"
              icon="pi pi-sign-in"
              class="w-full"
              size="large"
              :loading="authStore.loading"
            />
          </form>

          <div class="mt-6 rounded-[24px] bg-slate-50 p-4 text-sm leading-6 text-slate-500">
            {{ t("auth.helperDescription") }}
          </div>
        </div>
      </section>
    </div>
  </div>
</template>

<script setup lang="ts">
import { reactive, ref } from "vue";
import { useRouter } from "vue-router";
import Button from "primevue/button";
import InputText from "primevue/inputtext";
import Message from "primevue/message";
import Password from "primevue/password";
import { useToast } from "primevue/usetoast";

import LanguageToggle from "@/components/LanguageToggle.vue";
import { useI18n } from "@/i18n";
import { useAuthStore } from "@/stores/auth";

const authStore = useAuthStore();
const router = useRouter();
const { t } = useI18n();
const toast = useToast();

const form = reactive({
  username: "",
  password: "",
});

const errorMessage = ref("");
const loginErrors = reactive({
  username: "",
  password: "",
});

async function handleSubmit() {
  errorMessage.value = "";
  clearLoginErrors();

  if (!validateLoginForm()) {
    errorMessage.value = t("common.formInvalid");
    return;
  }

  try {
    await authStore.login(form);
    toast.add({ severity: "success", summary: t("common.success"), detail: t("auth.loginSuccess"), life: 2500 });
    router.push("/dashboard");
  } catch {
    errorMessage.value = t("auth.loginFailed");
  }
}

function validateLoginForm() {
  let valid = true;

  if (!form.username.trim()) {
    loginErrors.username = t("auth.usernameRequired");
    valid = false;
  }

  if (!form.password.trim()) {
    loginErrors.password = t("auth.passwordRequired");
    valid = false;
  }

  return valid;
}

function clearLoginErrors() {
  loginErrors.username = "";
  loginErrors.password = "";
}
</script>
