import { useId, useState, type ChangeEvent, type FormEvent } from "react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { parseJson } from "@/lib/studio/json";
import { cn } from "@/lib/utils";
import { FIELD, Field } from "./field";
import { useStudio } from "./studio-context";

/** Far more than the largest graph needs. */
const MAX_FILE = 500_000;

/** Opens a graph from a JSON file or from pasted text. */
export function ImportForm() {
  const { open } = useStudio();
  const [text, setText] = useState("");
  const [error, setError] = useState<string | null>(null);
  const id = useId();

  function read(json: string) {
    const result = parseJson(json);
    setError(result.ok ? null : result.error);
    if (!result.ok) return;
    setText("");
    open(result.value, `This is ${result.value.title.trim() || "the graph"} from your file.`);
  }

  function submit(event: FormEvent) {
    event.preventDefault();
    if (text.trim()) read(text);
    else setError("Paste the JSON of a graph first, or choose a file.");
  }

  async function choose(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    // The same file can be chosen again after it was corrected.
    event.target.value = "";
    if (!file) return;
    if (file.size > MAX_FILE) setError("This file is too large to be a graph from the studio.");
    else read(await file.text());
  }

  return (
    <form onSubmit={submit} className="border-t border-zinc-200 p-4 dark:border-zinc-800">
      <h3 className="text-xl font-bold">Open a graph</h3>
      <Field label="Paste the JSON here" htmlFor={`${id}-text`} className="mt-4">
        <Textarea
          id={`${id}-text`}
          value={text}
          rows={4}
          spellCheck={false}
          aria-invalid={error !== null}
          aria-describedby={error ? `${id}-error` : undefined}
          className={cn(FIELD, "h-auto max-h-60 min-h-28 font-[family-name:var(--font-geist-mono)]")}
          onChange={(e) => {
            setText(e.target.value);
            setError(null);
          }}
        />
      </Field>
      <p id={`${id}-error`} role="alert" className="text-sm font-medium text-rose-700 dark:text-rose-400">
        {error && <span className="mt-2 block">{error}</span>}
      </p>
      <div className="mt-3 flex flex-wrap items-center gap-2">
        <Button type="submit">Open it</Button>
        <Button variant="outline" asChild>
          <label className="cursor-pointer has-focus-visible:outline-2 has-focus-visible:outline-offset-2">
            Choose a file
            <input type="file" accept=".json,application/json" className="sr-only" onChange={choose} />
          </label>
        </Button>
      </div>
    </form>
  );
}
