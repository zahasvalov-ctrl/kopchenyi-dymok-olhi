import { KG_UNIT } from "./weight";

// Only replace the original demo images. Custom uploads retain their URLs.
const photos = new Map([
  ["1604908176997-125f25cc6f3d", "/brisket.webp"],
  ["1534766557711-1c99c6f0b6c7", "/mackerel.webp"],
  ["1544943910-4c1a44e6c8f8", "/trout.webp"],
  ["1544025162-d76694265947", "/ribs.webp"],
]);

export function productImage(url?: string | null) {
  const id = url?.match(/^https:\/\/images\.unsplash\.com\/photo-([^?]+)/)?.[1];
  const file = (id && photos.get(id)) || url;
  if (file && [...photos.values()].includes(file))
    return `${process.env.NEXT_PUBLIC_ASSET_ORIGIN || ""}${file}`;
  return file || null;
}

// Existing rows may still use the original price units. Never infer the
// weight of a pack, and never multiply a price already saved per kilogram.
export function priceForKg(price: number, unit: string) {
  if (!Number.isFinite(price) || price <= 0) return null;
  if (unit === KG_UNIT || unit === "кг") return price;
  if (unit === "за 100 г") return Math.round(price * 100) / 10;
  return null;
}

export function retiredCategory(category: { slug: string; name: string }) {
  return category.slug === "syry" || /^(сыры?|cheese)$/iu.test(category.name.trim());
}

export function retiredText(...values: (string | null)[]) {
  return values.some(
    (value) =>
      value && /(?:^|[^а-яё0-9])(?:сыр(?:а|ы|ом|ов|ный|ные|ная|ных|ное)?|7\s+лет)(?![а-яё])/iu.test(value),
  );
}

type CatalogRow = {
  slug: string;
  name: string;
  composition: string | null;
  description: string;
  imageUrl?: string | null;
  unit: string;
  category: { slug: string; name: string };
  price: number | { toString(): string };
};

export function prepareProduct<T extends CatalogRow>(row: T) {
  if (retiredCategory(row.category) || retiredText(row.name, row.category.name)) return null;
  const description =
    row.slug === "podarochnyi-nabor-dymnyi-vecher" && retiredText(row.description)
      ? "Грудинка, колбаски и скумбрия в подарочной упаковке."
      : row.description;
  if (retiredText(description, row.composition)) return null;
  const { price: originalPrice, ...product } = row;
  const price = priceForKg(Number(originalPrice), row.unit);
  return {
    ...product,
    imageUrl: productImage(row.imageUrl),
    description,
    unit: KG_UNIT,
    price,
    needsPrice: price === null,
  };
}
