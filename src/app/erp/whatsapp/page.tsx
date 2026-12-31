"use client";

import { Suspense, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import { Send, Paperclip, Check, CheckCheck, Info, FileText } from "lucide-react";
import { useErp } from "@/lib/erp/store";
import type { Customer } from "@/lib/erp/types";
import { PageHeader, Card, Btn, Field, SectionTitle } from "@/components/erp/ui";
import { byId, quoteTotal, invoiceDue } from "@/lib/erp/metrics";
import { inr, fmtDate } from "@/lib/erp/format";
import { openDocument, quotationInner, invoiceInner } from "@/lib/erp/print";
import { site } from "@/lib/site";

type TemplateId = "quotation" | "invoice" | "order" | "reminder" | "dispatch" | "delivered" | "receipt";
const TEMPLATES: { id: TemplateId; label: string }[] = [
  { id: "quotation", label: "Quotation" },
  { id: "invoice", label: "Invoice" },
  { id: "order", label: "Order confirmation" },
  { id: "reminder", label: "Payment reminder" },
  { id: "dispatch", label: "Dispatch notification" },
  { id: "delivered", label: "Delivery confirmation" },
  { id: "receipt", label: "Payment receipt" },
];

export default function WhatsAppPage() {
  return (
    <Suspense fallback={null}>
      <WhatsAppInner />
    </Suspense>
  );
}

function WhatsAppInner() {
  const { data, hydrated } = useErp();
  const params = useSearchParams();
  const linkedQuote = params.get("doc");
  const linkedDelivery = params.get("delivery");

  const initialCustomer =
    (linkedQuote && byId(data.quotations, linkedQuote)?.customerId) ||
    (linkedDelivery && byId(data.deliveries, linkedDelivery)?.customerId) ||
    data.customers[0]?.id || "";

  const [customerId, setCustomerId] = useState(initialCustomer);
  const [template, setTemplate] = useState<TemplateId>(linkedDelivery ? "dispatch" : "quotation");
  const [sent, setSent] = useState<{ text: string; time: string }[]>([]);

  const cust = byId(data.customers, customerId);
  const draft = useMemo(() => buildMessage(template, data, cust), [template, data, cust]);
  const [text, setText] = useState(draft);
  // keep textarea in sync when template/customer changes
  const [lastKey, setLastKey] = useState(`${template}-${customerId}`);
  const key = `${template}-${customerId}`;
  if (key !== lastKey) { setLastKey(key); setText(draft); }

  if (!hydrated) return null;

  const attachment = attachmentFor(template, data, customerId);
  const send = () => {
    if (!text.trim()) return;
    setSent((s) => [...s, { text, time: new Date().toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit" }) }]);
  };

  return (
    <div className="erp-fade">
      <PageHeader title="WhatsApp" subtitle="Compose and preview showroom messages exactly as the customer will see them." />

      <div className="mb-4 flex items-start gap-2 rounded-[var(--r)] p-3 text-xs" style={{ background: "var(--info-bg)", color: "var(--info)" }}>
        <Info size={15} className="mt-0.5 shrink-0" />
        <span>This is a realistic simulation for demonstration. No message is actually sent and there is no live WhatsApp connection.</span>
      </div>

      <div className="grid gap-4 lg:grid-cols-[1fr_360px]">
        <div className="space-y-4">
          <Card>
            <SectionTitle>Compose</SectionTitle>
            <div className="grid gap-3 sm:grid-cols-2">
              <Field label="Recipient">
                <select className="erp-select" value={customerId} onChange={(e) => setCustomerId(e.target.value)}>
                  {data.customers.map((c) => <option key={c.id} value={c.id}>{c.name} · {c.phone}</option>)}
                </select>
              </Field>
              <Field label="Template">
                <select className="erp-select" value={template} onChange={(e) => setTemplate(e.target.value as TemplateId)}>
                  {TEMPLATES.map((t) => <option key={t.id} value={t.id}>{t.label}</option>)}
                </select>
              </Field>
            </div>
            <Field label="Message"><textarea className="erp-textarea mt-3" rows={8} value={text} onChange={(e) => setText(e.target.value)} /></Field>
            {attachment ? (
              <div className="mt-3 flex items-center justify-between rounded-[var(--r-sm)] border border-[var(--line)] px-3 py-2 text-sm">
                <span className="flex items-center gap-2"><Paperclip size={14} /> {attachment.name}</span>
                <Btn sm onClick={attachment.open}><FileText size={14} /> Preview PDF</Btn>
              </div>
            ) : null}
            <Btn variant="primary" className="mt-3 w-full" onClick={send}><Send size={15} /> Send message</Btn>
          </Card>
        </div>

        {/* Phone mockup */}
        <div className="lg:sticky lg:top-20 lg:self-start">
          <div className="mx-auto w-full max-w-[340px] overflow-hidden rounded-[2rem] border-4 border-[var(--color-ink)] bg-[#e5ddd5] shadow-[var(--shadow-pop)]">
            <div className="flex items-center gap-3 px-4 py-3" style={{ background: "#075e54" }}>
              <div className="grid h-9 w-9 place-items-center rounded-full bg-white/20 text-sm font-semibold text-white">CS</div>
              <div className="leading-tight text-white">
                <p className="text-sm font-medium">{site.name}</p>
                <p className="text-[0.65rem] text-white/70">business account</p>
              </div>
            </div>
            <div className="erp-scroll flex max-h-[460px] min-h-[300px] flex-col gap-2 overflow-y-auto p-3" style={{ backgroundImage: "radial-gradient(rgba(0,0,0,0.04) 1px, transparent 1px)", backgroundSize: "16px 16px" }}>
              <div className="mx-auto rounded-md bg-white/70 px-2 py-0.5 text-[0.6rem] text-[#54656f]">Today</div>
              {attachment ? (
                <Bubble>
                  <div className="mb-1 flex items-center gap-2 rounded bg-black/5 px-2 py-1.5 text-[0.7rem]"><FileText size={14} /> {attachment.name}</div>
                </Bubble>
              ) : null}
              <Bubble><span className="whitespace-pre-wrap">{text}</span><Ticks sent={false} time="now" /></Bubble>
              {sent.map((m, i) => (
                <Bubble key={i}><span className="whitespace-pre-wrap">{m.text}</span><Ticks sent time={m.time} /></Bubble>
              ))}
            </div>
          </div>
          <p className="erp-faint mt-2 text-center text-xs">Preview to {cust?.name} · {cust?.phone}</p>
        </div>
      </div>
    </div>
  );
}

function Bubble({ children }: { children: React.ReactNode }) {
  return (
    <div className="ml-auto max-w-[85%] rounded-lg rounded-tr-sm bg-[#d9fdd3] px-2.5 py-1.5 text-[0.8rem] leading-snug text-[#111b21] shadow-sm">
      {children}
    </div>
  );
}
function Ticks({ sent, time }: { sent: boolean; time: string }) {
  return (
    <span className="mt-0.5 flex items-center justify-end gap-1 text-[0.6rem] text-[#667781]">
      {time} {sent ? <CheckCheck size={13} style={{ color: "#53bdeb" }} /> : <Check size={13} />}
    </span>
  );
}

function latestQuote(data: ReturnType<typeof useErp>["data"], customerId: string) {
  return data.quotations.find((q) => q.customerId === customerId);
}
function latestInvoice(data: ReturnType<typeof useErp>["data"], customerId: string) {
  return data.invoices.find((i) => i.customerId === customerId);
}

function buildMessage(t: TemplateId, data: ReturnType<typeof useErp>["data"], cust?: Customer): string {
  if (!cust) return "";
  const name = cust.name.split(" ")[0];
  const q = latestQuote(data, cust.id);
  const inv = latestInvoice(data, cust.id);
  const d = data.deliveries.find((x) => x.customerId === cust.id);
  switch (t) {
    case "quotation":
      return `Hello ${name}, thank you for visiting Ceramic Studio 🙏\n\nPlease find your quotation ${q?.number ?? ""} attached${q ? `, total *${inr(quoteTotal(data, q.id))}* (incl. GST)` : ""}.\n\nThe quote is valid for 15 days. Do let us know if you would like any changes or a shade sample.`;
    case "invoice":
      return `Hello ${name}, your tax invoice ${inv?.number ?? ""} is attached${inv ? ` for *${inr(inv.amount)}*` : ""}.\n\nThank you for your order with Ceramic Studio.`;
    case "order":
      return `Hi ${name}, your order is confirmed ✅\n\nWe are preparing your tiles for dispatch and will share the delivery schedule shortly. Thank you for choosing Ceramic Studio.`;
    case "reminder":
      return `Dear ${name}, a gentle reminder that a balance of *${inv ? inr(invoiceDue(inv)) : "₹0"}* is pending on invoice ${inv?.number ?? ""}.\n\nYou can pay by UPI to 9110809047@okbank. Thank you!`;
    case "dispatch":
      return `Hi ${name}, your order ${d?.ref ?? ""} has been dispatched 🚚\n\nVehicle: ${d?.vehicle ?? ""}\nSlot: ${d ? fmtDate(d.date) : ""} · ${d?.slot ?? ""}\n\nPlease share the delivery OTP with our driver on arrival.`;
    case "delivered":
      return `Hello ${name}, your order has been delivered successfully ✅\n\nThank you for shopping with Ceramic Studio. We would love a Google review if you were happy with the experience!`;
    case "receipt":
      return `Hi ${name}, we have received your payment${inv ? ` towards invoice ${inv.number}` : ""} 🧾\n\nThank you! Your receipt is attached.`;
  }
}

function attachmentFor(t: TemplateId, data: ReturnType<typeof useErp>["data"], customerId: string): { name: string; open: () => void } | null {
  if (t === "quotation") {
    const q = latestQuote(data, customerId);
    if (q) return { name: `${q.number}.pdf`, open: () => openDocument(q.number, quotationInner(data, q)) };
  }
  if (t === "invoice" || t === "receipt") {
    const inv = latestInvoice(data, customerId);
    if (inv) return { name: `${inv.number}.pdf`, open: () => openDocument(inv.number, invoiceInner(data, inv)) };
  }
  return null;
}
