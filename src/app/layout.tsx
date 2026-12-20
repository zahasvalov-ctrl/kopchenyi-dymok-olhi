import type { Metadata } from "next";
import { Toaster } from "sonner";
import "./globals.css";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { CartProvider } from "@/components/cart/CartProvider";

export const metadata: Metadata = { metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000"), title: { default: "Копченый Дымок Ольхи — копчёности ручной работы", template: "%s | Копченый Дымок Ольхи" }, description: "Натуральные копчёности на ольховой щепе: мясо, рыба, сыры, колбасы и подарочные наборы.", openGraph: { title: "Копченый Дымок Ольхи", description: "Натуральное копчение на ольховой щепе. Свежие партии с душой.", type: "website", locale: "ru_RU", siteName: "Копченый Дымок Ольхи" }, icons: { icon: "/favicon.svg" }, robots: { index: true, follow: true } };
export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) { return <html lang="ru"><body><CartProvider><SiteHeader /><main>{children}</main><SiteFooter /><Toaster position="top-right" richColors closeButton /></CartProvider></body></html>; }
