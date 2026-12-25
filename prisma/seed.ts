import { PrismaClient, UserRole } from "@prisma/client";
import bcrypt from "bcryptjs";
import { productImage } from "../src/lib/assortment";

const prisma = new PrismaClient();

const image = (seed: string) => productImage(`https://images.unsplash.com/photo-${seed}`);

async function main() {
  const phone = (process.env.ADMIN_PHONE || "").replace(/\D/g, "").replace(/^8/, "7");
  const password = process.env.ADMIN_PASSWORD;
  if (!/^7\d{10}$/.test(phone) || !password) throw new Error("Заполните ADMIN_PHONE и ADMIN_PASSWORD в .env");
  const passwordHash = await bcrypt.hash(password, 12);

  await prisma.user.upsert({
    where: { phone },
    update: { fullName: process.env.ADMIN_FULL_NAME || "Администратор", passwordHash, role: UserRole.ADMIN },
    create: {
      fullName: process.env.ADMIN_FULL_NAME || "Администратор",
      phone,
      passwordHash,
      role: UserRole.ADMIN,
    },
  });

  const categories = [
    { name: "Мясо", slug: "myaso", sortOrder: 1 },
    { name: "Рыба", slug: "ryba", sortOrder: 2 },
    { name: "Колбасы", slug: "kolbasy", sortOrder: 4 },
    { name: "Наборы", slug: "nabory", sortOrder: 5 },
  ];
  for (const category of categories)
    await prisma.category.upsert({ where: { slug: category.slug }, update: category, create: category });
  const all = await prisma.category.findMany();
  const cat = Object.fromEntries(all.map((c) => [c.slug, c.id]));

  const products = [
    {
      name: "Грудинка копчёная",
      slug: "grudinka-kopchenaya",
      categoryId: cat.myaso,
      price: 1500,
      unit: "за 1 кг",
      isFeatured: true,
      description: "Нежная свиная грудинка с румяной корочкой и пряным ароматом ольхового дыма.",
      composition: "Свинина, соль, специи. Ольховая щепа. Хранить 7 суток при +2…+6 °C.",
      imageUrl: image("1604908176997-125f25cc6f3d"),
    },
    {
      name: "Скумбрия горячего копчения",
      slug: "skumbriya-goryachego-kopcheniya",
      categoryId: cat.ryba,
      price: 780,
      unit: "за 1 кг",
      isFeatured: true,
      description: "Сочная скумбрия с чистым вкусом моря, приготовленная в день отправки.",
      composition: "Скумбрия, соль. Ольховая щепа. Хранить 5 суток при +2…+6 °C.",
      imageUrl: image("1534766557711-1c99c6f0b6c7"),
    },
    {
      name: "Форель слабого копчения",
      slug: "forel-slabogo-kopcheniya",
      categoryId: cat.ryba,
      price: 3900,
      unit: "за 1 кг",
      isFeatured: false,
      description: "Розовая форель с деликатным дымным ароматом — для завтрака и праздничной нарезки.",
      composition: "Форель, соль, сахар. Ольховая щепа. Хранить 5 суток при +2…+6 °C.",
      imageUrl: image("1544943910-4c1a44e6c8f8"),
    },
    {
      name: "Ребрышки свиные BBQ",
      slug: "rebyshki-svinye-bbq",
      categoryId: cat.myaso,
      price: 890,
      unit: "за 1 кг",
      isFeatured: false,
      description: "Мясистые рёбрышки с домашней глазировкой и мягким ароматом кострового дыма.",
      composition: "Свинина, соль, перец, соус BBQ. Ольховая щепа.",
      imageUrl: image("1544025162-d76694265947"),
    },
  ];
  for (const product of products)
    await prisma.product.upsert({ where: { slug: product.slug }, update: {}, create: product });
  console.log(`Готово: администратор ${phone}, категорий ${categories.length}, товаров ${products.length}`);
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
