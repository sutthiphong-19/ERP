import type { Request, Response } from "express";
import { StockTransactionType } from "@prisma/client";
import { z } from "zod";

import { prisma } from "../../lib/prisma";
import { getErrorResponse } from "../../lib/handle-error";

const transactionSchema = z.object({
  productId: z.string().trim().min(1),
  type: z.enum([StockTransactionType.IN, StockTransactionType.OUT]),
  quantity: z.coerce.number().int().min(1),
  note: z.string().trim().max(300).optional().or(z.literal("")),
});

export async function listInventoryTransactions(_req: Request, res: Response) {
  try {
    const transactions = await prisma.inventoryTransaction.findMany({
      include: {
        product: true,
      },
      orderBy: {
        createdAt: "desc",
      },
    });

    return res.json({
      data: transactions.map(mapInventoryTransaction),
    });
  } catch (error) {
    const response = getErrorResponse(error);
    return res.status(response.status).json(response.body);
  }
}

export async function createInventoryTransaction(req: Request, res: Response) {
  try {
    const authUser = req.user;

    if (!authUser) {
      return res.status(401).json({
        message: "Unauthorized",
      });
    }

    const body = transactionSchema.parse(req.body);

    const transaction = await prisma.$transaction(async (tx) => {
      const product = await tx.product.findUnique({
        where: {
          id: body.productId,
        },
      });

      if (!product) {
        throw new Error("Product not found");
      }

      if (body.type === StockTransactionType.OUT && product.stockQty < body.quantity) {
        throw new Error("Insufficient stock quantity");
      }

      const nextStockQty =
        body.type === StockTransactionType.IN
          ? product.stockQty + body.quantity
          : product.stockQty - body.quantity;

      const updatedProduct = await tx.product.update({
        where: {
          id: product.id,
        },
        data: {
          stockQty: nextStockQty,
        },
      });

      const createdTransaction = await tx.inventoryTransaction.create({
        data: {
          productId: product.id,
          type: body.type,
          quantity: body.quantity,
          note: body.note || undefined,
          createdById: authUser.id,
        },
        include: {
          product: true,
        },
      });

      return mapInventoryTransaction(createdTransaction, updatedProduct.stockQty);
    });

    return res.status(201).json({
      message: "Inventory transaction created",
      data: transaction,
    });
  } catch (error) {
    const response = getErrorResponse(error);
    return res.status(response.status).json(response.body);
  }
}

function mapInventoryTransaction(
  transaction: {
    id: string;
    type: StockTransactionType;
    quantity: number;
    note: string | null;
    createdAt: Date;
    product: {
      id: string;
      sku: string;
      name: string;
      stockQty: number;
    };
  },
  currentStockQty?: number,
) {
  return {
    id: transaction.id,
    transactionNo: `INV-${transaction.createdAt.toISOString().slice(0, 10).replace(/-/g, "")}-${transaction.id
      .slice(0, 6)
      .toUpperCase()}`,
    productId: transaction.product.id,
    productSku: transaction.product.sku,
    productName: transaction.product.name,
    type: transaction.type,
    quantity: transaction.quantity,
    note: transaction.note ?? "",
    currentStockQty: currentStockQty ?? transaction.product.stockQty,
    createdAt: transaction.createdAt.toISOString(),
  };
}
