// prisma/seed.ts
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  // Create settings
  await prisma.settings.upsert({
    where: { id: "singleton" },
    update: {},
    create: {
      id: "singleton",
      hotelName: "My Hotel Bar",
      currency: "EUR",
      timezone: "Europe/Vienna",
    },
  });

  // Create categories
  const spirits = await prisma.category.upsert({
    where: { name: "Spirits" },
    update: {},
    create: { name: "Spirits", color: "#f59e0b", icon: "🥃" },
  });

  const wine = await prisma.category.upsert({
    where: { name: "Wine" },
    update: {},
    create: { name: "Wine", color: "#dc2626", icon: "🍷" },
  });

  const beer = await prisma.category.upsert({
    where: { name: "Beer" },
    update: {},
    create: { name: "Beer", color: "#ca8a04", icon: "🍺" },
  });

  const nonAlcoholic = await prisma.category.upsert({
    where: { name: "Non-Alcoholic" },
    update: {},
    create: { name: "Non-Alcoholic", color: "#16a34a", icon: "🥤" },
  });

  // Create sample products
  const products = [
    {
      name: "Absolut Vodka",
      brand: "Absolut",
      unit: "bottle",
      bottleVolumeMl: 700,
      categoryId: spirits.id,
      minStock: 2,
      costPrice: 14.5,
      salePrice: 45.0,
      supplier: "Metro",
    },
    {
      name: "Tanqueray Gin",
      brand: "Tanqueray",
      unit: "bottle",
      bottleVolumeMl: 700,
      categoryId: spirits.id,
      minStock: 2,
      costPrice: 18.0,
      salePrice: 55.0,
      supplier: "Metro",
    },
    {
      name: "Jack Daniel's",
      brand: "Jack Daniel's",
      unit: "bottle",
      bottleVolumeMl: 700,
      categoryId: spirits.id,
      minStock: 1,
      costPrice: 22.0,
      salePrice: 68.0,
      supplier: "Metro",
    },
    {
      name: "Bacardi White",
      brand: "Bacardi",
      unit: "bottle",
      bottleVolumeMl: 700,
      categoryId: spirits.id,
      minStock: 2,
      costPrice: 13.0,
      salePrice: 42.0,
      supplier: "Metro",
    },
    {
      name: "Prosecco DOC",
      brand: "Villa Sandi",
      unit: "bottle",
      bottleVolumeMl: 750,
      categoryId: wine.id,
      minStock: 6,
      costPrice: 6.5,
      salePrice: 24.0,
      supplier: "Wein & Co",
    },
    {
      name: "Heineken 0.33L",
      brand: "Heineken",
      unit: "piece",
      categoryId: beer.id,
      minStock: 24,
      costPrice: 0.85,
      salePrice: 3.8,
      supplier: "Getränke Durst",
    },
    {
      name: "Coca-Cola 0.2L",
      brand: "Coca-Cola",
      unit: "piece",
      categoryId: nonAlcoholic.id,
      minStock: 24,
      costPrice: 0.55,
      salePrice: 3.2,
      supplier: "Getränke Durst",
    },
  ];

  for (const p of products) {
    await prisma.product.upsert({
      where: { sku: p.name },
      update: {},
      create: { ...p, sku: p.name },
    });
  }

  console.log("✅ Seed completed!");
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect());
