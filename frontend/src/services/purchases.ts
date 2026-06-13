import { api } from "@/services/http";
import type { Purchase, Vendor, VendorPayment } from "@/types/domain";

export interface VendorPayload {
  name: string;
  email?: string;
  phone?: string;
  address?: string;
  picName?: string;
}

export interface PurchasePayload {
  vendorId: string;
  source: "MANUAL" | "RECEIVED_DOCUMENT";
  sourceDocumentNo?: string;
  sourceEmailFrom?: string;
  sourceEmailSubject?: string;
  purchaseDate: string;
  dueDate?: string;
  picName?: string;
  items: Array<{
    productId: string;
    quantity: number;
    cost: number;
  }>;
}

export interface VendorPaymentPayload {
  purchaseId: string;
  amount: number;
  paymentDate: string;
  method: "BANK_TRANSFER" | "CASH" | "CHECK" | "OTHER";
  note?: string;
  picName?: string;
}

interface PurchaseResponse {
  data: Purchase[];
}

interface VendorResponse {
  data: Vendor[];
}

export const purchaseApi = {
  async list(params?: { vendorId?: string; from?: string; to?: string }) {
    const { data } = await api.get<PurchaseResponse>("/purchases", { params });
    return data.data;
  },
  async create(payload: PurchasePayload) {
    const { data } = await api.post<{ data: Purchase }>("/purchases", payload);
    return data.data;
  },
  async listVendors() {
    const { data } = await api.get<VendorResponse>("/purchases/vendors");
    return data.data;
  },
  async createVendor(payload: VendorPayload) {
    const { data } = await api.post<{ data: Vendor }>("/purchases/vendors", payload);
    return data.data;
  },
  async createPayment(payload: VendorPaymentPayload) {
    const { data } = await api.post<{ data: VendorPayment }>("/purchases/payments", payload);
    return data.data;
  },
};
