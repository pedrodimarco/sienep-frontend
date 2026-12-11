import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { ChangePasswordSection } from "@/components/ChangePasswordSection";
import { getSession } from "@/lib/auth/session";

export const metadata: Metadata = {
  title: "Mi cuenta · SIENEP UTEC",
};

const ROLE_LABELS: Record<string, string> = {
  ADMIN: "Administrador",
  FUNCIONARIO: "Funcionario",
  ESTUDIANTE: "Estudiante",
};

function formatRole(role: string): string {
  const normalized = role.replace(/^ROLE_/, "").toUpperCase();
  return ROLE_LABELS[normalized] ?? role;
}

async function PanelAccountView() {
  const session = await getSession();

  if (!session) {
    redirect("/login");
  }

  return (
    <div className="w-full max-w-4xl">
      <span className="mb-4 block h-1 w-10 rounded-full bg-utec-cyan" />
      <h1 className="text-3xl font-semibold tracking-tight text-black">
        Hola, {session.nombre}
      </h1>

      <div className="mt-8 rounded-[20px] border border-utec-border bg-white p-6 shadow-[0_8px_30px_rgba(0,0,0,0.03)] sm:p-8">
        <dl className="grid gap-6 sm:grid-cols-2">
          <div>
            <dt className="text-xs font-medium tracking-[0.08em] text-utec-muted uppercase">
              Correo electrónico
            </dt>
            <dd className="mt-1.5 text-sm font-medium text-black">
              {session.email}
            </dd>
          </div>

          <div>
            <dt className="text-xs font-medium tracking-[0.08em] text-utec-muted uppercase">
              Rol
            </dt>
            <dd className="mt-1.5 flex flex-wrap gap-2">
              {session.roles.length > 0 ? (
                session.roles.map((role) => (
                  <span
                    key={role}
                    className="inline-flex items-center rounded-full bg-utec-cyan-soft px-3.5 py-1 text-xs font-medium text-black"
                  >
                    {formatRole(role)}
                  </span>
                ))
              ) : (
                <span className="text-sm text-utec-muted">Sin rol asignado</span>
              )}
            </dd>
          </div>
        </dl>
      </div>

      <ChangePasswordSection />
    </div>
  );
}

function PanelAccountFallback() {
  return (
    <div className="py-12">
      <p className="text-sm text-utec-muted">Cargando sesión...</p>
    </div>
  );
}

export default function PanelPage() {
  return (
    <Suspense fallback={<PanelAccountFallback />}>
      <PanelAccountView />
    </Suspense>
  );
}
