import { ZodError } from "zod";

export function getErrorResponse(error: unknown) {
  if (error instanceof ZodError) {
    return {
      status: 400,
      body: {
        message: "Validation failed",
        errors: error.flatten(),
      },
    };
  }

  if (error instanceof Error) {
    const databaseUnavailable =
      error.message.includes("Can't reach database server") ||
      error.message.includes("database") ||
      error.message.includes("prisma");

    return {
      status: databaseUnavailable ? 503 : 400,
      body: {
        message: databaseUnavailable
          ? "Database is not ready. Start PostgreSQL and run migrations first."
          : error.message,
      },
    };
  }

  return {
    status: 400,
    body: {
      message: "Unknown error",
    },
  };
}
