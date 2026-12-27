"use client";

import {
  ArrowLeft,
  ArrowRight,
  Check,
  Copy,
  Mail,
  MessageCircle,
  Phone,
  ShoppingBag,
  Trash2,
  X,
} from "lucide-react";
import { createContext, useContext, useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import { WeightInput } from "@/components/WeightInput";
import { contactEmail, contactPhoneDigits, contactPhoneDisplay, maxLink } from "@/lib/contact";
import { formatKg, formatMoney, lineTotal, orderTotal, parseWeight } from "@/lib/weight";

export type CartProduct = {
  id: string;
  name: string;
  price: number;
  unit?: string;
  imageUrl?: string | null;
  isAvailable: boolean;
};
export type CartItem = CartProduct & { weightKg: number };

type Cart = {
  setCatalog: (products: CartProduct[] | null) => void;
  items: CartItem[];
  count: number;
  total: number;
  add: (product: CartProduct, weightKg: number) => void;
  change: (id: string, value: string) => void;
  remove: (id: string) => void;
  clear: () => void;
  openCart: () => void;
  closeCart: () => void;
  cartOpen: boolean;
};

type OrderLine = {
  productName: string;
  weightKg: number;
  pricePerKg: number;
  lineTotal: number;
};
type Order = {
  orderNumber: string;
  customerName: string;
  customerPhone: string;
  deliveryMethod: "PICKUP" | "DELIVERY";
  deliveryAddress: string | null;
  totalAmount: number;
  items: OrderLine[];
};

const CartContext = createContext<Cart | null>(null);
const storageKey = "olhi-cart-kg-v1";

function readWeights() {
  const weights = new Map<string, number>();
  try {
    const saved: unknown = JSON.parse(localStorage.getItem(storageKey) || "[]");
    if (Array.isArray(saved)) {
      for (const item of saved) {
        if (typeof item?.id !== "string" || typeof item.weightKg !== "number") continue;
        const weight = parseWeight(String(item.weightKg));
        if (weight !== null) weights.set(item.id, weight);
      }
    }
  } catch {
    // Private browsing or a damaged entry should not prevent shopping.
  }
  return weights;
}

function sumWeights(a: number, b: number) {
  return (Math.round(a * 1000) + Math.round(b * 1000)) / 1000;
}

function orderLine(item: CartItem) {
  return {
    productId: item.id,
    productName: item.name,
    weightKg: item.weightKg,
    pricePerKg: item.price,
    lineTotal: lineTotal(item.price, item.weightKg),
  };
}

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [pageProducts, setCatalog] = useState<CartProduct[] | null>(null);
  const [cartOpen, setCartOpen] = useState(false);
  const [items, setItems] = useState<CartItem[]>([]);
  const [restore, setRestore] = useState<"checking" | "failed" | "ready">("checking");
  // Keep the latest list for multiple synchronous adds (e.g. repeating an order).
  const current = useRef<CartItem[]>([]);
  function update(next: CartItem[]) {
    current.current = next;
    setItems(next);
  }

  useEffect(() => {
    if (restore !== "checking") return;
    const saved = readWeights();
    if (!saved.size) {
      setRestore("ready");
      return;
    }
    const controller = new AbortController();
    // Give the catalog a render to register its server-rendered products.
    // Profile and admin pages still need a separate catalog request.
    const timeout = window.setTimeout(() => {
      controller.abort();
      setRestore("failed");
    }, 12000);
    async function restoreItems() {
      try {
        let products = pageProducts;
        if (!products) {
          const response = await fetch("/api/products", { cache: "no-store", signal: controller.signal });
          if (!response.ok) throw new Error();
          const result: { products: CartProduct[] } = await response.json();
          products = result.products;
        }
        if (controller.signal.aborted) return;
        const catalog = new Map(products.map((p) => [p.id, p]));
        const merged = new Map(current.current.map((item) => [item.id, item]));
        let skipped = false;
        for (const [id, weight] of saved) {
          const product = catalog.get(id);
          if (!product?.isAvailable || !Number.isFinite(product.price) || product.price < 0) {
            merged.delete(id);
            skipped = true;
            continue;
          }
          const weightKg = sumWeights(weight, merged.get(id)?.weightKg ?? 0);
          if (weightKg > 99.999) {
            skipped = true;
            continue;
          }
          merged.set(id, { ...product, weightKg });
        }
        update([...merged.values()]);
        setRestore("ready");
        if (skipped) toast.warning("Часть товаров не восстановлена. Проверьте состав корзины.");
      } catch {
        if (!controller.signal.aborted) setRestore("failed");
      } finally {
        window.clearTimeout(timeout);
      }
    }
    const start = window.setTimeout(restoreItems, pageProducts ? 0 : 150);
    return () => {
      window.clearTimeout(start);
      window.clearTimeout(timeout);
      controller.abort();
    };
  }, [restore, pageProducts]);

  useEffect(() => {
    if (restore !== "ready") return;
    try {
      if (!items.length) localStorage.removeItem(storageKey);
      else
        localStorage.setItem(storageKey, JSON.stringify(items.map(({ id, weightKg }) => ({ id, weightKg }))));
    } catch {
      // The cart remains usable in memory if storage is disabled.
    }
  }, [items, restore]);

  function add(product: CartProduct, weightKg: number) {
    if (!product.isAvailable) return toast.error("Товара сейчас нет в наличии");
    if (parseWeight(String(weightKg)) === null) return toast.error("Проверьте вес товара");
    const existing = current.current.find((item) => item.id === product.id);
    const combined = sumWeights(existing?.weightKg ?? 0, weightKg);
    if (combined > 99.999) return toast.error("Максимальный вес одной позиции — 99,999 кг");
    const next = { ...product, weightKg: combined };
    update(
      existing
        ? current.current.map((item) => (item.id === product.id ? next : item))
        : [...current.current, next],
    );
    toast.success(`Добавлено в корзину: ${product.name} · ${formatKg(weightKg)} кг`);
  }

  function change(id: string, value: string) {
    const weightKg = parseWeight(value);
    if (weightKg !== null)
      update(current.current.map((item) => (item.id === id ? { ...item, weightKg } : item)));
  }

  const cart: Cart = {
    setCatalog,
    items,
    count: items.length,
    total: orderTotal(items.map(orderLine)),
    add,
    change,
    remove: (id) => update(current.current.filter((item) => item.id !== id)),
    clear: () => update([]),
    cartOpen,
    openCart: () => setCartOpen(true),
    closeCart: () => setCartOpen(false),
  };

  return (
    <CartContext.Provider value={cart}>
      {children}
      {cartOpen && (
        <CartDrawer restore={restore} retry={() => setRestore("checking")} skip={() => setRestore("ready")} />
      )}
    </CartContext.Provider>
  );
}

