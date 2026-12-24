import { useId } from "react";
import { Switch } from "@/components/ui/switch";

/** A switch whose whole row can be pressed. */
export function Toggle({ label, checked, onChange }: { label: string; checked: boolean; onChange: (checked: boolean) => void }) {
  const id = useId();
  return (
    <div className="flex min-h-11 items-center gap-3">
      <Switch
        id={id}
        checked={checked}
        onCheckedChange={onChange}
        className="data-[state=unchecked]:bg-zinc-500/70 dark:data-[state=checked]:bg-indigo-400 dark:data-[state=unchecked]:bg-zinc-500"
      />
      <label htmlFor={id} className="flex-1 cursor-pointer py-2.5 text-sm text-zinc-800 dark:text-zinc-200">
        {label}
      </label>
    </div>
  );
}
