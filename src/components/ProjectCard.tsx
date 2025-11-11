"use client";

import { motion } from "framer-motion";
import Link from "next/link";

export default function ProjectCard({
  title,
  subtitle,
  tags = [],
  hue = 160,
  href = "#",
  cover = "/covers/placeholder.jpg",
}: {
  title: string;
  subtitle: string;
  tags?: string[];
  hue?: number;
  href?: string;
  cover?: string;
}) {
  return (
    <motion.div whileHover={{ y: -6 }}>
      <Link href={href} className="block overflow-hidden rounded-2xl border border-white/10 bg-white/5">
        <div className="relative">
          <img src={cover} alt={title} className="h-40 w-full object-cover md:h-44" />
          <div
            className="absolute inset-0 opacity-0 transition-opacity hover:opacity-30"
            style={{
              background: `radial-gradient(50% 60% at 50% 50%, hsl(${hue} 90% 55% / .6), transparent)`,
            }}
          />
        </div>
        <div className="p-4">
          <h3 className="font-semibold">{title}</h3>
          <p className="text-xs text-slate-400">{subtitle}</p>
          <div className="mt-3 flex flex-wrap gap-2">
            {tags.map((t) => (
              <span
                key={t}
                className="rounded-full border border-white/15 bg-white/10 px-2 py-0.5 text-[10px] text-slate-200"
              >
                {t}
              </span>
            ))}
          </div>
        </div>
      </Link>
    </motion.div>
  );
}
