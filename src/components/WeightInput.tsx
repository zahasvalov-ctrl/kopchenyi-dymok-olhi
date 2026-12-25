"use client";

import { Minus, Plus } from "lucide-react";
import { useId } from "react";
import { parseWeight } from "@/lib/weight";

const stepButton =
  "grid size-10 shrink-0 place-items-center rounded-full text-ember transition hover:bg-orange-100 disabled:cursor-not-allowed disabled:text-stone-300 disabled:hover:bg-transparent";

export function WeightInput({
  value,
  onChange,
  label,
}: {
  value: string;
  onChange: (value: string) => void;
  label: string;
}) {
  const errorId = useId();
  const weight = parseWeight(value);
  const grams = weight === null ? null : Math.round(weight * 1000);
  const invalid = grams === null;

  function step(delta: number) {
    if (grams !== null) onChange(String((grams + delta) / 1000));
  }

  return (
    <div className="min-w-0">
      <div
        className={`flex items-center rounded-full border bg-white transition focus-within:ring-2 ${
          invalid
            ? "border-red-500 focus-within:ring-red-100"
            : "border-stone-300 focus-within:border-ember focus-within:ring-orange-100"
        }`}
      >
        <button
          type="button"
          className={stepButton}
          aria-label={`Уменьшить на 0,1 кг: ${label}`}
          disabled={invalid || grams <= 100}
          onClick={() => step(-100)}
        >
          <Minus size={17} aria-hidden="true" />
        </button>
        <input
          type="text"
          inputMode="decimal"
          autoComplete="off"
          aria-label={label}
          aria-invalid={invalid}
          aria-describedby={invalid ? errorId : undefined}
          className="min-w-0 flex-1 bg-transparent text-center text-base font-bold tabular-nums outline-none"
          value={value}
          onChange={(event) => onChange(event.target.value.replace(/,/g, "."))}
        />
        <span aria-hidden="true" className="text-sm font-medium text-stone-500">
          кг
        </span>
        <button
          type="button"
          className={stepButton}
          aria-label={`Увеличить на 0,1 кг: ${label}`}
          disabled={invalid || grams + 100 > 99_999}
          onClick={() => step(100)}
        >
          <Plus size={17} aria-hidden="true" />
        </button>
      </div>
      {invalid && (
        <p id={errorId} role="alert" className="mt-1.5 text-xs leading-5 text-red-700">
          {/^\d+[.,]\d{4,}$/.test(value)
            ? "Укажите до 3 знаков после запятой."
            : "Введите вес от 0,001 до 99,999 кг."}
        </p>
      )}
    </div>
  );
}
