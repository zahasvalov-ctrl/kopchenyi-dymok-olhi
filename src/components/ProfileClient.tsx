"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { describeLine } from "@/lib/weight";
import { dateRu, deliveryLabels, rubles, statusLabels } from "@/lib/format";
import { useCart } from "./cart/CartProvider";
export function ProfileClient({ initialUser }: { initialUser: any }) {
  const [user, setUser] = useState(initialUser);
  const [mode, setMode] = useState<"login" | "register">("login");
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({ fullName: "", phone: "+7 ", password: "", confirm: "" });
  const { add, openCart } = useCart();
  useEffect(() => {
    const isRegister = new URLSearchParams(location.search).get("auth") === "register";
    if (isRegister) setMode("register");
  }, []);
  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (mode === "register" && form.password !== form.confirm) return toast.error("Пароли не совпадают");
    setLoading(true);
    const response = await fetch(`/api/auth/${mode}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ fullName: form.fullName, phone: form.phone, password: form.password }),
    });
    const data = await response.json();
    setLoading(false);
    if (!response.ok) return toast.error(data.error);
    setUser(data.user);
    toast.success(mode === "login" ? "Вы вошли в аккаунт" : "Регистрация прошла успешно");
    if (data.user.role === "ADMIN") location.href = "/admin";
  };
  if (!user)
    return (
      <section className="container-wide grid min-h-[650px] place-items-center py-16">
        <form onSubmit={submit} className="paper-card w-full max-w-md rounded-3xl p-7 sm:p-10">
          <p className="eyebrow">Личный кабинет</p>
          <h1 className="mt-2 font-display text-5xl">
            {mode === "login" ? "С возвращением" : "Создать аккаунт"}
          </h1>
          <p className="mt-3 text-sm text-stone-500">
            {mode === "login"
              ? "Войдите, чтобы видеть историю заказов."
              : "Сохраним ваши данные для быстрых заказов."}
          </p>
          <div className="mt-7 space-y-4">
            {mode === "register" && (
              <label className="block text-sm font-bold">
                ФИО
                <input
                  required
                  className="field mt-1"
                  value={form.fullName}
                  onChange={(e) => setForm({ ...form, fullName: e.target.value })}
                />
              </label>
            )}
            <label className="block text-sm font-bold">
              Номер телефона
              <input
                required
                className="field mt-1"
                value={form.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
                placeholder="+7 (___) ___-__-__"
              />
            </label>
            <label className="block text-sm font-bold">
              Пароль
              <input
                required
                type="password"
                className="field mt-1"
                value={form.password}
                onChange={(e) => setForm({ ...form, password: e.target.value })}
              />
            </label>
            {mode === "register" && (
              <label className="block text-sm font-bold">
                Подтверждение пароля
                <input
                  required
                  type="password"
                  className="field mt-1"
                  value={form.confirm}
                  onChange={(e) => setForm({ ...form, confirm: e.target.value })}
                />
              </label>
            )}
          </div>
          <button className="btn-primary mt-7 w-full" disabled={loading}>
            {loading ? "Проверяем…" : mode === "login" ? "Войти" : "Зарегистрироваться"}
          </button>
          <button
            type="button"
            className="mt-5 w-full text-sm font-bold text-ember underline"
            onClick={() => setMode(mode === "login" ? "register" : "login")}
          >
            {mode === "login" ? "Ещё нет аккаунта? Зарегистрироваться" : "Уже есть аккаунт? Войти"}
          </button>
        </form>
      </section>
    );
  return <ProfileData user={user} setUser={setUser} add={add} openCart={openCart} />;
}
function ProfileData({ user, setUser, add, openCart }: any) {
  const [data, setData] = useState<any>(null);
  const [fullName, setFullName] = useState(user.fullName);
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  useEffect(() => {
    fetch("/api/profile")
      .then((r) => r.json())
      .then((d) => setData(d.user));
  }, []);
  const logout = async () => {
    await fetch("/api/auth/logout", { method: "POST" });
    location.href = "/";
  };
  const save = async () => {
    const response = await fetch("/api/profile", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ fullName }),
    });
    const d = await response.json();
    if (!response.ok) return toast.error(d.error);
    setUser(d.user);
    toast.success("Данные сохранены");
  };
  const savePassword = async () => {
    const response = await fetch("/api/profile", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ fullName, password: currentPassword, newPassword }),
    });
    const d = await response.json();
    if (!response.ok) return toast.error(d.error);
    setCurrentPassword("");
    setNewPassword("");
    toast.success("Пароль изменён");
  };
  const repeat = async (id: string) => {
    const response = await fetch(`/api/orders/repeat?orderId=${id}`);
    const d = await response.json();
    if (!response.ok) return toast.error(d.error);
    for (const item of d.items) add(item.product, item.weightKg);
    if (d.skipped) toast.warning(`Пропущено позиций без веса или в архиве: ${d.skipped}`);
    if (d.items.length) openCart();
  };
  return (
    <section className="container-wide py-14">
      <div className="flex flex-col justify-between gap-5 border-b border-stone-200 pb-8 sm:flex-row sm:items-end">
        <div>
          <p className="eyebrow">Личный кабинет</p>
          <h1 className="mt-2 font-display text-6xl">Здравствуйте, {user.fullName.split(" ")[0]}</h1>
          <p className="mt-2 text-stone-500">{user.phone.startsWith("7") ? `+${user.phone}` : user.phone}</p>
        </div>
        <div className="flex gap-2">
          <Link href="/#catalog" className="btn-light">
            В каталог
          </Link>
          <button className="btn-dark" onClick={logout}>
            Выйти
          </button>
        </div>
      </div>
      <div className="mt-10 grid gap-8 lg:grid-cols-[.7fr_1.3fr]">
        <div className="paper-card h-fit rounded-3xl p-6">
          <h2 className="font-display text-3xl">Мои данные</h2>
          <label className="mt-5 block text-sm font-bold">
            ФИО
            <input className="field mt-1" value={fullName} onChange={(e) => setFullName(e.target.value)} />
          </label>
          <label className="mt-4 block text-sm font-bold">
            Телефон
            <input disabled className="field mt-1 opacity-60" value={`+${user.phone}`} />
          </label>
          <button className="btn-primary mt-5 w-full" onClick={save}>
            Сохранить
          </button>
          <div className="mt-7 border-t border-stone-200 pt-5">
            <p className="font-display text-2xl">Смена пароля</p>
            <input
              type="password"
              className="field mt-3"
              placeholder="Текущий пароль"
              value={currentPassword}
              onChange={(e) => setCurrentPassword(e.target.value)}
            />
            <input
              type="password"
              className="field mt-2"
              placeholder="Новый пароль (от 6 символов)"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
            />
            <button className="btn-light mt-3 w-full" onClick={savePassword}>
              Изменить пароль
            </button>
          </div>
        </div>
        <div>
          <h2 className="font-display text-4xl">История заказов</h2>
          {!data ? (
            <p className="mt-5 text-stone-500">Загружаем…</p>
          ) : data.orders.length === 0 ? (
            <div className="mt-5 rounded-2xl bg-white p-8 text-center text-stone-500">
              Вы ещё ничего не заказывали.
            </div>
          ) : (
            <div className="mt-5 space-y-4">
              {data.orders.map((order: any) => (
                <div key={order.id} className="paper-card rounded-2xl p-5">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <b className="text-lg">{order.orderNumber}</b>
                      <p className="mt-1 text-xs text-stone-500">
                        {dateRu(order.createdAt)} · {deliveryLabels[order.deliveryMethod]}
                      </p>
                    </div>
                    <span className="rounded-full bg-orange-50 px-3 py-1 text-xs font-bold text-ember">
                      {statusLabels[order.status]}
                    </span>
                  </div>
                  <div className="mt-4 space-y-1 text-sm text-stone-600">
                    {order.items.map((i: any) => (
                      <div key={i.id}>{describeLine(i)}</div>
                    ))}
                  </div>
                  <div className="mt-4 flex items-center justify-between border-t border-stone-200 pt-3">
                    <b>{rubles(order.totalAmount)}</b>
                    <button className="btn-light px-3 py-2 text-xs" onClick={() => repeat(order.id)}>
                      Повторить заказ
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
