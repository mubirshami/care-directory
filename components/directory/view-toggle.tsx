"use client";

import Link from "next/link";

import { buttonVariants } from "@/components/ui/button";

type Props = { view: "cards" | "list"; cardsHref: string; listHref: string };

function remember(view: "cards" | "list") {
  document.cookie = `view=${view}; path=/; max-age=31536000; samesite=lax`;
}

export function ViewToggle({ view, cardsHref, listHref }: Props) {
  const style = (active: boolean) =>
    buttonVariants({ variant: active ? "default" : "outline", size: "sm" });

  return (
    <div className="flex gap-2" role="group" aria-label="Layout">
      <Link
        href={cardsHref}
        className={style(view === "cards")}
        aria-current={view === "cards" ? "true" : undefined}
        onClick={() => remember("cards")}
      >
        Cards
      </Link>
      <Link
        href={listHref}
        className={style(view === "list")}
        aria-current={view === "list" ? "true" : undefined}
        onClick={() => remember("list")}
      >
        List
      </Link>
    </div>
  );
}
