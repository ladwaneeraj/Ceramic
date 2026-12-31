"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import {
  LayoutDashboard, Boxes, Truck, FileText, Users, Target, PackageCheck,
  Images, MessageCircle, Sparkles, UserRound, Settings, Bell, Menu, X,
  ChevronDown, Check, ArrowUpRight, type LucideIcon,
} from "lucide-react";
import { useErp } from "@/lib/erp/store";
import { navFor, homeFor, type NavItem } from "@/lib/erp/nav";
import type { Role } from "@/lib/erp/types";
import { Avatar } from "./ui";
import { fmtDateShort } from "@/lib/erp/format";

const ICONS: Record<string, LucideIcon> = {
  LayoutDashboard, Boxes, Truck, FileText, Users, Target, PackageCheck,
  Images, MessageCircle, Sparkles, UserRound, Settings,
};

const ROLE_LABELS: Record<Role, string> = {
  admin: "Admin / Owner",
  inventory: "Inventory Manager",
  sales: "Sales & Billing",
  delivery: "Delivery Staff",
};

function isActive(pathname: string, href: string): boolean {
  if (href === "/erp") return pathname === "/erp" || pathname === "/erp/";
  return pathname.startsWith(href);
}

function Backdrop({ onClick }: { onClick: () => void }) {
  return <button aria-hidden tabIndex={-1} className="fixed inset-0 z-[70] cursor-default" onClick={onClick} />;
}

/* ---- Sidebar ---- */
function SidebarContent({ items, onNavigate }: { items: NavItem[]; onNavigate?: () => void }) {
  const pathname = usePathname();
  const groups = useMemo(() => {
    const order = ["Overview", "Sales", "Operations", "Experience"] as const;
    return order
      .map((g) => ({ group: g, items: items.filter((i) => i.group === g) }))
      .filter((g) => g.items.length);
  }, [items]);

  return (
    <div className="flex h-full flex-col">
      <Link href="/erp" onClick={onNavigate} className="flex items-center gap-2.5 px-5 py-5">
        <span
          className="grid h-8 w-8 place-items-center rounded-md text-[0.8rem] font-semibold"
          style={{ background: "var(--color-espresso)", color: "var(--color-ivory)" }}
        >
          CS
        </span>
        <span className="leading-tight">
          <span className="block text-sm font-semibold tracking-tight">Ceramic Studio</span>
          <span className="erp-faint block text-[0.65rem] uppercase tracking-[0.16em]">ERP Suite</span>
        </span>
      </Link>

      <nav className="erp-scroll flex-1 space-y-5 overflow-y-auto px-3 pb-6">
        {groups.map(({ group, items }) => (
          <div key={group}>
            <p className="erp-faint px-3 pb-1.5 text-[0.6rem] font-semibold uppercase tracking-[0.18em]">{group}</p>
            <div className="space-y-0.5">
              {items.map((item) => {
                const Icon = ICONS[item.icon] ?? LayoutDashboard;
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={onNavigate}
                    className="erp-navlink"
                    data-active={isActive(pathname, item.href)}
                  >
                    <Icon size={17} strokeWidth={1.6} />
                    {item.label}
                  </Link>
                );
              })}
            </div>
          </div>
        ))}
      </nav>

      <Link
        href="/"
        className="erp-faint mx-3 mb-4 flex items-center gap-2 rounded-md px-3 py-2 text-xs hover:bg-[var(--panel-3)]"
      >
        <ArrowUpRight size={14} /> Back to public website
      </Link>
    </div>
  );
}

/* ---- Role switcher ---- */
function RoleSwitcher() {
  const { role, user, setRole, users } = useErp();
  const router = useRouter();
  const [open, setOpen] = useState(false);

  const pick = (r: Role) => {
    setRole(r);
    setOpen(false);
    router.push(homeFor(r));
  };

  return (
    <div className="relative">
      <button
        onClick={() => setOpen((o) => !o)}
        className="erp-btn erp-btn-ghost"
        style={{ paddingLeft: 6 }}
      >
        <Avatar initials={user.initials} size={26} />
        <span className="hidden text-left leading-tight sm:block">
          <span className="block text-xs font-semibold">{user.name}</span>
          <span className="erp-faint block text-[0.65rem]">{ROLE_LABELS[role]}</span>
        </span>
        <ChevronDown size={14} />
      </button>
      {open ? (
        <>
          <Backdrop onClick={() => setOpen(false)} />
          <div
            className="erp-fade absolute right-0 z-[75] mt-2 w-64 overflow-hidden rounded-[var(--r)] bg-[var(--panel)] p-1.5"
            style={{ boxShadow: "var(--shadow-pop)", border: "1px solid var(--line)" }}
          >
            <p className="erp-faint px-3 py-2 text-[0.65rem] uppercase tracking-[0.14em]">Switch demo role</p>
            {users.map((u) => (
              <button
                key={u.id}
                onClick={() => pick(u.role)}
                className="flex w-full items-center gap-3 rounded-md px-3 py-2 text-left hover:bg-[var(--panel-3)]"
              >
                <Avatar initials={u.initials} size={30} />
                <span className="flex-1 leading-tight">
                  <span className="block text-sm font-medium">{u.name}</span>
                  <span className="erp-faint block text-xs">{ROLE_LABELS[u.role]}</span>
                </span>
                {u.role === role ? <Check size={15} style={{ color: "var(--accent)" }} /> : null}
              </button>
            ))}
          </div>
        </>
      ) : null}
    </div>
  );
}

