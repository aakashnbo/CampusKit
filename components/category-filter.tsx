"use client";

import React from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Search } from "lucide-react";
import { useDebouncedCallback } from "use-debounce";
import { useTransition } from "react";

export interface Category {
  id: string;
  name: string;
  color?: string;
  icon?: string;
}

interface CategoryFilterProps {
  categories: Category[];
}

const SEARCH_DEBOUNCE_MS = 300;

const SearchInput = ({
  defaultValue,
  onChange,
  isPending,
}: {
  defaultValue: string;
  onChange: (value: string) => void;
  isPending: boolean;
}) => (
  <div className="relative max-w-xs flex-1">
    <Search
      className="absolute left-2 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground"
      aria-hidden="true"
    />
    <Input
      type="text"
      defaultValue={defaultValue}
      onChange={(e) => onChange(e.target.value)}
      placeholder="Search..."
      className="h-8 pl-8"
      aria-label="Search items"
    />
    {isPending && (
      <div className="absolute right-2 top-1/2 -translate-y-1/2">
        <div
          className="h-3 w-3 animate-spin rounded-full border-b-2 border-foreground"
          aria-hidden="true"
        />
      </div>
    )}
  </div>
);

export const CategoryFilter = ({ categories }: CategoryFilterProps) => {
  const router = useRouter();
  const searchParams = useSearchParams();
  const currentCategory = searchParams.get("category");
  const [isPending, startTransition] = useTransition();

  const handleCategoryClick = (categoryId: string | null) => {
    const params = new URLSearchParams(searchParams);
    if (categoryId === null || categoryId === currentCategory) {
      params.delete("category");
    } else {
      params.set("category", categoryId);
    }
    startTransition(() => {
      router.push(`/?${params.toString()}`);
    });
  };

  const handleSearch = useDebouncedCallback((term: string) => {
    const params = new URLSearchParams(searchParams.toString());
    if (term) {
      params.set("search", term);
    } else {
      params.delete("search");
    }
    startTransition(() => {
      router.push(`/?${params.toString()}`);
    });
  }, SEARCH_DEBOUNCE_MS);

  return (
    <div className="my-12 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
      <div className="flex items-center gap-2">
        <SearchInput
          defaultValue={searchParams.get("search") ?? ""}
          onChange={handleSearch}
          isPending={isPending}
        />
      </div>
      <div className="flex items-center gap-2">
        <Select
          value={currentCategory || "all"}
          onValueChange={(value) =>
            handleCategoryClick(value === "all" ? null : value)
          }
        >
          <SelectTrigger className="w-[220px]">
            <SelectValue placeholder="Select category" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All</SelectItem>
            {categories.map((category) => (
              <SelectItem key={category.id} value={category.id}>
                {category.icon ? `${category.icon} ${category.name}` : category.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
    </div>
  );
};
