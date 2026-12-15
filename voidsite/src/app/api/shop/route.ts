import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

/** GET /api/shop — محصولات فعال فروشگاه */
export async function GET() {
  const products = await prisma.product.findMany({
    where: { active: true },
    orderBy: [{ sortOrder: "asc" }, { createdAt: "desc" }],
  });
  return NextResponse.json({ products });
}
