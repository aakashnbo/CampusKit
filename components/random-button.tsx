"use client";

import { useRouter, usePathname } from "next/navigation";
import { useEffect } from "react";
import { Button } from "@/components/ui/button";

export function RandomButton() {
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    if (pathname !== "/") return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key && e.key.toLowerCase() === "r") {
        router.push("/random");
      }
    };
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [router, pathname]);

  return (
    <Button
      size="sm"
      onClick={() => router.push("/random")}
      aria-label="Random resource (press R)"
      title="Random resource (press R)"
    >
      Random <span className="ml-1 text-xs text-muted-foreground">(R)</span>
    </Button>
  );
}
