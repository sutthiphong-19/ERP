import type { Request, Response } from "express";

import { prisma } from "../../lib/prisma";

export async function listCustomers(req: Request, res: Response) {
  const search = String(req.query.search || "");

  const customers = await prisma.customer.findMany({
    where: search
      ? {
          OR: [
            {
              name: {
                contains: search,
                mode: "insensitive",
              },
            },
            {
              phone: {
                contains: search,
                mode: "insensitive",
              },
            },
            {
              email: {
                contains: search,
                mode: "insensitive",
              },
            },
          ],
        }
      : undefined,
    orderBy: {
      createdAt: "desc",
    },
  });

  return res.json({
    data: customers,
  });
}
