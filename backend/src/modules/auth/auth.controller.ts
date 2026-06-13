import type { Request, Response } from "express";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import type { SignOptions } from "jsonwebtoken";
import { z } from "zod";
import { prisma } from "../../lib/prisma";
import { env } from "../../config/env";
import { getErrorResponse } from "../../lib/handle-error";

const loginSchema = z.object({
  username: z.string().min(1),
  password: z.string().min(1),
});

const registerAdminSchema = z.object({
  username: z.string().min(3),
  password: z.string().min(6),
});

export async function login(req: Request, res: Response) {
  try {
    const body = loginSchema.parse(req.body);

    const user = await prisma.user.findUnique({
      where: {
        username: body.username,
      },
    });

    if (!user) {
      return res.status(401).json({
        message: "Username or password is incorrect",
      });
    }

    const isPasswordValid = await bcrypt.compare(
      body.password,
      user.passwordHash
    );

    if (!isPasswordValid) {
      return res.status(401).json({
        message: "Username or password is incorrect",
      });
    }

    const token = jwt.sign(
      {
        id: user.id,
        username: user.username,
        role: user.role,
        permissions: user.permissions,
      },
      env.jwtSecret,
      {
        expiresIn: env.jwtExpiresIn as SignOptions["expiresIn"],
      }
    );

    return res.json({
      message: "Login success",
      token,
      user: {
        id: user.id,
        username: user.username,
        role: user.role,
        permissions: user.permissions,
      },
    });
  } catch (error) {
    const response = getErrorResponse(error);
    return res.status(response.status).json(response.body);
  }
}

export async function registerAdmin(req: Request, res: Response) {
  try {
    const body = registerAdminSchema.parse(req.body);

    const existingUser = await prisma.user.findUnique({
      where: {
        username: body.username,
      },
    });

    if (existingUser) {
      return res.status(409).json({
        message: "Username already exists",
      });
    }

    const passwordHash = await bcrypt.hash(body.password, 10);

    const user = await prisma.user.create({
      data: {
        username: body.username,
        passwordHash,
        role: "ADMIN",
      },
      select: {
        id: true,
        username: true,
        role: true,
        permissions: true,
        createdAt: true,
      },
    });

    return res.status(201).json({
      message: "Admin created",
      user,
    });
  } catch (error) {
    const response = getErrorResponse(error);
    return res.status(response.status).json(response.body);
  }
}

export async function me(req: Request, res: Response) {
  return res.json({
    user: req.user,
  });
}
