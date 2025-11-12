"use client";

import Link from "next/link";
import Image from "next/image";
import { motion, useReducedMotion } from "framer-motion";
import { useState } from "react";
import { usePathname } from "next/navigation";

// Se já tiveres componentes locais, remove estes inline e faz import
// import NavBar from "@/components/NavBar";
// import ProjectCard from "@/components/ProjectCard";
// import TechCloud from "@/components/TechCloud";

function SkipLink() {
  return (
    <a
      href="#conteudo"
      className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[999] focus:rounded-xl focus:bg-emerald-500 focus:px-4 focus:py-2 focus:text-slate-900"
    >
      Saltar para o conteúdo
    </a>
  );
}

function NavBar() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  const links = [
    { href: "/inicio", label: "Início" },
    { href: "/portfolio", label: "Portfólio" },
    { href: "/tasks", label: "Task" },
    { href: "/cv", label: "CV" },
    { href: "/sobre", label: "Sobre" },
    { href: "/contacto", label: "Contacto", cta: true },
  ];

  const isActive = (href: string) => {
    if (href === "/inicio") return pathname === "/inicio";
    return pathname?.startsWith(href);
  };

  return (
    <header className="sticky top-0 z-50 border-b border-white/10 bg-slate-950/70 backdrop-blur supports-[backdrop-filter]:backdrop-blur">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-3">
        <Link href="/inicio" className="font-semibold tracking-tight">
          Portfolio <span className="text-emerald-400">Synergy</span>
        </Link>

        {/* Desktop menu */}
        <nav className="hidden items-center gap-1 text-sm md:flex">
          {links.map((l) => (
            l.cta ? (
              <Link
                key={l.href}
                href={l.href}
                className="rounded-xl bg-emerald-500 px-3 py-1.5 font-medium text-slate-900 outline-none transition hover:bg-emerald-400 focus-visible:ring-2 focus-visible:ring-emerald-400/60"
              >
                {l.label}
              </Link>
            ) : (
              <Link
                key={l.href}
                href={l.href}
                className={
                  "rounded-xl px-3 py-1.5 outline-none transition focus-visible:ring-2 focus-visible:ring-emerald-400/60 " +
                  (isActive(l.href) ? "bg-white/10 opacity-100" : "opacity-80 hover:opacity-100")
                }
                aria-current={isActive(l.href) ? "page" : undefined}
              >
                {l.label}
              </Link>
            )
          ))}

          {/* Login button */}
          <Link
            href="/auth/login"
            className={
              "ml-2 rounded-xl border border-white/15 bg-white/5 px-3 py-1.5 text-sm outline-none transition hover:bg-white/10 focus-visible:ring-2 focus-visible:ring-emerald-400/60 " +
              (isActive("/auth/login") ? "bg-white/10" : "")
            }
          >
            Login
          </Link>
        </nav>

        {/* Mobile toggler */}
        <button
          onClick={() => setOpen((v) => !v)}
          className="grid h-10 w-10 place-items-center rounded-xl border border-white/10 bg-white/5 md:hidden"
          aria-label="Abrir menu"
          aria-expanded={open}
        >
          <div className="h-3.5 w-4">
            <span className="block h-[2px] w-full bg-white" />
            <span className="mt-1 block h-[2px] w-3/4 bg-white" />
            <span className="mt-1 block h-[2px] w-1/2 bg-white" />
          </div>
        </button>
      </div>

      {/* Mobile menu drawer */}
      {open && (
        <div className="md:hidden">
          <nav className="mx-auto max-w-6xl px-6 pb-4">
            <ul className="space-y-2">
              {links.map((l) => (
                <li key={l.href}>
                  <Link
                    href={l.href}
                    onClick={() => setOpen(false)}
                    className={
                      "block rounded-xl px-3 py-2 text-sm transition " +
                      (isActive(l.href) ? "bg-white/10" : "hover:bg-white/5")
                    }
                  >
                    {l.label}
                  </Link>
                </li>
              ))}
              <li>
                <Link
                  href="/auth/login"
                  onClick={() => setOpen(false)}
                  className={
                    "block rounded-xl px-3 py-2 text-sm transition border border-white/10 bg-white/5 text-center"
                  }
                >
                  Login
                </Link>
              </li>
            </ul>
          </nav>
        </div>
      )}
    </header>
  );
}


