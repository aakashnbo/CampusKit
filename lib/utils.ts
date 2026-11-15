import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function generateSlug(title: string): string {
  return title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export function isStudentEmail(email: string): boolean {
  const match = email.toLowerCase().match(/^[^@\s]+@([^@\s]+)$/);
  if (!match) return false;
  const domain = match[1];
  if (domain.endsWith(".edu")) return true;
  if (domain.includes(".ac.")) return true;
  const tlds = [".edu.au", ".edu.in", ".edu.sg", ".edu.cn", ".edu.jp", ".edu.uk"];
  if (tlds.some((t) => domain.endsWith(t))) return true;
  return false;
}
