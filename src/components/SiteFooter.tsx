"use client";

import Link from "next/link";
import { Clock3 } from "lucide-react";
import { ContactLinks } from "./ContactLinks";

export function SiteFooter() {
  return (
    <footer className="mt-14 bg-ink py-10 text-stone-300 sm:mt-20 sm:py-14">
      <div className="container-wide grid gap-8 sm:grid-cols-2 lg:grid-cols-[1.4fr_1fr_1fr]">
        <div className="sm:col-span-2 lg:col-span-1">
          <Link href="/" className="font-display text-3xl font-semibold leading-tight text-white sm:text-4xl">
            Копченый Дымок <span className="text-amber">Ольхи</span>
          </Link>
          <p className="mt-3 text-sm text-stone-300">Натуральное копчение с 2018 года</p>
          <nav aria-label="Разделы сайта" className="mt-4 flex flex-wrap gap-x-5 text-sm font-bold">
            <Link href="/#catalog" className="py-2 hover:text-orange-300">
              Каталог
            </Link>
            <Link href="/#about" className="py-2 hover:text-orange-300">
              О нас
            </Link>
            <Link href="/#contacts" className="py-2 hover:text-orange-300">
              Контакты
            </Link>
          </nav>
        </div>
        <div>
          <h2 className="mb-2 font-extrabold text-white">Связаться с нами</h2>
          <ContactLinks variant="footer" />
        </div>
        <div>
          <h2 className="mb-2 font-extrabold text-white">Режим работы</h2>
          <p className="flex min-h-10 items-center gap-2 text-sm">
            <Clock3 size={16} aria-hidden="true" className="shrink-0 text-amber" />
            {process.env.NEXT_PUBLIC_WORKING_HOURS || "Ежедневно, 09:00–20:00"}
          </p>
        </div>
      </div>
      <div className="container-wide mt-8 flex flex-wrap items-center justify-between gap-4 border-t border-stone-700 pt-6 text-xs text-stone-400">
        <p>© {new Date().getFullYear()} Копченый Дымок Ольхи. Все права защищены.</p>
        <Link href="/profile" prefetch={false} className="hover:text-orange-300">
          Вход для администратора
        </Link>
        <details className="w-full leading-6 [&_a]:underline">
          <summary className="cursor-pointer">Фотографии и лицензии</summary>
          <p>
            Иллюстрации Unsplash:{" "}
            <a href="https://images.unsplash.com/photo-1529692236671-f1f6cf9683ba">мясо</a> и{" "}
            <a href="https://images.unsplash.com/photo-1544025162-d76694265947">рёбрышки</a>.
          </p>
          <p>
            Wikimedia Commons:{" "}
            <a href="https://commons.wikimedia.org/wiki/File:Homemade_fish_smoking_-_Smoked_mackerel_presentation_02.jpg">
              скумбрия, Natalka Ukraine
            </a>{" "}
            (<a href="https://creativecommons.org/licenses/by-sa/4.0/">CC BY-SA 4.0</a>);{" "}
            <a href="https://commons.wikimedia.org/wiki/File:R%C3%B8ket_%C3%B8rret.jpg">
              форель, Øyvind Holmstad
            </a>{" "}
            (<a href="https://creativecommons.org/licenses/by-sa/3.0/">CC BY-SA 3.0</a>). Кадрирование и
            сжатие; обработанные фото распространяются по тем же лицензиям.
          </p>
        </details>
      </div>
    </footer>
  );
}
