"use client";

import { motion, useReducedMotion } from "motion/react";

type Props = {
  label: string;
  value: number;
  index?: number;
};

export default function StatCard({ label, value, index = 0 }: Props) {
  const reduce = useReducedMotion();

  return (
    <motion.div
      className="rounded-card border border-linha bg-white p-5 shadow-card"
      initial={reduce ? false : { opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35, delay: index * 0.05, ease: [0.22, 1, 0.36, 1] }}
      whileHover={reduce ? undefined : { y: -2 }}
    >
      <p className="text-3xl font-semibold tracking-tight text-primary md:text-4xl">
        {value}
      </p>
      <p className="mt-2 text-[11px] font-semibold uppercase tracking-[0.14em] text-texto">
        {label}
      </p>
    </motion.div>
  );
}