export function useCart() {
  const cart = useContext(CartContext);
  if (!cart) throw new Error("useCart должен быть внутри CartProvider");
  return cart;
}

const iconButton =
  "grid size-10 shrink-0 place-items-center rounded-full text-smoke transition hover:bg-orange-50 hover:text-ember";
const scrollArea = "min-h-0 flex-1 overflow-y-auto overscroll-contain px-4 py-5 sm:px-7";
const footer =
  "shrink-0 border-t border-stone-200 bg-white/70 px-4 pt-4 pb-[max(1rem,env(safe-area-inset-bottom))] sm:px-7";

function CartDrawer({
  restore,
  retry,
  skip,
}: {
  restore: "checking" | "failed" | "ready";
  retry: () => void;
  skip: () => void;
}) {
  const { items, closeCart, clear } = useCart();
  const dialog = useRef<HTMLDialogElement>(null);
  const [checkout, setCheckout] = useState(false);
  const [loading, setLoading] = useState(false);
  const [order, setOrder] = useState<Order | null>(null);

  useEffect(() => {
    const drawer = dialog.current!;
    const overflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    drawer.showModal();
    return () => {
      drawer.close();
      document.body.style.overflow = overflow;
    };
  }, []);

  return (
    <dialog
      ref={dialog}
      aria-labelledby="cart-title"
      className="fixed inset-0 m-0 ml-auto h-dvh max-h-none w-full max-w-[520px] bg-parchment p-0 text-ink shadow-2xl backdrop:bg-ink/50 backdrop:backdrop-blur-sm"
      onCancel={(event) => {
        event.preventDefault();
        if (!loading) closeCart();
      }}
      onClick={(event) => {
        if (!loading && event.target === event.currentTarget) closeCart();
      }}
    >
      <div className="flex h-full flex-col">
        <header className="flex shrink-0 items-center gap-2 border-b border-stone-200 px-4 py-4 sm:px-7 sm:py-5">
          {checkout && !order && (
            <button
              disabled={loading}
              onClick={() => setCheckout(false)}
              aria-label="Назад в корзину"
              className={iconButton}
            >
              <ArrowLeft size={21} />
            </button>
          )}
          <h2 id="cart-title" className="flex-1 font-display text-3xl font-semibold sm:text-4xl">
            {order ? "Заказ принят" : checkout ? "Оформление" : "Корзина"}
          </h2>
          <button
            disabled={loading}
            onClick={closeCart}
            aria-label="Закрыть корзину"
            className={`${iconButton} bg-white`}
          >
            <X size={21} />
          </button>
        </header>
        {order ? (
          <OrderSuccess order={order} close={closeCart} />
        ) : restore === "checking" ? (
          <p role="status" className="m-auto text-smoke">
            Проверяем цены и наличие…
          </p>
        ) : restore === "failed" ? (
          <div className="m-auto grid gap-4 p-6 text-center">
            <p role="alert">Не удалось проверить товары из сохранённой корзины.</p>
            <button onClick={retry} className="btn-primary">
              Повторить проверку
            </button>
            <button onClick={skip} className="text-sm text-smoke underline">
              Удалить сохранённые позиции
            </button>
          </div>
        ) : !items.length ? (
          <div className="m-auto p-6 text-center">
            <ShoppingBag className="mx-auto mb-4 text-ember" size={44} strokeWidth={1.4} />
            <p className="font-display text-3xl font-semibold">В корзине пока пусто</p>
            <button onClick={closeCart} className="btn-primary mt-6">
              Продолжить покупки
            </button>
          </div>
        ) : checkout ? (
          <Checkout
            loading={loading}
            setLoading={setLoading}
            onDone={(result) => {
              setOrder(result);
              clear();
            }}
          />
        ) : (
          <CartList checkout={() => setCheckout(true)} />
        )}
      </div>
    </dialog>
  );
}

