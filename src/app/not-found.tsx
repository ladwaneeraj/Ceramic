import Link from "next/link";
import { Button } from "@/components/ui";

export default function NotFound() {
  return (
    <section className="flex min-h-[80svh] items-center bg-ivory">
      <div className="shell py-32">
        <p className="eyebrow text-taupe">404</p>
        <h1 className="display d-1 mt-7 max-w-[16ch]">
          This surface is not where we left it.
        </h1>
        <p className="lede mt-7 max-w-md">
          The page you were after does not exist. The collections are a good place
          to pick the thread back up.
        </p>
        <div className="mt-10 flex flex-wrap gap-3">
          <Button href="/collections/">Discover the Collections</Button>
          <Button href="/" variant="ghost">
            Back to Home
          </Button>
        </div>
        <p className="mt-12 text-[0.85rem] text-ink/60">
          Or{" "}
          <Link href="/contact/" className="link-quiet text-ink/70">
            start a conversation
          </Link>
          .
        </p>
      </div>
    </section>
  );
}
