"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const links = [
  { href: "/inicio", label: "Início" },
  { href: "/portfolio", label: "Portfólio" },
  { href: "/cv", label: "CV" },
  { href: "/sobre", label: "Sobre" },
  { href: "/contacto", label: "Contacto" },
];

export default function NavBar() {
  const path = usePathname();
  return (
    <nav className="sticky top-0 z-40 border-b border-white/10 bg-slate-950/80 backdrop-blur-md">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-4">
        <Link href="/" className="font-semibold">
          <span className="rounded-full bg-emerald-500 px-2 py-1 text-slate-900">P</span>{" "}
          Portfólio
        </Link>
        <ul className="hidden gap-6 text-sm text-slate-300 md:flex">
          {links.map((l) => (
            <li key={l.href}>
              <Link
                href={l.href}
                className={path === l.href ? "text-emerald-400" : "hover:text-white"}
              >
                {l.label}
              </Link>
            </li>
          ))}
        </ul>
        <Link
          href="/contacto"
          className="rounded-2xl bg-emerald-500 px-4 py-2 text-sm font-semibold text-slate-900"
        >
          Contactar
        </Link>
      </div>
    </nav>
  );
}
