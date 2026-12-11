"use client";

import Link from "next/link";
import { useEffect, useState, type FormEvent } from "react";
import { formatCedula } from "@/lib/formatters";

interface EstudianteItem {
  id: number;
  nombre: string;
  apellido: string;
  cedula: string;
  email: string;
  sede?: string | null;
}

interface ErrorPayload {
  message?: string;
}

export function EstudiantesList() {
  const [searchInput, setSearchInput] = useState("");
  const [activeQuery, setActiveQuery] = useState("");
  const [reloadCount, setReloadCount] = useState(0);
  const [estudiantes, setEstudiantes] = useState<EstudianteItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  useEffect(() => {
    const controller = new AbortController();

    async function loadEstudiantes() {
      const url =
        activeQuery.length > 0
          ? `/api/estudiantes?q=${encodeURIComponent(activeQuery)}`
          : "/api/estudiantes";

      try {
        const response = await fetch(url, { signal: controller.signal });

        if (response.status === 401) {
          window.location.replace("/login?notice=session-expired");
          return;
        }

        if (!response.ok) {
          let errorData: ErrorPayload | null = null;
          try {
            errorData = (await response.json()) as ErrorPayload;
          } catch {
            errorData = null;
          }
          setErrorMessage(
            errorData?.message ?? "No se pudo obtener el listado de estudiantes.",
          );
          setIsLoading(false);
          return;
        }

        const data = (await response.json()) as EstudianteItem[];
        setEstudiantes(Array.isArray(data) ? data : []);
        setErrorMessage(null);
        setIsLoading(false);
      } catch (error) {
        if (error instanceof DOMException && error.name === "AbortError") {
          return;
        }
        setErrorMessage(
          "No se pudo conectar con el servidor. Intentá nuevamente.",
        );
        setIsLoading(false);
      }
    }

    void loadEstudiantes();

    return () => {
      controller.abort();
    };
  }, [activeQuery, reloadCount]);

  function handleSearchSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const trimmed = searchInput.trim();
    setIsLoading(true);
    setErrorMessage(null);
    if (trimmed === activeQuery) {
      setReloadCount((count) => count + 1);
      return;
    }
    setActiveQuery(trimmed);
  }

  function handleClear() {
    setSearchInput("");
    if (activeQuery !== "") {
      setIsLoading(true);
      setErrorMessage(null);
      setActiveQuery("");
    }
  }

  function handleRetry() {
    setIsLoading(true);
    setErrorMessage(null);
    setReloadCount((count) => count + 1);
  }

  const totalLabel =
    estudiantes.length === 1
      ? "1 estudiante"
      : `${estudiantes.length} estudiantes`;

  return (
    <div className="mt-8 space-y-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <form
          onSubmit={handleSearchSubmit}
          role="search"
          aria-label="Buscar estudiantes"
          className="flex w-full max-w-xl flex-col gap-2.5 sm:flex-row sm:items-center"
        >
          <div className="relative flex-1">
            <svg
              aria-hidden="true"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.75"
              className="pointer-events-none absolute top-1/2 left-4 h-4 w-4 -translate-y-1/2 text-utec-muted"
            >
              <circle cx="11" cy="11" r="7" />
              <path strokeLinecap="round" d="M20 20l-3.5-3.5" />
            </svg>
            <input
              type="search"
              name="q"
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              placeholder="Buscar por nombre, apellido o cédula"
              aria-label="Buscar por nombre, apellido o cédula"
              className="w-full rounded-full border border-utec-border bg-white py-2.5 pr-4 pl-10 text-sm text-black placeholder:text-neutral-400 transition-colors focus:border-utec-cyan focus:outline-none focus:ring-2 focus:ring-utec-cyan/25"
            />
          </div>

          <div className="flex items-center gap-2">
            <button
              type="submit"
              disabled={isLoading}
              className="inline-flex cursor-pointer items-center justify-center rounded-full bg-utec-cyan px-6 py-2.5 text-xs font-medium tracking-[0.08em] text-black uppercase transition-colors hover:bg-utec-cyan-hover hover:text-white focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-utec-cyan disabled:cursor-not-allowed disabled:opacity-60"
            >
              Buscar
            </button>

            {activeQuery.length > 0 || searchInput.length > 0 ? (
              <button
                type="button"
                onClick={handleClear}
                disabled={isLoading}
                className="inline-flex cursor-pointer items-center justify-center rounded-full border border-utec-border bg-white px-5 py-2.5 text-xs font-medium tracking-[0.08em] text-utec-muted uppercase transition-colors hover:border-black hover:text-black focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-utec-cyan disabled:cursor-not-allowed disabled:opacity-60"
              >
                Limpiar
              </button>
            ) : null}
          </div>
        </form>

        {!isLoading && !errorMessage ? (
          <p className="text-xs font-medium text-utec-muted">{totalLabel}</p>
        ) : null}
      </div>

      {errorMessage ? (
        <div
          role="alert"
          className="flex flex-col items-start justify-between gap-3 rounded-[20px] border border-red-200 bg-red-50 px-6 py-5 text-sm text-red-700 sm:flex-row sm:items-center"
        >
          <span>{errorMessage}</span>
          <button
            type="button"
            onClick={handleRetry}
            className="cursor-pointer rounded-full border border-red-300 bg-white px-4 py-1.5 text-xs font-medium tracking-[0.06em] text-red-700 uppercase transition-colors hover:bg-red-100"
          >
            Reintentar
          </button>
        </div>
      ) : (
        <div className="overflow-hidden rounded-[20px] border border-utec-border bg-white shadow-[0_8px_30px_rgba(0,0,0,0.03)]">
          {isLoading ? (
            <div className="px-6 py-12 text-center text-sm text-utec-muted">
              Cargando estudiantes...
            </div>
          ) : estudiantes.length === 0 ? (
            <div className="px-6 py-12 text-center text-sm text-utec-muted">
              {activeQuery.length > 0
                ? `No se encontraron estudiantes para "${activeQuery}".`
                : "No hay estudiantes activos registrados."}
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[640px] border-collapse text-left text-sm">
                <thead>
                  <tr className="border-b border-utec-border bg-utec-surface text-xs font-medium tracking-[0.06em] text-utec-muted uppercase">
                    <th scope="col" className="px-6 py-3.5">
                      Estudiante
                    </th>
                    <th scope="col" className="px-6 py-3.5">
                      Cédula
                    </th>
                    <th scope="col" className="px-6 py-3.5">
                      Correo electrónico
                    </th>
                    <th scope="col" className="px-6 py-3.5">
                      Sede
                    </th>
                    <th scope="col" className="px-6 py-3.5 text-right">
                      Ficha
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-utec-border">
                  {estudiantes.map((estudiante) => (
                    <tr
                      key={estudiante.id}
                      className="transition-colors hover:bg-utec-cyan-soft/35"
                    >
                      <td className="px-6 py-4 font-medium text-black">
                        <Link
                          href={`/panel/estudiantes/${estudiante.id}`}
                          className="transition-colors hover:text-utec-cyan-hover"
                        >
                          {estudiante.nombre} {estudiante.apellido}
                        </Link>
                      </td>
                      <td className="px-6 py-4 tabular-nums text-utec-muted">
                        {formatCedula(estudiante.cedula)}
                      </td>
                      <td className="px-6 py-4 text-utec-muted">
                        {estudiante.email}
                      </td>
                      <td className="px-6 py-4 text-utec-muted">
                        {estudiante.sede?.trim() || "—"}
                      </td>
                      <td className="px-6 py-4 text-right">
                        <Link
                          href={`/panel/estudiantes/${estudiante.id}`}
                          className="text-xs font-medium tracking-[0.06em] text-utec-cyan-hover uppercase transition-colors hover:text-black"
                        >
                          Ver ficha
                        </Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
