"use client";

import { ArrowUpRight, ArrowUpDown, Flame, Search, ShoppingBag, X } from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import { formatKg, formatMoney, lineTotal, parseWeight } from "@/lib/weight";
import { useCart } from "./cart/CartProvider";
import { WeightInput } from "./WeightInput";

type Category = { name: string; slug: string };
type Product = {
  id: string;
  name: string;
  description: string;
  composition?: string | null;
  price: number;
  unit: string;
  imageUrl?: string | null;
  isAvailable: boolean;
  isFeatured: boolean;
  category: Category;
};

function normalize(text: string) {
  return text.toLowerCase().replace(/ё/g, "е");
}

export function Catalog({
  initialProducts,
  initialCategories,
}: {
  initialProducts: Product[];
  initialCategories: Category[];
}) {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("");
  const [sort, setSort] = useState("popular");
  const { setCatalog } = useCart();
  useEffect(() => {
    setCatalog(initialProducts);
    return () => setCatalog(null);
  }, [initialProducts, setCatalog]);

  const categories = initialCategories.filter((c) => initialProducts.some((p) => p.category.slug === c.slug));
  const products = useMemo(() => {
    const term = normalize(query.trim());
    const filtered = initialProducts.filter(
      (p) =>
        (!category || p.category.slug === category) &&
        (!term || normalize(`${p.name} ${p.description} ${p.category.name}`).includes(term)),
    );
    if (sort === "cheap") return filtered.sort((a, b) => a.price - b.price);
    if (sort === "expensive") return filtered.sort((a, b) => b.price - a.price);
    return filtered.sort((a, b) => Number(b.isFeatured) - Number(a.isFeatured));
  }, [initialProducts, query, category, sort]);

  return (
    <section id="catalog" aria-labelledby="catalog-title" className="container-wide py-12 md:py-20">
      <div className="mb-7 flex flex-col justify-between gap-3 md:flex-row md:items-end">
        <div>
          <p className="eyebrow">Каталог</p>
          <h2 id="catalog-title" className="mt-2 font-display text-4xl font-semibold sm:text-6xl">
            Выбирайте с дымком
          </h2>
        </div>
        <p className="max-w-sm text-sm leading-6 text-stone-600">
          Укажите вес в килограммах. Например, для 350 г введите 0,35. Кнопки меняют вес на 100 г.
        </p>
      </div>

      <div className="flex flex-col gap-3 sm:flex-row">
        <label className="flex min-w-0 flex-1 items-center gap-3 rounded-2xl border border-stone-200 bg-white px-4 focus-within:border-ember focus-within:ring-2 focus-within:ring-orange-100">
          <Search size={19} aria-hidden="true" className="shrink-0 text-stone-500" />
          <input
            type="search"
            aria-label="Поиск по каталогу"
            placeholder="Поиск по каталогу"
            className="h-12 w-full min-w-0 bg-transparent outline-none"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
          />
        </label>
        <label className="relative">
          <ArrowUpDown
            size={17}
            aria-hidden="true"
            className="pointer-events-none absolute left-4 top-4 text-ember"
          />
          <select
            className="h-full min-h-12 w-full cursor-pointer rounded-2xl border border-stone-200 bg-white pl-11 pr-4 text-sm font-bold focus:border-ember focus:outline-none focus:ring-2 focus:ring-orange-100"
            aria-label="Сортировка товаров"
            value={sort}
            onChange={(event) => setSort(event.target.value)}
          >
            <option value="popular">Сначала популярные</option>
            <option value="cheap">Сначала дешевле</option>
            <option value="expensive">Сначала дороже</option>
          </select>
        </label>
      </div>

      <div role="group" aria-label="Категории" className="mb-7 mt-4 flex flex-wrap gap-2">
        {[{ name: "Все товары", slug: "" }, ...categories].map((c) => (
          <button
            key={c.slug}
            type="button"
            onClick={() => setCategory(c.slug)}
            aria-pressed={category === c.slug}
            className={`rounded-full border px-4 py-2.5 text-sm font-bold transition ${
              category === c.slug
                ? "border-ink bg-ink text-white"
                : "border-stone-200 bg-white text-stone-600 hover:border-ember hover:text-ember"
            }`}
          >
            {c.name}
          </button>
        ))}
      </div>

      {products.length ? (
        <div
          className={`grid gap-5 sm:grid-cols-2 ${products.length === 4 ? "xl:grid-cols-4" : products.length > 2 ? "lg:grid-cols-3" : ""}`}
        >
          {products.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      ) : (
        <div
          role="status"
          className="rounded-3xl border border-stone-200 bg-white px-5 py-12 text-center text-stone-600"
        >
          {initialProducts.length ? (
            <>
              <p>По вашему запросу ничего не нашлось.</p>
              <button
                type="button"
                className="mt-3 font-bold text-ember underline underline-offset-4"
                onClick={() => {
                  setQuery("");
                  setCategory("");
                }}
              >
                Показать все товары
              </button>
            </>
          ) : (
            "Пока в каталоге нет товаров."
          )}
        </div>
      )}
    </section>
  );
}

function ProductPhoto({ product }: { product: Product }) {
  return (
    <span
      aria-hidden="true"
      className="absolute inset-0 grid place-items-center bg-gradient-to-br from-[#eadcca] to-[#b5916d] bg-cover bg-center motion-safe:transition-transform motion-safe:duration-500 motion-safe:group-hover:scale-105"
      style={product.imageUrl ? { backgroundImage: `url(${JSON.stringify(product.imageUrl)})` } : undefined}
    >
      {!product.imageUrl && <Flame size={52} className="text-white/80" />}
    </span>
  );
}

type PurchaseProps = { product: Product; value: string; onChange: (value: string) => void };

function ProductCard({ product }: { product: Product }) {
  const [showDetails, setShowDetails] = useState(false);
  const [value, setValue] = useState("1");
  const purchase = { product, value, onChange: setValue };

  return (
    <article className="flex min-w-0 flex-col overflow-hidden rounded-3xl border border-stone-200/80 bg-white shadow-sm transition-shadow hover:shadow-warm">
      <button
        type="button"
        className="group relative aspect-[5/3] overflow-hidden bg-stone-100 focus-visible:outline-offset-[-4px]"
        onClick={() => setShowDetails(true)}
        aria-label={`Подробнее: ${product.name}`}
        aria-haspopup="dialog"
      >
        <ProductPhoto product={product} />
        {!product.isAvailable ? (
          <span className="absolute left-4 top-4 rounded-full bg-ink px-3 py-1.5 text-xs font-bold text-white">
            Нет в наличии
          </span>
        ) : (
          product.isFeatured && (
            <span className="absolute left-4 top-4 flex items-center gap-1 rounded-full bg-ember px-3 py-1.5 text-xs font-bold text-white">
              <Flame size={14} aria-hidden="true" /> Хит
            </span>
          )
        )}
        <span className="absolute bottom-4 right-4 grid size-9 place-items-center rounded-full bg-white/95 text-ink shadow-sm">
          <ArrowUpRight size={18} aria-hidden="true" />
        </span>
      </button>
      <div className="flex flex-1 flex-col p-5 sm:p-6">
        <p className="eyebrow">{product.category.name}</p>
        <h3 className="mt-1 font-display text-3xl font-semibold leading-tight">
          <button
            type="button"
            aria-haspopup="dialog"
            className="text-left hover:text-ember"
            onClick={() => setShowDetails(true)}
          >
            {product.name}
          </button>
        </h3>
        <p className="mt-2 line-clamp-2 text-sm leading-6 text-stone-600">{product.description}</p>
        <div className="mt-auto pt-5">
          <Purchase {...purchase} />
        </div>
      </div>
      {showDetails && <ProductModal {...purchase} close={() => setShowDetails(false)} />}
    </article>
  );
}

function Purchase({ product, value, onChange, close }: PurchaseProps & { close?: () => void }) {
  const { add, items, openCart } = useCart();
  const item = items.find((item) => item.id === product.id);
  const weight = parseWeight(value);
  const overLimit = weight !== null && Math.round(((item?.weightKg ?? 0) + weight) * 1000) > 99_999;

  return (
    <div className="space-y-3 border-t border-stone-200 pt-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-lg font-extrabold">
          {formatMoney(product.price)} <span className="text-sm font-medium text-stone-500">/ кг</span>
        </p>
        {item && (
          <button
            type="button"
            className="text-xs font-bold text-ember underline underline-offset-4"
            onClick={() => {
              close?.();
              openCart();
            }}
          >
            В корзине: {formatKg(item.weightKg)} кг
          </button>
        )}
      </div>
      <WeightInput value={value} onChange={onChange} label={`Вес в кг: ${product.name}`} />
      {overLimit && (
        <p role="alert" className="text-xs text-red-700">
          Вместе с весом в корзине можно заказать до 99,999 кг.
        </p>
      )}
      <div className="flex flex-wrap items-center justify-between gap-1 text-sm text-stone-600">
        Итого
        <output className="text-xl font-extrabold tabular-nums text-ink">
          {weight === null ? "—" : formatMoney(lineTotal(product.price, weight))}
        </output>
      </div>
      <button
        type="button"
        disabled={!product.isAvailable || weight === null || overLimit}
        className="btn-primary w-full"
        onClick={() => {
          if (!product.isAvailable || weight === null || overLimit) return;
          add(product, weight);
          close?.();
        }}
      >
        <ShoppingBag size={18} aria-hidden="true" />
        {product.isAvailable ? "В корзину" : "Нет в наличии"}
      </button>
    </div>
  );
}

function ProductModal({ close, ...purchase }: PurchaseProps & { close: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const { product } = purchase;

  useEffect(() => {
    const element = dialog.current!;
    element.showModal();
    return () => element.close();
  }, []);

  return (
    <dialog
      ref={dialog}
      aria-labelledby="product-title"
      onCancel={close}
      onClick={(event) => {
        if (event.target === event.currentTarget) close();
      }}
      className="m-auto max-h-[90dvh] w-[calc(100%-2rem)] max-w-4xl overflow-y-auto overscroll-contain rounded-3xl bg-parchment p-0 text-ink shadow-2xl backdrop:bg-ink/60"
    >
      <div className="relative grid md:grid-cols-2">
        <button
          type="button"
          aria-label="Закрыть"
          onClick={close}
          className="absolute right-3 top-3 z-10 grid size-10 place-items-center rounded-full bg-white shadow-sm hover:text-ember"
        >
          <X size={20} aria-hidden="true" />
        </button>
        <div className="relative h-[25dvh] md:h-auto">
          <ProductPhoto product={product} />
        </div>
        <div className="min-w-0 p-5 sm:p-8 md:pt-12">
          <p className="eyebrow">{product.category.name}</p>
          <h2 id="product-title" className="mt-2 font-display text-4xl font-semibold">
            {product.name}
          </h2>
          <p className="mt-3 leading-6 text-stone-600">{product.description}</p>
          {product.composition && (
            <div className="mt-5 rounded-2xl bg-white p-4 text-sm leading-6">
              <b>Состав и хранение</b>
              <p className="mt-1 text-stone-600">{product.composition}</p>
            </div>
          )}
          <div className="mt-5">
            <Purchase {...purchase} close={close} />
          </div>
        </div>
      </div>
    </dialog>
  );
}
