export const rubles = (value: number | string) => `${new Intl.NumberFormat("ru-RU").format(Number(value))} ₽`;
export const dateRu = (value: Date | string) => new Intl.DateTimeFormat("ru-RU", { dateStyle: "medium", timeStyle: "short" }).format(new Date(value));
export const statusLabels: Record<string, string> = { NEW: "Новый", CONFIRMED: "Подтверждён", PREPARING: "Готовится", READY: "Готов к выдаче", COMPLETED: "Завершён", CANCELLED: "Отменён" };
export const deliveryLabels: Record<string, string> = { PICKUP: "Самовывоз", DELIVERY: "Доставка" };
