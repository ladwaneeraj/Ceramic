/**
 * Realistic demo data for a Davanagere tile showroom. Generated
 * deterministically at import so it is stable across reloads before the
 * store takes over persistence. Prices in ₹, areas in sqft, GST 18%.
 */
import type {
  ERPData,
  Product,
  Batch,
  User,
  Brand,
  Customer,
  Enquiry,
  Quotation,
  Invoice,
  Delivery,
  Project,
  Supplier,
  Purchase,
  Notification,
  AuditEntry,
} from "./types";

const day = 86400000;
const daysAgo = (n: number) => new Date(Date.now() - n * day).toISOString().slice(0, 10);
const inDays = (n: number) => new Date(Date.now() + n * day).toISOString().slice(0, 10);

export const users: User[] = [
  { id: "u1", name: "Rajesh Ladwa", role: "admin", initials: "RL", title: "Owner" },
  { id: "u2", name: "Sunil Patil", role: "inventory", initials: "SP", title: "Inventory Manager" },
  { id: "u3", name: "Anita Rao", role: "sales", initials: "AR", title: "Sales & Billing" },
  { id: "u4", name: "Imran Shaikh", role: "delivery", initials: "IS", title: "Delivery Staff" },
];

export const brands: Brand[] = [
  { id: "kaj", name: "Kajaria", country: "India" },
  { id: "som", name: "Somany", country: "India" },
  { id: "joh", name: "H&R Johnson", country: "India" },
  { id: "nit", name: "Nitco", country: "India" },
  { id: "sim", name: "Simpolo", country: "India" },
  { id: "var", name: "Varmora", country: "India" },
  { id: "ori", name: "Orientbell", country: "India" },
  { id: "agl", name: "AGL", country: "India" },
];

export const godowns = [
  { id: "g1", name: "Main Showroom Store", area: "Ellamma Nagar" },
  { id: "g2", name: "Highway Godown", area: "SH-76" },
  { id: "g3", name: "Overflow Warehouse", area: "Vinobha Nagar" },
];

type SizeSpec = { pcs: number; cov: number };
const SIZES: Record<string, SizeSpec> = {
  "300 x 450 mm": { pcs: 7, cov: 10.17 },
  "300 x 600 mm": { pcs: 6, cov: 11.63 },
  "600 x 600 mm": { pcs: 4, cov: 15.5 },
  "800 x 800 mm": { pcs: 3, cov: 20.67 },
  "600 x 1200 mm": { pcs: 2, cov: 15.5 },
  "200 x 1200 mm": { pcs: 8, cov: 20.66 },
  "300 x 300 mm": { pcs: 11, cov: 10.66 },
};

type PhotoKey = Product["photoKey"];

type Series = {
  name: string;
  brandId: string;
  category: Product["category"];
  material: string;
  finish: string;
  photoKey: PhotoKey;
  base: number; // price/box for the first size, scales with size
  sizes: string[];
  tags: string[];
};

