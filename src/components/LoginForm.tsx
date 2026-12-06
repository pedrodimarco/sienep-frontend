"use client";

import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";

interface FieldErrorItem {
  field: string;
  message: string;
}

interface LoginApiError {
  message?: string;
  fieldErrors?: FieldErrorItem[];
}

export function LoginForm() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setErrorMessage(null);
    setFieldErrors({});

    const trimmedEmail = email.trim();
    const localErrors: Record<string, string> = {};

    if (!trimmedEmail) {
      localErrors.email = "El correo electrónico es obligatorio.";
    }
    if (!password) {
      localErrors.password = "La contraseña es obligatoria.";
    }

    if (Object.keys(localErrors).length > 0) {
      setFieldErrors(localErrors);
      return;
    }

    setIsSubmitting(true);

    try {
      const response = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: trimmedEmail, password }),
      });

      if (!response.ok) {
        let data: LoginApiError | null = null;
        try {
          data = (await response.json()) as LoginApiError;
        } catch {
          data = null;
        }

        if (data?.fieldErrors && data.fieldErrors.length > 0) {
          const nextFieldErrors: Record<string, string> = {};
          for (const item of data.fieldErrors) {
            if (!nextFieldErrors[item.field]) {
              nextFieldErrors[item.field] = item.message;
            }
          }
          setFieldErrors(nextFieldErrors);
        } else {
          setErrorMessage(data?.message ?? "No se pudo iniciar sesión.");
        }
        return;
      }

      router.push("/panel");
      router.refresh();
    } catch {
      setErrorMessage("No se pudo conectar con el servidor. Intentá nuevamente.");
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-5">
      {errorMessage ? (
        <div
          role="alert"
          className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
        >
          {errorMessage}
        </div>
      ) : null}

      <div className="space-y-1.5">
        <label
          htmlFor="email"
          className="block text-sm font-medium text-black"
        >
          Correo electrónico
        </label>
        <input
          id="email"
          name="email"
          type="email"
          autoComplete="email"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="nombre@utec.edu.uy"
          aria-invalid={Boolean(fieldErrors.email)}
          className="w-full rounded-xl border border-utec-border bg-white px-4 py-3 text-sm text-black placeholder:text-neutral-400 transition-colors focus:border-utec-cyan focus:outline-none focus:ring-2 focus:ring-utec-cyan/25"
        />
        {fieldErrors.email ? (
          <p className="text-xs text-red-600">{fieldErrors.email}</p>
        ) : null}
      </div>

      <div className="space-y-1.5">
        <label
          htmlFor="password"
          className="block text-sm font-medium text-black"
        >
          Contraseña
        </label>
        <div className="relative">
          <input
            id="password"
            name="password"
            type={showPassword ? "text" : "password"}
            autoComplete="current-password"
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="••••••••"
            aria-invalid={Boolean(fieldErrors.password)}
            className="w-full rounded-xl border border-utec-border bg-white py-3 pr-12 pl-4 text-sm text-black placeholder:text-neutral-400 transition-colors focus:border-utec-cyan focus:outline-none focus:ring-2 focus:ring-utec-cyan/25"
          />
          <button
            type="button"
            onClick={() => setShowPassword((prev) => !prev)}
            aria-label={showPassword ? "Ocultar contraseña" : "Mostrar contraseña"}
            className="absolute inset-y-0 right-0 flex items-center px-3.5 text-utec-muted transition-colors hover:text-black focus-visible:outline-2 focus-visible:outline-utec-cyan"
          >
            {showPassword ? (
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
        {fieldErrors.password ? (
          <p className="text-xs text-red-600">{fieldErrors.password}</p>
        ) : null}
      </div>

      <button
        type="submit"
        disabled={isSubmitting}
        className="mt-2 inline-flex w-full cursor-pointer items-center justify-center rounded-full bg-utec-cyan px-8 py-3 text-sm font-medium tracking-[0.08em] text-black uppercase transition-colors hover:bg-utec-cyan-hover hover:text-white focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-utec-cyan disabled:cursor-not-allowed disabled:opacity-60"
      >
        {isSubmitting ? "Ingresando..." : "Ingresar"}
      </button>
    </form>
  );
}
