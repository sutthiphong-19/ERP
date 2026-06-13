export type UserRole = "ADMIN" | "EMPLOYEE";
export type AppModulePermission = "products" | "inventory" | "customers";

export interface SessionUser {
  id: string;
  username: string;
  role: UserRole;
  permissions: AppModulePermission[];
}

export interface LoginPayload {
  username: string;
  password: string;
}