const series: Series[] = [
  { name: "Statuario Bianco", brandId: "kaj", category: "Floor", material: "Marble", finish: "Glossy", photoKey: "materialMarble", base: 980, sizes: ["600 x 600 mm", "800 x 800 mm", "600 x 1200 mm"], tags: ["marble", "white", "premium"] },
  { name: "Carrara Lux", brandId: "som", category: "Floor", material: "Marble", finish: "Polished", photoKey: "textureLight", base: 1120, sizes: ["800 x 800 mm", "600 x 1200 mm"], tags: ["marble", "grey", "veined"] },
  { name: "Travertine Sand", brandId: "nit", category: "Floor", material: "Stone", finish: "Matt", photoKey: "materialStone", base: 720, sizes: ["600 x 600 mm", "800 x 800 mm"], tags: ["stone", "beige", "natural"] },
  { name: "Urban Concrete", brandId: "agl", category: "Commercial", material: "Concrete", finish: "Matt", photoKey: "materialConcrete", base: 640, sizes: ["600 x 600 mm", "600 x 1200 mm"], tags: ["concrete", "grey", "industrial"] },
  { name: "Terrazzo Fleck", brandId: "sim", category: "Kitchen", material: "Terrazzo", finish: "Satin", photoKey: "materialTerrazzo", base: 860, sizes: ["600 x 600 mm", "300 x 600 mm"], tags: ["terrazzo", "speckled"] },
  { name: "Nordic Oak", brandId: "joh", category: "Floor", material: "Wood-look", finish: "Rustic", photoKey: "materialWood", base: 780, sizes: ["200 x 1200 mm", "300 x 600 mm"], tags: ["wood", "plank", "warm"] },
  { name: "Lime Plaster", brandId: "var", category: "Wall", material: "Plaster-look", finish: "Matt", photoKey: "materialPlaster", base: 540, sizes: ["300 x 450 mm", "300 x 600 mm"], tags: ["plaster", "wall", "textured"] },
  { name: "Onyx Noir", brandId: "kaj", category: "Wall", material: "Marble", finish: "Glossy", photoKey: "collectionWall", base: 1340, sizes: ["600 x 1200 mm", "800 x 800 mm"], tags: ["marble", "black", "feature"] },
  { name: "Bianco Rhombus", brandId: "ori", category: "Bathroom", material: "Ceramic", finish: "Glossy", photoKey: "collectionBath", base: 460, sizes: ["300 x 450 mm", "300 x 300 mm"], tags: ["bathroom", "white", "wall"] },
  { name: "Slate Charco", brandId: "nit", category: "Outdoor", material: "Stone", finish: "Anti-skid", photoKey: "roomOutdoorA", base: 690, sizes: ["300 x 300 mm", "600 x 600 mm"], tags: ["outdoor", "anti-skid", "grey"] },
  { name: "Pietra Grigia", brandId: "som", category: "Floor", material: "Stone", finish: "Matt", photoKey: "collectionFloor", base: 760, sizes: ["600 x 600 mm", "800 x 800 mm"], tags: ["stone", "grey"] },
  { name: "Calacatta Gold", brandId: "sim", category: "Floor", material: "Marble", finish: "Polished", photoKey: "collectionNatural", base: 1480, sizes: ["800 x 800 mm", "600 x 1200 mm"], tags: ["marble", "gold", "premium"] },
  { name: "Clay Terracotta", brandId: "var", category: "Kitchen", material: "Ceramic", finish: "Matt", photoKey: "texturePlaster", base: 520, sizes: ["300 x 300 mm", "300 x 600 mm"], tags: ["terracotta", "warm", "kitchen"] },
  { name: "Walnut Ridge", brandId: "joh", category: "Floor", material: "Wood-look", finish: "Matt", photoKey: "roomBedroomA", base: 840, sizes: ["200 x 1200 mm"], tags: ["wood", "dark", "bedroom"] },
  { name: "Mist Grey", brandId: "agl", category: "Bathroom", material: "Ceramic", finish: "Satin", photoKey: "roomBathB", base: 480, sizes: ["300 x 600 mm", "300 x 450 mm"], tags: ["bathroom", "grey"] },
  { name: "Emperador Brown", brandId: "kaj", category: "Commercial", material: "Marble", finish: "Glossy", photoKey: "roomCommercialB", base: 1180, sizes: ["800 x 800 mm", "600 x 1200 mm"], tags: ["marble", "brown", "lobby"] },
  { name: "Sandstone Beige", brandId: "ori", category: "Outdoor", material: "Stone", finish: "Rustic", photoKey: "roomOutdoorB", base: 620, sizes: ["600 x 600 mm", "300 x 300 mm"], tags: ["outdoor", "beige"] },
  { name: "Pearl White", brandId: "som", category: "Wall", material: "Ceramic", finish: "Glossy", photoKey: "spaceBath", base: 440, sizes: ["300 x 450 mm", "300 x 600 mm"], tags: ["wall", "white", "bathroom"] },
  { name: "Ash Cemento", brandId: "agl", category: "Floor", material: "Concrete", finish: "Matt", photoKey: "materialConcrete", base: 680, sizes: ["600 x 600 mm", "800 x 800 mm"], tags: ["concrete", "grey", "floor"] },
  { name: "Golden Teak", brandId: "joh", category: "Floor", material: "Wood-look", finish: "Matt", photoKey: "materialWood", base: 810, sizes: ["200 x 1200 mm", "300 x 600 mm"], tags: ["wood", "golden", "plank"] },
  { name: "Rosso Levanto", brandId: "kaj", category: "Wall", material: "Marble", finish: "Polished", photoKey: "collectionWall", base: 1420, sizes: ["600 x 1200 mm"], tags: ["marble", "red", "feature"] },
  { name: "Frost Ceramic", brandId: "ori", category: "Bathroom", material: "Ceramic", finish: "Satin", photoKey: "roomBathA", base: 430, sizes: ["300 x 450 mm", "300 x 600 mm"], tags: ["bathroom", "white", "wall"] },
  { name: "Desert Stone", brandId: "nit", category: "Outdoor", material: "Stone", finish: "Anti-skid", photoKey: "roomOutdoorB", base: 650, sizes: ["300 x 300 mm", "600 x 600 mm"], tags: ["outdoor", "sand", "anti-skid"] },
  { name: "Grigio Terrazzo", brandId: "sim", category: "Commercial", material: "Terrazzo", finish: "Satin", photoKey: "materialTerrazzo", base: 900, sizes: ["600 x 600 mm", "800 x 800 mm"], tags: ["terrazzo", "grey", "lobby"] },
  { name: "Cloud Linen", brandId: "var", category: "Wall", material: "Plaster-look", finish: "Matt", photoKey: "texturePlaster", base: 520, sizes: ["300 x 600 mm", "600 x 1200 mm"], tags: ["plaster", "wall", "soft"] },
  { name: "Imperial Beige", brandId: "som", category: "Floor", material: "Marble", finish: "Glossy", photoKey: "textureLight", base: 1050, sizes: ["800 x 800 mm", "600 x 1200 mm"], tags: ["marble", "beige", "floor"] },
];

