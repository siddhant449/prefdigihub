"use client";

import { openConsent, useConsent } from "@/lib/consent";
import { cn } from "@/lib/utils";

/** What this browser has agreed to, read live, with the way to change it. */
export function CookieChoice() {
  const { choice } = useConsent();
  const rows = [
    ["Analytics", choice?.analytics],
    ["Advertising", choice?.ads],
  ] as const;
  return (
    <div>
      <dl className="grid gap-x-10 gap-y-3 border-y border-line py-5 sm:grid-cols-2">
        {rows.map(([name, on]) => (
          <div key={name} className="flex items-baseline justify-between gap-4">
            <dt className="text-ink">{name}</dt>
            <dd className={cn("text-[1.375rem] font-medium tracking-[-0.02em]", on ? "text-brand" : "text-ink")}>{on ? "On" : "Off"}</dd>
          </div>
        ))}
      </dl>
      <p className="mt-4">
        {choice ? "This is what you chose in this browser." : "You haven't chosen yet, so both are off."}
      </p>
      <button
        type="button"
        onClick={openConsent}
        className="mt-4 inline-flex min-h-12 items-center rounded-full bg-ink px-6 text-[16px] font-medium text-on-ink transition-colors hover:bg-brand hover:text-white focus-visible:bg-brand focus-visible:text-white"
      >
        Change cookie settings
      </button>
    </div>
  );
}
