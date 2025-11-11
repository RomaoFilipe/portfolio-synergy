"use client";

import { motion } from "framer-motion";

export default function AreasMarquee({ items }: { items: string[] }) {
  const list = [...items, ...items]; // duplica para loop

  return (
    <div className="relative overflow-hidden rounded-full border border-white/10 bg-white/5 py-2">
      {/* brilho sutil nas extremidades */}
      <div className="pointer-events-none absolute inset-y-0 left-0 w-10 bg-gradient-to-r from-slate-950 to-transparent" />
      <div className="pointer-events-none absolute inset-y-0 right-0 w-10 bg-gradient-to-l from-slate-950 to-transparent" />

      <motion.div
        className="flex min-w-max gap-6 px-6 text-sm"
        animate={{ x: ["0%", "-50%"] }}
        transition={{ duration: 18, ease: "linear", repeat: Infinity }}
      >
        {list.map((t, idx) => (
          <span
            key={`${t}-${idx}`}
            className="whitespace-nowrap rounded-full border border-white/10 bg-white/5 px-3 py-1 text-slate-200"
          >
            {t}
          </span>
        ))}
      </motion.div>
    </div>
  );
}
