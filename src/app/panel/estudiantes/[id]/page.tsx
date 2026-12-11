import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { EstudianteFicha } from "@/components/EstudianteFicha";
import { getSession } from "@/lib/auth/session";

export const metadata: Metadata = {
  title: "Ficha de estudiante · SIENEP UTEC",
};

function isEducationalStaff(roles: string[]): boolean {
  return roles.some((role) => {
    const normalized = role.replace(/^ROLE_/, "").toUpperCase();
    return normalized === "ADMIN" || normalized === "FUNCIONARIO";
  });
}

async function EstudianteDetailSection({
  paramsPromise,
}: {
  paramsPromise: Promise<{ id: string }>;
}) {
  const session = await getSession();

  if (!session) {
    redirect("/login");
  }

  if (!isEducationalStaff(session.roles)) {
    redirect("/panel/mi-ficha");
  }

  const { id } = await paramsPromise;

  return <EstudianteFicha mode="detail" studentId={id} showSensitive={true} />;
}

function EstudianteDetailFallback() {
  return (
    <div className="py-12">
      <p className="text-sm text-utec-muted">Cargando ficha...</p>
    </div>
  );
}

export default function EstudianteDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  return (
    <Suspense fallback={<EstudianteDetailFallback />}>
      <EstudianteDetailSection paramsPromise={params} />
    </Suspense>
  );
}
