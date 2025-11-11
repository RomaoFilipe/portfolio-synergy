"use client";

import { motion } from "framer-motion";
import { useEffect, useState } from "react";

export default function DynamicWords({ words }: { words: string[] }) {
  const [i, setI] = useState(0);
  useEffect(() => {
    const id = setInterval(() => setI((v) => (v + 1) % words.length), 1600);
    return () => clearInterval(id);
  }, [words]);

  return (
    <span className="relative inline-flex h-full overflow-hidden">
      <motion.span
        key={words[i]}
        initial={{ y: "100%", opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        exit={{ y: "-100%", opacity: 0 }}
        transition={{ type: "spring", damping: 20, stiffness: 220 }}
        className="absolute left-0 top-0 w-full text-emerald-400"
      >
        {words[i]}
      </motion.span>
      {/* reserva espaço da altura */}
      <span className="invisible">explorar</span>
    </span>
  );
}
