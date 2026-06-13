const bcrypt = require("bcryptjs");
const { PrismaClient } = require("@prisma/client");

const prisma = new PrismaClient();

async function main() {
  const passwordHash = await bcrypt.hash("123456", 10);

  const admin = await prisma.user.upsert({
    where: { username: "admin" },
    update: {
      passwordHash,
      role: "ADMIN",
    },
    create: {
      username: "admin",
      passwordHash,
      role: "ADMIN",
    },
  });

  await prisma.employee.upsert({
    where: { employeeCode: "EMP-001" },
    update: {},
    create: {
      employeeCode: "EMP-001",
      fullName: "System Admin",
      position: "Administrator",
      phone: "080-000-0000",
      startDate: new Date("2026-06-01T00:00:00.000Z"),
    },
  });

  await prisma.product.upsert({
    where: { sku: "SKU-001" },
    update: {
      category: "Furniture",
    },
    create: {
      sku: "SKU-001",
      name: "Office Chair",
      category: "Furniture",
      price: 3200,
      cost: 2200,
      stockQty: 18,
    },
  });

  await prisma.product.upsert({
    where: { sku: "SKU-002" },
    update: {
      category: "Lighting",
    },
    create: {
      sku: "SKU-002",
      name: "Desk Lamp",
      category: "Lighting",
      price: 890,
      cost: 520,
      stockQty: 43,
    },
  });

  const existingCustomer = await prisma.customer.findFirst({
    where: { phone: "081-111-2233" },
  });

  if (!existingCustomer) {
    await prisma.customer.create({
      data: {
        name: "Somsak Trading",
        phone: "081-111-2233",
        email: "buy@somsak.co.th",
        address: "Bangkok",
      },
    });
  }

  console.log("Seed complete");
  console.log("Admin login:");
  console.log("username: admin");
  console.log("password: 123456");
  console.log(`adminId: ${admin.id}`);
}

main()
  .catch((error) => {
    console.error("Seed failed");
    console.error(error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
