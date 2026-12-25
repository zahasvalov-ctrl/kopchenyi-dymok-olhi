"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { describeLine } from "@/lib/weight";
import { dateRu, deliveryLabels, rubles, statusLabels } from "@/lib/format";
const statuses = Object.entries(statusLabels);
type Tab = "orders" | "products" | "categories" | "users";
export function AdminClient({ tab: initial = "orders" }: { tab?: Tab }) {
  const [tab, setTab] = useState<Tab>(initial);
  return (
    <section className="container-wide py-10">
      <div className="flex flex-col justify-between gap-5 border-b border-stone-200 pb-7 sm:flex-row sm:items-end">
        <div>
          <p className="eyebrow">Панель управления</p>
          <h1 className="mt-2 font-display text-6xl">Рабочий стол</h1>
        </div>
        <Link href="/" className="btn-light">
          На сайт магазина
        </Link>
      </div>
      <nav className="my-6 flex gap-2 overflow-x-auto pb-1">
        {(
          [
            ["orders", "Заказы"],
            ["products", "Товары"],
            ["categories", "Категории"],
            ["users", "Покупатели"],
          ] as [Tab, string][]
        ).map(([key, label]) => (
          <button
            key={key}
            onClick={() => setTab(key)}
            className={`shrink-0 rounded-full px-4 py-2.5 text-sm font-bold ${tab === key ? "bg-ink text-white" : "bg-white text-stone-600"}`}
          >
            {label}
          </button>
        ))}
      </nav>
      {tab === "orders" && <Orders />}
      {tab === "products" && <Products />}
      {tab === "categories" && <Categories />}
      {tab === "users" && <Users />}
    </section>
  );
}
function Orders() {
  const [orders, setOrders] = useState<any[]>([]);
  const [q, setQ] = useState("");
  const [status, setStatus] = useState("");
  const load = () =>
    fetch(`/api/admin/orders?q=${encodeURIComponent(q)}&status=${status}`)
      .then((r) => r.json())
      .then((d) => setOrders(d.orders || []));
  useEffect(() => {
    void load();
  }, [status]);
  const update = async (id: string, next: string) => {
    const r = await fetch("/api/admin/orders", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, status: next }),
    });
    if (r.ok) {
      toast.success("Статус сохранён");
      load();
    } else toast.error("Не удалось сохранить статус");
  };
  return (
    <>
      <div className="mb-5 flex flex-col gap-3 md:flex-row">
        <input
          className="field"
          value={q}
          onChange={(e) => setQ(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && load()}
          placeholder="Поиск по номеру, имени или телефону"
        />
        <select className="field md:max-w-56" value={status} onChange={(e) => setStatus(e.target.value)}>
          <option value="">Все статусы</option>
          {statuses.map(([key, value]) => (
            <option key={key} value={key}>
              {value}
            </option>
          ))}
        </select>
        <button className="btn-dark" onClick={load}>
          Найти
        </button>
      </div>
      <div className="space-y-3">
        {orders.map((order) => (
          <div key={order.id} className="paper-card rounded-2xl p-5">
            <div className="flex flex-col justify-between gap-4 md:flex-row md:items-start">
              <div>
                <div className="flex flex-wrap items-center gap-3">
                  <b className="text-xl">{order.orderNumber}</b>
                  <span className="rounded-full bg-orange-50 px-3 py-1 text-xs font-bold text-ember">
                    {statusLabels[order.status]}
                  </span>
                </div>
                <p className="mt-1 text-sm text-stone-500">
                  {dateRu(order.createdAt)} · {order.customerName} ·{" "}
                  <a className="text-ember" href={`tel:+${order.customerPhone}`}>
                    +{order.customerPhone}
                  </a>
                </p>
                <p className="mt-3 text-sm text-stone-600">
                  {order.items.map((i: any) => (
                    <span className="block" key={i.id}>
                      {describeLine(i)}
                    </span>
                  ))}
                </p>
              </div>
              <div className="flex items-center gap-3">
                <b className="text-lg">{rubles(order.totalAmount)}</b>
                <select
                  className="field w-auto py-2 text-sm"
                  value={order.status}
                  onChange={(e) => update(order.id, e.target.value)}
                >
                  {statuses.map(([key, value]) => (
                    <option key={key} value={key}>
                      {value}
                    </option>
                  ))}
                </select>
              </div>
            </div>
            <div className="mt-4 flex flex-wrap gap-2 text-xs">
              <span className="rounded-full bg-stone-100 px-3 py-1">
                {deliveryLabels[order.deliveryMethod]}
                {order.deliveryAddress ? ` · ${order.deliveryAddress}` : ""}
              </span>
              <a
                className="rounded-full bg-green-50 px-3 py-1 font-bold text-green-700"
                href={`tel:+${order.customerPhone}`}
              >
                Позвонить покупателю
              </a>
            </div>
          </div>
        ))}
        {orders.length === 0 && <Empty text="Заказов пока нет" />}
      </div>
    </>
  );
}
function Products() {
  const [products, setProducts] = useState<any[]>([]);
  const [categories, setCategories] = useState<any[]>([]);
  const empty = {
    name: "",
    slug: "",
    description: "",
    composition: "",
    price: "",
    categoryId: "",
    imageUrl: "",
    file: null,
    isAvailable: true,
    isFeatured: false,
  };
  const [form, setForm] = useState<any>(empty);
  const [editing, setEditing] = useState<string | null>(null);
  const load = () => {
    fetch("/api/admin/products")
      .then((r) => r.json())
      .then((d) => setProducts(d.products || []));
    fetch("/api/admin/categories")
      .then((r) => r.json())
      .then((d) => setCategories(d.categories || []));
  };
  useEffect(() => {
    void load();
  }, []);
  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    const fd = new FormData();
    Object.entries(form).forEach(([key, value]) => {
      if (key === "file" && value instanceof File) fd.append(key, value);
      else if (key !== "file") fd.append(key, String(value));
    });
    if (editing) fd.append("id", editing);
    const r = await fetch("/api/admin/products", { method: editing ? "PATCH" : "POST", body: fd });
    const d = await r.json();
    if (!r.ok) return toast.error(d.error);
    toast.success(editing ? "Товар обновлён" : "Товар добавлен");
    setForm({ ...empty, categoryId: categories[0]?.id || "" });
    setEditing(null);
    load();
  };
  const del = async (id: string) => {
    const r = await fetch(`/api/admin/products?id=${id}`, { method: "DELETE" });
    const d = await r.json();
    if (!r.ok) return toast.error(d.error);
    load();
    toast.success("Товар удалён");
  };
  return (
    <div className="grid gap-8 lg:grid-cols-[.7fr_1.3fr]">
      <form onSubmit={save} className="paper-card h-fit rounded-3xl p-6">
        <h2 className="font-display text-3xl">{editing ? "Редактировать товар" : "Новый товар"}</h2>
        <div className="mt-4 space-y-3">
          <input
            required
            className="field"
            placeholder="Название"
            value={form.name}
            onChange={(e) =>
              setForm({
                ...form,
                name: e.target.value,
                slug: form.slug || e.target.value.toLowerCase().replace(/[^a-zа-я0-9]+/gi, "-"),
              })
            }
          />
          <input
            required
            className="field"
            placeholder="Slug"
            value={form.slug}
            onChange={(e) => setForm({ ...form, slug: e.target.value })}
          />
          <textarea
            required
            className="field min-h-20"
            placeholder="Описание"
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
          />
          <textarea
            className="field min-h-20"
            placeholder="Состав и хранение"
            value={form.composition}
            onChange={(e) => setForm({ ...form, composition: e.target.value })}
          />
          <label className="block text-sm font-bold">
            Цена за 1 кг, ₽
            <input
              required
              type="number"
              min="0.01"
              step="0.01"
              className="field mt-1"
              placeholder="Цена за 1 кг"
              value={form.price}
              onChange={(e) => setForm({ ...form, price: e.target.value })}
            />
          </label>
          <select
            required
            className="field"
            value={form.categoryId}
            onChange={(e) => setForm({ ...form, categoryId: e.target.value })}
          >
            <option value="">Категория</option>
            {categories.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>
          <input
            className="field"
            placeholder="Прямая ссылка на изображение"
            value={form.imageUrl}
            onChange={(e) => setForm({ ...form, imageUrl: e.target.value })}
          />
          <input
            type="file"
            accept="image/jpeg,image/png,image/webp"
            className="field"
            onChange={(e) => setForm({ ...form, file: e.target.files?.[0] || null })}
          />
          <p className="text-xs text-stone-500">
            JPG, PNG или WEBP, максимум 5 МБ. Для загрузки нужен Supabase Storage.
          </p>
          <label className="flex gap-2 text-sm">
            <input
              type="checkbox"
              checked={form.isAvailable}
              onChange={(e) => setForm({ ...form, isAvailable: e.target.checked })}
            />
            В наличии
          </label>
          <label className="flex gap-2 text-sm">
            <input
              type="checkbox"
              checked={form.isFeatured}
              onChange={(e) => setForm({ ...form, isFeatured: e.target.checked })}
            />
            Хит продаж
          </label>
        </div>
        <div className="mt-5 flex gap-2">
          <button className="btn-primary flex-1">{editing ? "Сохранить" : "Добавить"}</button>
          {editing && (
            <button
              type="button"
              className="btn-light"
              onClick={() => {
                setEditing(null);
                setForm({ ...empty, categoryId: categories[0]?.id || "" });
              }}
            >
              Отмена
            </button>
          )}
        </div>
      </form>
      <div className="space-y-3">
        {products.map((p) => (
          <div key={p.id} className="paper-card flex items-center gap-4 rounded-2xl p-3">
            <div
              className="h-16 w-16 shrink-0 rounded-xl bg-cover bg-center"
              style={{ backgroundImage: p.imageUrl ? `url(${p.imageUrl})` : undefined }}
            />
            <div className="min-w-0 flex-1">
              <b className="block truncate">{p.name}</b>
              <span className="text-sm text-stone-500">
                {p.needsPrice ? "Скрыт: укажите цену за кг" : `${rubles(p.price)} / кг`} · {p.category.name} ·{" "}
                {p.isAvailable ? "в наличии" : "нет"}
              </span>
            </div>
            <button
              className="text-sm font-bold text-ember"
              onClick={() => {
                setEditing(p.id);
                setForm({
                  ...p,
                  composition: p.composition || "",
                  imageUrl: p.imageUrl || "",
                  price: p.price ?? "",
                });
              }}
            >
              Изменить
            </button>
            <button className="text-sm text-stone-500" onClick={() => del(p.id)}>
              Удалить
            </button>
          </div>
        ))}
        <Empty text={products.length ? "" : "Товаров пока нет"} />
      </div>
    </div>
  );
}
function Categories() {
  const [categories, setCategories] = useState<any[]>([]);
  const [name, setName] = useState("");
  const load = () =>
    fetch("/api/admin/categories")
      .then((r) => r.json())
      .then((d) => setCategories(d.categories || []));
  useEffect(() => {
    void load();
  }, []);
  const add = async () => {
    if (!name.trim()) return;
    const slug = name.toLowerCase().replace(/[^a-zа-я0-9]+/gi, "-");
    const r = await fetch("/api/admin/categories", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name, slug, sortOrder: categories.length + 1 }),
    });
    if (r.ok) {
      setName("");
      load();
      toast.success("Категория добавлена");
    } else toast.error("Не удалось добавить");
  };
  const del = async (id: string) => {
    const r = await fetch(`/api/admin/categories?id=${id}`, { method: "DELETE" });
    if (!r.ok) {
      const d = await r.json();
      return toast.error(d.error);
    }
    load();
  };
  return (
    <div className="max-w-2xl">
      <div className="flex gap-2">
        <input
          className="field"
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Название новой категории"
        />
        <button className="btn-primary" onClick={add}>
          Добавить
        </button>
      </div>
      <div className="mt-5 space-y-2">
        {categories.map((c, index) => (
          <div key={c.id} className="paper-card flex items-center gap-3 rounded-xl p-4">
            <span className="w-7 text-stone-400">{index + 1}</span>
            <b className="flex-1">{c.name}</b>
            <button className="text-sm text-stone-500" onClick={() => del(c.id)}>
              Удалить
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}
function Users() {
  const [users, setUsers] = useState<any[]>([]);
  const [q, setQ] = useState("");
  const load = () =>
    fetch(`/api/admin/users?q=${encodeURIComponent(q)}`)
      .then((r) => r.json())
      .then((d) => setUsers(d.users || []));
  useEffect(() => {
    void load();
  }, []);
  return (
    <>
      <div className="mb-5 flex gap-2">
        <input
          className="field"
          value={q}
          onChange={(e) => setQ(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && load()}
          placeholder="Поиск по имени или телефону"
        />
        <button className="btn-dark" onClick={load}>
          Найти
        </button>
      </div>
      <div className="space-y-3">
        {users.map((u) => (
          <Link
            href={`/admin/users/${u.id}`}
            key={u.id}
            className="paper-card flex flex-col justify-between gap-3 rounded-2xl p-5 hover:border-ember sm:flex-row sm:items-center"
          >
            <div>
              <b className="text-lg">{u.fullName}</b>
              <p className="text-sm text-stone-500">
                +{u.phone} · с {dateRu(u.createdAt)}
              </p>
            </div>
            <div className="text-sm sm:text-right">
              <b>
                {u.ordersCount} заказов · {rubles(u.totalSpent)}
              </b>
              <p className="text-stone-500">Открыть профиль →</p>
            </div>
          </Link>
        ))}
        {users.length === 0 && <Empty text="Покупателей пока нет" />}
      </div>
    </>
  );
}
function Empty({ text }: { text: string }) {
  return text ? <div className="rounded-2xl bg-white p-8 text-center text-stone-500">{text}</div> : null;
}
