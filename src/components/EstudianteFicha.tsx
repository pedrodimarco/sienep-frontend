"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { formatCedula, formatDate } from "@/lib/formatters";

interface EstudianteDetail {
  id: number;
  nombre: string;
  apellido: string;
  cedula: string;
  email: string;
  fechaNacimiento?: string | null;
  sede?: string | null;
  departamento?: string | null;
  direccion?: string | null;
  sistemaSalud?: string | null;
  motivoDerivacion?: string | null;
  observaciones?: string | null;
  observacionesConfidenciales?: string | null;
}

interface ErrorPayload {
  message?: string;
}

interface EstudianteFichaProps {
  mode: "detail" | "self";
  studentId?: string;
  showSensitive: boolean;
}

function displayText(value?: string | null): string {
  const trimmed = value?.trim();
  return trimmed && trimmed.length > 0 ? trimmed : "—";
}

function DataItem({
  label,
  value,
  fullWidth = false,
  tabular = false,
}: {
  label: string;
  value: string;
  fullWidth?: boolean;
  tabular?: boolean;
}) {
  return (
    <div className={fullWidth ? "sm:col-span-2" : undefined}>
      <dt className="text-xs font-medium tracking-[0.08em] text-utec-muted uppercase">
        {label}
      </dt>
      <dd
        className={`mt-1.5 text-sm font-medium whitespace-pre-line text-black ${
          tabular ? "tabular-nums" : ""
        }`}
      >
        {value}
      </dd>
    </div>
  );
}

