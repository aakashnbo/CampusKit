"use client";

import { directory } from "@/directory.config";

// ! MAKE SURE TO CHANGE THE SOURCE AND USER GROUP
const source = directory.baseUrl;
const userGroup = directory.name;

import { useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { cn } from "@/lib/utils";

import * as z from "zod";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Mail, Loader2 } from "lucide-react";

import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormMessage,
} from "@/components/ui/form";

const formSchema = z.object({
  email: z.string().email({
    message: "Please enter a valid email address.",
  }),
});

export function EmailForm() {
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      email: "",
    },
  });

  async function onSubmit(values: z.infer<typeof formSchema>) {
    setIsLoading(true);
    try {
      const response = await fetch("/api/subscribe", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          email: values.email,
          source: source,
          userGroup: userGroup,
        }),
      });

      if (!response.ok) {
        throw new Error("Failed to subscribe");
      }

      const data = await response.json();
      console.log("Submitted email:", values.email, "Contact ID:", data.id);
      setIsSubmitted(true);
    } catch (error) {
      console.error("Error submitting email:", error);
      form.setError("email", {
        type: "manual",
        message: "Failed to subscribe. Please try again.",
      });
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <div className="mx-auto w-full max-w-md sm:max-w-lg">
      <Card className="overflow-hidden rounded-2xl border bg-card shadow-xl">
        <div className="space-y-6 p-5 sm:p-8">
          <div className="space-y-2 text-center">
            <h2 className="text-2xl font-bold tracking-tight">Stay in the loop</h2>
            <p className="text-sm text-muted-foreground">Subscribe to get new student resources</p>
          </div>
          {!isSubmitted ? (
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-3">
                <FormField
                  control={form.control}
                  name="email"
                  render={({ field }) => (
                    <FormItem>
                      <Label htmlFor="email">Email</Label>
                      <FormControl>
                        <div className="relative">
                          <Mail className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                          <Input
                            id="email"
                            placeholder="you@school.edu"
                            {...field}
                            className={cn("h-12 pl-10 text-base", isLoading && "opacity-50")}
                            disabled={isLoading}
                          />
                        </div>
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <Button type="submit" className="h-12 w-full" disabled={isLoading}>
                  {isLoading ? (
                    <span className="inline-flex items-center"><Loader2 className="mr-2 h-4 w-4 animate-spin" /> Subscribing...</span>
                  ) : (
                    "Subscribe"
                  )}
                </Button>
              </form>
            </Form>
          ) : (
            <div className="space-y-2 text-center">
              <p className="flex h-12 items-center justify-center text-sm">Thank you for subscribing.</p>
            </div>
          )}
          <div className="flex flex-wrap items-center justify-center gap-2 sm:gap-3">
            <span className="text-sm text-muted-foreground">Sponsored by:</span>
            <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
              <a href="#" aria-label="Sponsor 1" className="h-7 w-7 sm:h-8 sm:w-8 rounded-xl bg-foreground/90 text-background grid place-items-center shadow-sm">M</a>
              <a href="#" aria-label="Sponsor 2" className="h-7 w-7 sm:h-8 sm:w-8 rounded-xl bg-red-500 text-white grid place-items-center shadow-sm">V</a>
              <a href="#" aria-label="Sponsor 3" className="h-7 w-7 sm:h-8 sm:w-8 rounded-xl bg-gradient-to-br from-emerald-500 to-slate-900 text-white grid place-items-center shadow-sm">K</a>
              <a href="#" aria-label="Sponsor 4" className="h-7 w-7 sm:h-8 sm:w-8 rounded-xl bg-white text-black grid place-items-center shadow-sm">D</a>
              <a href="#" aria-label="Sponsor 5" className="h-7 w-7 sm:h-8 sm:w-8 rounded-xl bg-orange-600 text-white grid place-items-center shadow-sm">Z</a>
              <a href="#" aria-label="More" className="h-7 w-7 sm:h-8 sm:w-8 rounded-xl bg-black text-white grid place-items-center shadow-sm">+</a>
            </div>
          </div>
        </div>
      </Card>
    </div>
  );
}
