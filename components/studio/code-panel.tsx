import { CheckIcon, CopyIcon, DownloadIcon } from "lucide-react";
import { memo, useDeferredValue, useEffect, useMemo, useState } from "react";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { highlight, type TokenKind } from "@/lib/studio/highlight";
import { toJson } from "@/lib/studio/json";
import { pythonFile, toPython } from "@/lib/studio/python";
import type { Graph } from "@/lib/studio/types";
import { cn } from "@/lib/utils";
import { TAB, TABS } from "./field";
import { ImportForm } from "./import-form";
import { FRAME } from "./skeleton";
import { useStudio } from "./studio-context";

const COLOR: Record<TokenKind, string | undefined> = {
  comment: "text-zinc-600 dark:text-zinc-400",
  string: "text-emerald-700 dark:text-emerald-400",
  keyword: "text-primary font-medium dark:text-indigo-300",
  name: "text-blue-700 dark:text-blue-300",
  plain: undefined,
};

/** The graph as a file. It follows every change on the canvas. */
export function CodePanel() {
  const graph = useDeferredValue(useStudio().graph);
  const python = useMemo(() => toPython(graph), [graph]);
  const json = useMemo(() => toJson(graph), [graph]);
  const file = pythonFile(graph);

  return (
    <section aria-labelledby="sheet-music" className="mt-24 md:mt-32">
      <div className="grid gap-x-8 gap-y-5 lg:grid-cols-12 lg:items-end">
        <h2
          id="sheet-music"
          className="text-[clamp(2rem,1.5rem+2vw,3.25rem)] leading-none font-semibold tracking-[-0.04em] text-balance text-zinc-900 lg:col-span-7 dark:text-white"
        >
          The Sheet Music
        </h2>
        <p className="text-lg text-pretty text-zinc-700 lg:col-span-5 dark:text-zinc-300">
          This is your graph as code. The Python file runs as it is: every step returns a placeholder, and a TODO marks where your own code
          goes.
        </p>
      </div>
      <Tabs defaultValue="python" className={cn(FRAME, "mt-8 gap-0")}>
        <div className="flex border-b border-zinc-200 p-3 dark:border-zinc-800">
          <TabsList className={cn(TABS, "max-sm:w-full")}>
            <TabsTrigger value="python" className={cn(TAB, "px-4")}>
              LangGraph (Python)
            </TabsTrigger>
            <TabsTrigger value="json" className={cn(TAB, "px-4")}>
              JSON
            </TabsTrigger>
          </TabsList>
        </div>
        <TabsContent value="python">
          <FileView code={python} language="python" name={file} note={`Run it with: uv run ${file}`} />
        </TabsContent>
        <TabsContent value="json">
          <FileView code={json} language="json" name={jsonFile(graph)} note="Keep this file to open the graph here again." />
          <ImportForm />
        </TabsContent>
      </Tabs>
    </section>
  );
}

const jsonFile = (graph: Graph) => pythonFile(graph).replace(/py$/, "json");

interface FileViewProps {
  code: string;
  language: "python" | "json";
  name: string;
  note: string;
}

function FileView({ code, language, name, note }: FileViewProps) {
  return (
    <>
      <div className="flex flex-wrap items-center gap-2 px-4 py-3">
        <p className="mr-auto min-w-0 text-sm break-words text-zinc-600 max-sm:w-full dark:text-zinc-400">{note}</p>
        <CopyButton text={code} />
        <Button variant="outline" className="px-4 max-sm:flex-1" onClick={() => download(name, code)}>
          <DownloadIcon aria-hidden="true" />
          Download
        </Button>
      </div>
      <Code code={code} language={language} name={name} />
    </>
  );
}

const Code = memo(function Code({ code, language, name }: Omit<FileViewProps, "note">) {
  const tokens = useMemo(() => highlight(code, language), [code, language]);
  return (
    <pre
      tabIndex={0}
      aria-label={name}
      className="max-h-[36rem] overflow-auto border-t border-zinc-200 bg-zinc-50 p-4 font-[family-name:var(--font-geist-mono)] text-sm leading-relaxed text-zinc-800 focus-visible:-outline-offset-2 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-200"
    >
      <code>
        {tokens.map(({ kind, text }, i) =>
          kind === "plain" ? (
            text
          ) : (
            <span key={i} className={COLOR[kind]}>
              {text}
            </span>
          ),
        )}
      </code>
    </pre>
  );
});

function CopyButton({ text }: { text: string }) {
  const [state, setState] = useState<"ready" | "copied" | "failed">("ready");

  useEffect(() => {
    if (state === "ready") return;
    const back = setTimeout(() => setState("ready"), 2500);
    return () => clearTimeout(back);
  }, [state]);

  return (
    <>
      <Button
        variant="outline"
        className="min-w-28 px-4 max-sm:flex-1"
        onClick={() =>
          navigator.clipboard.writeText(text).then(
            () => setState("copied"),
            () => setState("failed"),
          )
        }
      >
        {state === "copied" ? <CheckIcon aria-hidden="true" /> : <CopyIcon aria-hidden="true" />}
        {state === "copied" ? "Copied" : "Copy"}
      </Button>
      <span role="status" className={cn("text-sm text-zinc-700 dark:text-zinc-300", state !== "failed" && "sr-only")}>
        {state === "copied" && "Copied."}
        {state === "failed" && "Your browser blocked copying. Use Download."}
      </span>
    </>
  );
}

function download(name: string, text: string) {
  const url = URL.createObjectURL(new Blob([text], { type: "text/plain" }));
  const link = document.createElement("a");
  link.href = url;
  link.download = name;
  link.click();
  // Some browsers read the file only after the click has returned.
  setTimeout(() => URL.revokeObjectURL(url), 10_000);
}
