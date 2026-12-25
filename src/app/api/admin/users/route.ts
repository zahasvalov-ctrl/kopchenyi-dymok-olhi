import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth";
export async function GET(request: Request) {
  try {
    await requireAdmin();
    const q = new URL(request.url).searchParams.get("q")?.trim();
    const users = await prisma.user.findMany({
      where: {
        role: "CUSTOMER",
        ...(q
          ? { OR: [{ fullName: { contains: q, mode: "insensitive" } }, { phone: { contains: q } }] }
          : {}),
      },
      include: { orders: { select: { totalAmount: true } } },
      orderBy: { createdAt: "desc" },
    });
    return NextResponse.json({
      users: users.map((u) => ({
        id: u.id,
        fullName: u.fullName,
        phone: u.phone,
        createdAt: u.createdAt,
        ordersCount: u.orders.length,
        totalSpent: u.orders.reduce((s, o) => s + Number(o.totalAmount), 0),
      })),
    });
  } catch {
    return NextResponse.json({ error: "Доступ запрещён" }, { status: 403 });
  }
}
