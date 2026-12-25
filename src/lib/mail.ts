import nodemailer from "nodemailer";
import type { Order, OrderItem } from "@prisma/client";
import { deliveryLabels } from "./format";
import { serializeLine } from "./order-lines";
import { describeLine, formatMoney } from "./weight";

export async function sendOrderEmail(order: Order & { items: OrderItem[] }) {
  const { SMTP_USER, SMTP_PASSWORD, ADMIN_EMAIL } = process.env;
  if (!SMTP_USER || !SMTP_PASSWORD || !ADMIN_EMAIL) return;
  const transporter = nodemailer.createTransport({
    host: process.env.SMTP_HOST || "smtp.gmail.com",
    port: Number(process.env.SMTP_PORT || 465),
    secure: process.env.SMTP_SECURE !== "false",
    auth: { user: SMTP_USER, pass: SMTP_PASSWORD },
  });
  const text = [
    `Заказ ${order.orderNumber}`,
    `${order.customerName}, +${order.customerPhone}`,
    [deliveryLabels[order.deliveryMethod], order.deliveryAddress].filter(Boolean).join(": "),
    order.comment,
    ...order.items.map((item) => describeLine(serializeLine(item))),
    `Итого: ${formatMoney(Number(order.totalAmount))}`,
  ]
    .filter(Boolean)
    .join("\n");
  await transporter.sendMail({
    from: `Копченый Дымок Ольхи <${SMTP_USER}>`,
    to: ADMIN_EMAIL,
    subject: `Копченый Дымок Ольхи — заказ ${order.orderNumber}`,
    text,
  });
}
