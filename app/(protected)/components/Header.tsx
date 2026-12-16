"use client";

import { useState } from "react";
import { CalendarDays, Factory, KeyRound } from "lucide-react";

import type { SessionUser } from "@/features/auth/types/auth";
import { ChangePasswordModal } from "@/features/auth/components/ChangePasswordModal";

interface HeaderProps {
  user: SessionUser | null;
}

const todayFormatter = new Intl.DateTimeFormat("es-PE", {
  weekday: "short",
  day: "2-digit",
  month: "short",
});

function getInitials(username: string): string {
  if (!username) {
    return "?";
  }

  return username.slice(0, 2).toUpperCase();
}

export function Header({ user }: HeaderProps) {
  const [isPasswordModalOpen, setIsPasswordModalOpen] = useState(false);
  const username = user?.username ?? "Usuario";
  const isAdmin = user?.rol === "ADMIN";

  return (
    <>
      <header className="fixed left-64 right-0 top-0 z-40 flex h-16 items-center justify-between border-b border-line/80 bg-surface-container-lowest/95 px-6 backdrop-blur-md">
        {/* Breadcrumb */}
        <div className="flex items-center gap-2">
          <div className="flex h-7 w-7 items-center justify-center rounded-md bg-surface-container-low text-primary">
            <Factory size={18} />
          </div>

          <div className="flex items-center gap-2 text-xs text-ink-muted">
            <span className="font-semibold text-on-surface">Jhoelito</span>
            <span className="text-ink-faint">/</span>
            <span className="font-semibold text-primary">Panel de Control</span>
          </div>
        </div>

        {/* Acciones */}
        <div className="flex items-center gap-3">
          {/* Fecha */}
          <div className="hidden items-center gap-1.5 rounded-lg border border-line/80 bg-neutral-soft px-2 py-1 font-mono text-[11px] font-medium capitalize text-ink-muted xl:flex">
            <CalendarDays size={14} className="text-primary" />
            <span>{todayFormatter.format(new Date())}</span>
          </div>

          <button
            type="button"
            onClick={() => setIsPasswordModalOpen(true)}
            title="Cambiar contraseña"
            className="inline-flex h-9 items-center gap-2 rounded-lg border border-line/80 bg-white px-3 text-xs font-medium text-ink-muted transition hover:bg-background hover:text-on-surface"
          >
            <KeyRound size={15} />
            <span className="hidden sm:inline">Contraseña</span>
          </button>

          {/* Usuario */}
          <div className="flex items-center gap-2 rounded-full border border-line/80 bg-surface-container-low px-2 py-1">
            <div className="flex h-8 w-8 items-center justify-center rounded-full bg-primary-container text-xs font-bold text-white ring-2 ring-primary/20">
              {getInitials(username)}
            </div>

            <div className="hidden flex-col pr-1 leading-none sm:flex">
              <div className="flex items-center gap-1">
                <span className="max-w-32 truncate text-xs font-bold text-on-surface">
                  {username}
                </span>

                <span className="rounded bg-primary px-1.5 py-0.5 font-mono text-[10px] font-bold text-white">
                  {isAdmin ? "ADMIN" : "USER"}
                </span>
              </div>

              <span className="mt-0.5 text-[11px] text-secondary">
                {isAdmin ? "Administrador" : "Operador"}
              </span>
            </div>
          </div>
        </div>
      </header>

      {isPasswordModalOpen && (
        <ChangePasswordModal onClose={() => setIsPasswordModalOpen(false)} />
      )}
    </>
  );
}
