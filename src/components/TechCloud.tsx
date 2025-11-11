"use client";

import { motion } from "framer-motion";

export default function TechCloud({
  groups,
}: {
  groups: { title: string; items: string[] }[];
}) {
  return (
    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
      {groups.map((g, gi) => (
        <motion.div
          key={g.title}
          initial={{ opacity: 0, y: 8 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.4, delay: gi * 0.05 }}
          className="rounded-2xl border border-white/10 bg-white/5 p-4"
        >
          <div className="mb-3 text-sm font-semibold text-emerald-400">{g.title}</div>
          <div className="flex flex-wrap gap-2">
            {g.items.map((i) => (
              <span
                key={i}
                className="rounded-full border border-white/15 bg-white/10 px-2.5 py-1 text-xs"
              >
                {i}
              </span>
            ))}
          </div>
        </motion.div>
      ))}
    </div>
  );
}
