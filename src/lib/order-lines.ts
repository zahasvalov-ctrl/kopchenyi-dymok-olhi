import { z } from "zod";
import { retiredText } from "./assortment";
import { GRAM_UNIT, lineTotal, parseWeight, savedWeight } from "./weight";

export const requestedItem = z.object({
  productId: z.string().min(1),
  productName: z.string().optional(),
  pricePerKg: z.number().optional(),
  lineTotal: z.number().optional(),
  weightKg: z
    .union([z.number(), z.string()])
    .transform((v) => parseWeight(String(v)))
    .refine(
      (kg): kg is number => kg !== null,
      "Вес должен быть от 0,001 до 99,999 кг, до трёх знаков после запятой.",
    ),
});

type Product = { id: string; name: string; price: number; isAvailable: boolean };
export class CartError extends Error {}

export function quoteOrder(request: z.output<typeof requestedItem>[], products: Product[]) {
  const byId = new Map(products.map((p) => [p.id, p]));
  const seen = new Set<string>();
  return request.map((item) => {
    const product = byId.get(item.productId);
    if (!product?.isAvailable) throw new CartError("Товар больше недоступен. Обновите корзину.");
    if (seen.has(product.id)) throw new CartError("Укажите общий вес каждого товара одной строкой.");
    seen.add(product.id);
    const amount = lineTotal(product.price, item.weightKg);
    if (amount <= 0) throw new CartError("Для этой цены выберите больший вес.");
    if (
      (item.pricePerKg !== undefined && item.pricePerKg !== product.price) ||
      (item.productName !== undefined && item.productName !== product.name) ||
      (item.lineTotal !== undefined && item.lineTotal !== amount)
    ) {
      throw new CartError("Данные товара изменились. Обновите страницу и проверьте корзину.");
    }
    return {
      productId: product.id,
      productName: product.name,
      priceAtOrder: product.price,
      unit: GRAM_UNIT,
      quantity: Math.round(item.weightKg * 1000),
      lineTotal: amount,
    };
  });
}

type OrderLine = {
  productName: string;
  unit: string;
  quantity: number;
  priceAtOrder: number | { toString(): string };
};

export function serializeLine<T extends OrderLine>(row: T) {
  const { priceAtOrder: rawPrice, ...rest } = row;
  const priceAtOrder = Number(rawPrice);
  const weightKg = savedWeight(row);
  const pricePerKg =
    weightKg === null ? null : row.unit === "за 100 г" ? Math.round(priceAtOrder * 100) / 10 : priceAtOrder;
  return {
    ...rest,
    productName: retiredText(row.productName) ? "Архивная позиция" : row.productName,
    priceAtOrder,
    weightKg,
    pricePerKg,
    lineTotal:
      weightKg === null || pricePerKg === null
        ? priceAtOrder * row.quantity
        : lineTotal(pricePerKg, weightKg),
  };
}
