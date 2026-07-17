"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { logoutAction } from "@/lib/actions";

const nav = [
  { href: "/painel", label: "Painel" },
  { href: "/contratos", label: "Contratos" },
  { href: "/clientes", label: "Clientes" },
  { href: "/perfil", label: "Perfil MEI" },
];

export function DashboardShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();

  return (
    <div className="min-h-screen lg:grid lg:grid-cols-[260px_1fr]">
      <aside className="border-b border-[rgba(11,58,110,0.1)] bg-[rgba(255,255,255,0.55)] px-5 py-6 backdrop-blur-md lg:border-b-0 lg:border-r">
        <Link href="/painel" className="mb-8 flex flex-col items-start gap-3">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/logo-vf.svg" alt="Vinicius Feitosa" width={160} height={140} />
          <div>
            <p className="vf-display text-xl text-vf-charcoal">Vinicius Feitosa</p>
            <p className="mt-1 text-xs tracking-[0.22em] text-vf-muted uppercase">
              Serviços em TI
            </p>
          </div>
        </Link>

        <nav className="flex flex-wrap gap-2 lg:flex-col lg:gap-1">
          {nav.map((item) => {
            const active =
              pathname === item.href ||
              (item.href !== "/painel" && pathname.startsWith(item.href));
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`px-3 py-2 text-sm font-semibold transition-colors ${
                  active
                    ? "bg-vf-blue text-white"
                    : "text-vf-charcoal hover:bg-[rgba(11,58,110,0.08)]"
                }`}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        <form action={logoutAction} className="mt-8">
          <button type="submit" className="vf-btn vf-btn-ghost w-full text-sm">
            Sair
          </button>
        </form>
      </aside>

      <main className="px-5 py-8 sm:px-8 lg:px-10">{children}</main>
    </div>
  );
}