/* ---- Notifications ---- */
function NotifBell() {
  const { data, act } = useErp();
  const [open, setOpen] = useState(false);
  const unread = data.notifications.filter((n) => !n.read).length;

  return (
    <div className="relative">
      <button onClick={() => setOpen((o) => !o)} className="erp-btn erp-btn-ghost relative" aria-label="Notifications">
        <Bell size={16} />
        {unread > 0 ? (
          <span
            className="absolute -right-1 -top-1 grid h-4 min-w-4 place-items-center rounded-full px-1 text-[0.6rem] font-semibold text-white"
            style={{ background: "var(--bad)" }}
          >
            {unread}
          </span>
        ) : null}
      </button>
      {open ? (
        <>
          <Backdrop onClick={() => setOpen(false)} />
          <div
            className="erp-fade absolute right-0 z-[75] mt-2 w-80 overflow-hidden rounded-[var(--r)] bg-[var(--panel)]"
            style={{ boxShadow: "var(--shadow-pop)", border: "1px solid var(--line)" }}
          >
            <div className="flex items-center justify-between border-b border-[var(--line)] px-4 py-3">
              <span className="text-sm font-semibold">Notifications</span>
              <button
                className="erp-faint text-xs hover:underline"
                onClick={() => act((d) => d.notifications.forEach((n) => (n.read = true)))}
              >
                Mark all read
              </button>
            </div>
            <ul className="erp-scroll max-h-80 overflow-y-auto">
              {data.notifications.map((n) => (
                <li
                  key={n.id}
                  className="flex gap-3 border-b border-[var(--line)] px-4 py-3 last:border-0"
                  style={{ background: n.read ? "transparent" : "var(--panel-2)" }}
                >
                  <span className="mt-1 h-2 w-2 shrink-0 rounded-full" style={{ background: n.read ? "var(--line-strong)" : "var(--accent)" }} />
                  <span className="min-w-0">
                    <span className="block text-sm leading-snug">{n.text}</span>
                    <span className="erp-faint text-xs">{fmtDateShort(n.date)}</span>
                  </span>
                </li>
              ))}
            </ul>
          </div>
        </>
      ) : null}
    </div>
  );
}

/* ---- Shell ---- */
export function ErpShell({ children }: { children: React.ReactNode }) {
  const { role, hydrated } = useErp();
  const pathname = usePathname();
  const router = useRouter();
  const [mobileOpen, setMobileOpen] = useState(false);

  const items = useMemo(() => navFor(role), [role]);
  const active = items.find((i) => isActive(pathname, i.href));

  // Keep the current route legal for the active role.
  useEffect(() => {
    if (!hydrated) return;
    const allowed = items.some((i) => isActive(pathname, i.href));
    if (!allowed) router.replace(homeFor(role));
  }, [hydrated, items, pathname, role, router]);

  // Reflect the page in the tab title.
  useEffect(() => {
    document.title = `${active?.label ?? "ERP"} · Ceramic Studio ERP`;
  }, [active]);

  return (
    <div className="erp-root flex min-h-svh">
      {/* Desktop sidebar */}
      <aside className="hidden w-60 shrink-0 border-r border-[var(--line)] bg-[var(--panel)] lg:block">
        <div className="sticky top-0 h-svh">
          <SidebarContent items={items} />
        </div>
      </aside>

      {/* Mobile drawer */}
      {mobileOpen ? (
        <div className="fixed inset-0 z-[78] lg:hidden">
          <button aria-hidden className="absolute inset-0 bg-ink/40" onClick={() => setMobileOpen(false)} />
          <div className="erp-drawer-panel absolute left-0 top-0 h-full w-64 bg-[var(--panel)]" style={{ animationName: "none" }}>
            <SidebarContent items={items} onNavigate={() => setMobileOpen(false)} />
          </div>
        </div>
      ) : null}

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-[60] flex items-center gap-3 border-b border-[var(--line)] bg-[color-mix(in_srgb,var(--panel)_90%,transparent)] px-4 py-2.5 backdrop-blur-md md:px-6">
          <button className="erp-btn erp-btn-soft erp-btn-sm lg:hidden" onClick={() => setMobileOpen(true)} aria-label="Open menu">
            <Menu size={16} />
          </button>
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-semibold">{active?.label ?? "Dashboard"}</p>
          </div>
          <NotifBell />
          <RoleSwitcher />
        </header>

        <main className="erp-scroll min-w-0 flex-1 px-4 py-6 md:px-6 lg:px-8">
          <div className="mx-auto max-w-[1200px]">{children}</div>
        </main>
      </div>
    </div>
  );
}

export { X };
