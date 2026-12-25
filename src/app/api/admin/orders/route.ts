import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth";
import { serializeLine } from "@/lib/order-lines";
export async function GET(request: Request) {
  try {
    await requireAdmin();
    const sp = new URL(request.url).searchParams;
    const q = sp.get("q")?.trim();
    const status = sp.get("status");
    const orders = await prisma.order.findMany({
      where: {
        ...(status ? { status: status as never } : {}),
        ...(q
          ? {
              OR: [
                { orderNumber: { contains: q, mode: "insensitive" } },
                { customerName: { contains: q, mode: "insensitive" } },
                { customerPhone: { contains: q } },
              ],
            }
          : {}),
      },
      include: { items: true },
      orderBy: { createdAt: "desc" },
    });
    return NextResponse.json({
      orders: orders.map((o) => ({
        ...o,
        totalAmount: Number(o.totalAmount),
        items: o.items.map(serializeLine),
      })),
    });
  } catch {
    return NextResponse.json({ error: "Доступ запрещён" }, { status: 403 });
  }
}
export async function PATCH(request: Request) {
  try {
    await requireAdmin();
    const { id, status } = await request.json();
    const order = await prisma.order.update({ where: { id }, data: { status }, include: { items: true } });
    return NextResponse.json({
      order: { ...order, totalAmount: Number(order.totalAmount), items: order.items.map(serializeLine) },
    });
  } catch {
    return NextResponse.json({ error: "Не удалось изменить статус" }, { status: 400 });
  }
}
