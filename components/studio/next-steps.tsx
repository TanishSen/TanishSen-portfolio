import { XIcon } from "lucide-react";
import { useId, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { canChoose, findStep, nameOf } from "@/lib/studio/graph";
import { canConnect } from "@/lib/studio/history";
import { MAX } from "@/lib/studio/limits";
import type { Line, Step } from "@/lib/studio/types";
import { cn } from "@/lib/utils";
import { FIELD, MENU, OPTION, Quiet } from "./field";
import { useStudio } from "./studio-context";

/** Connects a step to others without a mouse: the list of its lines, and a menu to add one. */
export function NextSteps({ step, lines }: { step: Step; lines: Line[] }) {
  const { graph, dispatch } = useStudio();
  const targets = graph.steps.filter((s) => canConnect(graph, step.id, s.id));
  const picksOne = canChoose(step) && !step.all;

  return (
    <fieldset>
      <legend className="mb-1.5 text-sm font-medium text-zinc-800 dark:text-zinc-200">Next steps</legend>
      {lines.length > 0 && (
        <ul className="mb-2 space-y-2">
          {lines.map((line) => {
            const target = findStep(graph, line.to);
            return target && <NextStep key={line.id} line={line} target={target} picksOne={picksOne} />;
          })}
        </ul>
      )}
      {targets.length > 0 ? (
        // The menu always shows its placeholder again, because picking a step connects it at once.
        <Select value="" onValueChange={(to) => dispatch({ type: "connect", from: step.id, to })}>
          <SelectTrigger aria-label="Connect to another step" className={cn(FIELD, "w-full data-[size=default]:h-11")}>
            <SelectValue placeholder="Connect to a step" />
          </SelectTrigger>
          <SelectContent position="popper" className={MENU}>
            {targets.map((s) => (
              <SelectItem key={s.id} value={s.id} className={OPTION}>
                {nameOf(s)}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      ) : (
        lines.length === 0 && <Quiet>Add another step first, then connect it here.</Quiet>
      )}
    </fieldset>
  );
}

function NextStep({ line, target, picksOne }: { line: Line; target: Step; picksOne: boolean }) {
  const { show, remove } = useStudio();
  // Only a step that picks one way needs words on its lines. The others can have them.
  const [labelled, setLabelled] = useState(picksOne || line.label !== "");
  const name = nameOf(target);

  return (
    <li className="rounded-xl border border-zinc-200 py-1 pr-1 pl-3 dark:border-zinc-800">
      <div className="flex items-center">
        <button
          type="button"
          onClick={() => show(target.id)}
          className="text-primary min-h-11 min-w-0 flex-1 truncate text-left text-sm font-medium hover:underline dark:text-indigo-300"
        >
          {name}
        </button>
        {!labelled && !picksOne && (
          <Button variant="ghost" className="px-3 font-normal" aria-label={`Add a label to the line to ${name}`} onClick={() => setLabelled(true)}>
            Add label
          </Button>
        )}
        <Button variant="ghost" size="icon" aria-label={`Remove the line to ${name}`} onClick={() => remove({ type: "line", id: line.id })}>
          <XIcon aria-hidden="true" />
        </Button>
      </div>
      {(labelled || picksOne) && <ConditionField line={line} label={picksOne ? "When" : "Label"} className="mt-1 mr-2 mb-2" />}
    </li>
  );
}

export function ConditionField({ line, label, className }: { line: Line; label: string; className?: string }) {
  const { dispatch } = useStudio();
  const id = useId();
  return (
    <div className={cn("flex items-center gap-2", className)}>
      <label htmlFor={id} className="text-sm text-zinc-600 dark:text-zinc-400">
        {label}
      </label>
      <Input
        id={id}
        value={line.label}
        maxLength={MAX.condition}
        autoComplete="off"
        placeholder={label === "When" ? "for example: approved" : undefined}
        className={cn(FIELD, "flex-1")}
        onChange={(e) => dispatch({ type: "condition", id: line.id, label: e.target.value })}
        onBlur={() => dispatch({ type: "settle" })}
      />
    </div>
  );
}
