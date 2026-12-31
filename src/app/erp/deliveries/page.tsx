"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { Truck, MapPin, Clock, ShieldCheck, Camera, PenLine, CheckCircle2, XCircle, MessageCircle, RotateCcw } from "lucide-react";
import { useErp } from "@/lib/erp/store";
import type { Delivery } from "@/lib/erp/types";
import {
  PageHeader, Card, Drawer, Modal, Segmented, Btn, Field, Badge, StatusBadge, KeyVal, SectionTitle,
} from "@/components/erp/ui";
import { byId, customerName } from "@/lib/erp/metrics";
import { photos } from "@/lib/images";
import { fmtDate, fmtDateShort, todayISO } from "@/lib/erp/format";

const SITE_PHOTO_KEYS = ["roomLivingA", "spaceLiving", "roomKitchenA", "roomBathA"] as const;

export default function DeliveriesPage() {
  const { data, hydrated, role, user, act } = useErp();
  const [filter, setFilter] = useState<"active" | "all" | "done">("active");
  const [sel, setSel] = useState<Delivery | null>(null);
  const [assign, setAssign] = useState<Delivery | null>(null);
  if (!hydrated) return null;

  const isStaff = role === "delivery";
  let list = data.deliveries;
  if (isStaff) list = list.filter((d) => d.driver === user.name);
  if (filter === "active") list = list.filter((d) => d.status === "Scheduled" || d.status === "Dispatched");
  if (filter === "done") list = list.filter((d) => d.status === "Delivered" || d.status === "Failed");

  // keep the open drawer's delivery fresh after a mutation
  const current = sel ? data.deliveries.find((d) => d.id === sel.id) ?? null : null;

  return (
    <div className="erp-fade">
      <PageHeader
        title={isStaff ? "My deliveries" : "Delivery management"}
        subtitle={isStaff ? `Assigned to ${user.name}. Tap a delivery to run the drop-off.` : "Schedule, dispatch and track every delivery to completion."}
        actions={<Segmented value={filter} onChange={setFilter} options={[{ value: "active", label: "Active" }, { value: "done", label: "Completed" }, { value: "all", label: "All" }]} />}
      />

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {list.map((d) => (
          <Card key={d.id} className="!p-4">
            <div className="flex items-start justify-between">
              <div className="flex items-center gap-2"><Truck size={16} style={{ color: "var(--accent)" }} /><span className="text-sm font-medium">{d.ref}</span></div>
              <StatusBadge status={d.status} />
            </div>
            <p className="mt-2 flex items-center gap-1.5 text-sm"><MapPin size={13} /> {d.address}</p>
            <p className="erp-faint flex items-center gap-1.5 text-xs"><Clock size={12} /> {fmtDateShort(d.date)} · {d.slot} · {d.boxes} boxes</p>
            <p className="erp-faint mt-1 text-xs">{d.driver} · {d.vehicle}</p>
            <div className="mt-3 flex gap-2">
              <Btn sm variant="primary" onClick={() => setSel(d)}>{d.status === "Delivered" || d.status === "Failed" ? "View" : "Run delivery"}</Btn>
              {!isStaff ? <Btn sm onClick={() => setAssign(d)}>Assign</Btn> : null}
            </div>
          </Card>
        ))}
        {list.length === 0 ? <Card className="sm:col-span-2 lg:col-span-3"><p className="erp-faint text-sm">No deliveries in this view.</p></Card> : null}
      </div>

      <Drawer open={!!current} onClose={() => setSel(null)} title={current ? `Delivery · ${current.ref}` : ""}>
        {current ? <DeliveryFlow d={current} /> : null}
      </Drawer>
      {assign ? <AssignModal d={assign} onClose={() => setAssign(null)} /> : null}
    </div>
  );

  function DeliveryFlow({ d }: { d: Delivery }) {
    const cust = byId(data.customers, d.customerId);
    const [otp, setOtp] = useState("");
    const [otpOk, setOtpOk] = useState(false);
    const [sig, setSig] = useState<string | null>(null);
    const [photo, setPhoto] = useState<(typeof SITE_PHOTO_KEYS)[number] | null>(null);

    const dispatch = () => act((d2) => { const x = d2.deliveries.find((z) => z.id === d.id); if (x) x.status = "Dispatched"; }, `Dispatched ${d.ref} to ${cust?.name}`);
    const complete = () =>
      act((d2) => {
        const x = d2.deliveries.find((z) => z.id === d.id);
        if (!x) return;
        x.status = "Delivered";
        x.signedBy = cust?.name.split(" ")[0];
        x.photoKeys = photo ? [photo] : x.photoKeys;
        x.confirmedAt = todayISO();
      }, `Delivered ${d.ref} — confirmed with signature`);
    const fail = () => {
      const reason = window.prompt("Reason for failed delivery?", "Customer not reachable") ?? "Not completed";
      act((d2) => { const x = d2.deliveries.find((z) => z.id === d.id); if (x) { x.status = "Failed"; x.failReason = reason; } }, `Delivery ${d.ref} failed`);
    };
    const reschedule = () => act((d2) => { const x = d2.deliveries.find((z) => z.id === d.id); if (x) { x.status = "Scheduled"; x.failReason = undefined; } }, `Rescheduled ${d.ref}`);

    return (
      <div className="space-y-5">
        <div className="flex items-center justify-between"><StatusBadge status={d.status} /><Link href={`/erp/whatsapp?delivery=${d.id}`} className="erp-btn erp-btn-soft erp-btn-sm"><MessageCircle size={14} /> Notify</Link></div>
        <div className="rounded-[var(--r)] bg-[var(--panel-2)] p-4">
          <KeyVal k="Customer" v={cust?.name} />
          <KeyVal k="Address" v={d.address} />
          <KeyVal k="Phone" v={cust?.phone} />
          <KeyVal k="Slot" v={`${fmtDate(d.date)} · ${d.slot}`} />
          <KeyVal k="Load" v={`${d.boxes} boxes · ${d.vehicle}`} />
        </div>

        {d.status === "Scheduled" ? (
          <Btn variant="primary" className="w-full" onClick={dispatch}><Truck size={15} /> Dispatch now</Btn>
        ) : null}

        {d.status === "Dispatched" ? (
          <div className="space-y-4">
            {/* OTP */}
            <div className="rounded-[var(--r)] border border-[var(--line)] p-4">
              <p className="mb-2 flex items-center gap-2 text-sm font-medium"><ShieldCheck size={15} /> Customer OTP</p>
              <p className="erp-faint mb-2 text-xs">Simulated OTP sent to {cust?.phone}: <b className="erp-num">{d.otp}</b></p>
              <div className="flex gap-2">
                <input className="erp-input erp-num" value={otp} onChange={(e) => setOtp(e.target.value)} placeholder="Enter OTP" maxLength={6} />
                <Btn onClick={() => setOtpOk(otp === d.otp)}>Verify</Btn>
              </div>
              {otp && (otpOk || otp === d.otp) ? <p className="mt-2 text-xs" style={{ color: "var(--ok)" }}>✓ OTP verified</p> : otp ? <p className="mt-2 text-xs" style={{ color: "var(--bad)" }}>Does not match</p> : null}
            </div>

            {(otpOk || otp === d.otp) ? (
              <>
                <div className="rounded-[var(--r)] border border-[var(--line)] p-4">
                  <p className="mb-2 flex items-center gap-2 text-sm font-medium"><PenLine size={15} /> Customer signature</p>
                  <SignaturePad onChange={setSig} />
                </div>
                <div className="rounded-[var(--r)] border border-[var(--line)] p-4">
                  <p className="mb-2 flex items-center gap-2 text-sm font-medium"><Camera size={15} /> Delivery photo</p>
                  <div className="grid grid-cols-4 gap-2">
                    {SITE_PHOTO_KEYS.map((k) => (
                      <button key={k} onClick={() => setPhoto(k)} className="relative aspect-square overflow-hidden rounded-[var(--r-sm)]" style={{ outline: photo === k ? "2px solid var(--accent)" : "1px solid var(--line)" }}>
                        <Image src={photos[k].src} alt="site" fill sizes="80px" quality={55} className="object-cover" />
                      </button>
                    ))}
                  </div>
                </div>
                <div className="flex gap-2">
                  <Btn variant="primary" className="flex-1" disabled={!sig} onClick={complete}><CheckCircle2 size={15} /> Confirm delivered</Btn>
                  <Btn onClick={fail}><XCircle size={15} /> Failed</Btn>
                </div>
              </>
            ) : null}
          </div>
        ) : null}

        {d.status === "Delivered" ? (
          <div className="rounded-[var(--r)] p-4" style={{ background: "var(--ok-bg)" }}>
            <p className="flex items-center gap-2 text-sm font-medium" style={{ color: "var(--ok)" }}><CheckCircle2 size={16} /> Delivered & confirmed</p>
            <p className="erp-muted mt-1 text-xs">Signed by {d.signedBy} on {d.confirmedAt ? fmtDate(d.confirmedAt) : "—"}.</p>
            {d.photoKeys?.length ? (
              <div className="mt-3 grid grid-cols-3 gap-2">
                {d.photoKeys.map((k) => <div key={k} className="relative aspect-square overflow-hidden rounded-[var(--r-sm)]"><Image src={photos[k].src} alt="proof" fill sizes="120px" quality={60} className="object-cover" /></div>)}
              </div>
            ) : null}
          </div>
        ) : null}

        {d.status === "Failed" ? (
          <div className="space-y-3">
            <div className="rounded-[var(--r)] p-4" style={{ background: "var(--bad-bg)" }}>
              <p className="flex items-center gap-2 text-sm font-medium" style={{ color: "var(--bad)" }}><XCircle size={16} /> Delivery failed</p>
              <p className="erp-muted mt-1 text-xs">{d.failReason}</p>
            </div>
            <Btn className="w-full" onClick={reschedule}><RotateCcw size={14} /> Reschedule</Btn>
          </div>
        ) : null}
      </div>
    );
  }

  function AssignModal({ d, onClose }: { d: Delivery; onClose: () => void }) {
    const [driver, setDriver] = useState(d.driver);
    const [vehicle, setVehicle] = useState(d.vehicle);
    const [date, setDate] = useState(d.date);
    const [slot, setSlot] = useState(d.slot);
    const save = () => {
      act((d2) => { const x = d2.deliveries.find((z) => z.id === d.id); if (x) { x.driver = driver; x.vehicle = vehicle; x.date = date; x.slot = slot; } }, `Updated delivery ${d.ref} assignment`);
      onClose();
    };
    return (
      <Modal open onClose={onClose} title={`Assign · ${d.ref}`}
        footer={<div className="flex justify-end gap-2"><Btn onClick={onClose}>Cancel</Btn><Btn variant="primary" onClick={save}>Save</Btn></div>}>
        <div className="space-y-3">
          <Field label="Driver"><select className="erp-select" value={driver} onChange={(e) => setDriver(e.target.value)}>{["Imran Shaikh", "Basava K", "Ramesh N"].map((x) => <option key={x}>{x}</option>)}</select></Field>
          <Field label="Vehicle"><select className="erp-select" value={vehicle} onChange={(e) => setVehicle(e.target.value)}>{["KA-17-C-4521", "KA-17-D-8890", "KA-17-A-2234"].map((x) => <option key={x}>{x}</option>)}</select></Field>
          <div className="grid grid-cols-2 gap-3">
            <Field label="Date"><input type="date" className="erp-input" value={date} onChange={(e) => setDate(e.target.value)} /></Field>
            <Field label="Slot"><select className="erp-select" value={slot} onChange={(e) => setSlot(e.target.value)}>{["9 AM – 12 PM", "12 PM – 3 PM", "3 PM – 6 PM"].map((x) => <option key={x}>{x}</option>)}</select></Field>
          </div>
        </div>
      </Modal>
    );
  }
}

