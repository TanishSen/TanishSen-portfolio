import { Share2Icon, WandSparklesIcon } from "lucide-react";
import { useId } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { MAX } from "@/lib/studio/limits";
import { cn } from "@/lib/utils";
import { FIELD, Field, Quiet } from "./field";
import { useStudio } from "./studio-context";

/** Everything about the graph as a whole, and what could go wrong in a run. */
export function GraphForm() {
  const { graph, issues, dispatch, show, share, tidy } = useStudio();
  const id = useId();
  const settle = () => dispatch({ type: "settle" });

  return (
    <div className="space-y-5">
      <Field label="Name of the graph" htmlFor={`${id}-title`}>
        <Input
          id={`${id}-title`}
          value={graph.title}
          maxLength={MAX.title}
          autoComplete="off"
          className={FIELD}
          onChange={(e) => dispatch({ type: "describe", patch: { title: e.target.value } })}
          onBlur={settle}
        />
      </Field>
      <Field label="An example request" htmlFor={`${id}-example`}>
        <Textarea
          id={`${id}-example`}
          value={graph.example}
          maxLength={MAX.example}
          rows={2}
          className={cn(FIELD, "h-auto min-h-16")}
          onChange={(e) => dispatch({ type: "describe", patch: { example: e.target.value } })}
          onBlur={settle}
        />
      </Field>

      <section aria-labelledby={`${id}-issues`}>
        <h3 id={`${id}-issues`} className="text-sm font-medium text-zinc-800 dark:text-zinc-200">
          Things to look at
        </h3>
        {issues.length === 0 ? (
          <Quiet className="mt-1.5">Nothing. Every step can be reached and every way comes to an end.</Quiet>
        ) : (
          <ul className="mt-1.5 space-y-2">
            {issues.map(({ id: key, stepId, text }) => (
              <li key={key} className="rounded-xl border border-zinc-200 p-3 text-sm text-zinc-700 dark:border-zinc-800 dark:text-zinc-300">
                {text}
                {stepId && (
                  <button
                    type="button"
                    onClick={() => show(stepId)}
                    className="text-primary -mb-3 flex min-h-11 items-center font-medium hover:underline dark:text-indigo-300"
                  >
                    Show me the step
                  </button>
                )}
              </li>
            ))}
          </ul>
        )}
      </section>

      <div className="flex flex-wrap gap-2 md:hidden">
        <Button variant="outline" className="flex-1 px-4" onClick={tidy}>
          <WandSparklesIcon aria-hidden="true" />
          Tidy up
        </Button>
        <Button variant="outline" className="flex-1 px-4" onClick={share}>
          <Share2Icon aria-hidden="true" />
          Copy a link
        </Button>
      </div>
    </div>
  );
}
