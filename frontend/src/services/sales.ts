import { api } from "@/services/http";
import type { Sale } from "@/types/domain";

export interface SalePayload {
  customerId: string;
  items: Array<{
    productId: string;
    quantity: number;
  }>;
}

interface SaleResponse {
  data: Sale[];
}

export const saleApi = {
  async list() {
    const { data } = await api.get<SaleResponse>("/sales");
    return data.data;
  },
  async create(payload: SalePayload) {
    const { data } = await api.post<{ data: Sale }>("/sales", payload);
    return data.data;
  },
};
