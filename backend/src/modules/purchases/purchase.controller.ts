import type { Request, Response } from "express";
import { PaymentMethod, PurchaseSource } from "@prisma/client";
import { z } from "zod";

import { prisma } from "../../lib/prisma";
import { getErrorResponse } from "../../lib/handle-error";

const vendorSchema = z.object({
  name: z.string().trim().min(1),
  email: z.string().trim().email().optional().or(z.literal("")),
  phone: z.string().trim().optional().or(z.literal("")),
  address: z.string().trim().optional().or(z.literal("")),
  picName: z.string().trim().optional().or(z.literal("")),
});

const purchaseItemSchema = z.object({
  productId: z.string().min(1),
  quantity: z.coerce.number().int().min(1),
  cost: z.coerce.number().min(0),
});

const purchaseSchema = z.object({
  vendorId: z.string().min(1),
  source: z.enum([PurchaseSource.MANUAL, PurchaseSource.RECEIVED_DOCUMENT]).default(PurchaseSource.MANUAL),
  sourceDocumentNo: z.string().trim().optional().or(z.literal("")),
  sourceEmailFrom: z.string().trim().optional().or(z.literal("")),
  sourceEmailSubject: z.string().trim().optional().or(z.literal("")),
  purchaseDate: z.string().datetime(),
  dueDate: z.string().datetime().optional().or(z.literal("")),
  picName: z.string().trim().optional().or(z.literal("")),
  items: z.array(purchaseItemSchema).min(1),
});

const paymentSchema = z.object({
  purchaseId: z.string().min(1),
  amount: z.coerce.number().min(0.01),
  paymentDate: z.string().datetime(),
  method: z.enum([
    PaymentMethod.BANK_TRANSFER,
    PaymentMethod.CASH,
    PaymentMethod.CHECK,
    PaymentMethod.OTHER,
  ]),
  note: z.string().trim().optional().or(z.literal("")),
  picName: z.string().trim().optional().or(z.literal("")),
});

export async function listVendors(_req: Request, res: Response) {
  try {
    const vendors = await prisma.vendor.findMany({
      include: {
        purchases: {
          include: {
            payments: true,
          },
        },
      },
      orderBy: {
        name: "asc",
      },
    });

    return res.json({
      data: vendors.map(mapVendorSummary),
    });
  } catch (error) {
    const response = getErrorResponse(error);
    return res.status(response.status).json(response.body);
  }
}

export async function createVendor(req: Request, res: Response) {
  try {
    const body = vendorSchema.parse(req.body);
    const vendor = await prisma.vendor.create({
      data: {
        name: body.name,
        email: body.email || undefined,
        phone: body.phone || undefined,
        address: body.address || undefined,
        picName: body.picName || undefined,
      },
      include: {
        purchases: {
          include: {
            payments: true,
          },
        },
      },
    });

    return res.status(201).json({
      message: "Vendor created",
      data: mapVendorSummary(vendor),
    });
  } catch (error) {
    const response = getErrorResponse(error);
    return res.status(response.status).json(response.body);
  }
}

export async function updateVendor(req: Request, res: Response) {
  try {
    const body = vendorSchema.parse(req.body);
    const vendor = await prisma.vendor.update({
      where: {
        id: req.params.id,
      },
      data: {
        name: body.name,
        email: body.email || undefined,
        phone: body.phone || undefined,
        address: body.address || undefined,
        picName: body.picName || undefined,
      },
      include: {
        purchases: {
          include: {
            payments: true,
          },
        },
      },
    });

    return res.json({
      message: "Vendor updated",
      data: mapVendorSummary(vendor),
    });
  } catch (error) {
    const response = getErrorResponse(error);
    return res.status(response.status).json(response.body);
  }
}

export async function listPurchases(req: Request, res: Response) {
  try {
    const vendorId = String(req.query.vendorId || "");
    const from = String(req.query.from || "");
    const to = String(req.query.to || "");

    const purchases = await prisma.purchase.findMany({
      where: {
        vendorId: vendorId || undefined,
        purchaseDate:
          from || to
            ? {
                gte: from ? new Date(from) : undefined,
                lte: to ? new Date(to) : undefined,
              }
            : undefined,
      },
      include: {
        vendor: true,
        items: {
          include: {
            product: true,
          },
        },
        payments: {
          orderBy: {
            paymentDate: "desc",
          },
        },
      },
      orderBy: {
        purchaseDate: "desc",
      },
    });

    return res.json({
      data: purchases.map(mapPurchase),
    });
  } catch (error) {
    const response = getErrorResponse(error);
    return res.status(response.status).json(response.body);
  }
}

