import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth";
import { removeProductImage, uploadProductImage } from "@/lib/storage";
import { prepareProduct, retiredText } from "@/lib/assortment";
import { KG_UNIT } from "@/lib/weight";

function readPrice(form: FormData) {
  const raw = String(form.get("price") ?? "")
    .trim()
    .replace(",", ".");
  if (!/^\d{1,8}(?:\.\d{1,2})?$/.test(raw) || Number(raw) <= 0)
    throw new Error("Укажите цену за килограмм в рублях.");
  if (retiredText(...["name", "description", "composition"].map((k) => String(form.get(k) || ""))))
    throw new Error("Обновите описание и ассортимент товара.");
  return Number(raw);
}

export async function GET() {
  try {
    await requireAdmin();
    const products = await prisma.product.findMany({
      include: { category: true },
      orderBy: { createdAt: "desc" },
    });
    return NextResponse.json({ products: products.map(prepareProduct).filter(Boolean) });
  } catch {
    return NextResponse.json({ error: "Доступ запрещён" }, { status: 403 });
  }
}
export async function POST(request: Request) {
  try {
    await requireAdmin();
    const form = await request.formData();
    const price = readPrice(form);
    const name = String(form.get("name") || "");
    const slug = String(
      form.get("slug") ||
        name
          .toLowerCase()
          .replace(/[^a-zа-я0-9]+/gi, "-")
          .replace(/^-|-$/g, ""),
    );
    const file = form.get("file");
    const imageUrl =
      file instanceof File && file.size
        ? await uploadProductImage(file)
        : String(form.get("imageUrl") || "") || null;
    const product = await prisma.product.create({
      data: {
        name,
        slug,
        description: String(form.get("description") || ""),
        composition: String(form.get("composition") || "") || null,
        price,
        unit: KG_UNIT,
        imageUrl,
        categoryId: String(form.get("categoryId")),
        isAvailable: String(form.get("isAvailable")) !== "false",
        isFeatured: String(form.get("isFeatured")) === "true",
      },
    });
    revalidatePath("/");
    return NextResponse.json({ product });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Не удалось сохранить товар" },
      { status: 400 },
    );
  }
}
export async function PATCH(request: Request) {
  try {
    await requireAdmin();
    const form = await request.formData();
    const price = readPrice(form);
    const id = String(form.get("id"));
    const old = await prisma.product.findUniqueOrThrow({ where: { id } });
    const file = form.get("file");
    const newImage =
      file instanceof File && file.size ? await uploadProductImage(file) : String(form.get("imageUrl") || "");
    const product = await prisma.product.update({
      where: { id },
      data: {
        name: String(form.get("name")),
        slug: String(form.get("slug")),
        description: String(form.get("description") || ""),
        composition: String(form.get("composition") || "") || null,
        price,
        unit: KG_UNIT,
        categoryId: String(form.get("categoryId")),
        isAvailable: String(form.get("isAvailable")) === "true",
        isFeatured: String(form.get("isFeatured")) === "true",
        ...(newImage ? { imageUrl: newImage } : {}),
      },
    });
    revalidatePath("/");
    if (newImage && newImage !== old.imageUrl) await removeProductImage(old.imageUrl);
    return NextResponse.json({ product });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Не удалось обновить товар" },
      { status: 400 },
    );
  }
}
export async function DELETE(request: Request) {
  try {
    await requireAdmin();
    const id = new URL(request.url).searchParams.get("id");
    if (!id) throw new Error("Не указан товар");
    const product = await prisma.product.delete({ where: { id } });
    revalidatePath("/");
    await removeProductImage(product.imageUrl);
    return NextResponse.json({ ok: true });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Товар нельзя удалить: он есть в истории заказов" },
      { status: 400 },
    );
  }
}
