export const contactPhoneDisplay = process.env.NEXT_PUBLIC_CONTACT_PHONE || "+7 (982) 661-62-85";
export const contactPhoneDigits = (process.env.NEXT_PUBLIC_WHATSAPP_PHONE || contactPhoneDisplay).replace(/\D/g, "");
export const contactEmail = process.env.NEXT_PUBLIC_CONTACT_EMAIL || process.env.ADMIN_EMAIL || "";
export const maxLink = process.env.NEXT_PUBLIC_MAX_LINK || "https://max.ru/";

