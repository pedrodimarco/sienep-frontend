import Link from "next/link";
import { Suspense } from "react";
import { UtecFooter } from "@/components/UtecFooter";
import { UtecHeader } from "@/components/UtecHeader";
import { getSession } from "@/lib/auth/session";

function PrimaryActionLink({ href, label }: { href: string; label: string }) {
  return (
    <Link
      href={href}
      className="inline-flex items-center justify-center rounded-full bg-utec-cyan px-10 py-3 text-sm font-medium tracking-[0.08em] text-black uppercase transition-colors hover:bg-utec-cyan-hover hover:text-white focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-utec-cyan"
    >
      {label}
    </Link>
  );
}

async function WelcomeAction() {
  const session = await getSession();
  if (session) {
    return <PrimaryActionLink href="/panel" label="Ir al panel" />;
  }
  return <PrimaryActionLink href="/login" label="Ingresar" />;
}

export default function HomePage() {
  return (
    <div className="flex min-h-screen flex-col bg-white">
      <UtecHeader />

      <main className="relative flex flex-1 items-center justify-center overflow-hidden bg-[radial-gradient(circle_at_top,_#e5f6fd_0%,_#ffffff_62%)] px-6 py-16">
        <section className="mx-auto flex w-full max-w-2xl flex-col items-center text-center">
          <span className="mb-5 h-1 w-12 rounded-full bg-utec-cyan" />

          <h1 className="text-4xl font-semibold tracking-tight text-black sm:text-5xl">
            SIENEP
          </h1>

          <p className="mt-4 max-w-xl text-base font-normal leading-relaxed text-utec-muted sm:text-lg">
            Seguimiento Integral de Estudiantes con Necesidades Educativas
            Personalizadas
          </p>

          <div className="mt-10">
            <Suspense
              fallback={<PrimaryActionLink href="/login" label="Ingresar" />}
            >
              <WelcomeAction />
            </Suspense>
          </div>
        </section>
      </main>

      <UtecFooter />
    </div>
  );
}
