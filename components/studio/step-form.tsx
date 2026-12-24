import { CopyIcon, Trash2Icon } from "lucide-react";
import { useId } from "react";
import { KIND_LOOK } from "@/components/flow/kind";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { KIND_LABEL, type NodeKind } from "@/lib/flow/types";
import { KINDS, isHelper, withKind } from "@/lib/studio/graph";
import { MAX } from "@/lib/studio/limits";
import type { Step } from "@/lib/studio/types";
import { cn } from "@/lib/utils";
import { FIELD, Field, MENU, OPTION, Quiet } from "./field";
import { NextSteps } from "./next-steps";
import { useStudio } from "./studio-context";
import { Toggle } from "./toggle";

export function StepForm({ step }: { step: Step }) {
  const { graph, issues, dispatch, remove, nameField } = useStudio();
  const id = useId();
  const edit = (patch: Partial<Step>) => dispatch({ type: "edit", id: step.id, patch });
  const settle = () => dispatch({ type: "settle" });
  const lines = graph.lines.filter((l) => l.from === step.id);

  return (
    <div className="space-y-5">
      {issues
        .filter((i) => i.stepId === step.id)
        .map((issue) => (
          <p key={issue.id} className="rounded-xl border border-rose-300 p-3 text-sm text-zinc-800 dark:border-rose-800 dark:text-zinc-200">
            {issue.text}
          </p>
        ))}

      <Field label="Name" htmlFor={`${id}-name`}>
        <Input
          ref={nameField}
          id={`${id}-name`}
          value={step.label}
          maxLength={MAX.label}
          autoComplete="off"
          className={FIELD}
          onChange={(e) => edit({ label: e.target.value })}
          onBlur={settle}
        />
      </Field>

      <Field label="Kind" htmlFor={`${id}-kind`}>
        <Select value={step.kind} onValueChange={(kind) => edit(withKind(step, kind as NodeKind))}>
          <SelectTrigger id={`${id}-kind`} className={cn(FIELD, "w-full data-[size=default]:h-11")}>
            <SelectValue />
          </SelectTrigger>
          <SelectContent position="popper" className={MENU}>
            {KINDS.map((kind) => {
              const Icon = KIND_LOOK[kind].icon;
              return (
                <SelectItem key={kind} value={kind} className={OPTION}>
                  <Icon aria-hidden="true" />
                  {KIND_LABEL[kind]}
                </SelectItem>
              );
            })}
          </SelectContent>
        </Select>
      </Field>

      <Field label="What happens here" htmlFor={`${id}-detail`}>
        <Textarea
          id={`${id}-detail`}
          value={step.detail}
          maxLength={MAX.detail}
          rows={3}
          className={cn(FIELD, "h-auto min-h-22")}
          onChange={(e) => edit({ detail: e.target.value })}
          onBlur={settle}
        />
      </Field>

      {step.kind === "router" && lines.length > 1 && (
        <Toggle label="Send the request down every line at once" checked={Boolean(step.all)} onChange={(all) => edit({ all })} />
      )}

      {(step.kind !== "end" || lines.length > 0) && <NextSteps step={step} lines={lines} />}

      {isHelper(graph, step) && <Quiet>An agent asks this step and gets the answer back, so nothing has to come after it.</Quiet>}
      {step.kind !== "end" && lines.length === 0 && !isHelper(graph, step) && (
        <Toggle label="A run can end here" checked={Boolean(step.last)} onChange={(last) => edit({ last })} />
      )}

      <div className="flex flex-wrap gap-2 border-t border-zinc-200 pt-4 dark:border-zinc-800">
        <Button variant="outline" className="flex-1 px-4" disabled={graph.steps.length >= MAX.steps} onClick={() => dispatch({ type: "duplicate", id: step.id })}>
          <CopyIcon aria-hidden="true" />
          Duplicate
        </Button>
        <Button variant="outline" className="flex-1 px-4" onClick={() => remove({ type: "step", id: step.id })}>
          <Trash2Icon aria-hidden="true" />
          Delete
        </Button>
      </div>
    </div>
  );
}
