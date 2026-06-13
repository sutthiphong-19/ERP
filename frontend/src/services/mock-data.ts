import type {
  Customer,
  InventoryTransaction,
  Product,
  Sale,
} from "@/types/domain";

export const mockProducts: Product[] = [
  { id: "p1", sku: "SKU-001", name: "Office Chair", category: "Furniture", price: 3200, cost: 2200, stockQty: 18 },
  { id: "p2", sku: "SKU-002", name: "Desk Lamp", category: "Lighting", price: 890, cost: 520, stockQty: 43 },
  { id: "p3", sku: "SKU-003", name: "Monitor 24\"", category: "Electronics", price: 4590, cost: 3480, stockQty: 12 },
];

export const mockInventoryTransactions: InventoryTransaction[] = [
  {
    id: "t1",
    transactionNo: "INV-20260609-T1A001",
    productId: "p1",
    productSku: "SKU-001",
    productName: "Office Chair",
    type: "IN",
    quantity: 25,
    note: "Restock supplier A",
    currentStockQty: 25,
    createdAt: "2026-06-09T09:30:00.000Z",
  },
  {
    id: "t2",
    transactionNo: "INV-20260609-T2A002",
    productId: "p2",
    productSku: "SKU-002",
    productName: "Desk Lamp",
    type: "OUT",
    quantity: 5,
    note: "Internal use",
    currentStockQty: 38,
    createdAt: "2026-06-09T13:00:00.000Z",
  },
  {
    id: "t3",
    transactionNo: "INV-20260610-T3A003",
    productId: "p3",
    productSku: "SKU-003",
    productName: "Monitor 24\"",
    type: "SALE",
    quantity: 3,
    note: "Sales invoice SO-24061",
    currentStockQty: 12,
    createdAt: "2026-06-10T02:15:00.000Z",
  },
];

export const mockCustomers: Customer[] = [
  { id: "c1", name: "Somsak Trading", phone: "081-111-2233", email: "buy@somsak.co.th", address: "Bangkok" },
  { id: "c2", name: "Northwind Retail", phone: "089-554-6611", email: "hello@northwind.com", address: "Chiang Mai" },
  { id: "c3", name: "Urban Space", phone: "082-900-1144", email: "procurement@urbanspace.io", address: "Rayong" },
];

export const mockSales: Sale[] = [
  {
    id: "s1",
    saleNo: "SO-202606-001",
    customerName: "Somsak Trading",
    totalAmount: 9620,
    createdAt: "2026-06-10T05:30:00.000Z",
    items: [
      { sku: "SKU-001", name: "Office Chair", quantity: 2, price: 3200, subtotal: 6400 },
      { sku: "SKU-002", name: "Desk Lamp", quantity: 2, price: 890, subtotal: 1780 },
      { sku: "SKU-003", name: "Monitor 24\"", quantity: 1, price: 4590, subtotal: 4590 }
    ]
  },
  {
    id: "s2",
    saleNo: "SO-202606-002",
    customerName: "Urban Space",
    totalAmount: 6400,
    createdAt: "2026-06-08T08:15:00.000Z",
    items: [{ sku: "SKU-001", name: "Office Chair", quantity: 2, price: 3200, subtotal: 6400 }]
  }
];
