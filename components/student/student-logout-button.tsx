"use client";

import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";

export function StudentLogoutButton() {
  const router = useRouter();

  const onLogout = async () => {
    try {
      const res = await fetch("/api/student/logout", { method: "POST" });
      if (res.ok) {
        router.push("/student/login");
        router.refresh();
      }
    } catch {}
  };

  return (
    <Button size="sm" variant="outline" onClick={onLogout}>
      Sign out
    </Button>
  );
}
