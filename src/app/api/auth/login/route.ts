import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { prisma } from "@/lib/prisma";
import { createSession, normalizePhone } from "@/lib/auth";
export async function POST(request: Request) {
  const { phone: rawPhone, password } = await request.json(); const phone = normalizePhone(rawPhone || "");
  const user = await prisma.user.findUnique({ where: { phone } });
  if (!user || !(await bcrypt.compare(password || "", user.passwordHash))) return NextResponse.json({ error: "Неверный номер телефона или пароль" }, { status: 401 });
  await createSession(user.id); return NextResponse.json({ user: { id: user.id, fullName: user.fullName, phone: user.phone, role: user.role } });
}
