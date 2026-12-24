import { openLine } from "@/lib/orrery/live";

export const dynamic = "force-dynamic";
// The longest a function may run here. Browsers are asked to change to a new
// connection before it is up, so nobody notices.
export const maxDuration = 300;

export const GET = openLine;
