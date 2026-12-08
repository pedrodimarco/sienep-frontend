import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { LoginForm } from "@/components/LoginForm";
import { LoginNotice } from "@/components/LoginNotice";
import { UtecFooter } from "@/components/UtecFooter";
import { UtecHeader } from "@/components/UtecHeader";

export const metadata: Metadata = {
  title: "Iniciar sesión · SIENEP UTEC",
};

export default function LoginPage() {
  return (
    <div className="flex min-h-screen flex-col bg-white">
      <UtecHeader />

      <main className="flex flex-1 items-center justify-center bg-[radial-gradient(circle_at_top,_#e5f6fd_0%,_#ffffff_58%)] px-6 py-12">
        <div className="w-full max-w-[420px]">
          <div className="rounded-[20px] border border-utec-border bg-white p-8 shadow-[0_10px_35px_rgba(0,0,0,0.04)] sm:p-10">
            <div className="mb-7">
              <span className="mb-4 block h-1 w-10 rounded-full bg-utec-cyan" />
              <h1 className="text-2xl font-semibold tracking-tight text-black">
                Iniciar sesión
              </h1>
            </div>

            <Suspense fallback={null}>
              <LoginNotice />
            </Suspense>

            <LoginForm />
          </div>

          <div className="mt-6 text-center">
            <Link
              href="/"
              className="text-sm text-utec-muted transition-colors hover:text-black"
            >
              ← Volver al inicio
            </Link>
          </div>
        </div>
      </main>

      <UtecFooter />
    </div>
  );
}
