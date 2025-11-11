"use client";

import { motion, AnimatePresence } from "framer-motion";
import { useMemo, useState, useEffect } from "react";
import Link from "next/link";

type Item = { title: string; href: string; hint?: string };

const ITEMS: Item[] = [
  { title: "Início", href: "/inicio", hint: "Hero & visão geral" },
  { title: "Portfólio", href: "/portfolio", hint: "Projetos e cases" },
  { title: "IoT / AgriloT", href: "/projects/iot", hint: "sensores, MQTT, mapas" },
  { title: "Web Apps", href: "/projects/web", hint: "Next.js, Rails, Supabase" },
  { title: "3D & Vídeo", href: "/projects/3d", hint: "renders, motion, VFX" },
  { title: "Design (UI/UX)", href: "/projects/design", hint: "identidade & produto" },
  { title: "CV", href: "/cv" },
  { title: "Sobre", href: "/sobre" },
  { title: "Contacto", href: "/contacto" },
];

export default function CommandPalette({ open, onClose }: { open: boolean; onClose: () => void }) {
  const [q, setQ] = useState("");
  const results = useMemo(() => {
    const s = q.trim().toLowerCase();
    if (!s) return ITEMS.slice(0, 6);
    return ITEMS.filter((i) => i.title.toLowerCase().includes(s) || i.hint?.toLowerCase().includes(s));
  }, [q]);

  useEffect(() => { if (!open) setQ(""); }, [open]);

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm"
          initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
          onClick={onClose}
        >
          <motion.div
            onClick={(e) => e.stopPropagation()}
            initial={{ y: 16, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: 16, opacity: 0 }}
            transition={{ type: "spring", damping: 20, stiffness: 220 }}
            className="mx-auto mt-24 w-[92%] max-w-xl overflow-hidden rounded-2xl border border-white/10 bg-slate-900/90 shadow-2xl"
            role="dialog" aria-modal="true" aria-label="Comando rápido"
          >
            <div className="flex items-center gap-3 border-b border-white/10 bg-white/5 px-4 py-3">
              <span className="text-xs text-slate-400">⌘K</span>
              <input
                autoFocus
                value={q}
                onChange={(e) => setQ(e.target.value)}
                placeholder="Procurar (ex.: IoT, Web, 3D, CV)…"
                className="flex-1 bg-transparent text-sm outline-none placeholder:text-slate-500"
              />
              <button onClick={onClose} className="rounded bg-white/10 px-2 py-1 text-xs hover:bg-white/15">Esc</button>
            </div>

            <ul className="max-h-72 overflow-auto p-2">
              {results.map((r) => (
                <li key={r.href}>
                  <Link
                    href={r.href}
                    className="block rounded-lg px-3 py-2 text-sm hover:bg-white/10"
                    onClick={onClose}
                  >
                    <div className="font-medium">{r.title}</div>
                    {r.hint && <div className="text-xs text-slate-400">{r.hint}</div>}
                  </Link>
                </li>
              ))}
              {results.length === 0 && (
                <li className="px-3 py-6 text-center text-sm text-slate-400">Sem resultados</li>
              )}
            </ul>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
