"use client";

import { useEffect, useState } from "react";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Smartphone } from "lucide-react";

export function MobileNotice() {
  const [show, setShow] = useState(false);

  useEffect(() => {
    const check = () => {
      const width = typeof window !== "undefined" ? window.innerWidth : 0;
      setShow(width >= 1024);
    };
    check();
    window.addEventListener("resize", check);
    return () => window.removeEventListener("resize", check);
  }, []);

  if (!show) return null;

  const attemptResize = () => {
    try {
      const w = 390;
      const h = 844;
      window.resizeTo(w, h);
      const width = window.innerWidth;
      setShow(width >= 1024);
    } catch {}
  };

  return (
    <div className="fixed inset-0 z-50">
      <div className="absolute inset-0 bg-background/90 backdrop-blur-sm" />
      <div className="relative z-10 mx-auto flex h-full max-w-lg items-center justify-center px-6">
        <Alert className="w-full border-primary/40 bg-background">
          <div className="flex items-start gap-3">
            <Smartphone className="mt-0.5 h-5 w-5 text-primary" />
            <div className="space-y-2">
              <AlertDescription>
                This app is optimized for mobile devices. Please switch to a mobile view or resize your browser to continue.
              </AlertDescription>
              <div className="flex gap-2">
                <Button size="sm" variant="default" onClick={attemptResize}>Resize to mobile</Button>
                <Button size="sm" variant="outline" asChild>
                  <a href="https://developer.chrome.com/docs/devtools/device-mode" target="_blank" rel="noopener noreferrer">How to resize</a>
                </Button>
              </div>
            </div>
          </div>
        </Alert>
      </div>
    </div>
  );
}
