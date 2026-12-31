/**
 * ERP domain model. Only fields the UI actually renders live here — the
 * showroom runs on paper, so this is deliberately a working subset, not an
 * accounting ledger. Everything is persisted to localStorage via the store.
 */
import type { Photo } from "@/lib/images";

export type Role = "admin" | "inventory" | "sales" | "delivery";

export type User = {
  id: string;
  name: string;
  role: Role;
  initials: string;
  title: string;
};

export type Brand = { id: string; name: string; country: string };

export type Godown = { id: string; name: string; area: string };

export type ProductCategory =
  | "Floor"
  | "Wall"
  | "Bathroom"
  | "Kitchen"
  | "Outdoor"
  | "Commercial";

export type Product = {
  id: string;
  sku: string;
  name: string;
  brandId: string;
  category: ProductCategory;
  material: string; // Marble, Vitrified, Wood-look …
  size: string; // "600 x 600 mm"
  finish: string; // Matt / Glossy / Rustic …
  pricePerBox: number; // ₹
  boxCoverageSqft: number; // sqft a box lays
  piecesPerBox: number;
  hsn: string;
  photoKey: keyof typeof import("@/lib/images").photos;
  tags: string[];
};

export type Batch = {
  id: string;
  productId: string;
  batchNo: string;
  godownId: string;
  rack: string;
  shade: string; // shade lot, e.g. "SH-A2"
  calibre: string; // e.g. "C3"
  qtyBoxes: number;
  reservedBoxes: number;
  damagedBoxes: number;
  costPerBox: number;
  receivedOn: string; // ISO date
};

export type Supplier = {
  id: string;
  name: string;
  city: string;
  phone: string;
  gstin: string;
  outstanding: number;
};

export type Purchase = {
  id: string;
  supplierId: string;
  date: string;
  boxes: number;
  amount: number;
  status: "Ordered" | "Received" | "Partial";
};

export type Customer = {
  id: string;
  name: string;
  phone: string;
  city: string;
  type: "Retail" | "Dealer" | "Architect" | "Builder";
  gstin?: string;
  createdOn: string;
  favorites: string[]; // product ids
};

export type Enquiry = {
  id: string;
  customerId: string;
  date: string;
  source: "Walk-in" | "WhatsApp" | "Phone" | "Referral" | "Instagram";
  interest: string;
  status: "New" | "Quoted" | "Won" | "Lost" | "Follow-up";
  assignedTo: string; // user id
  note: string;
  lostReason?: string;
  followUpOn?: string;
};

export type QuoteLine = {
  productId: string;
  room: string;
  length: number;
  width: number;
  unit: "ft" | "m";
  wastagePct: number;
  boxes: number; // computed, editable
  rate: number; // ₹ per box
};

export type Quotation = {
  id: string;
  number: string;
  customerId: string;
  date: string;
  status: "Draft" | "Sent" | "Approved" | "Rejected" | "Converted";
  lines: QuoteLine[];
  discountPct: number;
  gstPct: number;
  salespersonId: string;
  note: string;
};

export type Payment = { date: string; amount: number; mode: "Cash" | "UPI" | "Bank" | "Cheque" };

export type Invoice = {
  id: string;
  number: string;
  quotationId?: string;
  customerId: string;
  date: string;
  amount: number;
  status: "Unpaid" | "Partial" | "Paid";
  dueDate: string;
  payments: Payment[];
};

export type DeliveryStatus = "Scheduled" | "Dispatched" | "Delivered" | "Failed";

export type Delivery = {
  id: string;
  ref: string; // invoice / order number
  customerId: string;
  date: string;
  slot: string;
  status: DeliveryStatus;
  driver: string;
  vehicle: string;
  address: string;
  boxes: number;
  otp: string;
  signedBy?: string;
  photoKeys?: (keyof typeof import("@/lib/images").photos)[];
  confirmedAt?: string;
  failReason?: string;
};

export type Project = {
  id: string;
  title: string;
  room: "Bathroom" | "Kitchen" | "Living" | "Bedroom" | "Exterior" | "Commercial";
  client: string;
  area: string;
  productIds: string[];
  photoKey: keyof typeof import("@/lib/images").photos;
  galleryKeys: (keyof typeof import("@/lib/images").photos)[];
  completedOn: string;
  note: string;
};

export type Notification = {
  id: string;
  kind: "payment" | "stock" | "delivery" | "quote" | "system";
  text: string;
  date: string;
  read: boolean;
};

export type AuditEntry = {
  id: string;
  actor: string;
  action: string;
  date: string;
};

export type ERPData = {
  products: Product[];
  brands: Brand[];
  godowns: Godown[];
  batches: Batch[];
  suppliers: Supplier[];
  purchases: Purchase[];
  customers: Customer[];
  enquiries: Enquiry[];
  quotations: Quotation[];
  invoices: Invoice[];
  deliveries: Delivery[];
  projects: Project[];
  notifications: Notification[];
  audit: AuditEntry[];
};
