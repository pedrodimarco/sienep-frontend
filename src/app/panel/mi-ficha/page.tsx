import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { EstudianteFicha } from "@/components/EstudianteFicha";
import { getSession } from "@/lib/auth/session";

export const metadata: Metadata = {
  title: "Mi ficha · SIENEP UTEC",
};

function isEstudiante(roles: string[]): boolean {
  return roles.some(
    (role) => role.replace(/^ROLE_/, "").toUpperCase() === "ESTUDIANTE",
  );
}

async function MiFichaSection() {
  const session = await getSession();

  if (!session) {
    redirect("/login");
  }

  if (!isEstudiante(session.roles)) {
    redirect("/panel/estudiantes");
  }

  return <EstudianteFicha mode="self" showSensitive={false} />;
}

function MiFichaFallback() {
  return (
    <div className="py-12">
      <p className="text-sm text-utec-muted">Cargando ficha...</p>
    </div>
  );
}

export default function MiFichaPage() {
  return (
    <Suspense fallback={<MiFichaFallback />}>
      <MiFichaSection />
    </Suspense>
  );
}
