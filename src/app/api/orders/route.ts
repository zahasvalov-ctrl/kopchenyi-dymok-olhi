import { NextResponse } from "next/server";
import { z } from "zod";
import { getSessionUser, normalizePhone } from "@/lib/auth";
import { getProducts } from "@/lib/catalog";
import { sendOrderEmail } from "@/lib/mail";
import { CartError, quoteOrder, requestedItem, serializeLine } from "@/lib/order-lines";
import { prisma } from "@/lib/prisma";
import { orderTotal } from "@/lib/weight";

const schema = z
  .object({
    customerName: z.string().trim().min(2, "Укажите имя").max(150),
    customerPhone: z
      .string()
      .transform(normalizePhone)
      .pipe(z.string().regex(/^7\d{10}$/, "Введите корректный номер телефона")),
    deliveryMethod: z.enum(["PICKUP", "DELIVERY"]),
    deliveryAddress: z.string().trim().max(500).optional(),
    comment: z.string().trim().max(500).optional(),
    items: z.array(requestedItem).min(1, "Корзина пуста").max(100),
  })
  .refine((data) => data.deliveryMethod !== "DELIVERY" || data.deliveryAddress, "Укажите адрес доставки");

export async function POST(request: Request) {
  try {
    const data = schema.parse(await request.json());
    const products = await getProducts(data.items.map((item) => item.productId));
    const lines = quoteOrder(data.items, products);
    const totalAmount = orderTotal(lines);
    if (totalAmount >= 100_000_000)
      throw new CartError("Слишком большая сумма заказа. Разделите его на несколько заказов.");
    const user = await getSessionUser();
    const order = await prisma.$transaction(async (tx) => {
      // Serialize number allocation even if two customers check out together.
      await tx.$executeRaw`SELECT pg_advisory_xact_lock(301877)`;
      const [last] = await tx.$queryRaw<{ n: number }[]>`
        SELECT COALESCE(MAX(substring("orderNumber" from '^ОЛХ-([0-9]+)$')::int), 1000) AS n FROM "Order"
      `;
      const next = last.n + 1;
      return tx.order.create({
        data: {
          orderNumber: `ОЛХ-${next}`,
          userId: user?.id,
          customerName: data.customerName,
          customerPhone: data.customerPhone,
          deliveryMethod: data.deliveryMethod,
          deliveryAddress: data.deliveryMethod === "DELIVERY" ? data.deliveryAddress : null,
          comment: data.comment || null,
          totalAmount,
          items: { create: lines.map(({ lineTotal, ...line }) => line) },
        },
        include: { items: true },
      });
    });
    try {
      await sendOrderEmail(order);
    } catch {
      console.error("Не удалось отправить письмо о заказе", order.orderNumber);
    }
    return NextResponse.json({ order: { ...order, totalAmount, items: order.items.map(serializeLine) } });
  } catch (error) {
    if (error instanceof z.ZodError)
      return NextResponse.json({ error: error.issues[0].message }, { status: 400 });
    if (error instanceof CartError) return NextResponse.json({ error: error.message }, { status: 409 });
    if (error instanceof SyntaxError)
      return NextResponse.json({ error: "Неверный формат заказа" }, { status: 400 });
    console.error("Ошибка сохранения заказа", error instanceof Error ? error.name : "unknown");
    return NextResponse.json({ error: "Не удалось сохранить заказ. Повторите попытку." }, { status: 500 });
  }
}