function CartList({ checkout }: { checkout: () => void }) {
  const { items, total, change, remove, clear } = useCart();
  // Keep incomplete decimal input editable; only valid values go into storage.
  const [drafts, setDrafts] = useState<Record<string, string>>({});
  const valueOf = (item: CartItem) => drafts[item.id] ?? formatKg(item.weightKg);
  const invalid = items.some((item) => parseWeight(valueOf(item)) === null);
  const weight = items.reduce((sum, item) => sumWeights(sum, item.weightKg), 0);

  return (
    <>
      <ul className={`${scrollArea} space-y-3`}>
        {items.map((item) => (
          <li key={item.id} className="rounded-2xl border border-stone-200/80 bg-white p-3 sm:p-4">
            <div className="flex items-center gap-3">
              <div
                className="grid size-16 shrink-0 place-items-center rounded-xl bg-parchment bg-cover bg-center text-ember"
                style={
                  item.imageUrl ? { backgroundImage: `url(${JSON.stringify(item.imageUrl)})` } : undefined
                }
              >
                {!item.imageUrl && <ShoppingBag size={24} aria-hidden />}
              </div>
              <div className="min-w-0 flex-1">
                <h3 className="break-words font-extrabold leading-snug">{item.name}</h3>
                <p className="mt-1 text-sm font-bold text-ember">{formatMoney(item.price)} / кг</p>
              </div>
              <button
                onClick={() => remove(item.id)}
                className={iconButton}
                aria-label={`Удалить ${item.name}`}
              >
                <Trash2 size={18} />
              </button>
            </div>
            <div className="mt-4 flex flex-wrap items-start justify-between gap-2">
              <div className="w-44 max-w-full sm:w-48">
                <WeightInput
                  label={`Вес, кг: ${item.name}`}
                  value={valueOf(item)}
                  onChange={(value) => {
                    setDrafts((old) => ({ ...old, [item.id]: value }));
                    change(item.id, value);
                  }}
                />
              </div>
              <span className="ml-auto whitespace-nowrap py-2 font-extrabold tabular-nums">
                {parseWeight(valueOf(item)) === null
                  ? "—"
                  : formatMoney(lineTotal(item.price, item.weightKg))}
              </span>
            </div>
          </li>
        ))}
      </ul>
      <footer className={footer}>
        <div className="flex items-baseline justify-between gap-2 font-extrabold" aria-live="polite">
          <span>
            Итого
            {!invalid && <span className="ml-2 text-sm font-medium text-smoke">{formatKg(weight)} кг</span>}
          </span>
          <span className="text-xl tabular-nums">{invalid ? "—" : formatMoney(total)}</span>
        </div>
        {invalid && <p className="mt-1 text-sm text-red-700">Исправьте вес, чтобы продолжить.</p>}
        <button
          className="btn-primary mt-4 w-full text-sm disabled:!cursor-not-allowed"
          onClick={checkout}
          disabled={invalid}
        >
          Перейти к оформлению <ArrowRight size={17} />
        </button>
        <button className="mt-2 w-full py-1 text-sm text-smoke hover:underline" onClick={clear}>
          Очистить корзину
        </button>
      </footer>
    </>
  );
}