function buildProducts(): Product[] {
  const out: Product[] = [];
  let n = 0;
  for (const s of series) {
    for (const size of s.sizes) {
      n++;
      const spec = SIZES[size];
      const big = spec.cov; // larger coverage → modestly higher box price
      const price = Math.round((s.base * (0.85 + big / 40)) / 10) * 10;
      const id = "p" + String(n).padStart(2, "0");
      const skuSize = size.replace(/[^0-9x]/g, "").replace("x", "");
      out.push({
        id,
        sku: `${s.brandId.toUpperCase()}-${skuSize}-${String(n).padStart(3, "0")}`,
        name: `${s.name} ${size.split(" ")[0]}`,
        brandId: s.brandId,
        category: s.category,
        material: s.material,
        size,
        finish: s.finish,
        pricePerBox: price,
        boxCoverageSqft: spec.cov,
        piecesPerBox: spec.pcs,
        hsn: "6907",
        photoKey: s.photoKey,
        tags: s.tags,
      });
    }
  }
  return out;
}

export const products = buildProducts();

const shadeLots = ["SH-A1", "SH-A2", "SH-B1", "SH-C2", "SH-D1"];
const calibres = ["C1", "C2", "C3"];

function buildBatches(): Batch[] {
  const out: Batch[] = [];
  products.forEach((p, i) => {
    const count = (i % 3) + 1; // 1–3 batches
    for (let b = 0; b < count; b++) {
      const base = ((i * 7 + b * 13) % 90) + 10;
      const reserved = b === 0 ? (i % 6) * 2 : 0;
      const damaged = i % 9 === 0 && b === 0 ? 2 : 0;
      out.push({
        id: `${p.id}-b${b + 1}`,
        productId: p.id,
        batchNo: `BT${daysAgo(120 - i).replace(/-/g, "").slice(2)}-${b + 1}`,
        godownId: godowns[(i + b) % 3].id,
        rack: `R${((i + b) % 12) + 1}-${String.fromCharCode(65 + (b % 4))}`,
        shade: shadeLots[(i + b) % shadeLots.length],
        calibre: calibres[(i + b) % calibres.length],
        qtyBoxes: base,
        reservedBoxes: Math.min(reserved, base),
        damagedBoxes: damaged,
        costPerBox: Math.round(p.pricePerBox * 0.72),
        receivedOn: daysAgo(((i * 11 + b * 5) % 160) + 5),
      });
    }
  });
  return out;
}

