// app/api/products/route.ts
import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET() {
  const products = await prisma.product.findMany({
    where: { isActive: true },
    include: { category: true },
    orderBy: [{ category: { name: "asc" } }, { name: "asc" }],
  });
  return NextResponse.json(products);
}

export async function POST(req: Request) {
  const body = await req.json();
  const product = await prisma.product.create({
    data: {
      name: body.name,
      brand: body.brand ?? null,
      sku: body.sku ?? null,
      unit: body.unit ?? "bottle",
      bottleVolumeMl: body.bottleVolumeMl ? Number(body.bottleVolumeMl) : null,
      categoryId: body.categoryId,
      minStock: Number(body.minStock ?? 0),
      costPrice: body.costPrice ? Number(body.costPrice) : null,
      salePrice: body.salePrice ? Number(body.salePrice) : null,
      supplier: body.supplier ?? null,
      notes: body.notes ?? null,
    },
    include: { category: true },
  });
  return NextResponse.json(product);
}
