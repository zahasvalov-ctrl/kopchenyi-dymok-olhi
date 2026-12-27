"use client";

import Link from "next/link";
import { Clock3, Menu, ShoppingBag, UserRound, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { useCart } from "./cart/CartProvider";
import { ContactLinks } from "./ContactLinks";

const navigation = [
  { href: "/#catalog", label: "Каталог" },
  { href: "/#about", label: "О нас" },
  { href: "/#contacts", label: "Контакты" },
] as const;

export function SiteHeader() {
  const { count, openCart } = useCart();
  const [open, setOpen] = useState(false);
  const [user, setUser] = useState<{ fullName: string } | null>(null);
  const menuButton = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    fetch("/api/auth/me")
      .then((response) => response.json())
      .then((data) => setUser(data.user))
      .catch(() => setUser(null));
  }, []);

  return (
    <header
      className="sticky top-0 z-40 border-b border-stone-200 bg-parchment/95 backdrop-blur-xl"
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) setOpen(false);
      }}
      onKeyDown={(event) => {
        if (open && event.key === "Escape") {
          setOpen(false);
          menuButton.current?.focus();
        }
      }}
    >
      <div className="bg-ink text-parchment">
        <div className="container-wide flex items-center gap-4">
          <span className="hidden items-center gap-2 text-xs text-stone-300 md:flex">
            <Clock3 size={15} aria-hidden="true" className="text-amber" />
            {process.env.NEXT_PUBLIC_WORKING_HOURS || "Ежедневно, 09:00–20:00"}
          </span>
          <ContactLinks variant="header" />
        </div>
      </div>
      <div className="container-wide flex min-h-[72px] items-center justify-between gap-1 py-2 sm:gap-4">
        <Link href="/" className="flex items-center gap-2 sm:gap-3" onClick={() => setOpen(false)}>
          <span
            aria-hidden="true"
            className="hidden size-10 shrink-0 place-items-center rounded-2xl bg-ink font-display text-3xl leading-none text-amber min-[390px]:grid sm:size-11"
          >
            Д
          </span>
          <span>
            <b className="block font-display text-base leading-tight min-[360px]:text-lg sm:text-2xl">
              Копченый Дымок <span className="text-ember">Ольхи</span>
            </b>
            <span className="block text-[10px] font-bold text-ember min-[360px]:text-[11px] sm:text-xs">
              Натуральное копчение с 2018 года
            </span>
          </span>
        </Link>
        <button
          ref={menuButton}
          type="button"
          className="order-last grid size-9 shrink-0 place-items-center rounded-full hover:bg-white min-[360px]:size-10 lg:hidden"
          onClick={() => setOpen(!open)}
          aria-label={open ? "Закрыть меню" : "Открыть меню"}
          aria-expanded={open}
          aria-controls="site-navigation"
        >
          {open ? <X /> : <Menu />}
        </button>
        <nav
          id="site-navigation"
          aria-label="Основное меню"
          className={`${open ? "flex" : "hidden"} absolute inset-x-0 top-full flex-col border-y border-stone-200 bg-parchment px-5 py-2 text-sm font-bold shadow-warm lg:static lg:flex lg:flex-row lg:gap-8 lg:border-0 lg:bg-transparent lg:p-0 lg:shadow-none`}
        >
          {navigation.map(({ href, label }) => (
            <Link key={href} href={href} className="py-3 hover:text-ember" onClick={() => setOpen(false)}>
              {label}
            </Link>
          ))}
        </nav>
        <div className="ml-auto flex shrink-0 items-center sm:gap-2 lg:ml-0">
          <Link
            href={user ? "/profile" : "/profile?auth=login"}
            prefetch={false}
            aria-label={user ? "Личный кабинет" : "Войти"}
            onClick={() => setOpen(false)}
            className="flex size-9 items-center justify-center gap-2 rounded-full text-sm font-bold hover:bg-white min-[360px]:size-10 sm:h-11 sm:w-auto sm:px-3"
          >
            <UserRound size={20} aria-hidden="true" />
            <span className="hidden max-w-[110px] truncate sm:block">
              {user ? user.fullName.split(" ")[0] : "Войти"}
            </span>
          </Link>
          <button
            type="button"
            onClick={() => {
              setOpen(false);
              openCart();
            }}
            className="relative grid size-9 place-items-center rounded-full bg-ink text-white transition-colors hover:bg-ember min-[360px]:size-10 sm:size-11"
            aria-label={count ? `Открыть корзину, товаров: ${count}` : "Открыть корзину"}
          >
            <ShoppingBag size={19} aria-hidden="true" />
            {count > 0 && (
              <span className="absolute -right-1 -top-1 grid h-5 min-w-5 place-items-center rounded-full bg-ember px-1 text-[11px] font-extrabold text-white">
                {count}
              </span>
            )}
          </button>
        </div>
      </div>
    </header>
  );
}
