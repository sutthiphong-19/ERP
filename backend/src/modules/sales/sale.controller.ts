import type { Request, Response } from "express";
import { z } from "zod";

import { prisma } from "../../lib/prisma";
import { getErrorResponse } from "../../lib/handle-error";

const saleItemSchema = z.object({
  productId: z.string().min(1),
  quantity: z.coerce.number().int().min(1),
});

const saleSchema = z.object({
  customerId: z.string().min(1),
  items: z.array(saleItemSchema).min(1),
});

export async function listSales(req: Request, res: Response) {
  const sales = await prisma.sale.findMany({
    orderBy: {
      createdAt: "desc",
    },
    include: {
      customer: true,
      items: {
        include: {
          product: true,
        },
      },
    },
  });

  return res.json({
    data: sales.map(mapSale),
  });
}

export async function createSale(req: Request, res: Response) {
  try {
    const body = saleSchema.parse(req.body);

    if (!req.user) {
      return res.status(401).json({
        message: "Unauthorized",
      });
    }

    const authUser = req.user;

    const sale = await prisma.$transaction(async (tx) => {
      const customer = await tx.customer.findUnique({
        where: {
          id: body.customerId,
        },
      });

      if (!customer) {
        throw new Error("Customer not found");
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

      const saleItems = body.items.map((item) => {
        const product = productMap.get(item.productId);

        if (!product) {
          throw new Error("Product not found");
        }

        if (product.stockQty < item.quantity) {
          throw new Error(`Not enough stock for ${product.name}`);
        }

        const price = product.price.toNumber();
        const cost = product.cost.toNumber();
        const subtotal = price * item.quantity;

        return {
          product,
          quantity: item.quantity,
          price,
          cost,
          subtotal,
        };
      });

      const totalAmount = saleItems.reduce((sum, item) => sum + item.subtotal, 0);
      const saleNo = await generateSaleNo(tx);

      const createdSale = await tx.sale.create({
        data: {
          saleNo,
          customerId: customer.id,
          totalAmount,
          createdById: authUser.id,
          items: {
            create: saleItems.map((item) => ({
              productId: item.product.id,
              quantity: item.quantity,
              price: item.price,
              cost: item.cost,
              subtotal: item.subtotal,
            })),
          },
        },
      });

      for (const item of saleItems) {
        await tx.product.update({
          where: {
            id: item.product.id,
          },
          data: {
            stockQty: {
              decrement: item.quantity,
            },
          },
        });

        await tx.inventoryTransaction.create({
          data: {
            productId: item.product.id,
            type: "SALE",
            quantity: item.quantity,
            note: `Sales invoice ${saleNo}`,
            createdById: authUser.id,
          },
        });
      }

      return tx.sale.findUniqueOrThrow({
        where: {
          id: createdSale.id,
        },
        include: {
          customer: true,
          items: {
            include: {
              product: true,
            },
          },
        },
      });
    });

    return res.status(201).json({
      message: "Sale created",
      data: mapSale(sale),
    });
  } catch (error) {
    const response = getErrorResponse(error);
    return res.status(response.status).json(response.body);
  }
}

async function generateSaleNo(
  tx: Omit<typeof prisma, "$connect" | "$disconnect" | "$on" | "$transaction" | "$use" | "$extends">,
) {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const startOfMonth = new Date(Date.UTC(year, now.getMonth(), 1, 0, 0, 0));
  const endOfMonth = new Date(Date.UTC(year, now.getMonth() + 1, 1, 0, 0, 0));

  const count = await tx.sale.count({
    where: {
      createdAt: {
        gte: startOfMonth,
        lt: endOfMonth,
      },
    },
  });

  return `SO-${year}${month}-${String(count + 1).padStart(3, "0")}`;
}

function mapSale(sale: {
  id: string;
  saleNo: string;
  totalAmount: { toNumber(): number };
  createdAt: Date;
  customer: { id: string; name: string } | null;
  items: Array<{
    quantity: number;
    price: { toNumber(): number };
    subtotal: { toNumber(): number };
    product: { id: string; sku: string; name: string };
  }>;
}) {
  return {
    id: sale.id,
    saleNo: sale.saleNo,
    customerId: sale.customer?.id ?? "",
    customerName: sale.customer?.name ?? "-",
    totalAmount: sale.totalAmount.toNumber(),
    createdAt: sale.createdAt.toISOString(),
    items: sale.items.map((item) => ({
      productId: item.product.id,
      sku: item.product.sku,
      name: item.product.name,
      quantity: item.quantity,
      price: item.price.toNumber(),
      subtotal: item.subtotal.toNumber(),
    })),
  };
}
