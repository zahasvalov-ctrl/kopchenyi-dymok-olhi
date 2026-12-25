import { ArrowUpRight, Mail, MessageCircle, Phone } from "lucide-react";
import { contactEmail, contactPhoneDigits, contactPhoneDisplay, maxLink } from "@/lib/contact";

const contacts = [
  { href: `tel:+${contactPhoneDigits}`, label: "Позвонить", value: contactPhoneDisplay, icon: Phone },
  { href: `mailto:${contactEmail}`, label: "Электронная почта", value: contactEmail, icon: Mail },
  { href: maxLink, label: "Написать в чат", value: "MAX", icon: MessageCircle, external: true },
];

const layouts = {
  header:
    "flex flex-1 flex-wrap items-center justify-between gap-x-2 text-[11px] font-bold min-[375px]:text-xs sm:justify-end sm:gap-x-6 sm:text-sm",
  footer: "flex flex-col items-start text-sm font-semibold",
  section: "grid gap-3 md:grid-cols-3 lg:gap-5",
};

export function ContactLinks({ variant }: { variant: keyof typeof layouts }) {
  const cards = variant === "section";

  return (
    <address className={`not-italic ${layouts[variant]}`}>
      {contacts.map(({ href, label, value, icon: Icon, external }) => (
        <a
          key={href}
          href={href}
          target={external ? "_blank" : undefined}
          rel={external ? "noopener noreferrer" : undefined}
          className={
            cards
              ? "group flex items-center gap-3 rounded-2xl border border-stone-200 bg-white p-4 transition hover:border-amber hover:shadow-warm md:flex-col md:items-start lg:flex-row lg:items-center lg:p-6"
              : "flex min-h-10 items-center gap-1.5 whitespace-nowrap transition-colors hover:text-orange-300 sm:gap-2"
          }
        >
          {cards ? (
            <>
              <span className="grid size-11 shrink-0 place-items-center rounded-full bg-orange-50 text-ember transition-colors group-hover:bg-ember group-hover:text-white">
                <Icon size={20} aria-hidden="true" />
              </span>
              <span className="min-w-0">
                <span className="block text-xs text-stone-600">{label}</span>
                <span className="mt-1 block break-words text-sm font-extrabold group-hover:text-ember xl:text-base">
                  {value}
                </span>
              </span>
            </>
          ) : (
            <>
              <Icon
                size={15}
                aria-hidden="true"
                className={`text-amber ${variant === "header" ? "hidden min-[410px]:block" : ""}`}
              />
              {value}
            </>
          )}
          {external && (
            <>
              <ArrowUpRight
                size={14}
                aria-hidden="true"
                className={cards ? "md:hidden lg:block" : undefined}
              />
              <span className="sr-only"> (откроется в новой вкладке)</span>
            </>
          )}
        </a>
      ))}
    </address>
  );
}
