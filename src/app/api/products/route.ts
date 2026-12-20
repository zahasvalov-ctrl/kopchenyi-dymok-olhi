import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const q = searchParams.get("q")?.trim(); const category = searchParams.get("category"); const sort = searchParams.get("sort") || "popular";
  const products = await prisma.product.findMany({ where: { ...(category ? { category: { slug: category } } : {}), ...(q ? { OR: [{ name: { contains: q, mode: "insensitive" } }, { description: { contains: q, mode: "insensitive" } }] } : {}) }, include: { category: true }, orderBy: sort === "cheap" ? { price: "asc" } : sort === "expensive" ? { price: "desc" } : [{ isFeatured: "desc" }, { createdAt: "desc" }] });
  return NextResponse.json({ products: products.map((p) => ({ ...p, price: Number(p.price) })) });
}
