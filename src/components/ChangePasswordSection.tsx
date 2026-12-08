"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import {
  validatePasswordChange,
  type PasswordFieldErrors,
} from "@/lib/auth/passwordValidation";

interface FieldErrorItem {
  field: string;
  message: string;
}

interface ChangePasswordApiError {
  message?: string;
  fieldErrors?: FieldErrorItem[];
}

interface PasswordFieldProps {
  id: string;
  name: string;
  label: string;
  autoComplete: "current-password" | "new-password";
  value: string;
  onChange: (value: string) => void;
  show: boolean;
  onToggleShow: () => void;
  error?: string;
  hint?: string;
  disabled?: boolean;
}

function PasswordField({
  id,
  name,
  label,
  autoComplete,
  value,
  onChange,
  show,
  onToggleShow,
  error,
  hint,
  disabled,
}: PasswordFieldProps) {
  const errorId = `${id}-error`;
  const hintId = `${id}-hint`;
  const describedBy =
    [hint ? hintId : null, error ? errorId : null].filter(Boolean).join(" ") ||
    undefined;

  return (
    <div className="space-y-1.5">
      <label htmlFor={id} className="block text-sm font-medium text-black">
        {label}
      </label>
      <div className="relative">
        <input
          id={id}
          name={name}
          type={show ? "text" : "password"}
          autoComplete={autoComplete}
          required
          disabled={disabled}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder="••••••••"
          aria-invalid={Boolean(error)}
          aria-describedby={describedBy}
          className="w-full rounded-xl border border-utec-border bg-white py-3 pr-12 pl-4 text-sm text-black placeholder:text-neutral-400 transition-colors focus:border-utec-cyan focus:outline-none focus:ring-2 focus:ring-utec-cyan/25 disabled:bg-utec-surface disabled:opacity-70"
        />
        <button
          type="button"
          disabled={disabled}
          onClick={onToggleShow}
          aria-label={
            show
              ? `Ocultar ${label.toLowerCase()}`
              : `Mostrar ${label.toLowerCase()}`
          }
          className="absolute inset-y-0 right-0 flex items-center px-3.5 text-utec-muted transition-colors hover:text-black focus-visible:outline-2 focus-visible:outline-utec-cyan disabled:opacity-50"
        >
          {show ? (
            <svg
              aria-hidden="true"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.75"
              className="h-4 w-4"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M3 3l18 18M10.58 10.58A2 2 0 0013.42 13.42M9.88 5.09A10.94 10.94 0 0112 4.91c5.05 0 9.27 3.11 10.5 7.09a10.67 10.67 0 01-2.56 4.19M6.61 6.61A10.89 10.89 0 001.5 12c1.23 3.98 5.45 7.09 10.5 7.09 1.61 0 3.14-.35 4.5-.97"
              />
            </svg>
          ) : (
            <svg
              aria-hidden="true"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.75"
              className="h-4 w-4"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M1.5 12C2.73 8.02 6.95 4.91 12 4.91S21.27 8.02 22.5 12c-1.23 3.98-5.45 7.09-10.5 7.09S2.73 15.98 1.5 12z"
              />
              <circle cx="12" cy="12" r="3" />
            </svg>
          )}
        </button>
      </div>
      {hint ? (
        <p id={hintId} className="text-xs text-utec-muted">
          {hint}
        </p>
      ) : null}
      {error ? (
        <p id={errorId} className="text-xs text-red-600">
          {error}
        </p>
      ) : null}
    </div>
  );
}

