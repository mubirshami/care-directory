"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

import { Button } from "@/components/ui/button";

export function LocationButton({ query }: { query: Record<string, string> }) {
  const router = useRouter();
  const [state, setState] = useState<"idle" | "loading" | "error">("idle");

  function locate() {
    if (!("geolocation" in navigator)) {
      setState("error");
      return;
    }
    setState("loading");
    navigator.geolocation.getCurrentPosition(
      (position) => {
        const search = new URLSearchParams(query);
        search.set("lat", position.coords.latitude.toFixed(5));
        search.set("lng", position.coords.longitude.toFixed(5));
        search.set("sort", "nearest");
        search.delete("page");
        setState("idle");
        router.push(`/?${search.toString()}`);
      },
      () => setState("error"),
      { timeout: 10000 },
    );
  }

  return (
    <div className="flex items-center gap-2">
      <Button
        type="button"
        variant="outline"
        onClick={locate}
        disabled={state === "loading"}
      >
        {state === "loading" ? "Locating..." : "My location"}
      </Button>
      {state === "error" ? (
        <span role="alert" className="text-destructive text-sm">
          Could not get your location.
        </span>
      ) : null}
    </div>
  );
}
