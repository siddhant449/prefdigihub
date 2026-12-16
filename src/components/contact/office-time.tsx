"use client";

import { useSyncExternalStore } from "react";
import { office } from "@/lib/contact-page";

const read = () =>
  new Intl.DateTimeFormat("en-US", { timeZone: office.timeZone, hour: "numeric", minute: "2-digit", hour12: true })
    .format(new Date())
    .replace(/\s/g, " ")
    .toLowerCase();

const subscribe = (tick: () => void) => {
  const t = setInterval(tick, 5_000);
  return () => clearInterval(t);
};

/** The time at our office right now (empty until the browser takes over). */
export function OfficeTime() {
  const now = useSyncExternalStore(subscribe, read, () => "");
  return <span className="tabular-nums">{now || " "}</span>;
}
