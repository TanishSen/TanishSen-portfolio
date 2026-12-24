import type { ReactNode } from "react";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";

/** A short label for a button that only shows an icon. The button still needs its own `aria-label`. */
export function Hint({ text, children }: { text: string; children: ReactNode }) {
  return (
    <Tooltip>
      <TooltipTrigger asChild>{children}</TooltipTrigger>
      <TooltipContent side="bottom" sideOffset={6} aria-hidden="true">
        {text}
      </TooltipContent>
    </Tooltip>
  );
}
