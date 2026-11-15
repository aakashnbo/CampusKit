import type { Metadata } from "next";
import { Analytics } from "@vercel/analytics/react";
import Image from "next/image";
import Link from "next/link";
import LogoDark from "@/public/logo-dark.svg";
import LogoLight from "@/public/logo-light.svg";
import "./globals.css";
import { DM_Sans as Font } from "next/font/google";

import { ThemeProvider } from "@/components/theme-provider";
import { ThemeToggle } from "@/components/theme-toggle";
import { Container } from "@/components/craft";

import { directory } from "@/directory.config";

import { Flame } from "lucide-react";
import { RandomButton } from "@/components/random-button";
import { Button } from "@/components/ui/button";
import { cookies } from "next/headers";
import { verifyStudentToken } from "@/lib/student-auth";
import { StudentLogoutButton } from "@/components/student/student-logout-button";
import { MobileNotice } from "@/components/mobile-notice";

const font = Font({
  subsets: ["latin"],
  display: "swap",
  variable: "--font-sans",
});

export const metadata: Metadata = {
  title: directory.title,
  description: directory.description,
  metadataBase: new URL(directory.baseUrl),
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning className={`${font.variable}`}>
      <body className={`${font.className} antialiased`}>
        <ThemeProvider
          attribute="class"
          defaultTheme="system"
          enableSystem
          disableTransitionOnChange
        >
          <Header />
          {children}
          <Footer />
          <MobileNotice />
        </ThemeProvider>
        <Analytics />
      </body>
    </html>
  );
}

const Header = async () => {
  const token = cookies().get("student_token")?.value;
  let isLoggedIn = false;
  if (token) {
    try {
      await verifyStudentToken(token);
      isLoggedIn = true;
    } catch {}
  }
  return (
    <header>
      <Container className="flex items-start justify-between gap-3">
        <Link href="/" className="transition-all hover:opacity-80">
          <div className="relative h-10 w-[120px]">
            <Image
              src={LogoDark}
              alt="CampusKit Logo"
              fill
              sizes="120px"
              priority
              className="object-contain dark:hidden"
            />
            <Image
              src={LogoLight}
              alt="CampusKit Logo"
              fill
              sizes="120px"
              priority
              className="hidden dark:block object-contain"
            />
          </div>
        </Link>
        <div className="flex items-center gap-2">
          <RandomButton />
          {isLoggedIn ? (
            <>
              <Button asChild size="sm" variant="outline">
                <Link href="/dashboard">Dashboard</Link>
              </Button>
              <StudentLogoutButton />
            </>
          ) : (
            <Button asChild size="sm" variant="outline">
              <Link href="/student/login">Login</Link>
            </Button>
          )}
        </div>
      </Container>
    </header>
  );
};

const Footer = () => {
  return (
    <footer>
      <Container className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-2 text-xs text-muted-foreground">
          <span>Built by</span>
          <Flame className="h-3 w-3" />
          <a
            className="underline transition-all hover:text-foreground"
            href="https://instagram.com/peterultimate"
            target="_blank"
            rel="noopener noreferrer"
          >
            peterultimate
          </a>
        </div>
        <ThemeToggle />
      </Container>
    </footer>
  );
};

// Subscribe removed per request; replaced with Random button