export function EstudianteFicha({
  mode,
  studentId,
  showSensitive,
}: EstudianteFichaProps) {
  const [estudiante, setEstudiante] = useState<EstudianteDetail | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [reloadCount, setReloadCount] = useState(0);

  useEffect(() => {
    const controller = new AbortController();

    async function loadFicha() {
      const url =
        mode === "detail"
          ? `/api/estudiantes/${encodeURIComponent(studentId ?? "")}`
          : "/api/estudiantes";

      try {
        const response = await fetch(url, { signal: controller.signal });

        if (response.status === 401) {
          window.location.replace("/login?notice=session-expired");
          return;
        }

        if (response.status === 404) {
          setEstudiante(null);
          setNotFound(true);
          setErrorMessage(null);
          setIsLoading(false);
          return;
        }

        if (!response.ok) {
          let errorData: ErrorPayload | null = null;
          try {
            errorData = (await response.json()) as ErrorPayload;
          } catch {
            errorData = null;
          }
          setEstudiante(null);
          setNotFound(false);
          setErrorMessage(
            errorData?.message ?? "No se pudo cargar la ficha del estudiante.",
          );
          setIsLoading(false);
          return;
        }

        if (mode === "self") {
          const list = (await response.json()) as EstudianteDetail[];
          const ownRecord = Array.isArray(list) ? list[0] ?? null : null;
          setEstudiante(ownRecord);
          setNotFound(!ownRecord);
          setErrorMessage(null);
          setIsLoading(false);
          return;
        }

        const data = (await response.json()) as EstudianteDetail;
        setEstudiante(data);
        setNotFound(false);
        setErrorMessage(null);
        setIsLoading(false);
      } catch (error) {
        if (error instanceof DOMException && error.name === "AbortError") {
          return;
        }
        setEstudiante(null);
        setNotFound(false);
        setErrorMessage(
          "No se pudo conectar con el servidor. Intentá nuevamente.",
        );
        setIsLoading(false);
      }
    }

    void loadFicha();

    return () => {
      controller.abort();
    };
  }, [mode, studentId, reloadCount]);

  function handleRetry() {
    setIsLoading(true);
    setNotFound(false);
    setErrorMessage(null);
    setReloadCount((count) => count + 1);
  }

  return (
    <div className="w-full max-w-4xl">
      {mode === "detail" ? (
        <div className="mb-5">
          <Link
            href="/panel/estudiantes"
            className="text-sm text-utec-muted transition-colors hover:text-black"
          >
            ← Volver a estudiantes
          </Link>
        </div>
      ) : null}

      <span className="mb-4 block h-1 w-10 rounded-full bg-utec-cyan" />
      <h1 className="text-3xl font-semibold tracking-tight text-black">
        {mode === "self"
          ? "Mi ficha"
          : estudiante
            ? `${estudiante.nombre} ${estudiante.apellido}`
            : "Ficha de estudiante"}
      </h1>

      {isLoading ? (
        <div className="mt-8 rounded-[20px] border border-utec-border bg-white px-6 py-12 text-center text-sm text-utec-muted shadow-[0_8px_30px_rgba(0,0,0,0.03)]">
          Cargando ficha...
        </div>
      ) : errorMessage ? (
        <div
          role="alert"
          className="mt-8 flex flex-col items-start justify-between gap-3 rounded-[20px] border border-red-200 bg-red-50 px-6 py-5 text-sm text-red-700 sm:flex-row sm:items-center"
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
      ) : notFound || !estudiante ? (
        <div className="mt-8 rounded-[20px] border border-utec-border bg-white px-6 py-12 text-center text-sm text-utec-muted shadow-[0_8px_30px_rgba(0,0,0,0.03)]">
          {mode === "self"
            ? "No se encontró una ficha de estudiante asociada a tu cuenta."
            : "No se encontró el estudiante solicitado."}
        </div>
      ) : (
        <div className="mt-8 space-y-6">
          <section
            aria-labelledby="datos-generales-title"
            className="rounded-[20px] border border-utec-border bg-white p-6 shadow-[0_8px_30px_rgba(0,0,0,0.03)] sm:p-8"
          >
            <h2
              id="datos-generales-title"
              className="text-base font-semibold text-black"
            >
              Datos generales
            </h2>

            <dl className="mt-6 grid gap-6 sm:grid-cols-2">
              <DataItem
                label="Nombre completo"
                value={`${estudiante.nombre} ${estudiante.apellido}`}
              />
              <DataItem
                label="Cédula"
                value={formatCedula(estudiante.cedula)}
                tabular
              />
              <DataItem label="Correo electrónico" value={estudiante.email} />
              <DataItem
                label="Fecha de nacimiento"
                value={formatDate(estudiante.fechaNacimiento)}
                tabular
              />
              <DataItem label="Sede" value={displayText(estudiante.sede)} />
              <DataItem
                label="Departamento"
                value={displayText(estudiante.departamento)}
              />
            </dl>
          </section>

          {showSensitive ? (
            <section
              aria-labelledby="datos-sensibles-title"
              className="rounded-[20px] border border-utec-border bg-white p-6 shadow-[0_8px_30px_rgba(0,0,0,0.03)] sm:p-8"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2
                  id="datos-sensibles-title"
                  className="text-base font-semibold text-black"
                >
                  Seguimiento y datos confidenciales
                </h2>
                <span className="inline-flex items-center rounded-full bg-utec-cyan-soft px-3 py-1 text-xs font-medium text-black">
                  Solo equipo educativo
                </span>
              </div>

              <dl className="mt-6 grid gap-6 sm:grid-cols-2">
                <DataItem
                  label="Dirección"
                  value={displayText(estudiante.direccion)}
                />
                <DataItem
                  label="Sistema de salud"
                  value={displayText(estudiante.sistemaSalud)}
                />
                <DataItem
                  label="Motivo de derivación"
                  value={displayText(estudiante.motivoDerivacion)}
                  fullWidth
                />
                <DataItem
                  label="Observaciones"
                  value={displayText(estudiante.observaciones)}
                  fullWidth
                />
                <DataItem
                  label="Observaciones confidenciales"
                  value={displayText(estudiante.observacionesConfidenciales)}
                  fullWidth
                />
              </dl>
            </section>
          ) : null}
        </div>
      )}
    </div>
  );
}