/* Lightweight signature pad — canvas pointer drawing, no dependency. */
function SignaturePad({ onChange }: { onChange: (dataUrl: string | null) => void }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const drawing = useRef(false);
  const [hasInk, setHasInk] = useState(false);

  useEffect(() => {
    const c = ref.current;
    if (!c) return;
    const ctx = c.getContext("2d")!;
    ctx.lineWidth = 2;
    ctx.lineCap = "round";
    ctx.strokeStyle = "#241f1a";
  }, []);

  const pos = (e: React.PointerEvent) => {
    const r = ref.current!.getBoundingClientRect();
    return { x: e.clientX - r.left, y: e.clientY - r.top };
  };
  const down = (e: React.PointerEvent) => { drawing.current = true; const { x, y } = pos(e); ref.current!.getContext("2d")!.beginPath(); ref.current!.getContext("2d")!.moveTo(x, y); };
  const moveP = (e: React.PointerEvent) => { if (!drawing.current) return; const { x, y } = pos(e); const ctx = ref.current!.getContext("2d")!; ctx.lineTo(x, y); ctx.stroke(); setHasInk(true); };
  const up = () => { if (drawing.current && hasInk) onChange(ref.current!.toDataURL()); drawing.current = false; };
  const clear = () => { const c = ref.current!; c.getContext("2d")!.clearRect(0, 0, c.width, c.height); setHasInk(false); onChange(null); };

  return (
    <div>
      <canvas
        ref={ref} width={440} height={140}
        className="w-full touch-none rounded-[var(--r-sm)] border border-dashed border-[var(--line-strong)] bg-[var(--panel-2)]"
        onPointerDown={down} onPointerMove={moveP} onPointerUp={up} onPointerLeave={up}
      />
      <div className="mt-1 flex items-center justify-between">
        <span className="erp-faint text-xs">{hasInk ? "Signature captured" : "Sign above"}</span>
        <button className="erp-faint text-xs underline" onClick={clear}>Clear</button>
      </div>
    </div>
  );
}
