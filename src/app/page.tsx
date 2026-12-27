import { Catalog } from "@/components/Catalog";
import { Storefront } from "@/components/Storefront";
import { getCatalog } from "@/lib/catalog";
import { productImage } from "@/lib/assortment";
import { connection } from "next/server";

export const revalidate = 60;

export default async function HomePage() {
  // A local build can run before the database is provisioned.
  if (!process.env.DATABASE_URL) await connection();
  const { products, categories } = await getCatalog();
  const items = products.map((p) => ({
    id: p.id,
    name: p.name,
    price: p.price,
    description: p.description,
    composition: p.composition,
    imageUrl: p.imageUrl,
    isFeatured: p.isFeatured,
    isAvailable: p.isAvailable,
    unit: p.unit,
    category: { name: p.category.name, slug: p.category.slug },
  }));
  return (
    <Storefront hero={productImage("/ribs.webp") ?? "/ribs.webp"}>
      <Catalog initialProducts={items} initialCategories={categories.map(({ name, slug }) => ({ name, slug }))} />
    </Storefront>
  );
}