function Summary({ lines }: { lines: OrderLine[] }) {
  return (
    <section className="rounded-2xl border border-stone-200 bg-white px-4 pt-4">
      <h3 className="eyebrow">Состав заказа</h3>
      <ul className="divide-y divide-stone-100 text-sm">
        {lines.map((line, index) => (
          <li key={index} className="flex flex-wrap items-baseline justify-between gap-x-3 py-3">
            <div className="min-w-0 break-words">
              <p className="font-bold">{line.productName}</p>
              <p className="mt-1 text-xs text-smoke">
                {formatKg(line.weightKg)} кг × {formatMoney(line.pricePerKg)} / кг
              </p>
            </div>
            <b className="ml-auto tabular-nums">{formatMoney(line.lineTotal)}</b>
          </li>
        ))}
      </ul>
    </section>
  );
}

function Checkout({
  loading,
  setLoading,
  onDone,
}: {
  loading: boolean;
  setLoading: (state: boolean) => void;
  onDone: (order: Order) => void;
}) {
  const { items, total } = useCart();
  const [form, setForm] = useState({
    customerName: "",
    customerPhone: "+7 ",
    deliveryMethod: "PICKUP",
    deliveryAddress: "",
    comment: "",
  });
  const [error, setError] = useState("");
  const lines = items.map(orderLine);
  const delivery = form.deliveryMethod === "DELIVERY";

  useEffect(() => {
    const controller = new AbortController();
    fetch("/api/auth/me", { signal: controller.signal })
      .then((response) => (response.ok ? response.json() : null))
      .then((data) => {
        if (!data?.user || controller.signal.aborted) return;
        setForm((old) => ({
          ...old,
          customerName: old.customerName || data.user.fullName,
          customerPhone: old.customerPhone === "+7 " ? `+${data.user.phone}` : old.customerPhone,
        }));
      })
      .catch(() => {
        /* Guests can complete the form manually. */
      });
    return () => controller.abort();
  }, []);

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    if (loading || !lines.length || items.some((item) => parseWeight(String(item.weightKg)) === null)) return;
    setLoading(true);
    setError("");
    const fallback = "Не удалось оформить заказ. Проверьте соединение и попробуйте ещё раз.";
    try {
      const response = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...form,
          deliveryAddress: delivery ? form.deliveryAddress : "",
          items: lines,
        }),
      });
      const data = await response.json();
      if (!response.ok || !data.order) setError(data.error || fallback);
      else onDone(data.order);
    } catch {
      setError(fallback);
    } finally {
      setLoading(false);
    }
  }

  return (
    <form onSubmit={submit} className="flex min-h-0 flex-1 flex-col" aria-busy={loading}>
      <div className={scrollArea}>
        <Summary lines={lines} />
        <fieldset disabled={loading} className="mt-5 min-w-0 space-y-4 text-sm font-bold">
          <label className="block">
            ФИО
            <input
              required
              minLength={2}
              maxLength={150}
              autoComplete="name"
              className="field mt-1 text-base font-medium"
              value={form.customerName}
              onChange={(e) => setForm({ ...form, customerName: e.target.value })}
              placeholder="Иван Иванов"
            />
          </label>
          <label className="block">
            Телефон
            <input
              required
              type="tel"
              autoComplete="tel"
              className="field mt-1 text-base font-medium"
              value={form.customerPhone}
              onChange={(e) => setForm({ ...form, customerPhone: e.target.value })}
              placeholder="+7 (___) ___-__-__"
            />
          </label>
          <fieldset>
            <legend className="mb-2">Способ получения</legend>
            <div className="grid grid-cols-2 gap-2">
              {(["PICKUP", "DELIVERY"] as const).map((method) => (
                <label key={method} className="cursor-pointer">
                  <input
                    type="radio"
                    name="deliveryMethod"
                    value={method}
                    checked={form.deliveryMethod === method}
                    onChange={() => setForm({ ...form, deliveryMethod: method })}
                    className="peer sr-only"
                  />
                  <span className="block rounded-xl border border-stone-200 bg-white p-3 text-center peer-checked:border-ember peer-checked:bg-orange-50 peer-checked:text-ember peer-focus-visible:ring-2 peer-focus-visible:ring-ember">
                    {method === "PICKUP" ? "Самовывоз" : "Доставка"}
                  </span>
                </label>
              ))}
            </div>
          </fieldset>
          {delivery && (
            <label className="block">
              Адрес доставки
              <input
                required
                maxLength={500}
                autoComplete="street-address"
                className="field mt-1 text-base font-medium"
                value={form.deliveryAddress}
                onChange={(e) => setForm({ ...form, deliveryAddress: e.target.value })}
                placeholder="Город, улица, дом, квартира"
              />
            </label>
          )}
          <label className="block">
            Комментарий
            <textarea
              maxLength={500}
              rows={3}
              className="field mt-1 resize-y text-base font-medium"
              value={form.comment}
              onChange={(e) => setForm({ ...form, comment: e.target.value })}
              placeholder="Пожелания к заказу"
            />
          </label>
        </fieldset>
      </div>
      <footer className={footer}>
        {error && (
          <p role="alert" className="mb-3 text-sm text-red-700">
            {error}
          </p>
        )}
        <div className="mb-4 flex items-baseline justify-between font-extrabold">
          <span>Итого</span>
          <span className="text-xl tabular-nums">{formatMoney(total)}</span>
        </div>
        <button type="submit" className="btn-primary w-full" disabled={loading}>
          {loading ? "Оформляем…" : "Оформить заказ"}
        </button>
      </footer>
    </form>
  );
}