// Aurora/Glow simples e barato (sem WebGL)
function AuroraBackground() {
  return (
    <div aria-hidden className="pointer-events-none absolute inset-0 -z-10 overflow-hidden">
      {/* blob 1 */}
      <div className="absolute -top-32 -left-20 h-[38rem] w-[38rem] rounded-full bg-[radial-gradient(40%_40%_at_50%_50%,rgba(16,185,129,0.18),transparent_70%)] blur-2xl" />
      {/* blob 2 */}
      <div className="absolute bottom-[-16rem] right-[-8rem] h-[32rem] w-[32rem] rounded-full bg-[radial-gradient(40%_40%_at_50%_50%,rgba(94,234,212,0.12),transparent_70%)] blur-2xl" />
      {/* grade sutil */}
      <div className="absolute inset-0 bg-[linear-gradient(to_right,transparent_0,transparent_95%,rgba(255,255,255,0.04)_95%),linear-gradient(to_bottom,transparent_0,transparent_95%,rgba(255,255,255,0.04)_95%)] bg-[length:32px_32px]" />
    </div>
  );
}

// Botão magnético (leve)
function Magnetic({ href, children }: { href: string; children: React.ReactNode }) {
  return (
    <Link
      href={href}
      className="group relative inline-flex items-center justify-center overflow-hidden rounded-2xl border border-white/15 bg-white/5 px-5 py-2.5 outline-none transition hover:bg-white/10 focus-visible:ring-2 focus-visible:ring-emerald-400/60"
    >
      <span className="absolute inset-0 translate-y-10 bg-[radial-gradient(18rem_18rem_at_var(--x,50%)_var(--y,50%),rgba(16,185,129,0.15),transparent_60%)] opacity-0 transition will-change-transform group-hover:translate-y-0 group-hover:opacity-100" />
      <span className="relative z-10">{children}</span>
    </Link>
  );
}

// Card leve com parallax
function ParallaxCard({
  title,
  subtitle,
  tags,
  href,
  cover,
}: {
  title: string;
  subtitle: string;
  tags: string[];
  href: string;
  cover: string;
}) {
  const variants = {
    initial: { opacity: 0, y: 16 },
    animate: { opacity: 1, y: 0 },
  };
  return (
    <motion.article
      variants={variants}
      className="group relative overflow-hidden rounded-2xl border border-white/10 bg-white/5"
    >
      <Link href={href} className="block outline-none">
        <div className="overflow-hidden">
          <Image
            src={cover}
            alt={title}
            width={800}
            height={560}
            className="h-48 w-full object-cover transition duration-500 group-hover:scale-[1.03]"
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
            loading="lazy"
          />
        </div>
        <div className="p-4">
          <h3 className="text-base font-semibold tracking-tight">{title}</h3>
          <p className="mt-1 text-sm opacity-70">{subtitle}</p>
          <div className="mt-3 flex flex-wrap gap-2">
            {tags.map((t) => (
              <span key={t} className="rounded-md border border-white/10 bg-white/5 px-2 py-0.5 text-xs opacity-80">
                {t}
              </span>
            ))}
          </div>
        </div>
      </Link>
    </motion.article>
  );
}

