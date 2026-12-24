"use client";

import { motion, useInView } from "motion/react";
import Link from "next/link";
import { useRef } from "react";
import { AgentTabs } from "@/components/agents/agent-tabs";
import { Button } from "@/components/ui/button";

const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.1,
    },
  },
};

const itemVariants = {
  hidden: { y: 20, opacity: 0 },
  visible: {
    y: 0,
    opacity: 1,
    transition: {
      type: "spring",
      stiffness: 100,
      damping: 12,
    },
  },
};

export function AgentsSection() {
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true, margin: "0px 0px -15% 0px" });

  return (
    <section className="py-16" ref={ref}>
      <motion.div
        className="mb-10 flex flex-col items-center"
        variants={containerVariants}
        initial="hidden"
        animate={isInView ? "visible" : "hidden"}
      >
        <motion.span
          className="bg-primary/10 text-primary mb-4 inline-block rounded-full px-4 py-1.5 text-sm font-medium dark:bg-indigo-400/10 dark:text-indigo-300"
          variants={itemVariants}
        >
          What I Build Now
        </motion.span>
        <motion.h2 className="section-heading text-center" variants={itemVariants}>
          Agents in Concert
        </motion.h2>
        <motion.div
          className="from-primary to-secondary mt-3 h-1 w-24 rounded-full bg-gradient-to-r"
          variants={itemVariants}
        />
        <motion.p
          className="mt-6 max-w-2xl text-center text-lg text-zinc-700 dark:text-zinc-300"
          variants={itemVariants}
        >
          I started out in design, moved to front end and then to full stack. Now I build AI agents
          and the products around them. Pick one below and play a request to see what each step does.
        </motion.p>
      </motion.div>

      {/* No entrance here: the graph inside draws itself, and it has to stay visible without scripts. */}
      <AgentTabs />

      <div className="mt-8 flex flex-col items-center justify-between gap-4 rounded-xl border border-zinc-200 bg-zinc-100 p-6 text-center sm:flex-row sm:text-left dark:border-zinc-700/30 dark:bg-zinc-800/50">
        <p className="text-zinc-700 dark:text-zinc-300">
          You can take any of these graphs apart in the studio, or build your own.
        </p>
        <Button variant="outline" asChild>
          <Link href="/studio">Open the studio</Link>
        </Button>
      </div>
    </section>
  );
}