export const batches = buildBatches();

export const suppliers: Supplier[] = [
  { id: "s1", name: "Kajaria Ceramics Depot", city: "Hubli", phone: "+91 98440 11001", gstin: "29AAACK1234M1Z5", outstanding: 184000 },
  { id: "s2", name: "Somany Distributors", city: "Bengaluru", phone: "+91 98440 11002", gstin: "29AABCS5678N1Z2", outstanding: 92500 },
  { id: "s3", name: "Johnson Tiles Agency", city: "Davanagere", phone: "+91 98440 11003", gstin: "29AAACH9012P1Z8", outstanding: 0 },
  { id: "s4", name: "Nitco Surfaces", city: "Pune", phone: "+91 98440 11004", gstin: "27AAACN3456Q1Z1", outstanding: 256000 },
  { id: "s5", name: "Simpolo Vitrified", city: "Morbi", phone: "+91 98440 11005", gstin: "24AAACS7890R1Z4", outstanding: 47800 },
  { id: "s6", name: "Varmora Granito", city: "Morbi", phone: "+91 98440 11006", gstin: "24AAACV2345S1Z9", outstanding: 0 },
  { id: "s7", name: "Orientbell Depot", city: "Hospet", phone: "+91 98440 11007", gstin: "29AAACO6789T1Z3", outstanding: 63000 },
  { id: "s8", name: "AGL Logistics", city: "Belgaum", phone: "+91 98440 11008", gstin: "29AAACA1234U1Z7", outstanding: 118400 },
];

export const purchases: Purchase[] = suppliers.flatMap((s, i) => [
  { id: `pu${i}a`, supplierId: s.id, date: daysAgo(20 + i * 3), boxes: 120 + i * 15, amount: 180000 + i * 24000, status: i % 3 === 0 ? "Received" : "Partial" },
  { id: `pu${i}b`, supplierId: s.id, date: daysAgo(55 + i * 4), boxes: 80 + i * 8, amount: 96000 + i * 12000, status: "Received" },
]);

const custNames = [
  ["Prakash Hegde", "Davanagere", "Retail"],
  ["Lakshmi Interiors", "Davanagere", "Architect"],
  ["Mohan Construction", "Harihar", "Builder"],
  ["Shwetha Shetty", "Davanagere", "Retail"],
  ["Vijay Enterprises", "Chitradurga", "Dealer"],
  ["Anand Kulkarni", "Davanagere", "Retail"],
  ["Spandana Developers", "Davanagere", "Builder"],
  ["Rohini Naik", "Ranebennur", "Retail"],
  ["Studio Veda Architects", "Shivamogga", "Architect"],
  ["Girish Patel", "Davanagere", "Retail"],
  ["Nandi Homes", "Davanagere", "Builder"],
  ["Farhan Khan", "Harihar", "Retail"],
  ["Deepa Reddy", "Davanagere", "Retail"],
  ["Sri Sai Tiles (Dealer)", "Jagalur", "Dealer"],
  ["Kavya Joshi", "Davanagere", "Architect"],
  ["Suresh Gowda", "Davanagere", "Retail"],
] as const;

export const customers: Customer[] = custNames.map(([name, city, type], i) => ({
  id: "c" + String(i + 1).padStart(2, "0"),
  name: name as string,
  phone: `+91 9${String(810000000 + i * 111111).slice(0, 9)}`,
  city: city as string,
  type: type as Customer["type"],
  gstin: type === "Dealer" || type === "Builder" ? `29AAAPC${1000 + i}R1Z${i % 9}` : undefined,
  createdOn: daysAgo(200 - i * 9),
  favorites: [products[i % products.length].id, products[(i * 3 + 2) % products.length].id],
}));

