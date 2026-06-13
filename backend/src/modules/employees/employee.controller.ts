import type { Request, Response } from "express";
import bcrypt from "bcryptjs";
import { z } from "zod";
import { prisma } from "../../lib/prisma";
import { getErrorResponse } from "../../lib/handle-error";

const accountSchema = z.object({
  enabled: z.boolean(),
  username: z.string().trim().min(3).optional(),
  password: z.string().min(6).optional(),
  permissions: z.array(z.enum(["products", "inventory", "customers"])).optional(),
});

const employeeSchema = z.object({
  employeeCode: z.string().min(1),
  fullName: z.string().min(1),
  position: z.string().min(1),
  phone: z.string().min(1),
  startDate: z.string().min(1),
  account: accountSchema.optional(),
});

export async function listEmployees(req: Request, res: Response) {
  const search = String(req.query.search || "");

  const employees = await prisma.employee.findMany({
    where: search
      ? {
          OR: [
            {
              employeeCode: {
                contains: search,
                mode: "insensitive",
              },
            },
            {
              fullName: {
                contains: search,
                mode: "insensitive",
              },
            },
            {
              position: {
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
    include: {
      user: {
        select: {
          id: true,
          username: true,
          role: true,
          permissions: true,
        },
      },
    },
  });

  return res.json({
    data: employees,
  });
}

export async function getEmployeeById(req: Request, res: Response) {
  const employee = await prisma.employee.findUnique({
    where: {
      id: req.params.id,
    },
    include: {
      user: {
        select: {
          id: true,
          username: true,
          role: true,
          permissions: true,
        },
      },
    },
  });

  if (!employee) {
    return res.status(404).json({
      message: "Employee not found",
    });
  }

  return res.json({
    data: employee,
  });
}

export async function createEmployee(req: Request, res: Response) {
  try {
    const body = employeeSchema.parse(req.body);
    validateAccountPayload(body.account, false);

    const employee = await prisma.$transaction(async (tx) => {
      const createdEmployee = await tx.employee.create({
        data: {
          employeeCode: body.employeeCode,
          fullName: body.fullName,
          position: body.position,
          phone: body.phone,
          startDate: new Date(body.startDate),
        },
      });

      if (body.account?.enabled) {
        const passwordHash = await bcrypt.hash(body.account.password as string, 10);

        await tx.user.create({
          data: {
            username: body.account.username as string,
            passwordHash,
            role: "EMPLOYEE",
            permissions: body.account.permissions ?? [],
            employeeId: createdEmployee.id,
          },
        });
      }

      return tx.employee.findUniqueOrThrow({
        where: {
          id: createdEmployee.id,
        },
        include: {
          user: {
            select: {
              id: true,
              username: true,
              role: true,
              permissions: true,
            },
          },
        },
      });
    });

    return res.status(201).json({
      message: "Employee created",
      data: employee,
    });
  } catch (error) {
    const response = getErrorResponse(error);
    return res.status(response.status).json(response.body);
  }
}

export async function updateEmployee(req: Request, res: Response) {
  try {
    const body = employeeSchema.parse(req.body);
    validateAccountPayload(body.account, true);

    const employee = await prisma.$transaction(async (tx) => {
      const existingEmployee = await tx.employee.findUnique({
        where: {
          id: req.params.id,
        },
        include: {
          user: true,
        },
      });

      if (!existingEmployee) {
        throw new Error("Employee not found");
      }

      await tx.employee.update({
        where: {
          id: req.params.id,
        },
        data: {
          employeeCode: body.employeeCode,
          fullName: body.fullName,
          position: body.position,
          phone: body.phone,
          startDate: new Date(body.startDate),
        },
      });

      if (body.account?.enabled) {
        if (!existingEmployee.user && !body.account.password) {
          throw new Error("Password is required when creating an employee account");
        }

        const userData: {
          username: string;
          role: "EMPLOYEE";
          permissions: string[];
          employeeId?: string;
          passwordHash?: string;
        } = {
          username: body.account.username as string,
          role: "EMPLOYEE",
          permissions: body.account.permissions ?? [],
        };

        if (body.account.password) {
          userData.passwordHash = await bcrypt.hash(body.account.password, 10);
        }

        if (existingEmployee.user) {
          await tx.user.update({
            where: {
              id: existingEmployee.user.id,
            },
            data: userData,
          });
        } else {
          await tx.user.create({
            data: {
              ...userData,
              employeeId: existingEmployee.id,
              passwordHash: userData.passwordHash as string,
            },
          });
        }
      } else if (existingEmployee.user) {
        await tx.user.delete({
          where: {
            id: existingEmployee.user.id,
          },
        });
      }

      return tx.employee.findUniqueOrThrow({
        where: {
          id: req.params.id,
        },
        include: {
          user: {
            select: {
              id: true,
              username: true,
              role: true,
              permissions: true,
            },
          },
        },
      });
    });

    return res.json({
      message: "Employee updated",
      data: employee,
    });
  } catch (error) {
    const response = getErrorResponse(error);
    return res.status(response.status).json(response.body);
  }
}

export async function deleteEmployee(req: Request, res: Response) {
  await prisma.$transaction(async (tx) => {
    const employee = await tx.employee.findUnique({
      where: {
        id: req.params.id,
      },
      include: {
        user: true,
      },
    });

    if (!employee) {
      throw new Error("Employee not found");
    }

    if (employee.user) {
      await tx.user.delete({
        where: {
          id: employee.user.id,
        },
      });
    }

    await tx.employee.delete({
      where: {
        id: req.params.id,
      },
    });
  });

  return res.json({
    message: "Employee deleted",
  });
}

function validateAccountPayload(
  account: z.infer<typeof accountSchema> | undefined,
  isUpdate: boolean,
) {
  if (!account?.enabled) {
    return;
  }

  if (!account.username?.trim()) {
    throw new Error("Username is required when account access is enabled");
  }

  if (!account.permissions?.length) {
    throw new Error("Select at least one module permission for the employee account");
  }

  if (!isUpdate && !account.password) {
    throw new Error("Password is required when creating an employee account");
  }
}
