import { ArrowDown, Clock3, Leaf, PackageCheck, Sparkles } from "lucide-react";
import { Catalog } from "@/components/Catalog";
import { ContactLinks } from "@/components/ContactLinks";
import { getCatalog } from "@/lib/catalog";
import { productImage } from "@/lib/assortment";

export const dynamic = "force-dynamic";

const benefits = [
  { icon: Sparkles, title: "Свежие партии", detail: "Готовим под заказ" },
  { icon: Leaf, title: "Без жидкого дыма", detail: "Только натуральная щепа" },
  { icon: PackageCheck, title: "Бережная упаковка", detail: "Доставим целым и свежим" },
];

export default async function HomePage() {
  const { products, categories } = await getCatalog();

  return (
    <>
      <section className="relative overflow-hidden bg-ink text-white">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_80%_20%,rgba(180,83,9,.42),transparent_32%),radial-gradient(circle_at_20%_100%,rgba(217,119,6,.18),transparent_35%)]" />
        <div className="container-wide relative grid items-center gap-10 py-12 sm:py-16 lg:grid-cols-[1.05fr_.95fr] lg:gap-16 lg:py-20">
          <div>
            <p className="text-[11px] font-extrabold uppercase tracking-widest text-orange-300 sm:text-sm">
              Натуральное копчение с 2018 года
            </p>
            <h1 className="mt-5 max-w-3xl font-display text-[clamp(2.75rem,12vw,5.5rem)] font-semibold leading-[.98] lg:text-[clamp(4rem,7vw,5.5rem)]">
              Вкус, который начинается <span className="whitespace-nowrap text-amber">с дыма</span>
            </h1>
            <p className="mt-6 max-w-xl text-base leading-7 text-stone-300 sm:text-lg">
              Коптим мясо, рыбу и колбасы на ольховой щепе. Готовим небольшими партиями, чтобы к вашему столу
              всё приехало свежим.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <a href="#catalog" className="btn-primary">
                Выбрать вкусности <ArrowDown size={17} aria-hidden="true" />
              </a>
              <a
                href="#about"
                className="rounded-full border border-stone-600 px-5 py-3 font-bold text-stone-200 hover:border-amber hover:text-amber"
              >
                Как мы коптим
              </a>
            </div>
            <div className="mt-9 flex gap-6 border-t border-stone-700 pt-6 sm:gap-12">
              <div>
                <b className="block text-2xl text-amber">100%</b>
                <span className="text-sm text-stone-300">натуральный дым</span>
              </div>
              <div>
                <b className="block text-2xl text-amber">24 ч</b>
                <span className="text-sm text-stone-300">на свежую партию</span>
              </div>
            </div>
          </div>
          <div className="relative mx-auto w-full max-w-[600px] px-3 lg:max-w-[480px]">
            <div className="absolute inset-x-0 -inset-y-3 rounded-[2.75rem] border border-amber/30" />
            <div
              className="relative aspect-[5/4] overflow-hidden rounded-[2rem] bg-stone-800 bg-cover bg-center shadow-2xl lg:aspect-[4/5]"
              style={{ backgroundImage: `url('${productImage("/ribs.webp")}')` }}
            >
              <div className="absolute inset-0 bg-gradient-to-t from-ink/90 via-transparent to-transparent" />
              <div className="absolute left-5 top-5 flex items-center gap-2 rounded-full bg-parchment px-4 py-2 text-xs font-extrabold uppercase tracking-wider text-ink">
                <Leaf size={17} className="text-ember" aria-hidden="true" /> Только ольха
              </div>
              <p className="absolute bottom-5 left-5 font-display text-2xl sm:bottom-7 sm:left-7 sm:text-4xl">
                Тёплый дым.
                <br />
                <span className="text-orange-300">Настоящий вкус.</span>
              </p>
            </div>
          </div>
        </div>
      </section>

      <div className="border-b border-stone-200 bg-[#f2eadf]">
        <div className="container-wide grid gap-5 py-6 sm:grid-cols-3">
          {benefits.map(({ icon: Icon, title, detail }) => (
            <div key={title} className="flex items-center gap-3">
              <Icon className="shrink-0 text-ember" aria-hidden="true" />
              <span>
                <b className="block">{title}</b>
                <small className="text-stone-600">{detail}</small>
              </span>
            </div>
          ))}
        </div>
      </div>

      <Catalog
        initialProducts={products.map(
          ({
            id,
            name,
            price,
            description,
            composition,
            imageUrl,
            isFeatured,
            isAvailable,
            unit,
            category,
          }) => ({
            id,
            name,
            price,
            description,
            composition,
            imageUrl,
            isFeatured,
            isAvailable,
            unit,
            category: { name: category.name, slug: category.slug },
          }),
        )}
        initialCategories={categories.map(({ name, slug }) => ({ name, slug }))}
      />

      <section
        id="about"
        className="container-wide grid items-center gap-6 rounded-[2rem] bg-[#eadcca] p-6 sm:p-10 md:grid-cols-2 lg:p-14"
      >
        <div>
          <p className="eyebrow">Наша философия</p>
          <h2 className="mt-3 font-display text-4xl leading-none sm:text-5xl">
            Натуральное копчение <span className="whitespace-nowrap text-ember">с 2018 года</span>
          </h2>
        </div>
        <div className="space-y-3 leading-7 text-stone-700">
          <p>
            Мы выбираем мясо и рыбу у проверенных поставщиков, солим вручную и даём продуктам время впитать
            аромат ольхи.
          </p>
          <p>
            Ольховая щепа даёт мягкий дым, который подчёркивает вкус мяса и рыбы. Коптим небольшими партиями,
            чтобы следить за каждым кусочком.
          </p>
        </div>
      </section>

      <section id="contacts" aria-labelledby="contacts-title" className="container-wide mt-14 sm:mt-20">
        <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
          <div>
            <h2 id="contacts-title" className="font-display text-5xl font-semibold sm:text-6xl">
              Контакты
            </h2>
            <p className="mt-3 text-stone-600">
              Подскажем, что выбрать к ужину или в подарок, и примем заказ.
            </p>
          </div>
          <p className="flex items-center gap-2 text-sm font-bold text-ember">
            <Clock3 size={17} aria-hidden="true" />
            {process.env.NEXT_PUBLIC_WORKING_HOURS || "Ежедневно, 09:00–20:00"}
          </p>
        </div>
        <ContactLinks variant="section" />
      </section>
    </>
  );
}