export function ChangePasswordSection() {
  const [isOpen, setIsOpen] = useState(false);
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showCurrent, setShowCurrent] = useState(false);
  const [showNew, setShowNew] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<PasswordFieldErrors>({});

  const submittingRef = useRef(false);

  function resetForm() {
    setCurrentPassword("");
    setNewPassword("");
    setConfirmPassword("");
    setShowCurrent(false);
    setShowNew(false);
    setShowConfirm(false);
    setErrorMessage(null);
    setFieldErrors({});
  }

  useEffect(() => {
    return () => {
      submittingRef.current = false;
    };
  }, []);

  function handleCancel() {
    if (submittingRef.current) {
      return;
    }
    resetForm();
    setIsOpen(false);
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (submittingRef.current) {
      return;
    }

    setErrorMessage(null);
    setFieldErrors({});

    const localErrors = validatePasswordChange({
      currentPassword,
      newPassword,
      confirmPassword,
    });

    if (Object.keys(localErrors).length > 0) {
      setFieldErrors(localErrors);
      return;
    }

    submittingRef.current = true;
    setIsSubmitting(true);

    try {
      const response = await fetch("/api/auth/password", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ currentPassword, newPassword }),
      });

      if (response.status === 204) {
        resetForm();
        setIsOpen(false);
        // Navegación completa para purgar cualquier caché de rutas/componentes privados en cliente.
        window.location.replace("/login?notice=password-updated");
        return;
      }

      if (response.status === 401) {
        resetForm();
        setIsOpen(false);
        window.location.replace("/login?notice=session-expired");
        return;
      }

      let data: ChangePasswordApiError | null = null;
      try {
        data = (await response.json()) as ChangePasswordApiError;
      } catch {
        data = null;
      }

      if (response.status === 400) {
        const nextFieldErrors: PasswordFieldErrors = {};
        let hasUnmappedFieldError = false;

        if (Array.isArray(data?.fieldErrors)) {
          for (const item of data.fieldErrors) {
            if (
              item.field === "currentPassword" &&
              !nextFieldErrors.currentPassword
            ) {
              nextFieldErrors.currentPassword = item.message;
            } else if (
              item.field === "newPassword" &&
              !nextFieldErrors.newPassword
            ) {
              nextFieldErrors.newPassword = item.message;
            } else {
              hasUnmappedFieldError = true;
            }
          }
        }

        const hasMappedFieldErrors = Object.keys(nextFieldErrors).length > 0;
        if (hasMappedFieldErrors) {
          setFieldErrors(nextFieldErrors);
        }
        if (!hasMappedFieldErrors || hasUnmappedFieldError) {
          setErrorMessage(
            data?.message ?? "Los datos ingresados no son válidos.",
          );
        }
        return;
      }

      setErrorMessage(
        data?.message ??
          "Ocurrió un error al procesar el cambio de contraseña. No podemos confirmar si se aplicó; intentá nuevamente.",
      );
    } catch {
      setErrorMessage(
        "No se pudo conectar con el servidor. No podemos confirmar si el cambio se aplicó; intentá nuevamente.",
      );
    } finally {
      submittingRef.current = false;
      setIsSubmitting(false);
    }
  }

  return (
    <section
      aria-labelledby="security-section-title"
      className="mt-6 rounded-[20px] border border-utec-border bg-white p-6 shadow-[0_8px_30px_rgba(0,0,0,0.03)] sm:p-8"
    >
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2
            id="security-section-title"
            className="text-base font-semibold text-black"
          >
            Cambiar contraseña
          </h2>
        </div>

        {!isOpen ? (
          <button
            type="button"
            onClick={() => setIsOpen(true)}
            className="inline-flex cursor-pointer items-center justify-center rounded-full bg-utec-cyan px-6 py-2.5 text-xs font-medium tracking-[0.08em] text-black uppercase transition-colors hover:bg-utec-cyan-hover hover:text-white focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-utec-cyan"
          >
            Cambiar contraseña
          </button>
        ) : null}
      </div>

      {isOpen ? (
        <form
          onSubmit={handleSubmit}
          noValidate
          className="mt-6 max-w-md space-y-5 border-t border-utec-border pt-6"
        >
          {errorMessage ? (
            <div
              role="alert"
              className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
            >
              {errorMessage}
            </div>
          ) : null}

          <PasswordField
            id="current-password"
            name="currentPassword"
            label="Contraseña actual"
            autoComplete="current-password"
            value={currentPassword}
            onChange={setCurrentPassword}
            show={showCurrent}
            onToggleShow={() => setShowCurrent((prev) => !prev)}
            error={fieldErrors.currentPassword}
            disabled={isSubmitting}
          />

          <PasswordField
            id="new-password"
            name="newPassword"
            label="Nueva contraseña"
            autoComplete="new-password"
            value={newPassword}
            onChange={setNewPassword}
            show={showNew}
            onToggleShow={() => setShowNew((prev) => !prev)}
            error={fieldErrors.newPassword}
            hint="Entre 8 y 20 caracteres."
            disabled={isSubmitting}
          />

          <PasswordField
            id="confirm-password"
            name="confirmPassword"
            label="Confirmar nueva contraseña"
            autoComplete="new-password"
            value={confirmPassword}
            onChange={setConfirmPassword}
            show={showConfirm}
            onToggleShow={() => setShowConfirm((prev) => !prev)}
            error={fieldErrors.confirmPassword}
            disabled={isSubmitting}
          />

          <div className="flex flex-wrap items-center gap-3 pt-1">
            <button
              type="submit"
              disabled={isSubmitting}
              className="inline-flex cursor-pointer items-center justify-center rounded-full bg-utec-cyan px-7 py-2.5 text-xs font-medium tracking-[0.08em] text-black uppercase transition-colors hover:bg-utec-cyan-hover hover:text-white focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-utec-cyan disabled:cursor-not-allowed disabled:opacity-60"
            >
              {isSubmitting ? "Actualizando..." : "Actualizar contraseña"}
            </button>

            <button
              type="button"
              onClick={handleCancel}
              disabled={isSubmitting}
              className="inline-flex cursor-pointer items-center justify-center rounded-full border border-utec-border bg-white px-6 py-2.5 text-xs font-medium tracking-[0.08em] text-utec-muted uppercase transition-colors hover:border-black hover:text-black focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-utec-cyan disabled:cursor-not-allowed disabled:opacity-60"
            >
              Cancelar
            </button>
          </div>
        </form>
      ) : null}
    </section>
  );
}