export default function Inicio() {
  const prefersReduced = useReducedMotion();

  const fade = {
    hidden: { opacity: 0, y: 12 },
    show: { opacity: 1, y: 0, transition: { duration: 0.6, ease: "easeOut" } },
  };

  return (
    <main className="min-h-dvh bg-slate-950 text-slate-100 antialiased">
      <SkipLink />
      <NavBar />
      <AuroraBackground />

      {/* HERO */}
      <section
        id="conteudo"
        aria-labelledby="hero-title"
        className="mx-auto grid max-w-6xl grid-cols-1 items-center gap-10 px-6 pb-12 pt-20 md:grid-cols-2 md:pb-16 md:pt-28"
      >
        <motion.div initial={prefersReduced ? undefined : "hidden"} animate={prefersReduced ? undefined : "show"} variants={fade}>
          <span className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-3 py-1 text-xs text-emerald-300">
            Portfolio Synergy <span className="h-1 w-1 rounded-full bg-emerald-400/70" /> 2025
          </span>

          <h1 id="hero-title" className="mt-4 text-balance text-5xl font-extrabold leading-[1.05] tracking-tight md:text-6xl">
            Produtos <span className="text-emerald-400">reais</span>, impacto <span className="text-emerald-400">medível</span>
          </h1>

          <p className="mt-4 max-w-xl text-slate-300">
            IoT, Web, 3D e Automação. Crio experiências que ligam hardware, dados e design — do conceito ao deploy.
          </p>

          <div className="mt-7 flex gap-3">
            <Link
              href="/portfolio"
              className="rounded-2xl bg-emerald-500 px-5 py-2.5 font-semibold text-slate-900 shadow-[0_15px_50px_-20px_rgba(16,185,129,0.65)] outline-none transition hover:bg-emerald-400 focus-visible:ring-2 focus-visible:ring-emerald-400/60"
              aria-label="Ver Portfólio completo"
            >
              Ver Portfólio ↗
            </Link>
            <Magnetic href="/contacto">Contactar</Magnetic>
          </div>

          {/* Quick proof */}
          <ul className="mt-8 grid max-w-xl grid-cols-3 gap-3 text-center text-xs opacity-90 [--ring:rgba(16,185,129,0.18)]">
            <li className="rounded-2xl border border-white/10 bg-white/5 p-3"><span className="block text-2xl font-bold text-emerald-400">20+</span> projetos</li>
            <li className="rounded-2xl border border-white/10 bg-white/5 p-3"><span className="block text-2xl font-bold text-emerald-400">6</span> áreas</li>
            <li className="rounded-2xl border border-white/10 bg-white/5 p-3"><span className="block text-2xl font-bold text-emerald-400">E2E</span> do sensor ao app</li>
          </ul>
        </motion.div>

        {/* Destaque visual com animação suave */}
        <motion.div
          initial={prefersReduced ? { opacity: 1 } : { opacity: 0, y: 12 }}
          animate={prefersReduced ? { opacity: 1 } : { opacity: 1, y: 0 }}
          transition={{ duration: 0.6, ease: "easeOut" }}
          className="relative"
        >
          <div className="absolute inset-0 -z-10 rounded-3xl bg-[radial-gradient(60%_50%_at_50%_50%,rgba(16,185,129,.18),transparent_60%)] blur-2xl" />
          <div className="overflow-hidden rounded-3xl border border-white/10 shadow-2xl">
            <Image
              src="/estudio.jpg"
              alt="Estúdio criativo com setup de trabalho"
              width={1200}
              height={900}
              sizes="(max-width: 768px) 100vw, 50vw"
              priority
              className="h-auto w-full object-cover"
            />
          </div>
        </motion.div>
      </section>

      {/* LOGOS/PROVAS SOCIAIS (opcional) */}
      <section aria-label="Tecnologias e parceiros" className="mx-auto max-w-6xl px-6 pb-4">
        <div className="flex flex-wrap items-center justify-center gap-x-10 gap-y-4 opacity-70">
          <Image src="/logos/rails.svg" alt="Rails" width={72} height={20} />
          <Image src="/logos/nextjs.svg" alt="Next.js" width={72} height={20} />
          <Image src="/logos/supabase.svg" alt="Supabase" width={92} height={20} />
          <Image src="/logos/mapbox.svg" alt="Mapbox" width={86} height={20} />
          <Image src="/logos/mqtt.svg" alt="MQTT" width={60} height={20} />
        </div>
      </section>

      {/* PROJETOS EM DESTAQUE */}
      <section className="mx-auto max-w-6xl px-6 py-10" aria-labelledby="featured-title">
        <div className="mb-6 flex items-end justify-between">
          <h2 id="featured-title" className="text-2xl font-bold">Projetos em destaque</h2>
          <Link href="/portfolio" className="text-sm text-emerald-400 underline-offset-4 hover:underline">
            Ver todos →
          </Link>
        </div>

        <motion.div
          initial="hidden"
          whileInView="show"
          viewport={{ once: true, margin: "-20%" }}
          className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3"
        >
          <ParallaxCard
            title="AgriloT"
            subtitle="IoT para Agricultura"
            tags={["ESP32", "MQTT", "Rails", "Mapbox"]}
            href="/projects/iot"
            cover="/covers/agrl.jpg"
          />
          <ParallaxCard
            title="Portfolio 3D Viewer"
            subtitle="Modelos interativos"
            tags={["Three.js", "R3F"]}
            href="/projects/3d"
            cover="/covers/3d.jpg"
          />
          <ParallaxCard
            title="Automação Supabase"
            subtitle="CMS simples e rápido"
            tags={["Next.js", "Supabase"]}
            href="/projects/web"
            cover="/covers/web.jpg"
          />
        </motion.div>
      </section>

      {/* TECNOLOGIAS */}
      <section className="mx-auto max-w-6xl px-6 py-10" aria-labelledby="tech-title">
        <h2 id="tech-title" className="mb-6 text-2xl font-bold">Tecnologias</h2>
        {/* Mantém o teu TechCloud se já existir */}
        {/* <TechCloud groups={[ ... ]} /> */}
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {[
            { t: "Frontend", items: ["Next.js", "React", "Tailwind", "Framer Motion"] },
            { t: "Backend", items: ["Ruby on Rails", "Node", "Postgres", "Supabase"] },
            { t: "IoT & Data", items: ["ESP32", "MQTT", "Python", "Mapbox"] },
            { t: "Media", items: ["Three.js", "R3F", "After Effects", "DaVinci"] },
          ].map((g) => (
            <div key={g.t} className="rounded-2xl border border-white/10 bg-white/5 p-4">
              <h3 className="text-sm font-semibold opacity-90">{g.t}</h3>
              <div className="mt-3 flex flex-wrap gap-2">
                {g.items.map((i) => (
                  <span key={i} className="rounded-md border border-white/10 bg-white/5 px-2 py-0.5 text-xs opacity-80">
                    {i}
                  </span>
                ))}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* CTA FINAL */}
      <section className="mx-auto max-w-6xl px-6 py-16" aria-labelledby="cta-title">
        <div className="relative overflow-hidden rounded-3xl border border-white/10 bg-gradient-to-br from-white/5 to-white/[0.02] p-8 text-center shadow-[0_20px_60px_-25px_rgba(16,185,129,.25)]">
          <div aria-hidden className="pointer-events-none absolute inset-0 bg-[radial-gradient(60%_60%_at_50%_50%,rgba(16,185,129,.12),transparent_60%)]" />
          <h3 id="cta-title" className="text-2xl font-bold">Tens um projeto em mente?</h3>
          <p className="mt-2 text-slate-300">Vamos transformar em algo funcional, belo e escalável.</p>
          <div className="mt-6 flex justify-center gap-3">
            <Link
              href="/contacto"
              className="rounded-2xl bg-emerald-500 px-5 py-2.5 font-semibold text-slate-900 outline-none transition hover:bg-emerald-400 focus-visible:ring-2 focus-visible:ring-emerald-400/60"
            >
              Falar comigo
            </Link>
            <Link
              href="/cv"
              className="rounded-2xl border border-white/15 bg-white/5 px-5 py-2.5 outline-none transition hover:bg-white/10 focus-visible:ring-2 focus-visible:ring-emerald-400/60"
            >
              Baixar CV
            </Link>
          </div>
        </div>
      </section>
    </main>
  );
}
