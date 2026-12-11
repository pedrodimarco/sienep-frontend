"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

type AppRole = "ADMIN" | "FUNCIONARIO" | "ESTUDIANTE";

interface NavItem {
  label: string;
  href: string;
  roles?: AppRole[];
  exact?: boolean;
  alignEnd?: boolean;
  /** Se habilita como enlace navegable cuando el módulo correspondiente existe. */
  ready?: boolean;
}

const PANEL_NAV_ITEMS: NavItem[] = [
  {
    label: "Estudiantes",
    href: "/panel/estudiantes",
    roles: ["ADMIN", "FUNCIONARIO"],
    ready: true,
  },
  {
    label: "Mi ficha",
    href: "/panel/mi-ficha",
    roles: ["ESTUDIANTE"],
    ready: true,
  },
  {
    label: "Instancias",
    href: "/panel/instancias",
    roles: ["ADMIN", "FUNCIONARIO"],
  },
  {
    label: "Mis instancias",
    href: "/panel/mis-instancias",
    roles: ["ESTUDIANTE"],
  },
  {
    label: "Recordatorios",
    href: "/panel/recordatorios",
    roles: ["ADMIN", "FUNCIONARIO"],
  },
  {
    label: "Incidencias",
    href: "/panel/incidencias",
    roles: ["ADMIN", "FUNCIONARIO"],
  },
  {
    label: "Reportes",
    href: "/panel/reportes",
    roles: ["ADMIN", "FUNCIONARIO"],
  },
  {
    label: "Administración",
    href: "/panel/administracion",
    roles: ["ADMIN"],
  },
  {
    label: "Catálogos",
    href: "/panel/catalogos",
    roles: ["FUNCIONARIO"],
  },
  {
    label: "Mi cuenta",
    href: "/panel",
    exact: true,
    alignEnd: true,
    ready: true,
  },
];

function normalizeRoles(roles: string[]): Set<string> {
  return new Set(
    roles.map((role) => role.replace(/^ROLE_/, "").toUpperCase()),
  );
}

function isItemActive(pathname: string, item: NavItem): boolean {
  if (item.exact) {
    return pathname === item.href;
  }
  return pathname === item.href || pathname.startsWith(`${item.href}/`);
}

interface PanelNavProps {
  roles: string[];
}

export function PanelNav({ roles }: PanelNavProps) {
  const pathname = usePathname();
  const normalizedRoles = normalizeRoles(roles);

  const visibleItems = PANEL_NAV_ITEMS.filter(
    (item) =>
      !item.roles || item.roles.some((allowed) => normalizedRoles.has(allowed)),
  );

  return (
    <nav
      aria-label="Navegación del panel"
      className="w-full border-b border-utec-border bg-utec-surface"
    >
      <div className="mx-auto flex max-w-6xl items-center gap-6 overflow-x-auto px-6 sm:px-10">
        {visibleItems.map((item) => {
          const active = Boolean(item.ready) && isItemActive(pathname, item);
          const alignmentClass = item.alignEnd ? "sm:ml-auto" : "";

          if (!item.ready) {
            return (
              <span
                key={item.href}
                aria-disabled="true"
                title="Próximamente"
                className={`shrink-0 cursor-not-allowed border-b-2 border-transparent py-3.5 text-xs font-medium tracking-[0.04em] text-neutral-400 select-none ${alignmentClass}`}
              >
                {item.label}
              </span>
            );
          }

          return (
            <Link
              key={item.href}
              href={item.href}
              aria-current={active ? "page" : undefined}
              className={`shrink-0 border-b-2 py-3.5 text-xs font-medium tracking-[0.04em] transition-colors focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-utec-cyan ${alignmentClass} ${
                active
                  ? "border-utec-cyan text-black"
                  : "border-transparent text-utec-muted hover:text-black"
              }`}
            >
              {item.label}
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
