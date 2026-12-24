"use client";

import { useEffect, useRef, useState } from "react";
import { cn } from "@/lib/utils";
import styles from "./ball.module.css";
import type { Mood, Sphere } from "./sphere";

let shared: Promise<Sphere | null> | undefined;

function loadSphere() {
  shared ??= import("./sphere").then(
    ({ createSphere }) => createSphere(),
    () => null,
  );
  return shared;
}

/** The orb itself. CSS draws it at first, and the WebGL sphere takes over once it is loaded. */
export function Ball({ mood, live, className }: { mood: Mood; live: boolean; className?: string }) {
  const stage = useRef<HTMLSpanElement>(null);
  const [sphere, setSphere] = useState<Sphere | null>(null);

  useEffect(() => {
    if (!live) return;
    let wanted = true;
    void loadSphere().then((loaded) => {
      if (wanted) setSphere(loaded);
    });
    return () => {
      wanted = false;
    };
  }, [live]);

  useEffect(() => (stage.current ? sphere?.attach(stage.current) : undefined), [sphere]);

  // After attach, because detaching sets the sphere back to idle.
  useEffect(() => sphere?.setMood(mood), [sphere, mood]);

  return (
    <span aria-hidden="true" data-mood={mood} className={cn(styles.ball, className)}>
      <span ref={stage} className={styles.stage} />
      <span className={styles.body}>
        <span className={styles.staff} />
        <span className={styles.shade} />
      </span>
    </span>
  );
}
