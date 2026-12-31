import Image from "next/image";
import type { Product } from "@/lib/erp/types";
import { productPhoto } from "@/lib/erp/metrics";

/** Square product image via the shared Pexels loader. */
export function ProductThumb({
  product,
  ratio = "1 / 1",
  sizes = "120px",
  className = "",
}: {
  product: Product;
  ratio?: string;
  sizes?: string;
  className?: string;
}) {
  const photo = productPhoto(product);
  return (
    <div
      className={`relative overflow-hidden rounded-[var(--r-sm)] bg-[var(--panel-3)] ${className}`}
      style={{ aspectRatio: ratio }}
    >
      <Image src={photo.src} alt={photo.alt} fill sizes={sizes} quality={70} className="object-cover" />
    </div>
  );
}
