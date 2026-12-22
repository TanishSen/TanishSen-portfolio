"use client";
import { motion } from "motion/react";
import { Trophy } from "lucide-react";
import { achievements } from "@/lib/content";

export function AchievementsSection() {
  return (
    <section aria-labelledby="achievements-heading" className="mx-auto max-w-5xl pb-16">
      <h2 id="achievements-heading" className="section-heading mb-12 text-center">
        Achievements
      </h2>
      <ul className="grid gap-6 sm:grid-cols-2">
        {achievements.map(({ title, detail }, i) => (
          <motion.li
            key={title}
            className="flex gap-4 rounded-xl border border-zinc-200 bg-white p-6 shadow-sm dark:border-zinc-800 dark:bg-zinc-900"
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.4, delay: i * 0.05 }}
          >
            <Trophy className="text-accent mt-1 h-5 w-5 flex-none" />
            <div>
              <h3 className="font-semibold text-zinc-900 dark:text-zinc-100">{title}</h3>
              <p className="mt-1 text-zinc-600 dark:text-zinc-400">{detail}</p>
            </div>
          </motion.li>
        ))}
      </ul>
    </section>
  );
}
