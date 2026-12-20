import { prisma } from "@/lib/prisma";
import { Catalog } from "@/components/Catalog";
import { ArrowDown, Check, Leaf, PackageCheck, Sparkles } from "lucide-react";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const [products, categories] = await Promise.all([
    prisma.product.findMany({ include: { category: true }, orderBy: [{ isFeatured: "desc" }, { createdAt: "desc" }] }),
    prisma.category.findMany({ orderBy: { sortOrder: "asc" } }),
  ]);
  const serialized = products.map((p) => ({ ...p, price: Number(p.price) }));
  return (
    <>
      <section className="relative overflow-hidden bg-ink text-white">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_80%_20%,rgba(180,83,9,.42),transparent_32%),radial-gradient(circle_at_20%_100%,rgba(217,119,6,.18),transparent_35%)]" />
        <div className="container-wide relative grid min-h-[620px] items-center gap-12 py-20 lg:grid-cols-[1.05fr_.95fr]">
          <div>
            <p className="eyebrow text-amber">Натуральное копчение с 2018 года</p>
            <h1 className="mt-5 max-w-3xl font-display text-6xl font-semibold leading-[.93] sm:text-8xl">Вкус, который начинается <span className="text-amber">с дыма</span></h1>
            <p className="mt-7 max-w-xl text-base leading-7 text-stone-300 sm:text-lg">Мясо, рыба, сыры и колбасы, приготовленные на настоящей ольховой щепе. Без жидкого дыма. Только свежие партии и честный вкус.</p>
            <div className="mt-9 flex flex-wrap gap-3"><a href="#catalog" className="btn-primary">Выбрать вкусности <ArrowDown size={17} /></a><a href="#about" className="rounded-full border border-stone-700 px-5 py-3 font-bold text-stone-200 hover:border-amber hover:text-amber">Как мы коптим</a></div>
            <div className="mt-14 flex gap-8 border-t border-stone-700 pt-7"><div><b className="block text-2xl text-amber">100%</b><span className="text-xs text-stone-400">натуральный дым</span></div><div><b className="block text-2xl text-amber">24 ч</b><span className="text-xs text-stone-400">на свежую партию</span></div><div><b className="block text-2xl text-amber">7 лет</b><span className="text-xs text-stone-400">любви к делу</span></div></div>
          </div>
          <div className="relative mx-auto w-full max-w-[480px]"><div className="absolute -inset-6 rounded-[3rem] border border-amber/20" /><div className="relative aspect-[4/5] overflow-hidden rounded-[2.5rem] bg-[url('https://images.unsplash.com/photo-1544025162-d76694265947?auto=format&fit=crop&w=900&q=85')] bg-cover bg-center shadow-2xl"><div className="absolute inset-0 bg-gradient-to-t from-ink/80 via-transparent to-transparent" /><div className="absolute bottom-7 left-7"><p className="font-display text-4xl">Тёплый дым.<br /><span className="text-amber">Настоящий вкус.</span></p></div></div><div className="absolute -bottom-7 -left-7 rounded-2xl bg-parchment p-4 text-ink shadow-xl"><Leaf className="mb-2 text-ember" /><p className="text-xs font-extrabold uppercase tracking-wider">Только ольха</p><p className="mt-1 text-xs text-stone-500">чистый аромат</p></div></div>
        </div>
      </section>
      <div className="border-b border-stone-200 bg-[#f2eadf]"><div className="container-wide grid gap-5 py-6 sm:grid-cols-3"><div className="flex items-center gap-3"><Sparkles className="text-ember" /><span><b className="block">Свежие партии</b><small className="text-stone-500">Готовим под заказ</small></span></div><div className="flex items-center gap-3"><Leaf className="text-ember" /><span><b className="block">Без жидкого дыма</b><small className="text-stone-500">Только натуральная щепа</small></span></div><div className="flex items-center gap-3"><PackageCheck className="text-ember" /><span><b className="block">Бережная упаковка</b><small className="text-stone-500">Доставим целым и свежим</small></span></div></div></div>
      <Catalog initialProducts={serialized} initialCategories={categories} />
      <section id="about" className="container-wide mb-20 grid gap-8 rounded-[2rem] bg-[#eadcca] p-8 md:grid-cols-2 md:p-14"><div><p className="eyebrow">Наша философия</p><h2 className="mt-3 font-display text-5xl leading-none">Коптим не ради дыма.<br /><span className="text-ember">Коптим ради вкуса.</span></h2></div><div className="space-y-4 text-sm leading-7 text-stone-700"><p>Мы выбираем продукты у проверенных поставщиков, солим вручную и не торопим процесс. Ольховая щепа даёт мягкий, узнаваемый аромат, а небольшие партии позволяют следить за каждым кусочком.</p><p className="flex items-start gap-2"><Check className="mt-1 shrink-0 text-ember" size={18} />Принимаем заказы ежедневно с 09:00 до 20:00</p><p className="flex items-start gap-2"><Check className="mt-1 shrink-0 text-ember" size={18} />Подскажем, что выбрать к ужину или в подарок</p></div></section>
    </>
  );
}