const interests = ["Living room floor", "Master bath", "Kitchen backsplash", "Full home", "Office lobby", "Terrace", "Guest bathroom", "Showroom display"];
export const enquiries: Enquiry[] = customers.slice(0, 14).map((c, i) => {
  const statuses: Enquiry["status"][] = ["New", "Quoted", "Won", "Lost", "Follow-up", "Quoted", "Won", "Follow-up"];
  const st = statuses[i % statuses.length];
  return {
    id: "e" + String(i + 1).padStart(2, "0"),
    customerId: c.id,
    date: daysAgo((i * 5) % 40),
    source: (["Walk-in", "WhatsApp", "Phone", "Referral", "Instagram"] as const)[i % 5],
    interest: interests[i % interests.length],
    status: st,
    assignedTo: "u3",
    note: "Looking for options within budget. Shared sample shades.",
    lostReason: st === "Lost" ? "Chose a cheaper local supplier" : undefined,
    followUpOn: st === "Follow-up" ? inDays((i % 5) + 1) : undefined,
  };
});

function buildQuotations(): Quotation[] {
  const out: Quotation[] = [];
  const statuses: Quotation["status"][] = ["Draft", "Sent", "Approved", "Converted", "Rejected", "Sent", "Approved", "Converted"];
  for (let i = 0; i < 22; i++) {
    const cust = customers[i % customers.length];
    const nLines = (i % 3) + 1;
    const lines = Array.from({ length: nLines }, (_, k) => {
      const p = products[(i * 2 + k * 5) % products.length];
      const sizes = [
        [10, 12],
        [8, 10],
        [6, 4],
        [12, 15],
      ][(i + k) % 4];
      return {
        productId: p.id,
        room: interests[(i + k) % interests.length],
        length: sizes[0],
        width: sizes[1],
        unit: "ft" as const,
        wastagePct: 10,
        boxes: Math.ceil((sizes[0] * sizes[1] * 1.1) / p.boxCoverageSqft),
        rate: p.pricePerBox,
      };
    });
    out.push({
      id: "q" + String(i + 1).padStart(2, "0"),
      number: `QT-${daysAgo(0).slice(0, 4)}-${String(i + 1).padStart(4, "0")}`,
      customerId: cust.id,
      date: daysAgo((i * 3) % 45),
      status: statuses[i % statuses.length],
      lines,
      discountPct: i % 4 === 0 ? 8 : i % 3 === 0 ? 5 : 0,
      gstPct: 18,
      salespersonId: "u3",
      note: "",
    });
  }
  return out;
}

export const quotations = buildQuotations();

function lineAmount(q: Quotation): number {
  const sub = q.lines.reduce((s, l) => s + l.boxes * l.rate, 0);
  const taxable = sub - (sub * q.discountPct) / 100;
  return Math.round(taxable * (1 + q.gstPct / 100));
}

function buildInvoices(): Invoice[] {
  const converted = quotations.filter((q) => q.status === "Converted" || q.status === "Approved");
  return converted.slice(0, 16).map((q, i) => {
    const amount = lineAmount(q);
    const paidFull = i % 3 === 0;
    const partial = i % 3 === 1;
    const payments = paidFull
      ? [{ date: q.date, amount, mode: "UPI" as const }]
      : partial
        ? [{ date: q.date, amount: Math.round(amount * 0.5), mode: "Bank" as const }]
        : [];
    return {
      id: "inv" + String(i + 1).padStart(2, "0"),
      number: `INV-${daysAgo(0).slice(0, 4)}-${String(i + 1).padStart(4, "0")}`,
      quotationId: q.id,
      customerId: q.customerId,
      date: q.date,
      amount,
      status: paidFull ? "Paid" : partial ? "Partial" : "Unpaid",
      dueDate: inDays(15 - i),
      payments,
    };
  });
}

export const invoices = buildInvoices();

