import { redirect } from "next/navigation";
import { Suspense, type ReactNode } from "react";
import { LogoutButton } from "@/components/LogoutButton";
import { PanelNav } from "@/components/PanelNav";
import { UtecFooter } from "@/components/UtecFooter";
import { UtecHeader } from "@/components/UtecHeader";
import { getSession } from "@/lib/auth/session";

async function PanelChrome() {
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
      <PanelNav roles={session.roles} />
    </>
  );
}

function PanelChromeFallback() {
  return (
    <>
      <UtecHeader logoHref="/panel" />
      <div
        aria-hidden="true"
        className="h-[46px] w-full border-b border-utec-border bg-utec-surface"
      />
    </>
  );
}

export default function PanelLayout({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-h-screen flex-col bg-white">
      <Suspense fallback={<PanelChromeFallback />}>
        <PanelChrome />
      </Suspense>

      <main className="flex-1 bg-[radial-gradient(circle_at_top,_#e5f6fd_0%,_#ffffff_45%)] py-10">
        <div className="mx-auto w-full max-w-6xl px-6 sm:px-10">{children}</div>
      </main>

      <UtecFooter />
    </div>
  );
}
