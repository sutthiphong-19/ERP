import { api } from "@/services/http";
import type { Product } from "@/types/domain";

export interface ProductPayload {
  sku: string;
  name: string;
  category: string;
  cost: number;
  price: number;
  stockQty: number;
}

interface ProductResponse {
  data: Product[];
}

export const productApi = {
  async list(search = "") {
    const { data } = await api.get<ProductResponse>("/products", {
      params: { search },
    });

    return data.data;
  },
  async create(payload: ProductPayload) {
    const { data } = await api.post<{ data: Product }>("/products", payload);
    return data.data;
  },
  async update(id: string, payload: ProductPayload) {
    const { data } = await api.put<{ data: Product }>(`/products/${id}`, payload);
    return data.data;
  },
  async remove(id: string) {
    await api.delete(`/products/${id}`);
  },
};
