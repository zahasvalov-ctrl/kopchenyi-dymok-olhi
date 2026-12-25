"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { describeLine } from "@/lib/weight";
import { dateRu, deliveryLabels, rubles, statusLabels } from "@/lib/format";
export function AdminUserDetail({ id }: { id: string }) {
  const [user, setUser] = useState<any>(null);
  useEffect(() => {
    fetch(`/api/admin/users/${id}`)
      .then((r) => r.json())
      .then((d) => setUser(d.user));
  }, [id]);
  const update = async (orderId: string, status: string) => {
    const r = await fetch("/api/admin/orders", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id: orderId, status }),
    });
    if (r.ok) {
      setUser((old: any) => ({
        ...old,
        orders: old.orders.map((o: any) => (o.id === orderId ? { ...o, status } : o)),
      }));
      toast.success("Статус сохранён");
    }
  };
  if (!user) return <section className="container-wide py-16">Загружаем профиль…</section>;
  return (
    <section className="container-wide py-10">
      <Link href="/admin/users" className="text-sm font-bold text-ember">
        ← Все покупатели
      </Link>
      <div className="mt-5 rounded-3xl bg-ink p-7 text-white">
        <p className="eyebrow text-amber">Профиль покупателя</p>
        <h1 className="mt-2 font-display text-6xl">{user.fullName}</h1>
        <div className="mt-4 flex flex-wrap gap-5 text-stone-300">
          <a href={`tel:+${user.phone}`}>+{user.phone}</a>
          <span>Клиент с {dateRu(user.createdAt)}</span>
        </div>
      </div>
      <h2 className="mt-10 font-display text-4xl">Полная история заказов</h2>
      <div className="mt-5 space-y-4">
        {user.orders.map((order: any) => (
          <div key={order.id} className="paper-card rounded-2xl p-5">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <b className="text-xl">{order.orderNumber}</b>
                <p className="mt-1 text-sm text-stone-500">
                  {dateRu(order.createdAt)} · {deliveryLabels[order.deliveryMethod]}
                </p>
              </div>
              <div className="flex items-center gap-3">
                <b>{rubles(order.totalAmount)}</b>
                <select
                  className="field w-auto py-2 text-sm"
                  value={order.status}
                  onChange={(e) => update(order.id, e.target.value)}
                >
                  {Object.entries(statusLabels).map(([key, label]) => (
                    <option key={key} value={key}>
                      {label}
                    </option>
                  ))}
                </select>
              </div>
            </div>
            <div className="mt-4 space-y-1 border-t border-stone-200 pt-4 text-sm">
              {order.items.map((item: any) => (
                <div key={item.id}>{describeLine(item)}</div>
              ))}
            </div>
          </div>
        ))}
        {user.orders.length === 0 && (
          <div className="rounded-2xl bg-white p-8 text-center text-stone-500">Заказов нет</div>
        )}
      </div>
    </section>
  );
}
