import type { Role } from "./types";

export type NavItem = {
  href: string;
  label: string;
  icon: string; // lucide icon name, resolved in the shell
  roles: Role[];
  group: "Overview" | "Operations" | "Sales" | "Experience";
};

export const NAV: NavItem[] = [
  { href: "/erp", label: "Dashboard", icon: "LayoutDashboard", roles: ["admin", "inventory", "sales"], group: "Overview" },
  { href: "/erp/inventory", label: "Inventory", icon: "Boxes", roles: ["admin", "inventory"], group: "Operations" },
  { href: "/erp/purchases", label: "Purchases", icon: "Truck", roles: ["admin", "inventory"], group: "Operations" },
  { href: "/erp/quotations", label: "Quotations", icon: "FileText", roles: ["admin", "sales"], group: "Sales" },
  { href: "/erp/customers", label: "Customers", icon: "Users", roles: ["admin", "sales"], group: "Sales" },
  { href: "/erp/crm", label: "Sales CRM", icon: "Target", roles: ["admin", "sales"], group: "Sales" },
  { href: "/erp/deliveries", label: "Deliveries", icon: "PackageCheck", roles: ["admin", "sales", "delivery"], group: "Operations" },
  { href: "/erp/gallery", label: "Project Gallery", icon: "Images", roles: ["admin", "sales", "inventory"], group: "Experience" },
  { href: "/erp/whatsapp", label: "WhatsApp", icon: "MessageCircle", roles: ["admin", "sales"], group: "Experience" },
  { href: "/erp/ai", label: "AI Studio", icon: "Sparkles", roles: ["admin", "sales"], group: "Experience" },
  { href: "/erp/portal", label: "Customer Portal", icon: "UserRound", roles: ["admin", "sales"], group: "Experience" },
  { href: "/erp/settings", label: "Settings", icon: "Settings", roles: ["admin", "inventory", "sales", "delivery"], group: "Overview" },
];

export function navFor(role: Role): NavItem[] {
  return NAV.filter((n) => n.roles.includes(role));
}

/** Landing route per role after the role switch. */
export function homeFor(role: Role): string {
  if (role === "delivery") return "/erp/deliveries";
  return "/erp";
}
