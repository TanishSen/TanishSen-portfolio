"use client";
import { useRef } from "react";
import { motion, useInView } from "motion/react";
import { AnimatedCard } from "@/components/ui/animated-card";
import { AudioLines, Database, FileCode, Layers, Music, PenTool, Server } from "lucide-react";
import { skills } from "@/lib/content";
import { cn } from "@/lib/utils";

const looks: Record<keyof typeof skills, { icon: React.ReactNode; color: string }> = {
  Languages: {
    icon: <FileCode className="h-10 w-10" />,
    color: "from-blue-500/20 to-cyan-400/20 text-blue-700 dark:text-blue-400",
  },
  Frontend: {
    icon: <Layers className="h-10 w-10" />,
    color: "from-primary/20 to-secondary/20 text-primary dark:text-indigo-300",
  },
  Backend: {
    icon: <Server className="h-10 w-10" />,
    color: "from-purple-500/20 to-pink-500/20 text-purple-700 dark:text-purple-400",
  },
  "AI & Voice": {
    icon: <AudioLines className="h-10 w-10" />,
    color: "from-amber-500/20 to-orange-500/20 text-amber-700 dark:text-amber-400",
  },
  Data: {
    icon: <Database className="h-10 w-10" />,
    color: "from-rose-500/20 to-red-400/20 text-rose-700 dark:text-rose-400",
  },
  "Design & Tools": {
    icon: <PenTool className="h-10 w-10" />,
    color: "from-emerald-500/20 to-teal-500/20 text-emerald-700 dark:text-emerald-400",
  },
};

const dataSkills = (Object.keys(skills) as (keyof typeof skills)[]).map((category) => ({
  category,
  skills: skills[category],
  ...looks[category],
}));

const allSkills = Object.values(skills).flatMap((list) => list.split(" • "));

export function SkillsSection() {
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true, margin: "0px 0px -15% 0px" });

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
        damping: 10,
      },
    },
  };

  return (
    <section className="py-16" ref={ref}>
      <motion.div
        className="mx-auto max-w-screen-xl"
        variants={containerVariants}
        initial="hidden"
        animate={isInView ? "visible" : "hidden"}
      >
        <motion.h2
          className="section-heading mb-12 text-center"
          variants={itemVariants}
        >
          Technical Symphony
        </motion.h2>

        <motion.p
          className="mx-auto mb-12 max-w-2xl text-center text-lg text-zinc-700 dark:text-zinc-300"
          variants={itemVariants}
        >
          The tools I use to take a product from the first sketch to production,
          on the frontend, the backend and the AI in between.
        </motion.p>

        <motion.div
          className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3"
          variants={containerVariants}
        >
          {dataSkills.map((skill) => (
            <motion.div key={skill.category} variants={itemVariants}>
              <AnimatedCard className="h-full overflow-hidden rounded-xl border border-zinc-200 bg-white shadow-md dark:border-zinc-800 dark:bg-zinc-900/80 dark:backdrop-blur-sm">
                <div
                  className={cn(
                    "relative flex items-center gap-4 bg-gradient-to-br p-6",
                    skill.color
                  )}
                >
                  <div className="rounded-full bg-white/90 p-3 shadow-md dark:bg-black/30">
                    {skill.icon}
                  </div>
                  <h3 className="text-xl font-bold">{skill.category}</h3>

                  {/* Music note decorations */}
                  <motion.div
                    className="absolute -right-1 -bottom-1 opacity-10"
                    animate={{ y: [0, -5, 0], rotate: [0, 5, 0] }}
                    transition={{ duration: 3, repeat: Infinity }}
                  >
                    <Music className="h-8 w-8" />
                  </motion.div>
                </div>

                <div className="p-6">
                  <p className="text-zinc-700 dark:text-zinc-300">
                    {skill.skills}
                  </p>

                  {/* Decorative lines like sheet music */}
                  <div className="mt-4 space-y-2 opacity-30">
                    <div className="h-[1px] w-full bg-current"></div>
                    <div className="h-[1px] w-full bg-current"></div>
                    <div className="h-[1px] w-full bg-current"></div>
                  </div>
                </div>
              </AnimatedCard>
            </motion.div>
          ))}
        </motion.div>

        <motion.div className="mt-16" variants={itemVariants}>
          <div className="rounded-xl border border-zinc-200 bg-zinc-100 p-6 dark:border-zinc-700/30 dark:bg-zinc-800/50">
            <div className="mb-4 flex items-center gap-4">
              <div className="bg-primary/10 rounded-full p-2">
                <Music className="text-primary h-5 w-5" />
              </div>
              <h3 className="text-xl font-bold text-zinc-900 dark:text-zinc-100">
                The Perfect Harmony
              </h3>
            </div>
            <p className="text-zinc-700 dark:text-zinc-300">
              Good products need every part playing together: an interface people
              enjoy, an API that can be trusted, and AI that answers at the
              speed of a conversation. I like working across all three.
            </p>
          </div>
        </motion.div>

        <motion.div
          className="mt-12 overflow-hidden rounded-xl border border-zinc-200 dark:border-zinc-800"
          variants={itemVariants}
        >
          <div className="marquee bg-zinc-50 py-4 dark:bg-zinc-900/50">
            <div className="marquee-content">
              {[0, 1].map((copy) => (
                <div key={copy} aria-hidden={copy === 1} className="inline-flex items-center gap-8">
                  {allSkills.map((name, i) => (
                    <span
                      key={name}
                      className={cn(
                        "text-xl",
                        ["text-primary dark:text-indigo-300", "text-secondary dark:text-indigo-200", "text-amber-700 dark:text-accent"][i % 3],
                      )}
                    >
                      {name}
                    </span>
                  ))}
                  <span />
                </div>
              ))}
            </div>
          </div>
        </motion.div>
      </motion.div>
    </section>
  );
}
