"use client";

import { useRef, useState } from "react";

export function LogoutButton() {
  const [isLoading, setIsLoading] = useState(false);
  const isLoggingOutRef = useRef(false);

  async function handleLogout() {
    if (isLoggingOutRef.current) {
      return;
    }

    isLoggingOutRef.current = true;
    setIsLoading(true);

    try {
      await fetch("/api/auth/logout", { method: "POST" });
    } catch {
      // Aunque falle la red, forzamos la salida hacia /login.
    } finally {
      // Navegación completa para purgar cualquier caché privado en cliente de Next.js.
      window.location.replace("/login");
    }
  }

  return (
    <button
      type="button"
      onClick={handleLogout}
      disabled={isLoading}
      className="cursor-pointer rounded-full border border-black bg-white px-5 py-2 text-xs font-medium tracking-[0.08em] text-black uppercase transition-colors hover:bg-black hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-utec-cyan disabled:cursor-not-allowed disabled:opacity-60"
    >
      {isLoading ? "Saliendo..." : "Cerrar sesión"}
    </button>
  );
}
