import { motion } from "framer-motion";
import type * as React from "react";

import { cn } from "~/lib/utils";

interface PageHeaderProps {
  eyebrow: string;
  title: string;
  intro?: string;
  children?: React.ReactNode;
  className?: string;
}

export function PageHeader({ eyebrow, title, intro, children, className }: PageHeaderProps) {
  return (
    <header className={cn("mb-12 flex flex-col gap-5", className)}>
      <motion.p
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="label-caps text-stellar!"
      >
        {eyebrow}
      </motion.p>
      <motion.h1
        initial={{ opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, delay: 0.05 }}
        className="text-gradient max-w-4xl text-4xl leading-[1.05] font-semibold sm:text-6xl"
      >
        {title}
      </motion.h1>
      {intro && (
        <motion.p
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.12 }}
          className="max-w-2xl text-base leading-relaxed text-muted-foreground sm:text-lg"
        >
          {intro}
        </motion.p>
      )}
      {children && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.6, delay: 0.2 }}
          className="flex flex-wrap items-center gap-3"
        >
          {children}
        </motion.div>
      )}
    </header>
  );
}
