"use client";

import { useId } from "react";

export interface Choice<T extends string> {
  value: T;
  label: string;
}

/** One question with a few answers, used on the board games' setup screens. */
export function ChoiceRow<T extends string>({ legend, choices, value, onChange }: { legend: string; choices: readonly Choice<T>[]; value: T; onChange: (value: T) => void }) {
  const name = useId();
  return (
    <fieldset>
      <legend className="mb-2 text-sm font-semibold text-secondary">{legend}</legend>
      <div className="flex flex-wrap gap-2">
        {choices.map((choice) => (
          <label
            key={choice.value}
            className="flex min-h-11 cursor-pointer items-center rounded-md border border-line-strong bg-elevated px-4 text-base text-ink has-checked:border-accent-strong has-checked:bg-accent-soft has-checked:font-semibold has-checked:text-accent-text has-focus-visible:outline-2 has-focus-visible:outline-accent"
          >
            <input type="radio" name={name} className="sr-only" checked={value === choice.value} onChange={() => onChange(choice.value)} />
            {choice.label}
          </label>
        ))}
      </div>
    </fieldset>
  );
}
