import { prepareProduct, retiredCategory } from "./assortment";
import { prisma } from "./prisma";

export async function getProducts(ids?: string[]) {
  const rows = await prisma.product.findMany({
    where: ids ? { id: { in: ids } } : undefined,
    include: { category: true },
    orderBy: [{ isFeatured: "desc" }, { createdAt: "desc" }],
  });
  return rows.flatMap((row) => {
    const product = prepareProduct(row);
    if (!product || product.price === null) return [];
    return [{ ...product, price: product.price }];
  });
}

export async function getAdminCategories() {
  const categories = await prisma.category.findMany({ orderBy: { sortOrder: "asc" } });
  return categories.filter((category) => !retiredCategory(category));
}

export async function getCatalog() {
  const products = await getProducts();
  const categories = [...new Map(products.map((p) => [p.categoryId, p.category])).values()].sort(
    (a, b) => a.sortOrder - b.sortOrder,
  );
  return { products, categories };
}
