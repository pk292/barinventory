// app/api/inventory/route.ts
import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET() {
  const inventories = await prisma.inventory.findMany({
    orderBy: { createdAt: "desc" },
    include: { entries: { include: { product: true } } },
  });
  return NextResponse.json(inventories);
}

export async function POST(req: Request) {
  const body = await req.json();

  const inventory = await prisma.inventory.create({
    data: {
      name: body.name,
      notes: body.notes ?? null,
      status: body.status ?? "draft",
      completedAt: body.status === "completed" ? new Date() : null,
      entries: {
        create: (body.entries ?? []).map((e: {
          productId: string;
          quantity: number;
          fillLevel?: number | null;
          notes?: string;
          fillLevelMethod?: string;
        }) => ({
          productId: e.productId,
          quantity: e.quantity,
          fillLevel: e.fillLevel ?? null,
          fillLevelMethod: e.fillLevel !== undefined && e.fillLevel !== null ? "manual" : null,
          notes: e.notes ?? null,
        })),
      },
    },
  });

  return NextResponse.json(inventory);
}
