const numberFormat = new Intl.NumberFormat("ru-RU", { maximumFractionDigits: 3 });
const moneyFormat = new Intl.NumberFormat("ru-RU", { maximumFractionDigits: 2 });

export const formatKg = (weightKg: number) => numberFormat.format(weightKg);
export const formatMoney = (rubles: number) => `${moneyFormat.format(rubles)} ₽`;

export function parseWeight(value: string): number | null {
  const text = value.trim().replace(",", ".");
  if (!/^(?:\d+(?:\.\d{0,3})?|\.\d{1,3})$/.test(text)) return null;
  const kg = Number(text);
  return kg >= 0.001 && kg <= 99.999 ? kg : null;
}

// Compute in whole grams and kopecks, rounding once per line.
export function lineTotal(pricePerKg: number, weightKg: number) {
  const grams = Math.round(weightKg * 1000);
  return Math.round((Math.round(pricePerKg * 100) * grams) / 1000) / 100;
}

export function orderTotal(lines: { lineTotal: number }[]) {
  return lines.reduce((total, item) => total + Math.round(item.lineTotal * 100), 0) / 100;
}

export const KG_UNIT = "за 1 кг";
export const GRAM_UNIT = "г";

// Legacy orders store a count of the original units. New orders store grams
// in the existing integer column and the quoted per-kg rate in priceAtOrder.
type SavedLine = { productName: string; quantity: number; unit: string; priceAtOrder: number };

export function savedWeight({ quantity, unit }: Pick<SavedLine, "quantity" | "unit">) {
  if (unit === GRAM_UNIT) return quantity / 1000;
  if (unit === KG_UNIT) return quantity;
  if (unit === "за 100 г") return quantity / 10;
  return null;
}

export function describeLine(item: SavedLine) {
  const kg = savedWeight(item);
  if (kg === null)
    return `${item.productName} × ${item.quantity} — ${formatMoney(item.priceAtOrder * item.quantity)}`;
  const price = item.unit === "за 100 г" ? item.priceAtOrder * 10 : item.priceAtOrder;
  return `${item.productName} · ${formatKg(kg)} кг × ${formatMoney(price)} / кг = ${formatMoney(lineTotal(price, kg))}`;
}
