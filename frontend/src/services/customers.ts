import { api } from "@/services/http";
import type { Customer } from "@/types/domain";

interface CustomerResponse {
  data: Customer[];
}

export const customerApi = {
  async list(search = "") {
    const { data } = await api.get<CustomerResponse>("/customers", {
      params: { search },
    });

    return data.data;
  },
};
