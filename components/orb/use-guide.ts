import { useRouter } from "next/navigation";
import { useEffect, useRef } from "react";
import { cueFlow } from "@/lib/flow/cue";
import type { Session } from "@/lib/orb/session";

/** Opens the page an answer is about while the orb talks. Each answer does it once, also when it is read out again. */
export function useGuide({ entries }: Session) {
  const router = useRouter();
  const last = entries.at(-1);
  const show = last?.from === "orb" ? last.answer.show : undefined;
  const id = last?.id ?? -1;
  const handled = useRef(id);

  useEffect(() => {
    if (id <= handled.current) return;
    handled.current = id;
    if (!show) return;
    if (show.href === "back") return router.back();
    // Only pages of this site, whatever the answer says.
    if (!/^\/(?!\/)/.test(show.href)) return;
    if (show.play) cueFlow({ flow: show.play, path: show.href.split("#")[0] });
    router.push(show.href);
  }, [id, show, router]);
}
