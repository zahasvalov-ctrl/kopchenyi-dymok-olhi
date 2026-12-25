import { NextResponse } from "next/server";
import { getCatalog } from "@/lib/catalog";
export async function GET() {
  const { categories } = await getCatalog();
  return NextResponse.json({ categories });
}
