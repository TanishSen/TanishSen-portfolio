"use client";
import { useEffect, useRef, useState } from "react";
import { motion, useInView, AnimatePresence } from "motion/react";
import { AnimatedCard } from "@/components/ui/animated-card";
import { Button } from "@/components/ui/button";
import Image from "next/image";
import Link from "next/link";
import { ExternalLinkIcon, XIcon } from "lucide-react";
import { projects, type Project } from "@/lib/content";

function Tags({ tags }: { tags: string[] }) {
  return (
    <ul className="mt-4 flex flex-wrap gap-2">
      {tags.map((tag) => (
        <li
          key={tag}
          className="rounded-full bg-zinc-100 px-2.5 py-0.5 text-xs font-medium text-zinc-800 dark:bg-zinc-800 dark:text-zinc-200"
        >
          {tag}
        </li>
      ))}
    </ul>
  );
}

function Links({ project }: { project: Project }) {
  const links = [
    { label: "Live site", href: project.live },
    { label: "Code", href: project.code },
  ].filter((link) => link.href);

  return (
    <div className="mt-4 flex flex-wrap gap-x-5 gap-y-2">
      {links.map(({ label, href }) => (
        <a
          key={label}
          href={href}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={`${project.title}: ${label.toLowerCase()}`}
          className="text-primary inline-flex items-center gap-1.5 text-sm font-medium hover:underline dark:text-indigo-300"
        >
          {label}
          <ExternalLinkIcon size={14} />
        </a>
      ))}
      {project.slug && (
        <Link
          href={`/work/${project.slug}`}
          aria-label={`${project.title}: how it works`}
          className="text-primary inline-flex items-center text-sm font-medium hover:underline dark:text-indigo-300"
        >
          How it works
        </Link>
      )}
    </div>
  );
}

export function ProjectsSection() {
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true, margin: "0px 0px -15% 0px" });
  const [selectedProject, setSelectedProject] = useState<Project | null>(null);
  const opener = useRef<HTMLButtonElement>(null);
  const dialog = useRef<HTMLDivElement>(null);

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

  const closeProject = () => setSelectedProject(null);

  useEffect(() => {
    if (!selectedProject) return;
    const button = opener.current;
    dialog.current!.querySelector("button")!.focus();
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setSelectedProject(null);
      if (e.key !== "Tab") return;
      // Keep focus inside the dialog: from the last link to the first, and back
      const stops = dialog.current!.querySelectorAll<HTMLElement>("button, a[href]");
      const [from, to] = e.shiftKey ? [stops[0], stops[stops.length - 1]] : [stops[stops.length - 1], stops[0]];
      if (document.activeElement === from || !dialog.current!.contains(document.activeElement)) {
        e.preventDefault();
        to.focus();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      button?.focus();
    };
  }, [selectedProject]);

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
          Digital Compositions
        </motion.h2>

        <motion.div
          className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3"
          variants={containerVariants}
        >
          {projects.map((project) => (
            <motion.div key={project.title} variants={itemVariants}>
              <AnimatedCard
                className="group hover:border-primary h-full overflow-hidden rounded-xl border border-zinc-200 bg-white shadow-sm transition-all dark:border-zinc-800 dark:bg-zinc-900"
                glareIntensity={0.3}
              >
                <button
                  type="button"
                  aria-label={`More about ${project.title}`}
                  className="relative block h-48 w-full cursor-pointer overflow-hidden"
                  onClick={(e) => {
                    opener.current = e.currentTarget;
                    setSelectedProject(project);
                  }}
                >
                  <Image
                    src={project.image}
                    alt=""
                    width={600}
                    height={375}
                    className="h-full w-full object-cover object-top transition-transform duration-500 group-hover:scale-105"
                  />
                  <span className="absolute inset-0 flex items-center justify-center bg-black/40 opacity-0 transition-opacity duration-300 group-hover:opacity-100">
                    <span className="rounded-full bg-white/20 px-4 py-2 text-white backdrop-blur-sm">
                      View project
                    </span>
                  </span>
                </button>
                <div className="p-5">
                  <h3 className="text-xl font-bold text-zinc-900 dark:text-zinc-100">
                    {project.title}
                  </h3>
                  <p className="mt-1 text-zinc-700 dark:text-zinc-300">{project.tagline}</p>
                  <Tags tags={project.tags} />
                  <Links project={project} />
                </div>
              </AnimatedCard>
            </motion.div>
          ))}
        </motion.div>

        <motion.div className="mt-12 flex justify-center" variants={itemVariants}>
          <Button variant="outline" asChild>
            <Link href="/work">All projects</Link>
          </Button>
        </motion.div>

        {/* Project Modal */}
        <AnimatePresence>
          {selectedProject && (
            <motion.div
              ref={dialog}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              role="dialog"
              aria-modal="true"
              aria-label={selectedProject.title}
              className="fixed inset-0 z-[110] flex items-center justify-center bg-black/70 p-4"
              onClick={closeProject}
            >
              <motion.div
                initial={{ scale: 0.9, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0.9, opacity: 0 }}
                className="relative max-h-[90vh] w-full max-w-4xl overflow-auto rounded-xl bg-white p-6 dark:bg-zinc-900"
                onClick={(e) => e.stopPropagation()}
              >
                <button
                  type="button"
                  aria-label="Close"
                  className="absolute top-4 right-4 z-10 rounded-full bg-zinc-100 p-2 text-zinc-700 transition-colors hover:bg-zinc-200 dark:bg-zinc-800 dark:text-zinc-300 dark:hover:bg-zinc-700"
                  onClick={closeProject}
                >
                  <XIcon size={18} />
                </button>

                <div className="mb-6 w-full overflow-hidden rounded-xl">
                  <Image
                    src={selectedProject.image}
                    alt={selectedProject.title}
                    width={1200}
                    height={750}
                    className="h-auto w-full"
                  />
                </div>

                <h3 className="mb-2 text-2xl font-bold text-zinc-900 dark:text-zinc-100">
                  {selectedProject.title}
                </h3>
                <p className="text-zinc-700 dark:text-zinc-300">
                  {selectedProject.description}
                </p>

                <Tags tags={selectedProject.tags} />
                <Links project={selectedProject} />
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>
    </section>
  );
}
