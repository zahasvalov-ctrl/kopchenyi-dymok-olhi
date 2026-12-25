import { NextResponse } from "next/server";
import { serializeLine } from "@/lib/order-lines";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth";
export async function GET(_: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    await requireAdmin();
    const { id } = await params;
    const user = await prisma.user.findUnique({
      where: { id },
      include: { orders: { include: { items: true }, orderBy: { createdAt: "desc" } } },
    });
    if (!user) return NextResponse.json({ error: "Покупатель не найден" }, { status: 404 });
    return NextResponse.json({
      user: {
        id: user.id,
        fullName: user.fullName,
        phone: user.phone,
        createdAt: user.createdAt,
        orders: user.orders.map((o) => ({
          ...o,
          totalAmount: Number(o.totalAmount),
          items: o.items.map(serializeLine),
        })),
      },
    });
  } catch {
    return NextResponse.json({ error: "Доступ запрещён" }, { status: 403 });
  }
}
