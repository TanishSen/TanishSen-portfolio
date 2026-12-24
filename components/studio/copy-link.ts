import { LONGEST, toHash } from "@/lib/studio/share";
import type { Graph } from "@/lib/studio/types";
import type { Notice } from "./studio-context";

/** Copies a link that holds the whole graph, and says how it went. */
export async function copyLink(graph: Graph): Promise<Notice> {
  const hash = await toHash(graph);
  if (hash.length > LONGEST) return { text: "This graph is too big for a link. Download the JSON instead.", tone: "error" };
  try {
    await navigator.clipboard.writeText(window.location.origin + window.location.pathname + hash);
    return { text: "The link is copied. It holds the whole graph, so nothing is stored on a server." };
  } catch {
    // Some browsers only allow copying right after a press. The address bar always works.
    window.history.replaceState(null, "", hash);
    return { text: "Copy the address of this page. It holds the whole graph now." };
  }
}
