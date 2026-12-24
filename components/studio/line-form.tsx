import { Trash2Icon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { canChoose, findStep, nameOf } from "@/lib/studio/graph";
import type { Line } from "@/lib/studio/types";
import { Quiet } from "./field";
import { ConditionField } from "./next-steps";
import { useStudio } from "./studio-context";

export function LineForm({ line }: { line: Line }) {
  const { graph, show, remove } = useStudio();
  const from = findStep(graph, line.from);
  const to = findStep(graph, line.to);
  if (!from || !to) return null;
  const picksOne = canChoose(from) && !from.all;

  return (
    <div className="space-y-5">
      <Quiet>
        This line goes from{" "}
        {[from, to].map((step, i) => (
          <span key={step.id}>
            {i > 0 && " to "}
            <button type="button" onClick={() => show(step.id)} className="text-primary -my-2 py-2 font-medium hover:underline dark:text-indigo-300">
              {nameOf(step)}
            </button>
          </span>
        ))}
        .
      </Quiet>
      <ConditionField line={line} label={picksOne ? "When" : "Label"} />
      {picksOne && <Quiet>“{nameOf(from)}” picks one of its lines. Say when it takes this one.</Quiet>}
      <Button variant="outline" className="w-full" onClick={() => remove({ type: "line", id: line.id })}>
        <Trash2Icon aria-hidden="true" />
        Delete this line
      </Button>
    </div>
  );
}
