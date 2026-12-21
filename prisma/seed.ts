import { PrismaClient, UserRole } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

const image = (seed: string) => `https://images.unsplash.com/photo-${seed}?auto=format&fit=crop&w=900&q=85`;

async function main() {
  const phone = (process.env.ADMIN_PHONE || "+7 (982) 661-62-85").replace(/\D/g, "").replace(/^8/, "7");
  const password = process.env.ADMIN_PASSWORD || "change-me-strong-password";
  const passwordHash = await bcrypt.hash(password, 12);

  await prisma.user.upsert({
    where: { phone },
    update: { fullName: process.env.ADMIN_FULL_NAME || "Администратор", passwordHash, role: UserRole.ADMIN },
    create: { fullName: process.env.ADMIN_FULL_NAME || "Администратор", phone, passwordHash, role: UserRole.ADMIN },
  });

  const categories = [
    { name: "Мясо", slug: "myaso", sortOrder: 1 },
    { name: "Рыба", slug: "ryba", sortOrder: 2 },
    { name: "Сыры", slug: "syry", sortOrder: 3 },
    { name: "Колбасы", slug: "kolbasy", sortOrder: 4 },
    { name: "Наборы", slug: "nabory", sortOrder: 5 },
  ];
  for (const category of categories) await prisma.category.upsert({ where: { slug: category.slug }, update: category, create: category });
  const all = await prisma.category.findMany();
  const cat = Object.fromEntries(all.map((c) => [c.slug, c.id]));

  const products = [
    { name: "Грудинка копчёная", slug: "grudinka-kopchenaya", categoryId: cat.myaso, price: 150, unit: "за 100 г", isFeatured: true, description: "Нежная свиная грудинка с румяной корочкой и пряным ароматом ольхового дыма.", composition: "Свинина, соль, специи. Ольховая щепа. Хранить 7 суток при +2…+6 °C.", imageUrl: image("1604908176997-125f25cc6f3d") },
    { name: "Скумбрия горячего копчения", slug: "skumbriya-goryachego-kopcheniya", categoryId: cat.ryba, price: 780, unit: "за 1 кг", isFeatured: true, description: "Сочная скумбрия с чистым вкусом моря, приготовленная в день отправки.", composition: "Скумбрия, соль. Ольховая щепа. Хранить 5 суток при +2…+6 °C.", imageUrl: image("1534766557711-1c99c6f0b6c7") },
    { name: "Форель слабого копчения", slug: "forel-slabogo-kopcheniya", categoryId: cat.ryba, price: 390, unit: "за 100 г", isFeatured: false, description: "Розовая форель с деликатным дымным ароматом — для завтрака и праздничной нарезки.", composition: "Форель, соль, сахар. Ольховая щепа. Хранить 5 суток при +2…+6 °C.", imageUrl: image("1544943910-4c1a44e6c8f8") },
    { name: "Сыр косичка", slug: "syr-kosichka", categoryId: cat.syry, price: 150, unit: "за 1 шт", isFeatured: true, description: "Тягучий копчёный сыр с золотистой корочкой и сливочным послевкусием.", composition: "Молоко, соль, сычужный фермент. Ольховая щепа.", imageUrl: image("1486297678162-eb2a19b0a32d") },
    { name: "Колбаски к пиву", slug: "kolbaski-k-pivu", categoryId: cat.kolbasy, price: 520, unit: "за упаковку", isFeatured: false, description: "Ароматные мясные колбаски с чесноком и паприкой. Идеальная компания для вечера.", composition: "Свинина, говядина, соль, чеснок, паприка. Ольховая щепа.", imageUrl: image("1558030006-450675393462b") },
    { name: "Подарочный набор «Дымный вечер»", slug: "podarochnyi-nabor-dymnyi-vecher", categoryId: cat.nabory, price: 1890, unit: "за 1 шт", isFeatured: true, description: "Грудинка, сыр косичка, колбаски и скумбрия в крафтовой коробке с лентой.", composition: "Состав набора может меняться по сезону. Уточняйте наличие у менеджера.", imageUrl: image("1601050690597-df0568f70950") },
    { name: "Ребрышки свиные BBQ", slug: "rebyshki-svinye-bbq", categoryId: cat.myaso, price: 890, unit: "за 1 кг", isFeatured: false, description: "Мясистые рёбрышки с домашней глазировкой и мягким ароматом кострового дыма.", composition: "Свинина, соль, перец, соус BBQ. Ольховая щепа.", imageUrl: image("1544025162-d76694265947") },
  ];
  for (const product of products) await prisma.product.upsert({ where: { slug: product.slug }, update: { ...product, imageUrl: undefined }, create: product });
  console.log(`Готово: администратор ${phone}, категорий ${categories.length}, товаров ${products.length}`);
}

main().catch((error) => { console.error(error); process.exit(1); }).finally(() => prisma.$disconnect());
