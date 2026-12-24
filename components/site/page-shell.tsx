import type { ReactNode } from "react";
import { Footer } from "@/components/footer";
import { Header } from "@/components/header";
import { cn } from "@/lib/utils";

/** Header, content and footer for every page except the home page. */
export function PageShell({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <>
      <Header />
      <main id="main" tabIndex={-1} className={cn("mx-auto w-full max-w-screen-xl px-4 pt-32 pb-12 outline-none", className)}>{children}</main>
      <Footer />
    </>
  );
}
