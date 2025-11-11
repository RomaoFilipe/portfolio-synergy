"use client";

import { motion } from "framer-motion";

type Props = {
  text: string;
  initial: { x: number; y: number; rotate?: number };
  delay?: number;
  hue?: number; // 60 = amarelo néon, 155 = verde água, etc.
};

export default function AnimatedTag({ text, initial, delay = 0, hue = 60 }: Props) {
  return (
    <motion.div
      drag
      dragElastic={0.2}
      dragTransition={{ bounceStiffness: 200, bounceDamping: 12 }}
      initial={{ opacity: 0, scale: 0.9, rotate: initial.rotate ?? -8, x: initial.x, y: initial.y }}
      animate={{ opacity: 1, scale: 1, rotate: (initial.rotate ?? -8) + 360 }}
      transition={{ duration: 20, repeat: Infinity, ease: "linear", delay }}
      className="neon-outline select-none"
      style={{ filter: `drop-shadow(0 6px 16px hsl(${hue} 90% 60% / .25))` }}
    >
      <div
        className="rounded-2xl border px-4 py-2 text-sm font-semibold text-white"
        style={{
          borderColor: `hsl(${hue} 90% 60% / .6)`,
          background: `linear-gradient(180deg, hsl(${hue} 25% 12% / .35), hsl(${hue} 35% 10% / .2))`,
        }}
      >
        {text}
      </div>
    </motion.div>
  );
}
