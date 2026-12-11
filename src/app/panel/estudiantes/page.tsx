import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { EstudiantesList } from "@/components/EstudiantesList";
import { getSession } from "@/lib/auth/session";

export const metadata: Metadata = {
  title: "Estudiantes · SIENEP UTEC",
};

function canViewEstudiantes(roles: string[]): boolean {
  return roles.some((role) => {
    const normalized = role.replace(/^ROLE_/, "").toUpperCase();
    return normalized === "ADMIN" || normalized === "FUNCIONARIO";
  });
}

async function EstudiantesSection() {
  const session = await getSession();

  if (!session) {
    redirect("/login");
  }

  if (!canViewEstudiantes(session.roles)) {
    redirect("/panel");
  }

  return (
    <div>
      <span className="mb-4 block h-1 w-10 rounded-full bg-utec-cyan" />
      <h1 className="text-3xl font-semibold tracking-tight text-black">
        Estudiantes
      </h1>

      <EstudiantesList />
    </div>
  );
}

function EstudiantesFallback() {
  return (
    <div className="py-12">
      <p className="text-sm text-utec-muted">Cargando estudiantes...</p>
    </div>
  );
}

export default function EstudiantesPage() {
  return (
    <Suspense fallback={<EstudiantesFallback />}>
      <EstudiantesSection />
    </Suspense>
  );
}
