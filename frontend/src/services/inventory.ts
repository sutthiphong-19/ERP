import { api } from "@/services/http";
import type { InventoryTransaction } from "@/types/domain";

export interface InventoryTransactionPayload {
  productId: string;
  type: "IN" | "OUT";
  quantity: number;
  note?: string;
}

interface InventoryResponse {
  data: InventoryTransaction[];
}

export const inventoryApi = {
  async list() {
    const { data } = await api.get<InventoryResponse>("/inventory");
    return data.data;
  },
  async create(payload: InventoryTransactionPayload) {
    const { data } = await api.post<{ data: InventoryTransaction }>("/inventory", payload);
    return data.data;
  },
};