export const deliveries: Delivery[] = invoices.slice(0, 11).map((inv, i) => {
  const cust = customers.find((c) => c.id === inv.customerId)!;
  const statuses: Delivery["status"][] = ["Delivered", "Scheduled", "Dispatched", "Delivered", "Failed", "Scheduled", "Delivered", "Dispatched", "Scheduled", "Delivered", "Scheduled"];
  const st = statuses[i % statuses.length];
  return {
    id: "d" + String(i + 1).padStart(2, "0"),
    ref: inv.number,
    customerId: inv.customerId,
    date: st === "Scheduled" ? inDays((i % 4) + 1) : daysAgo(i % 10),
    slot: ["9 AM – 12 PM", "12 PM – 3 PM", "3 PM – 6 PM"][i % 3],
    status: st,
    driver: ["Imran Shaikh", "Basava K", "Ramesh N"][i % 3],
    vehicle: ["KA-17-C-4521", "KA-17-D-8890", "KA-17-A-2234"][i % 3],
    address: `${cust.name}, ${cust.city}`,
    boxes: 20 + (i % 5) * 8,
    otp: String(100000 + i * 4321).slice(0, 6),
    signedBy: st === "Delivered" ? cust.name.split(" ")[0] : undefined,
    photoKeys: st === "Delivered" ? (["roomLivingA", "spaceLiving"] as Delivery["photoKeys"]) : undefined,
    confirmedAt: st === "Delivered" ? daysAgo(i % 10) : undefined,
    failReason: st === "Failed" ? "Customer not reachable at delivery address" : undefined,
  };
});

export const projects: Project[] = [
  { id: "pr1", title: "Hegde Residence — Living & Dining", room: "Living", client: "Prakash Hegde", area: "1,450 sqft", productIds: [products[0].id, products[5].id], photoKey: "roomLivingA", galleryKeys: ["roomLivingA", "roomLivingB", "spaceLiving"], completedOn: daysAgo(40), note: "Statuario floor carried from living into dining for continuity." },
  { id: "pr2", title: "Shetty Master Bathroom", room: "Bathroom", client: "Shwetha Shetty", area: "120 sqft", productIds: [products[8].id, products[14].id], photoKey: "roomBathA", galleryKeys: ["roomBathA", "roomBathB", "spaceBath"], completedOn: daysAgo(62), note: "One stone family across floor and wall, matt underfoot." },
  { id: "pr3", title: "Spandana Sample Kitchen", room: "Kitchen", client: "Spandana Developers", area: "210 sqft", productIds: [products[4].id, products[12].id], photoKey: "roomKitchenA", galleryKeys: ["roomKitchenA", "roomKitchenB", "spaceKitchen"], completedOn: daysAgo(18), note: "Terrazzo backsplash against terracotta floor." },
  { id: "pr4", title: "Nandi Homes Terrace", room: "Exterior", client: "Nandi Homes", area: "900 sqft", productIds: [products[9].id, products[16].id], photoKey: "roomOutdoorA", galleryKeys: ["roomOutdoorA", "roomOutdoorB"], completedOn: daysAgo(85), note: "Anti-skid slate for a shaded rooftop terrace." },
  { id: "pr5", title: "Reddy Bedroom Suite", room: "Bedroom", client: "Deepa Reddy", area: "340 sqft", productIds: [products[13].id], photoKey: "roomBedroomA", galleryKeys: ["roomBedroomA", "roomBedroomB"], completedOn: daysAgo(30), note: "Walnut wood-look plank, warm underfoot." },
  { id: "pr6", title: "Vijay Enterprises Showroom", room: "Commercial", client: "Vijay Enterprises", area: "2,100 sqft", productIds: [products[15].id, products[3].id], photoKey: "roomCommercialA", galleryKeys: ["roomCommercialA", "roomCommercialB"], completedOn: daysAgo(110), note: "Emperador marble lobby with concrete back-of-house." },
  { id: "pr7", title: "Kulkarni Living Room", room: "Living", client: "Anand Kulkarni", area: "520 sqft", productIds: [products[10].id], photoKey: "roomLivingB", galleryKeys: ["roomLivingB", "spaceLiving"], completedOn: daysAgo(52), note: "Pietra Grigia large format, minimal joints." },
  { id: "pr8", title: "Khan Guest Bath", room: "Bathroom", client: "Farhan Khan", area: "70 sqft", productIds: [products[17].id], photoKey: "roomBathB", galleryKeys: ["roomBathB", "spaceBath"], completedOn: daysAgo(14), note: "Pearl white gloss, bright compact bathroom." },
  { id: "pr9", title: "Studio Veda Office", room: "Commercial", client: "Studio Veda Architects", area: "1,800 sqft", productIds: [products[3].id], photoKey: "roomCommercialB", galleryKeys: ["roomCommercialB", "roomCommercialA"], completedOn: daysAgo(72), note: "Urban concrete throughout an open-plan studio." },
  { id: "pr10", title: "Joshi Kitchen Remodel", room: "Kitchen", client: "Kavya Joshi", area: "160 sqft", productIds: [products[12].id], photoKey: "roomKitchenB", galleryKeys: ["roomKitchenB", "spaceKitchen"], completedOn: daysAgo(26), note: "Clay terracotta floor, warm cabinetry." },
  { id: "pr11", title: "Gowda Entrance Court", room: "Exterior", client: "Suresh Gowda", area: "430 sqft", productIds: [products[16].id], photoKey: "roomOutdoorB", galleryKeys: ["roomOutdoorB", "roomOutdoorA"], completedOn: daysAgo(96), note: "Sandstone beige, rustic finish for grip." },
  { id: "pr12", title: "Naik Apartment", room: "Living", client: "Rohini Naik", area: "680 sqft", productIds: [products[2].id, products[6].id], photoKey: "spaceLiving", galleryKeys: ["spaceLiving", "roomLivingA"], completedOn: daysAgo(8), note: "Travertine floor with a lime-plaster feature wall." },
];

