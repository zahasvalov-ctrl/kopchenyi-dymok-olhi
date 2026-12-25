import { NextResponse } from "next/server";
import { getSessionUser } from "@/lib/auth";
import { getProducts } from "@/lib/catalog";
import { prisma } from "@/lib/prisma";
import { savedWeight } from "@/lib/weight";

export async function GET(request: Request) {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "Требуется вход" }, { status: 401 });
  const id = new URL(request.url).searchParams.get("orderId");
  if (!id) return NextResponse.json({ error: "Не указан заказ" }, { status: 400 });
  const order = await prisma.order.findFirst({ where: { id, userId: user.id }, include: { items: true } });
  if (!order) return NextResponse.json({ error: "Заказ не найден" }, { status: 404 });
  const products = await getProducts(order.items.flatMap((i) => (i.productId ? [i.productId] : [])));
  const items = order.items.flatMap((item) => {
    const product = products.find((p) => p.id === item.productId);
    const weightKg = savedWeight(item);
    return product?.isAvailable && weightKg ? [{ product, weightKg }] : [];
  });
  return NextResponse.json({ items, skipped: order.items.length - items.length });
}
