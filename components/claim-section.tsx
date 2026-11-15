"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";

type Props = {
  slug: string;
  isStudentOnly: boolean;
  claimUrl?: string | null;
  claimInstructions?: string | null;
  provider?: string | null;
};

export function ClaimSection({
  slug,
  isStudentOnly,
  claimUrl,
  claimInstructions,
  provider,
}: Props) {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<{
    claimUrl?: string | null;
    claimInstructions?: string | null;
  } | null>(null);

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setResult(null);
    try {
      const res = await fetch(`/api/claim/${slug}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Failed to verify student email");
        return;
      }
      setResult({
        claimUrl: data.claimUrl ?? null,
        claimInstructions: data.claimInstructions ?? null,
      });
    } catch (err) {
      setError("Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="rounded-xl border bg-accent/50 p-6">
      <div className="space-y-3">
        <h2 className="mt-0 text-xl font-semibold">Claim Student Perk</h2>
        {provider && (
          <p className="text-sm text-muted-foreground">Provider: {provider}</p>
        )}
        {isStudentOnly && (
          <p className="text-sm text-muted-foreground">
            Requires a valid student email (.edu or .ac.*)
          </p>
        )}
        {!result ? (
          <form onSubmit={onSubmit} className="flex gap-2">
            <Input
              type="email"
              placeholder="Your student email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className={cn("h-12", loading && "opacity-50")}
              disabled={loading}
              required
            />
            <Button type="submit" className="h-12 px-8" disabled={loading}>
              Unlock
            </Button>
          </form>
        ) : (
          <div className="space-y-3">
            {result.claimInstructions && (
              <p className="text-sm leading-relaxed">{result.claimInstructions}</p>
            )}
            {result.claimUrl && (
              <Button asChild>
                <a href={result.claimUrl} target="_blank" rel="noopener noreferrer">
                  Go to Claim Page
                </a>
              </Button>
            )}
          </div>
        )}
        {error && <p className="text-sm text-destructive">{error}</p>}
      </div>
    </div>
  );
}