export async function createPurchase(req: Request, res: Response) {
  try {
    const authUser = req.user;

    if (!authUser) {
      return res.status(401).json({ message: "Unauthorized" });
    }

    const body = purchaseSchema.parse(req.body);

    const purchase = await prisma.$transaction(async (tx) => {
      const vendor = await tx.vendor.findUnique({
        where: { id: body.vendorId },
      });

      if (!vendor) {
        throw new Error("Vendor not found");
      }

      const requestedProductIds = [...new Set(body.items.map((item) => item.productId))];
      const products = await tx.product.findMany({
        where: {
          id: {
            in: requestedProductIds,
          },
        },
      });

      if (products.length !== requestedProductIds.length) {
        throw new Error("Some selected products could not be found");
      }

      const productMap = new Map(products.map((product) => [product.id, product]));
      const items = body.items.map((item) => {
        const product = productMap.get(item.productId);

        if (!product) {
          throw new Error("Product not found");
        }

        return {
          product,
          quantity: item.quantity,
          cost: item.cost,
          subtotal: item.cost * item.quantity,
        };
      });

      const totalAmount = items.reduce((sum, item) => sum + item.subtotal, 0);
      const purchaseNo = await generatePurchaseNo(tx);

      const createdPurchase = await tx.purchase.create({
        data: {
          purchaseNo,
          vendorId: vendor.id,
          source: body.source,
          sourceDocumentNo: body.sourceDocumentNo || undefined,
          sourceEmailFrom: body.sourceEmailFrom || undefined,
          sourceEmailSubject: body.sourceEmailSubject || undefined,
          purchaseDate: new Date(body.purchaseDate),
          dueDate: body.dueDate ? new Date(body.dueDate) : undefined,
          picName: body.picName || undefined,
          totalAmount,
          createdById: authUser.id,
          items: {
            create: items.map((item) => ({
              productId: item.product.id,
              quantity: item.quantity,
              cost: item.cost,
              subtotal: item.subtotal,
            })),
          },
        },
      });

      for (const item of items) {
        await tx.product.update({
          where: { id: item.product.id },
          data: {
            stockQty: {
              increment: item.quantity,
            },
          },
        });

        await tx.inventoryTransaction.create({
          data: {
            productId: item.product.id,
            type: "IN",
            quantity: item.quantity,
            note: `Purchase ${purchaseNo}`,
            createdById: authUser.id,
          },
        });
      }

      return tx.purchase.findUniqueOrThrow({
        where: { id: createdPurchase.id },
        include: {
          vendor: true,
          items: {
            include: {
              product: true,
            },
          },
          payments: true,
        },
      });
    });

    return res.status(201).json({
      message: "Purchase created",
      data: mapPurchase(purchase),
    });
  } catch (error) {
    const response = getErrorResponse(error);
    return res.status(response.status).json(response.body);
  }
}

export async function createVendorPayment(req: Request, res: Response) {
  try {
    const authUser = req.user;

    if (!authUser) {
      return res.status(401).json({ message: "Unauthorized" });
    }

    const body = paymentSchema.parse(req.body);

    const payment = await prisma.$transaction(async (tx) => {
      const purchase = await tx.purchase.findUnique({
        where: { id: body.purchaseId },
        include: {
          vendor: true,
          payments: true,
        },
      });

      if (!purchase) {
        throw new Error("Purchase not found");
      }

      const totalPaid = purchase.payments.reduce((sum, item) => sum + item.amount.toNumber(), 0);
      const outstanding = purchase.totalAmount.toNumber() - totalPaid;

      if (body.amount > outstanding) {
        throw new Error("Payment amount exceeds outstanding balance");
      }

      const paymentNo = await generatePaymentNo(tx);

      const createdPayment = await tx.vendorPayment.create({
        data: {
          paymentNo,
          vendorId: purchase.vendorId,
          purchaseId: purchase.id,
          amount: body.amount,
          paymentDate: new Date(body.paymentDate),
          method: body.method,
          note: body.note || undefined,
          picName: body.picName || undefined,
          createdById: authUser.id,
        },
      });

      return createdPayment;
    });

    return res.status(201).json({
      message: "Payment created",
      data: {
        id: payment.id,
        paymentNo: payment.paymentNo,
        amount: payment.amount.toNumber(),
        paymentDate: payment.paymentDate.toISOString(),
        method: payment.method,
        note: payment.note ?? "",
        picName: payment.picName ?? "",
        createdAt: payment.createdAt.toISOString(),
      },
    });
  } catch (error) {
    const response = getErrorResponse(error);
    return res.status(response.status).json(response.body);
  }
}

