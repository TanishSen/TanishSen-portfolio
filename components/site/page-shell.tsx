import type { ReactNode } from "react";
import { Footer } from "@/components/footer";
import { Header } from "@/components/header";
import { Stage } from "@/components/motion/stage";
import { cn } from "@/lib/utils";

/** Header, content and footer for every page except the home page. */
export function PageShell({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <>
      <Header />
      <main id="main" tabIndex={-1} className={cn("wrap pt-28 pb-[clamp(6rem,11vw,11rem)] outline-none md:pt-36", className)}>
        {children}
      </main>
      <Footer />
      <Stage />
    </>
  );
}
