"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Bell, CalendarClock, CircleDollarSign, Home, User } from "lucide-react";
import { ReactNode } from "react";

type MobileShellProps = {
  title: string;
  subtitle: string;
  children: ReactNode;
};

const navItems = [
  { href: "/", label: "Home", icon: Home },
  { href: "/transacoes", label: "Transacoes", icon: CircleDollarSign },
  { href: "/dividas", label: "Dividas", icon: Bell },
  { href: "/planejamento", label: "Planejamento", icon: CalendarClock },
  { href: "/perfil", label: "Perfil", icon: User },
];

export function MobileShell({ title, subtitle, children }: MobileShellProps) {
  const pathname = usePathname();

  return (
    <div className="mx-auto min-h-screen w-full max-w-[430px] bg-[radial-gradient(circle_at_12%_6%,rgba(22,242,117,0.17),transparent_44%),radial-gradient(circle_at_94%_30%,rgba(242,65,113,0.13),transparent_42%),linear-gradient(155deg,#13261B,#102319_48%,#1a2b3b_100%)] px-4 pb-24 pt-6 text-[#ecf6ff]">
      <header className="mb-6 flex items-center justify-between">
        <div>
          <p className="text-xs uppercase tracking-[0.2em] text-[#8ab08e]">Stitch Finance</p>
          <h1 className="text-3xl font-bold tracking-tight">{title}</h1>
          <p className="mt-1 text-sm text-[#8ea9c4]">{subtitle}</p>
        </div>
        <div className="relative flex h-12 w-12 items-center justify-center rounded-2xl border border-[#2b4566] bg-[#1b2a41]">
          <Bell className="h-5 w-5 text-[#d6e8ff]" />
          <span className="absolute right-2 top-2 h-2.5 w-2.5 rounded-full bg-[#16F275]" />
        </div>
      </header>

      {children}

      <nav className="fixed bottom-4 left-1/2 z-40 w-[calc(100%-2rem)] max-w-[398px] -translate-x-1/2 rounded-3xl border border-[#2c455f] bg-[rgba(16,32,45,0.92)] p-2 backdrop-blur-lg">
        <ul className="grid grid-cols-5 gap-1">
          {navItems.map(({ href, label, icon: Icon }) => {
            const active = pathname === href;
            return (
              <li key={href}>
                <Link
                  href={href}
                  className={`flex flex-col items-center justify-center rounded-2xl px-2 py-2 text-[11px] font-semibold transition ${
                    active
                      ? "bg-[#16F275] text-[#13261B]"
                      : "text-[#90a7bf] hover:bg-[#223a4f] hover:text-[#d5e8ff]"
                  }`}
                >
                  <Icon className="mb-1 h-4 w-4" />
                  {label}
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>
    </div>
  );
}