async function generatePurchaseNo(
  tx: Omit<typeof prisma, "$connect" | "$disconnect" | "$on" | "$transaction" | "$use" | "$extends">,
) {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const startOfMonth = new Date(Date.UTC(year, now.getMonth(), 1, 0, 0, 0));
  const endOfMonth = new Date(Date.UTC(year, now.getMonth() + 1, 1, 0, 0, 0));

  const count = await tx.purchase.count({
    where: {
      createdAt: {
        gte: startOfMonth,
        lt: endOfMonth,
      },
    },
  });

  return `PO-${year}${month}-${String(count + 1).padStart(3, "0")}`;
}

async function generatePaymentNo(
  tx: Omit<typeof prisma, "$connect" | "$disconnect" | "$on" | "$transaction" | "$use" | "$extends">,
) {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const startOfMonth = new Date(Date.UTC(year, now.getMonth(), 1, 0, 0, 0));
  const endOfMonth = new Date(Date.UTC(year, now.getMonth() + 1, 1, 0, 0, 0));

  const count = await tx.vendorPayment.count({
    where: {
      createdAt: {
        gte: startOfMonth,
        lt: endOfMonth,
      },
    },
  });

  return `VP-${year}${month}-${String(count + 1).padStart(3, "0")}`;
}

function mapVendorSummary(vendor: {
  id: string;
  name: string;
  email: string | null;
  phone: string | null;
  address: string | null;
  picName: string | null;
  purchases: Array<{
    totalAmount: { toNumber(): number };
    payments: Array<{ amount: { toNumber(): number } }>;
  }>;
}) {
  const totalPurchases = vendor.purchases.reduce((sum, purchase) => sum + purchase.totalAmount.toNumber(), 0);
  const totalPaid = vendor.purchases.reduce(
    (sum, purchase) => sum + purchase.payments.reduce((inner, payment) => inner + payment.amount.toNumber(), 0),
    0,
  );

  return {
    id: vendor.id,
    name: vendor.name,
    email: vendor.email ?? "",
    phone: vendor.phone ?? "",
    address: vendor.address ?? "",
    picName: vendor.picName ?? "",
    totalPurchases,
    totalPaid,
    outstandingAmount: totalPurchases - totalPaid,
  };
}

function mapPurchase(purchase: {
  id: string;
  purchaseNo: string;
  source: PurchaseSource;
  sourceDocumentNo: string | null;
  sourceEmailFrom: string | null;
  sourceEmailSubject: string | null;
  purchaseDate: Date;
  dueDate: Date | null;
  picName: string | null;
  totalAmount: { toNumber(): number };
  vendor: { id: string; name: string; email: string | null; phone: string | null; picName: string | null };
  items: Array<{
    quantity: number;
    cost: { toNumber(): number };
    subtotal: { toNumber(): number };
    product: { id: string; sku: string; name: string };
  }>;
  payments: Array<{
    id: string;
    paymentNo: string;
    amount: { toNumber(): number };
    paymentDate: Date;
    method: PaymentMethod;
    note: string | null;
    picName: string | null;
    createdAt: Date;
  }>;
}) {
  const payments = purchase.payments.map((payment) => ({
    id: payment.id,
    paymentNo: payment.paymentNo,
    amount: payment.amount.toNumber(),
    paymentDate: payment.paymentDate.toISOString(),
    method: payment.method,
    note: payment.note ?? "",
    picName: payment.picName ?? "",
    createdAt: payment.createdAt.toISOString(),
  }));

  const paidAmount = payments.reduce((sum, payment) => sum + payment.amount, 0);
  const totalAmount = purchase.totalAmount.toNumber();
  const outstandingAmount = totalAmount - paidAmount;

  return {
    id: purchase.id,
    purchaseNo: purchase.purchaseNo,
    source: purchase.source,
    sourceDocumentNo: purchase.sourceDocumentNo ?? "",
    sourceEmailFrom: purchase.sourceEmailFrom ?? "",
    sourceEmailSubject: purchase.sourceEmailSubject ?? "",
    purchaseDate: purchase.purchaseDate.toISOString(),
    dueDate: purchase.dueDate?.toISOString() ?? "",
    picName: purchase.picName ?? "",
    totalAmount,
    paidAmount,
    outstandingAmount,
    status: outstandingAmount <= 0 ? "PAID" : paidAmount > 0 ? "PARTIAL" : "UNPAID",
    vendor: {
      id: purchase.vendor.id,
      name: purchase.vendor.name,
      email: purchase.vendor.email ?? "",
      phone: purchase.vendor.phone ?? "",
      picName: purchase.vendor.picName ?? "",
    },
    items: purchase.items.map((item) => ({
      productId: item.product.id,
      sku: item.product.sku,
      name: item.product.name,
      quantity: item.quantity,
      cost: item.cost.toNumber(),
      subtotal: item.subtotal.toNumber(),
    })),
    payments,
  };
}
