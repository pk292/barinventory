// app/api/categories/route.ts
import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET() {
  const categories = await prisma.category.findMany({
    orderBy: { name: "asc" },
  });
  return NextResponse.json(categories);
}

export async function POST(req: Request) {
  const body = await req.json();
  const category = await prisma.category.create({
    data: {
      name: body.name,
      color: body.color ?? "#0ea5e9",
      icon: body.icon ?? "🍶",
    },
  });
  return NextResponse.json(category);
}
