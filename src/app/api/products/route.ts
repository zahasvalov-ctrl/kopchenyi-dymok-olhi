import { NextResponse } from "next/server";
import { getProducts } from "@/lib/catalog";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const q = searchParams.get("q")?.trim().toLowerCase();
  const category = searchParams.get("category");
  const sort = searchParams.get("sort");
  const products = (await getProducts()).filter(
    (p) =>
      (!category || p.category.slug === category) &&
      (!q || `${p.name} ${p.description}`.toLowerCase().includes(q)),
  );
  if (sort === "cheap") products.sort((a, b) => a.price - b.price);
  if (sort === "expensive") products.sort((a, b) => b.price - a.price);
  return NextResponse.json({ products });
}