export const notifications: Notification[] = [
  { id: "n1", kind: "payment", text: `Payment of ₹46,000 overdue from Mohan Construction`, date: daysAgo(0), read: false },
  { id: "n2", kind: "stock", text: "Urban Concrete 600×600 is low — 12 boxes left", date: daysAgo(0), read: false },
  { id: "n3", kind: "delivery", text: "Delivery to Nandi Homes scheduled for tomorrow", date: daysAgo(1), read: false },
  { id: "n4", kind: "quote", text: "Quotation QT approved by Lakshmi Interiors", date: daysAgo(1), read: true },
  { id: "n5", kind: "stock", text: "2 boxes of Statuario Bianco marked damaged", date: daysAgo(2), read: true },
  { id: "n6", kind: "delivery", text: "Delivery to Spandana Developers failed — reattempt needed", date: daysAgo(2), read: false },
  { id: "n7", kind: "payment", text: "₹1.28 L received from Vijay Enterprises", date: daysAgo(3), read: true },
  { id: "n8", kind: "system", text: "Demo data reset available in Settings", date: daysAgo(4), read: true },
];

export const audit: AuditEntry[] = [
  { id: "a1", actor: "Anita Rao", action: "Created quotation QT-0022 for Suresh Gowda", date: daysAgo(0) },
  { id: "a2", actor: "Sunil Patil", action: "Received 120 boxes from Kajaria Ceramics Depot", date: daysAgo(0) },
  { id: "a3", actor: "Imran Shaikh", action: "Marked delivery D01 as delivered with signature", date: daysAgo(1) },
  { id: "a4", actor: "Rajesh Ladwa", action: "Approved 8% discount on Nandi Homes order", date: daysAgo(1) },
  { id: "a5", actor: "Sunil Patil", action: "Transferred 15 boxes from Highway Godown to Main Store", date: daysAgo(2) },
  { id: "a6", actor: "Anita Rao", action: "Converted quotation QT-0018 to invoice INV-0012", date: daysAgo(2) },
  { id: "a7", actor: "Sunil Patil", action: "Marked 2 boxes of Statuario Bianco as damaged", date: daysAgo(3) },
  { id: "a8", actor: "Anita Rao", action: "Recorded ₹1.28 L payment from Vijay Enterprises", date: daysAgo(3) },
];

export function seedData(): ERPData {
  return {
    products,
    brands,
    godowns,
    batches,
    suppliers,
    purchases,
    customers,
    enquiries,
    quotations,
    invoices,
    deliveries,
    projects,
    notifications,
    audit,
  };
}
