"use client";

import { CheckIcon, CopyIcon } from "lucide-react";
import { useEffect, useState } from "react";

export function CopyAddress({ address }: { address: string }) {
  const [state, setState] = useState<"ready" | "copied" | "failed">("ready");

  useEffect(() => {
    if (state === "ready") return;
    const back = setTimeout(() => setState("ready"), 2500);
    return () => clearTimeout(back);
  }, [state]);

  const Icon = state === "copied" ? CheckIcon : CopyIcon;
  return (
    <>
      <button
        type="button"
        onClick={() =>
          navigator.clipboard.writeText(address).then(
            () => setState("copied"),
            () => setState("failed"),
          )
        }
        className="inline-flex min-h-11 min-w-44 cursor-pointer items-center justify-center gap-2 rounded-full border border-white/35 px-5 text-sm font-medium transition-[background-color,scale] duration-200 hover:bg-white/10 focus-visible:outline-white active:scale-[0.97]"
      >
        <Icon aria-hidden="true" className="size-4" />
        {state === "copied" ? "Copied" : state === "failed" ? "Could not copy" : "Copy the address"}
      </button>
      <span role="status" className="sr-only">
        {state === "copied" && "The address is copied."}
        {state === "failed" && "Your browser blocked copying. The address is written above."}
      </span>
    </>
  );
}
