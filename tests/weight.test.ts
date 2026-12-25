import { test } from "node:test";
import assert from "node:assert/strict";
import { prepareProduct, priceForKg } from "../src/lib/assortment";
import { lineTotal, orderTotal, parseWeight, savedWeight } from "../src/lib/weight";
import { quoteOrder, requestedItem, serializeLine } from "../src/lib/order-lines";

const product = { id: "fish", isAvailable: true, name: "Рыба", price: 850 };

test("Десятичная запятая, точка, граммы и границы", () => {
  for (const [input, kg] of [
    ["1,5", 1.5],
    ["0.5", 0.5],
    ["1.2", 1.2],
    ["2.5", 2.5],
    ["0.001", 0.001],
    ["99.999", 99.999],
  ] as const) {
    assert.equal(parseWeight(input), kg);
    assert.equal(requestedItem.parse({ productId: "fish", weightKg: input }).weightKg, kg);
  }
  for (const v of ["", "0", "-0.5", "1e2", "1.2.3", "1,2.3", "1.1234", "100", "Infinity", "NaN"]) {
    assert.equal(parseWeight(v), null);
    assert.equal(requestedItem.safeParse({ productId: "fish", weightKg: v }).success, false);
  }
});

test("Итог из округлённых позиций, без накопления погрешности", () => {
  assert.equal(lineTotal(850, 1.5), 1275);
  assert.equal(lineTotal(850, 0.001), 0.85);
  assert.equal(lineTotal(850.01, 0.5), 425.01);
  assert.equal(orderTotal([{ lineTotal: 0.1 }, { lineTotal: 0.2 }]), 0.3);
});

test("Цены за 100 г конвертируются один раз, штучная цена не подменяет весовую", () => {
  assert.equal(priceForKg(150, "за 100 г"), 1500);
  assert.equal(priceForKg(390, "за 100 г"), 3900);
  assert.equal(priceForKg(1500, "за 1 кг"), 1500);
  assert.equal(priceForKg(520, "за упаковку"), null);
  const row = {
    ...product,
    slug: "item",
    unit: "за 1 кг",
    composition: null,
    description: "",
    category: { slug: "syry", name: "Архив" },
  };
  assert.equal(prepareProduct(row), null);
});

test("Сервер сверяет стоимость и наличие, не принимает повтор одной позиции", () => {
  const item = {
    productId: product.id,
    weightKg: 0.375,
    productName: product.name,
    pricePerKg: 850,
    lineTotal: 318.75,
  };
  const [quoted] = quoteOrder([item], [product]);
  assert.equal(quoted.quantity, 375);
  const saved = serializeLine(quoted);
  assert.equal(saved.weightKg, 0.375);
  assert.equal(saved.lineTotal, item.lineTotal);
  assert.equal(saved.pricePerKg, 850);
  assert.throws(() => quoteOrder([{ ...item, lineTotal: 1 }], [product]));
  assert.throws(() => quoteOrder([{ ...item, pricePerKg: 1 }], [product]));
  assert.throws(() => quoteOrder([item], [{ ...product, isAvailable: false }]));
  assert.throws(() => quoteOrder([item, item], [product]));
  assert.throws(() => quoteOrder([item], []));
});

test("История и повтор старых заказов сохраняют вес", () => {
  const row = { quantity: 3, unit: "за 100 г", priceAtOrder: 150, productName: "Грудинка" };
  assert.equal(serializeLine(row).lineTotal, 450);
  assert.equal(savedWeight(row), 0.3);
  assert.equal(savedWeight({ ...row, unit: "за 1 шт" }), null);
});
