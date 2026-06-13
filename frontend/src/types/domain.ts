import type { AppModulePermission, UserRole } from "@/types/auth";

export interface EmployeeUserAccount {
  id: string;
  username: string;
  role: UserRole;
  permissions: AppModulePermission[];
}

export interface Employee {
  id: string;
  employeeCode: string;
  fullName: string;
  position: string;
  phone: string;
  startDate: string;
  user: EmployeeUserAccount | null;
}

export interface Product {
  id: string;
  sku: string;
  name: string;
  category: string;
  price: number;
  cost: number;
  stockQty: number;
}

export interface InventoryTransaction {
  id: string;
  transactionNo: string;
  productId: string;
  productSku: string;
  productName: string;
  type: "IN" | "OUT" | "SALE" | "ADJUST";
  quantity: number;
  note: string;
  currentStockQty: number;
  createdAt: string;
}

export interface Vendor {
  id: string;
  name: string;
  email: string;
  phone: string;
  address: string;
  picName: string;
  totalPurchases: number;
  totalPaid: number;
  outstandingAmount: number;
}

export interface PurchaseDraftItem {
  productId: string;
  sku: string;
  name: string;
  quantity: number;
  cost: number;
  subtotal: number;
}

export interface VendorPayment {
  id: string;
  paymentNo: string;
  amount: number;
  paymentDate: string;
  method: "BANK_TRANSFER" | "CASH" | "CHECK" | "OTHER";
  note: string;
  picName: string;
  createdAt: string;
}

export interface Purchase {
  id: string;
  purchaseNo: string;
  source: "MANUAL" | "RECEIVED_DOCUMENT";
  sourceDocumentNo: string;
  sourceEmailFrom: string;
  sourceEmailSubject: string;
  purchaseDate: string;
  dueDate: string;
  picName: string;
  totalAmount: number;
  paidAmount: number;
  outstandingAmount: number;
  status: "PAID" | "PARTIAL" | "UNPAID";
  vendor: {
    id: string;
    name: string;
    email: string;
    phone: string;
    picName: string;
  };
  items: PurchaseDraftItem[];
  payments: VendorPayment[];
}

export interface Customer {
  id: string;
  name: string;
  phone: string;
  email: string;
  address: string;
}

export interface SaleItem {
  productId?: string;
  sku: string;
  name: string;
  quantity: number;
  price: number;
  subtotal: number;
}

export interface Sale {
  id: string;
  saleNo: string;
  customerId?: string;
  customerName: string;
  totalAmount: number;
  createdAt: string;
  items: SaleItem[];
}
