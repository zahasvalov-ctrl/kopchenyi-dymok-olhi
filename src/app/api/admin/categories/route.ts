import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth";
import { getAdminCategories } from "@/lib/catalog";
import { retiredCategory, retiredText } from "@/lib/assortment";
export async function GET() {
  try {
    await requireAdmin();
    return NextResponse.json({
      categories: await getAdminCategories(),
    });
  } catch {
    return NextResponse.json({ error: "Доступ запрещён" }, { status: 403 });
  }
}
export async function POST(request: Request) {
  try {
    await requireAdmin();
    const { name, slug, sortOrder } = await request.json();
    if (retiredCategory({ name, slug }) || retiredText(name)) throw new Error();
    const category = await prisma.category.create({ data: { name, slug, sortOrder: Number(sortOrder || 0) } });
    revalidatePath("/");
    return NextResponse.json({ category });
  } catch {
    return NextResponse.json({ error: "Не удалось добавить категорию" }, { status: 400 });
  }
}
export async function PATCH(request: Request) {
  try {
    await requireAdmin();
    const { id, name, slug, sortOrder } = await request.json();
    if (retiredCategory({ name, slug }) || retiredText(name)) throw new Error();
    const category = await prisma.category.update({
      where: { id },
      data: { name, slug, sortOrder: Number(sortOrder || 0) },
    });
    revalidatePath("/");
    return NextResponse.json({ category });
  } catch {
    return NextResponse.json({ error: "Не удалось обновить категорию" }, { status: 400 });
  }
}
export async function DELETE(request: Request) {
  try {
    await requireAdmin();
    const id = new URL(request.url).searchParams.get("id");
    if (!id) throw new Error();
    await prisma.category.delete({ where: { id } });
    revalidatePath("/");
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ error: "Удалите товары этой категории перед удалением" }, { status: 400 });
  }
}
