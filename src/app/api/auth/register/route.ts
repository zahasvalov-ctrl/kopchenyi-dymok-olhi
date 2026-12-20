import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { createSession, normalizePhone } from "@/lib/auth";

const schema = z.object({ fullName: z.string().trim().min(2, "Укажите ФИО"), phone: z.string(), password: z.string().min(6, "Пароль — минимум 6 символов") });
export async function POST(request: Request) {
  try {
    const data = schema.parse(await request.json()); const phone = normalizePhone(data.phone);
    if (phone.length !== 11 || !phone.startsWith("7")) return NextResponse.json({ error: "Введите корректный номер телефона" }, { status: 400 });
    if (await prisma.user.findUnique({ where: { phone } })) return NextResponse.json({ error: "Пользователь с таким номером уже зарегистрирован" }, { status: 409 });
    const user = await prisma.user.create({ data: { fullName: data.fullName, phone, passwordHash: await bcrypt.hash(data.password, 12) } });
    await createSession(user.id); return NextResponse.json({ user: { id: user.id, fullName: user.fullName, phone: user.phone, role: user.role } });
  } catch (error) { return NextResponse.json({ error: error instanceof z.ZodError ? error.issues[0].message : "Не удалось зарегистрироваться" }, { status: 400 }); }
}
