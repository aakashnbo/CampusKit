"use client";

import Balancer from "react-wrap-balancer";
import { EmailForm } from "@/components/email-form";
import { Badge } from "@/components/ui/badge";
import { ShieldCheck, Sparkles, GraduationCap } from "lucide-react";

export function Hero() {
  return (
    <div className="not-prose relative overflow-hidden rounded-3xl border bg-muted/30 p-6 sm:p-8">
      <div className="grid items-center gap-8 md:grid-cols-2">
        <div className="space-y-6">
          <div className="inline-flex items-center rounded-full border bg-background/60 px-3 py-1 text-xs text-muted-foreground">
            <GraduationCap className="mr-2 h-3 w-3" />
            For students worldwide
          </div>
          <h1 className="text-4xl font-semibold tracking-tight md:text-5xl">
            <Balancer>
              Find the best <span className="bg-gradient-to-r from-emerald-500 via-sky-500 to-blue-600 bg-clip-text text-transparent">student discounts</span> and free tools
            </Balancer>
          </h1>
          <p className="text-muted-foreground">
            <Balancer>
              A curated directory of student benefits: free software, discounted tools, and campus-only perks. Use the filters to quickly discover and claim offers.
            </Balancer>
          </p>
          <div className="grid grid-cols-1 gap-1.5 sm:grid-cols-3">
            <div className="inline-flex items-center gap-1.5 rounded-lg border bg-background/60 px-2.5 py-1.5 text-[10px] sm:text-[11px]">
              <ShieldCheck className="h-3 w-3 text-emerald-500" />
              Verified offers
            </div>
            <div className="inline-flex items-center gap-1.5 rounded-lg border bg-background/60 px-2.5 py-1.5 text-[10px] sm:text-[11px]">
              <Sparkles className="h-3 w-3 text-sky-500" />
              Curated categories
            </div>
            <Badge variant="outline" className="inline-flex items-center gap-1.5 justify-start px-2.5 py-1.5 text-[10px] sm:text-[11px]">
              <GraduationCap className="h-3 w-3" />
              Student-only perks
            </Badge>
          </div>
        </div>

        <EmailForm />
      </div>
    </div>
  );
}
