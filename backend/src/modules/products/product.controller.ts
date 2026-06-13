import type { Request, Response } from "express";
import type { Prisma } from "@prisma/client";
import { z } from "zod";

import { prisma } from "../../lib/prisma";
import { getErrorResponse } from "../../lib/handle-error";

const productSchema = z.object({
  sku: z.string().trim().min(1),
  name: z.string().trim().min(1),
  category: z.string().trim().min(1),
  cost: z.coerce.number().min(0),
  price: z.coerce.number().min(0),
  stockQty: z.coerce.number().int().min(0),
});

export async function listProducts(req: Request, res: Response) {
  const search = String(req.query.search || "");
  const where: Prisma.ProductWhereInput | undefined = search
    ? {
        OR: [
          {
            sku: {
              contains: search,
              mode: "insensitive",
            },
          },
          {
            name: {
              contains: search,
              mode: "insensitive",
            },
          },
          {
            category: {
              contains: search,
              mode: "insensitive",
            },
          },
        ],
      }
    : undefined;

  const products = await prisma.product.findMany({
    where,
    orderBy: {
      createdAt: "desc",
    },
  });

  return res.json({
    data: products.map(mapProduct),
  });
}

export async function createProduct(req: Request, res: Response) {
  try {
    const body = productSchema.parse(req.body);

    const product = await prisma.product.create({
      data: {
        sku: body.sku,
        name: body.name,
        category: body.category,
        cost: body.cost,
        price: body.price,
        stockQty: body.stockQty,
      },
    });

    return res.status(201).json({
      message: "Product created",
      data: mapProduct(product),
    });
  } catch (error) {
    const response = getErrorResponse(error);
    return res.status(response.status).json(response.body);
  }
}

export async function updateProduct(req: Request, res: Response) {
  try {
    const body = productSchema.parse(req.body);

    const product = await prisma.product.update({
      where: {
        id: req.params.id,
      },
      data: {
        sku: body.sku,
        name: body.name,
        category: body.category,
        cost: body.cost,
        price: body.price,
        stockQty: body.stockQty,
      },
    });

    return res.json({
      message: "Product updated",
      data: mapProduct(product),
    });
  } catch (error) {
    const response = getErrorResponse(error);
    return res.status(response.status).json(response.body);
  }
}

export async function deleteProduct(req: Request, res: Response) {
  try {
    await prisma.product.delete({
      where: {
        id: req.params.id,
      },
    });

    return res.json({
      message: "Product deleted",
    });
  } catch (error) {
    const response = getErrorResponse(error);
    return res.status(response.status).json(response.body);
  }
}

function mapProduct(product: {
  id: string;
  sku: string;
  name: string;
  category: string;
  cost: { toNumber(): number };
  price: { toNumber(): number };
  stockQty: number;
}) {
  return {
    id: product.id,
    sku: product.sku,
    name: product.name,
    category: product.category,
    cost: product.cost.toNumber(),
    price: product.price.toNumber(),
    stockQty: product.stockQty,
  };
}
