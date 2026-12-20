import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { getSessionUser, normalizePhone } from "@/lib/auth";
import { sendOrderEmail } from "@/lib/mail";

const schema = z.object({ customerName: z.string().trim().min(2, "Укажите имя"), customerPhone: z.string(), deliveryMethod: z.enum(["PICKUP", "DELIVERY"]), deliveryAddress: z.string().trim().optional(), comment: z.string().trim().max(500).optional(), items: z.array(z.object({ productId: z.string(), quantity: z.number().int().min(1).max(99) })).min(1, "Корзина пуста") });
export async function POST(request: Request) {
  try {
    const data = schema.parse(await request.json()); const phone = normalizePhone(data.customerPhone);
    if (phone.length !== 11 || !phone.startsWith("7")) return NextResponse.json({ error: "Введите корректный номер телефона" }, { status: 400 });
    if (data.deliveryMethod === "DELIVERY" && !data.deliveryAddress) return NextResponse.json({ error: "Укажите адрес доставки" }, { status: 400 });
    const ids = [...new Set(data.items.map((i) => i.productId))];
    const products = await prisma.product.findMany({ where: { id: { in: ids } } });
    const byId = new Map(products.map((p) => [p.id, p]));
    const items = data.items.map((item) => { const product = byId.get(item.productId); if (!product) throw new Error("Товар не найден"); if (!product.isAvailable) throw new Error(`Товар «${product.name}» закончился`); return { productId: product.id, productName: product.name, unit: product.unit, priceAtOrder: product.price, quantity: item.quantity }; });
    const totalAmount = items.reduce((sum, item) => sum + Number(item.priceAtOrder) * item.quantity, 0);
    const last = await prisma.order.findFirst({ orderBy: { createdAt: "desc" }, select: { orderNumber: true } });
    const nextNumber = (last?.orderNumber.match(/(\d+)$/)?.[1] ? Number(last.orderNumber.match(/(\d+)$/)?.[1]) + 1 : 1001);
    const user = await getSessionUser();
    const order = await prisma.order.create({ data: { orderNumber: `ОЛХ-${nextNumber}`, userId: user?.id, customerName: data.customerName, customerPhone: phone, deliveryMethod: data.deliveryMethod, deliveryAddress: data.deliveryAddress || null, comment: data.comment || null, totalAmount, items: { create: items } }, include: { items: true } });
    try { await sendOrderEmail(order); } catch (error) { console.error("Не удалось отправить письмо о заказе", error); }
    return NextResponse.json({ order: { ...order, totalAmount: Number(order.totalAmount), items: order.items.map((i) => ({ ...i, priceAtOrder: Number(i.priceAtOrder) })) } });
  } catch (error) { return NextResponse.json({ error: error instanceof z.ZodError ? error.issues[0].message : error instanceof Error ? error.message : "Не удалось оформить заказ" }, { status: 400 }); }
}
