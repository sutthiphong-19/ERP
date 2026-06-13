import { api } from "@/services/http";
import type { Employee } from "@/types/domain";
import type { AppModulePermission } from "@/types/auth";

interface EmployeeResponse {
  data: Employee[];
}

export interface EmployeePayload {
  employeeCode: string;
  fullName: string;
  position: string;
  phone: string;
  startDate: string;
  account?: {
    enabled: boolean;
    username?: string;
    password?: string;
    permissions?: AppModulePermission[];
  };
}

export const employeeApi = {
  async list(search = "") {
    const { data } = await api.get<EmployeeResponse>("/employees", {
      params: { search },
    });

    return data.data;
  },
  async create(payload: EmployeePayload) {
    const { data } = await api.post<{ data: Employee }>("/employees", payload);
    return data.data;
  },
  async update(id: string, payload: EmployeePayload) {
    const { data } = await api.put<{ data: Employee }>(`/employees/${id}`, payload);
    return data.data;
  },
  async remove(id: string) {
    await api.delete(`/employees/${id}`);
  },
};