function OrderSuccess({ order, close }: { order: Order; close: () => void }) {
  const [copyStatus, setCopyStatus] = useState("");
  const method = order.deliveryMethod === "PICKUP" ? "Самовывоз" : `Доставка: ${order.deliveryAddress}`;
  const subject = `Заказ №${order.orderNumber} · Копченый Дымок Ольхи`;
  const text = [
    `Здравствуйте! ${subject}`,
    ...order.items.map(
      (line) =>
        `${line.productName} · ${formatKg(line.weightKg)} кг × ${formatMoney(line.pricePerKg)} / кг = ${formatMoney(line.lineTotal)}`,
    ),
    `Итого: ${formatMoney(order.totalAmount)}`,
    method,
    `Имя: ${order.customerName}`,
    `Телефон: +${order.customerPhone.replace(/^\+/, "")}`,
  ].join("\n");

  async function copy() {
    try {
      await navigator.clipboard.writeText(text);
      setCopyStatus("Заказ скопирован. Вставьте текст в сообщение.");
    } catch {
      setCopyStatus("Скопируйте текст заказа вручную.");
    }
  }

  return (
    <div className={`${scrollArea} space-y-4`}>
      <div className="rounded-2xl bg-green-50 p-5 text-center text-green-900">
        <Check className="mx-auto mb-2" size={28} />
        <h3 className="text-xl font-extrabold">Спасибо за заказ!</h3>
        <p className="mt-1">
          Номер заказа <b>{order.orderNumber}</b>
        </p>
      </div>
      <Summary lines={order.items} />
      <div className="flex justify-between text-lg font-extrabold">
        <span>Итого</span>
        <span>{formatMoney(order.totalAmount)}</span>
      </div>
      <p className="break-words text-sm text-smoke">{method}</p>
      <div className="grid gap-2 text-sm">
        <a className="btn-primary" href={maxLink} target="_blank" rel="noreferrer" onClick={copy}>
          <MessageCircle size={17} /> Написать в MAX
        </a>
        <button className="btn-light" onClick={copy}>
          <Copy size={17} /> Скопировать текст заказа
        </button>
        {copyStatus && (
          <p role="status" className="text-center text-sm text-smoke">
            {copyStatus}
          </p>
        )}
        <a
          className="btn-light"
          href={`mailto:${contactEmail}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(text)}`}
        >
          <Mail size={17} /> Отправить по email
        </a>
        <a className="btn-light" href={`tel:+${contactPhoneDigits}`}>
          <Phone size={17} /> {contactPhoneDisplay}
        </a>
        <button onClick={close} className="mt-2 py-2 text-sm text-smoke underline">
          Вернуться к покупкам
        </button>
      </div>
      <details className="text-sm text-smoke">
        <summary className="cursor-pointer">Текст заказа для сообщения</summary>
        <p className="mt-2 select-all whitespace-pre-wrap break-words rounded-xl bg-white p-4 leading-relaxed">
          {text}
        </p>
      </details>
    </div>
  );
}
