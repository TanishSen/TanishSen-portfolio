"use client";

import { ArrowUp, Mic } from "lucide-react";
import { useId, useState, type FormEvent, type RefObject } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";

const FOCUS = "focus-visible:outline-primary dark:focus-visible:outline-indigo-300";

interface Props {
  field: RefObject<HTMLInputElement | null>;
  listening: boolean;
  heard: string;
  onAsk: (question: string) => void;
  /** Typing takes over from the voice and from the microphone. */
  onType: () => void;
  /** Missing where the browser cannot turn speech into text. */
  onListen?: () => void;
}

export function AskForm({ field, listening, heard, onAsk, onType, onListen }: Props) {
  const id = useId();
  const [draft, setDraft] = useState("");
  const value = listening ? heard : draft;

  function submit(event: FormEvent) {
    event.preventDefault();
    if (!value.trim()) return field.current?.focus();
    onAsk(value);
    setDraft("");
  }

  return (
    <form onSubmit={submit} className="flex items-center gap-2 px-4">
      <label htmlFor={id} className="sr-only">
        Your question
      </label>
      <Input
        ref={field}
        id={id}
        value={value}
        onChange={(event) => {
          setDraft(event.target.value);
          onType();
        }}
        placeholder={listening ? "I am listening" : "Ask about my work"}
        autoComplete="off"
        enterKeyHint="send"
        maxLength={300}
        className="h-11 rounded-full border-zinc-300 px-4 placeholder:text-zinc-600 dark:border-zinc-600 dark:placeholder:text-zinc-400 dark:focus-visible:border-indigo-300 dark:focus-visible:ring-indigo-300/20"
      />
      {onListen && (
        <Button
          variant="secondary"
          size="icon"
          type="button"
          aria-label="Ask with your voice"
          aria-pressed={listening}
          title="Ask with your voice"
          onClick={onListen}
          className={cn(FOCUS, listening && "bg-primary hover:bg-primary-dark text-white dark:bg-indigo-300 dark:text-zinc-900 dark:hover:bg-indigo-200")}
        >
          <Mic />
        </Button>
      )}
      <Button size="icon" type="submit" aria-label="Send" title="Send" className={FOCUS}>
        <ArrowUp />
      </Button>
    </form>
  );
}
