"use client";

import "./erp.css";
import { ErpProvider } from "@/lib/erp/store";
import { ErpShell } from "@/components/erp/shell";

export default function ErpLayout({ children }: { children: React.ReactNode }) {
  return (
    <ErpProvider>
      <ErpShell>{children}</ErpShell>
    </ErpProvider>
  );
}
