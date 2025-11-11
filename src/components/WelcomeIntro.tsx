"use client";

import { useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";

export default function WelcomeIntro({
  show,
  onFinish,
  name = "Portfolio Synergy",
}: {
  show: boolean;
  onFinish: () => void;
  name?: string;
}) {
  // fechar por teclado / clique
  useEffect(() => {
    if (!show) return;
    const onKey = (e: KeyboardEvent) => {
      if ([" ", "Enter", "Escape"].includes(e.key)) {
        e.preventDefault();
        onFinish();
      }
    };
    const timer = setTimeout(onFinish, 2600); // fecha automático
    window.addEventListener("keydown", onKey);
    return () => {
      clearTimeout(timer);
      window.removeEventListener("keydown", onKey);
    };
  }, [show, onFinish]);

  return (
    <AnimatePresence>
      {show && (
        <motion.div
          className="fixed inset-0 z-[60] grid place-items-center bg-slate-950"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
        >
          {/* Partículas leves */}
          <div aria-hidden className="pointer-events-none absolute inset-0">
            <motion.div
              className="absolute left-1/2 top-1/2 h-[40rem] w-[40rem] -translate-x-1/2 -translate-y-1/2 rounded-full bg-emerald-500/15 blur-3xl"
              animate={{ scale: [1, 1.06, 1] }}
              transition={{ duration: 8, repeat: Infinity, ease: "easeInOut" }}
            />
            <motion.div
              className="absolute bottom-[-8rem] right-[-6rem] h-[28rem] w-[28rem] rounded-full bg-cyan-500/12 blur-3xl"
              animate={{ y: [0, -14, 0] }}
              transition={{ duration: 9, repeat: Infinity, ease: "easeInOut" }}
            />
          </div>

          {/* Conteúdo central */}
          <div className="relative w-[92%] max-w-3xl rounded-3xl border border-white/10 bg-white/5 p-8 text-center shadow-[0_30px_120px_-40px_rgba(16,185,129,.35)] backdrop-blur-md">
            {/* monograma */}
            <motion.div
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ type: "spring", stiffness: 300, damping: 20 }}
              className="mx-auto mb-4 grid h-14 w-14 place-items-center rounded-2xl bg-emerald-500 text-slate-900"
            >
              {/* usa as tuas iniciais se quiseres */}
              <span className="text-lg font-extrabold tracking-wide">PS</span>
            </motion.div>

            {/* headline */}
            <motion.h2
              className="text-2xl font-bold"
              initial={{ y: 8, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ delay: 0.05, duration: 0.35 }}
            >
              Bem-vindo
            </motion.h2>
            <motion.p
              className="mt-1 text-sm text-slate-300"
              initial={{ y: 8, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ delay: 0.12, duration: 0.35 }}
            >
              {name} • Design • 3D • Web • IoT
            </motion.p>

            {/* barra horizontal “loading” */}
            <div className="mt-6 overflow-hidden rounded-full border border-white/10 bg-white/5">
              <div className="relative h-2 w-full">
                <motion.span
                  className="absolute inset-y-0 left-0 w-1/2 rounded-full bg-gradient-to-r from-emerald-400 via-emerald-300 to-cyan-400"
                  initial={{ x: "-60%" }}
                  animate={{ x: ["-60%", "120%"] }}
                  transition={{ duration: 2.2, ease: "easeInOut" }}
                />
              </div>
            </div>

            {/* dica */}
            <div className="mt-4 text-xs text-slate-400">
              Pressiona <kbd className="rounded bg-white/10 px-1">Espaço</kbd>,{" "}
              <kbd className="rounded bg-white/10 px-1">Enter</kbd> ou{" "}
              <kbd className="rounded bg-white/10 px-1">Esc</kbd> para continuar
            </div>

            {/* botão skip */}
            <button
              onClick={onFinish}
              className="mt-4 rounded-full border border-white/15 bg-white/10 px-3 py-1.5 text-xs text-slate-200 hover:bg-white/15"
            >
              Skip
            </button>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
