import { currentLocale } from "@/i18n";

function toBrowserLocale() {
  return currentLocale.value === "th" ? "th-TH" : "en-US";
}

export function formatCurrency(value: number) {
  return new Intl.NumberFormat(toBrowserLocale(), {
    style: "currency",
    currency: "THB",
    maximumFractionDigits: 2,
  }).format(value);
}

export function formatDate(value: string) {
  return new Date(value).toLocaleDateString(toBrowserLocale(), {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

export function formatDateTime(value: string) {
  return new Date(value).toLocaleString(toBrowserLocale(), {
    year: "numeric",
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}
