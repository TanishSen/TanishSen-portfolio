"use client";

import { useEffect, useRef, useState } from "react";
import type { Mood } from "@/lib/orb/face";
import { cn } from "@/lib/utils";
import styles from "./ball.module.css";
import type { Sphere } from "./sphere";

let ready: Sphere | null = null;
let shared: Promise<Sphere | null> | undefined;

function loadSphere() {
  shared ??= import("./sphere").then(
    ({ createSphere }) => (ready = createSphere()),
    () => null,
  );
  return shared;
}

interface Props {
  mood: Mood;
  /** The WebGL ball is here. There is only one, and it flies to the last place that is live. */
  live: boolean;
  className?: string;
}

/** The orb itself. CSS draws it at first, and the WebGL ball takes over once it is loaded. */
export function Ball({ mood, live, className }: Props) {
  const stage = useRef<HTMLSpanElement>(null);
  const [sphere, setSphere] = useState(ready);
  const latest = useRef(mood);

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

  useEffect(() => {
    latest.current = mood;
    if (stage.current) sphere?.setMood(stage.current, mood);
  }, [sphere, mood]);

  useEffect(() => (live && stage.current ? sphere?.attach(stage.current, latest.current) : undefined), [sphere, live]);

  return (
    <span aria-hidden="true" data-mood={mood} className={cn(styles.ball, className)}>
      <span ref={stage} className={styles.stage} />
      <span className={styles.body}>
        <span className={styles.smoke} />
        <span className={styles.eye} />
        <span className={styles.eye} />
        <span className={styles.mouth} />
      </span>
    </span>
  );
}
