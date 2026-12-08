import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { ChangePasswordSection } from "@/components/ChangePasswordSection";
import { LogoutButton } from "@/components/LogoutButton";
import { UtecFooter } from "@/components/UtecFooter";
import { UtecHeader } from "@/components/UtecHeader";
import { getSession } from "@/lib/auth/session";

export const metadata: Metadata = {
  title: "Panel · SIENEP UTEC",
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

async function PanelSessionView() {
  const session = await getSession();

  if (!session) {
    redirect("/login");
  }

  return (
    <>
      <UtecHeader
        logoHref="/panel"
        rightSlot={
          <div className="flex items-center gap-4">
            <span className="hidden text-sm font-medium text-black sm:inline">
              {session.nombre}
            </span>
            <LogoutButton />
          </div>
        }
      />

      <main className="flex-1 bg-[radial-gradient(circle_at_top,_#e5f6fd_0%,_#ffffff_45%)] px-6 py-12 sm:px-10">
        <div className="mx-auto w-full max-w-4xl">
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
      </main>
    </>
  );
}

function PanelFallback() {
  return (
    <>
      <UtecHeader logoHref="/panel" />
      <main className="flex flex-1 items-center justify-center px-6 py-12">
        <p className="text-sm text-utec-muted">Cargando sesión...</p>
      </main>
    </>
  );
}

export default function PanelPage() {
  return (
    <div className="flex min-h-screen flex-col bg-white">
      <Suspense fallback={<PanelFallback />}>
        <PanelSessionView />
      </Suspense>
      <UtecFooter />
    </div>
  );
}
