"use client";

import { useState } from "react";
import { KeyRound, X } from "lucide-react";

import { getApiErrorMessage } from "@/lib/api/errors";
import { changePassword } from "../services/auth-service";

interface ChangePasswordModalProps {
  onClose: () => void;
}

export function ChangePasswordModal({ onClose }: ChangePasswordModalProps) {
  const [passwordActual, setPasswordActual] = useState("");
  const [passwordNueva, setPasswordNueva] = useState("");
  const [confirmacion, setConfirmacion] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setSuccess(null);

    if (!passwordActual || !passwordNueva || !confirmacion) {
      setError("Completa todos los campos.");
      return;
    }
    if (passwordNueva.length < 8) {
      setError("La nueva contraseña debe tener al menos 8 caracteres.");
      return;
    }
    if (passwordNueva !== confirmacion) {
      setError("La confirmación no coincide con la nueva contraseña.");
      return;
    }
    if (passwordActual === passwordNueva) {
      setError("La nueva contraseña debe ser diferente a la actual.");
      return;
    }

    try {
      setIsSubmitting(true);
      await changePassword({ passwordActual, passwordNueva });
      setSuccess("Contraseña actualizada correctamente.");
      setPasswordActual("");
      setPasswordNueva("");
      setConfirmacion("");
      setTimeout(onClose, 900);
    } catch (err) {
      setError(getApiErrorMessage(err, "No se pudo cambiar la contraseña."));
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <div
      className="fixed inset-0 z-[60] flex items-center justify-center bg-overlay/40 p-4 backdrop-blur-sm"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div className="w-full max-w-md rounded-xl border border-line bg-white shadow-xl">
        <div className="flex items-center justify-between border-b border-line-soft px-5 py-4">
          <div className="flex items-center gap-2">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-surface-container-low text-primary-container">
              <KeyRound size={16} />
            </div>
            <div>
              <h2 className="text-sm font-semibold text-on-surface">Cambiar contraseña</h2>
              <p className="text-xs text-outline">Actualiza tu contraseña de acceso.</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Cerrar"
            className="rounded-lg p-2 text-outline transition hover:bg-surface-container-low hover:text-on-surface"
          >
            <X size={16} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4 px-5 py-5">
          <div>
            <label className="mb-1.5 block text-xs font-medium text-ink-muted">Contraseña actual</label>
            <input
              type="password"
              value={passwordActual}
              onChange={(e) => setPasswordActual(e.target.value)}
              autoComplete="current-password"
              className="h-10 w-full rounded-lg border border-line-strong bg-white px-3 text-sm outline-none transition focus:border-primary-container focus:ring-2 focus:ring-primary-container/10"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-medium text-ink-muted">Nueva contraseña</label>
            <input
              type="password"
              value={passwordNueva}
              onChange={(e) => setPasswordNueva(e.target.value)}
              autoComplete="new-password"
              className="h-10 w-full rounded-lg border border-line-strong bg-white px-3 text-sm outline-none transition focus:border-primary-container focus:ring-2 focus:ring-primary-container/10"
            />
            <p className="mt-1 text-[11px] text-outline">Mínimo 8 caracteres.</p>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-medium text-ink-muted">Confirmar nueva contraseña</label>
            <input
              type="password"
              value={confirmacion}
              onChange={(e) => setConfirmacion(e.target.value)}
              autoComplete="new-password"
              className="h-10 w-full rounded-lg border border-line-strong bg-white px-3 text-sm outline-none transition focus:border-primary-container focus:ring-2 focus:ring-primary-container/10"
            />
          </div>

          {error && (
            <p className="rounded-lg border border-line-error bg-error-container px-3 py-2 text-xs text-error">
              {error}
            </p>
          )}
          {success && (
            <p className="rounded-lg border border-line bg-success-container px-3 py-2 text-xs text-success">
              {success}
            </p>
          )}

          <div className="flex justify-end gap-2 pt-1">
            <button
              type="button"
              onClick={onClose}
              className="h-10 rounded-lg border border-line-strong px-4 text-sm font-medium text-ink-muted transition hover:bg-background"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="h-10 rounded-lg bg-primary-container px-4 text-sm font-medium text-white transition hover:bg-accent-hover disabled:cursor-not-allowed disabled:opacity-50"
            >
              {isSubmitting ? "Guardando..." : "Guardar cambios"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
