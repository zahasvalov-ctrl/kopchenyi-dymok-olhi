import { NextResponse } from "next/server";
import { serializeLine } from '@/lib/order-lines';
import bcrypt from "bcryptjs";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { getSessionUser, normalizePhone } from "@/lib/auth";

export async function GET() {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "Требуется вход" }, { status: 401 });
  const data = await prisma.user.findUnique({
    where: { id: user.id },
    include: { orders: { include: { items: true }, orderBy: { createdAt: "desc" } } },
  });
  return NextResponse.json({
    user: data
      ? {
          ...data,
          passwordHash: undefined,
          orders: data.orders.map((o) => ({
            ...o,
            totalAmount: Number(o.totalAmount),
            items: o.items.map(serializeLine),
          })),
        }
      : null,
  });
}
export async function PATCH(request: Request) {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "Требуется вход" }, { status: 401 });
  try {
    const body = await request.json();
    const data = z
      .object({
        fullName: z.string().trim().min(2, "Укажите ФИО"),
        password: z.string().min(6).optional(),
        newPassword: z.string().min(6, "Новый пароль — минимум 6 символов").optional(),
      })
      .parse(body);
    const current = await prisma.user.findUniqueOrThrow({ where: { id: user.id } });
    if (data.newPassword && (!data.password || !(await bcrypt.compare(data.password, current.passwordHash))))
      return NextResponse.json({ error: "Текущий пароль указан неверно" }, { status: 400 });
    const updated = await prisma.user.update({
      where: { id: user.id },
      data: {
        fullName: data.fullName,
        ...(data.newPassword ? { passwordHash: await bcrypt.hash(data.newPassword, 12) } : {}),
      },
      select: { id: true, fullName: true, phone: true, role: true },
    });
    return NextResponse.json({ user: updated });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof z.ZodError ? error.issues[0].message : "Не удалось сохранить изменения" },
      { status: 400 },
    );
  }
}
