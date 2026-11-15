"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useTransition } from "react";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { CategoryFilter } from "@/components/category-filter";

type Props = {
  categories: { id: string; name: string; color?: string; icon?: string }[];
};

export function ExploreControls({ categories }: Props) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [isPending, startTransition] = useTransition();

  const setParam = (key: string, value: string | null) => {
    const params = new URLSearchParams(searchParams.toString());
    if (value === null) params.delete(key);
    else params.set(key, value);
    startTransition(() => router.push(`/?${params.toString()}`));
  };

  const isOn = (key: string) => searchParams.get(key) === "1";
  const toggle = (key: string) => setParam(key, isOn(key) ? null : "1");

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <Button
            variant={isOn("student") ? "default" : "outline"}
            size="sm"
            onClick={() => toggle("student")}
            aria-pressed={isOn("student")}
          >
            Student-only
          </Button>
          <Button
            variant={isOn("favorites") ? "default" : "outline"}
            size="sm"
            onClick={() => toggle("favorites")}
            aria-pressed={isOn("favorites")}
          >
            Favorites
          </Button>
          <Button
            variant={isOn("claimable") ? "default" : "outline"}
            size="sm"
            onClick={() => toggle("claimable")}
            aria-pressed={isOn("claimable")}
          >
            Claimable
          </Button>
        </div>

        <div className="min-w-[180px]">
          <Select
            value={searchParams.get("sort") ?? undefined}
            onValueChange={(v) => setParam("sort", v)}
          >
            <SelectTrigger>
              <SelectValue placeholder="Sort" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="recent">Recently added</SelectItem>
              <SelectItem value="alpha">Alphabetical</SelectItem>
              <SelectItem value="favorites">Favorites first</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      <CategoryFilter categories={categories} />
    </div>
  );
}