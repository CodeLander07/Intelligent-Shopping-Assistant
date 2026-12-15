"use client";

import Image from "next/image";
import Link from "next/link";
import { ArrowDown, ArrowUpRight, Gift, Heart, LoaderCircle, Package, Search, ShoppingBag, ShoppingCart, Sparkles, Star, Tags, type LucideIcon } from "lucide-react";
import { motion, useReducedMotion } from "motion/react";
import { type FormEvent, useState } from "react";

type Product = {
  id: number;
  name: string;
  brand?: string | null;
  image_url?: string | null;
  price: number | string;
  mrp?: number | string | null;
  rating?: number | string | null;
  product_url?: string | null;
};
type ProductResponse = Product[] | { products: Product[] } | { items: Product[] };
type FloatingIcon = { Icon: LucideIcon; position: string; delay: number; duration: number; rotation: number };

const floatingIcons: FloatingIcon[] = [
  { Icon: ShoppingBag, position: "left-[5%] top-[19%]", delay: 0, duration: 5.1, rotation: 3 },
  { Icon: Sparkles, position: "left-[16%] top-[9%]", delay: 0.6, duration: 4.4, rotation: -4 },
  { Icon: Package, position: "left-[3%] bottom-[24%]", delay: 1.2, duration: 6.3, rotation: 3 },
  { Icon: ShoppingCart, position: "right-[5%] top-[18%]", delay: 0.9, duration: 5.8, rotation: -3 },
  { Icon: Gift, position: "right-[15%] top-[7%]", delay: 1.5, duration: 4.9, rotation: 4 },
  { Icon: Tags, position: "right-[3%] bottom-[23%]", delay: 0.3, duration: 6.7, rotation: -3 },
  { Icon: Heart, position: "right-[13%] bottom-[10%]", delay: 1.8, duration: 5.4, rotation: 4 },
];
const API_URL = process.env.NEXT_PUBLIC_API_URL;
const FETCH_LIMIT = 24;
const VISIBLE_STEP = 4;

function formatPrice(value: number | string) {
  return new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 }).format(Number(value));
}

function FloatingIcons({ reduceMotion }: { reduceMotion: boolean }) {
  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 hidden overflow-hidden sm:block">
      {floatingIcons.map(({ Icon, position, delay, duration, rotation }, index) => (
        <motion.div
          key={index}
          className={`absolute ${position} ${index === 0 || index === 3 ? "flex" : "hidden lg:flex"}`}
          initial={reduceMotion ? false : { opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.5, delay: reduceMotion ? 0 : 0.6 + index * 0.07, ease: "easeOut" }}
        >
          <motion.span
            className="flex size-14 items-center justify-center rounded-2xl bg-[#5855E5]/[0.055] text-[#5855E5]/55 shadow-[0_12px_30px_rgba(88,85,229,0.07)] lg:size-16"
            animate={reduceMotion ? undefined : { y: [-6, 6, -6], rotate: [-rotation, rotation, -rotation] }}
            transition={reduceMotion ? undefined : { duration, delay, ease: "easeInOut", repeat: Infinity }}
          >
            <Icon className={index === 2 || index === 3 ? "size-8" : "size-7"} strokeWidth={1.5} />
          </motion.span>
        </motion.div>
      ))}
    </div>
  );
}

function ProductSkeletons() {
  return (
    <div role="status" aria-label="Finding products" className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4 lg:gap-6">
      <span className="sr-only">Finding products for you…</span>
      {Array.from({ length: VISIBLE_STEP }, (_, index) => (
        <div key={index} aria-hidden="true" className="overflow-hidden rounded-2xl bg-white shadow-[0_10px_32px_rgba(88,85,229,0.07)] motion-safe:animate-pulse">
          <div className="aspect-[4/5] bg-[#5855E5]/[0.055]" />
          <div className="space-y-3 p-4">
            <div className="h-3 w-1/3 rounded-full bg-[#5855E5]/10" />
            <div className="h-4 w-5/6 rounded-full bg-slate-100" />
            <div className="h-4 w-2/3 rounded-full bg-slate-100" />
            <div className="h-5 w-1/3 rounded-full bg-[#5855E5]/10" />
          </div>
        </div>
      ))}
    </div>
  );
}

export default function Home() {
  const reduceMotion = useReducedMotion() ?? false;
  const [query, setQuery] = useState("");
  const [searchedQuery, setSearchedQuery] = useState("");
  const [products, setProducts] = useState<Product[]>([]);
  const [visibleCount, setVisibleCount] = useState(VISIBLE_STEP);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [hasSearched, setHasSearched] = useState(false);

  async function handleSearch(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const search = query.trim();
    if (!search || loading) return;
    setLoading(true);
    setError("");
    setHasSearched(true);
    setSearchedQuery(search);
    setProducts([]);
    setVisibleCount(VISIBLE_STEP);
    try {
      const url = new URL("/products/search", API_URL);
      url.searchParams.set("q", search);
      url.searchParams.set("limit", String(FETCH_LIMIT));
      const response = await fetch(url.toString(), { cache: "no-store" });
      if (!response.ok) throw new Error(`Search request failed (${response.status})`);
      const result: ProductResponse = await response.json();
      const rows = Array.isArray(result) ? result : "products" in result ? result.products : result.items;
      if (!Array.isArray(rows)) throw new Error("Invalid product response from the server.");
      setProducts(rows);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Unable to fetch products.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="min-h-screen overflow-x-hidden bg-white text-[#171717]">
      <header className="mx-auto flex w-full max-w-7xl items-center justify-between px-5 py-5 sm:px-8 lg:px-10">
        <motion.div initial={reduceMotion ? false : { opacity: 0, scale: 0.88 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.5, ease: "easeOut" }}>
          <Link href="/" aria-label="Seekora homepage" className="flex items-center gap-2 text-xl font-extrabold tracking-tight">
            <Image src="/logo.png" alt="" width={44} height={44} priority className="size-11 object-contain" />
            <span>Seekora<span className="text-[#5855E5]">.</span></span>
          </Link>
        </motion.div>
        <motion.div initial={reduceMotion ? false : { opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.5, delay: reduceMotion ? 0 : 0.18, ease: "easeOut" }} className="hidden rounded-full bg-[#5855E5]/[0.06] px-4 py-2 text-xs font-semibold text-[#5855E5] sm:block">
          Intelligent product discovery
        </motion.div>
      </header>

      <motion.section
        layout={!reduceMotion}
        transition={{ layout: { duration: 0.55, ease: "easeOut" } }}
        className={`relative mx-auto flex w-full max-w-7xl items-center justify-center px-5 text-center sm:px-8 lg:px-10 ${hasSearched ? "pb-12 pt-9 sm:pb-16 sm:pt-12" : "min-h-[72vh] py-20"}`}
      >
        {!hasSearched && <FloatingIcons reduceMotion={reduceMotion} />}
        <div className="relative z-10 flex w-full max-w-4xl flex-col items-center">
          <motion.span initial={reduceMotion ? false : { opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5, delay: reduceMotion ? 0 : 0.2, ease: "easeOut" }} className="mb-5 rounded-full bg-[#5855E5]/[0.08] px-4 py-2 text-xs font-bold tracking-[0.14em] text-[#5855E5]">
            THE SMARTER WAY TO SHOP
          </motion.span>
          <motion.h1 initial={reduceMotion ? false : { opacity: 0, y: 22 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.65, delay: reduceMotion ? 0 : 0.28, ease: "easeOut" }} className="max-w-3xl text-4xl font-extrabold leading-[1.12] tracking-tight sm:text-5xl lg:text-6xl">
            Find it smarter. <span className="text-[#5855E5]">Shop it better.</span>
          </motion.h1>
          <motion.p initial={reduceMotion ? false : { opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, delay: reduceMotion ? 0 : 0.4, ease: "easeOut" }} className="mt-5 max-w-2xl text-base leading-relaxed text-[#737373] sm:text-lg">
            Discover products effortlessly with intelligent search, personalized discovery, and a simpler shopping experience.
          </motion.p>
          <motion.form
            onSubmit={handleSearch}
            role="search"
            initial={reduceMotion ? false : { opacity: 0, scale: 0.97, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            transition={{ duration: 0.6, delay: reduceMotion ? 0 : 0.52, ease: "easeOut" }}
            className="mt-9 flex w-full max-w-2xl items-center gap-2 rounded-2xl bg-white p-2 shadow-[0_12px_42px_rgba(88,85,229,0.13)] ring-1 ring-[#5855E5]/[0.06] transition-shadow duration-300 focus-within:shadow-[0_15px_48px_rgba(88,85,229,0.17)] focus-within:ring-2 focus-within:ring-[#5855E5]/30"
          >
            <Search aria-hidden="true" className="ml-2 size-5 shrink-0 text-[#737373] sm:ml-3" strokeWidth={1.8} />
            <input aria-label="Search products" className="min-w-0 flex-1 bg-transparent px-1 py-3 text-sm outline-none placeholder:text-[#737373] sm:text-base" placeholder="Try black running shoes under ₹2000" value={query} onChange={(event) => setQuery(event.target.value)} />
            <button type="submit" disabled={loading || !query.trim()} className="inline-flex min-h-11 shrink-0 items-center justify-center gap-2 rounded-xl bg-[#5855E5] px-4 text-sm font-semibold text-white transition-all duration-200 motion-safe:hover:scale-[1.03] hover:bg-[#4744cc] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#5855E5] disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:scale-100 sm:px-6">
              {loading && <LoaderCircle aria-hidden="true" className="size-4 motion-safe:animate-spin" />}
              {loading ? "Searching" : "Search"}
            </button>
          </motion.form>
          {!hasSearched && <motion.p initial={reduceMotion ? false : { opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.5, delay: reduceMotion ? 0 : 0.65 }} className="mt-5 text-sm text-[#737373]">Try shoes, watches, t-shirts or anything you love.</motion.p>}
        </div>
      </motion.section>

      {hasSearched && (
        <motion.section aria-live="polite" aria-busy={loading} initial={reduceMotion ? false : { opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5, ease: "easeOut" }} className="mx-auto w-full max-w-7xl px-5 pb-20 sm:px-8 lg:px-10">
          <div className="mb-8 flex flex-wrap items-end justify-between gap-3">
            <div>
              <span className="text-xs font-bold tracking-[0.15em] text-[#5855E5]">CURATED FOR YOU</span>
              <h2 className="mt-2 text-2xl font-bold tracking-tight sm:text-3xl">Search results <span className="font-normal text-[#737373]">for “{searchedQuery}”</span></h2>
            </div>
            {!loading && !error && <span className="text-sm text-[#737373]">Showing {Math.min(visibleCount, products.length)} of {products.length}</span>}
          </div>
          {loading && <ProductSkeletons />}
          {error && <div role="alert" className="rounded-2xl bg-red-50 p-6 text-red-700">{error} Please try again.</div>}
          {!loading && !error && products.length === 0 && <div className="rounded-2xl bg-[#5855E5]/[0.045] px-6 py-16 text-center text-[#737373]">No products found. Try a different search.</div>}
          {!loading && !error && products.length > 0 && (
            <>
              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4 lg:gap-6">
                {products.slice(0, visibleCount).map((product, index) => (
                  <motion.article key={product.id} initial={reduceMotion ? false : { opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} whileHover={reduceMotion ? undefined : { y: -4, transition: { duration: 0.25, delay: 0 } }} transition={{ duration: 0.4, delay: reduceMotion ? 0 : (index % VISIBLE_STEP) * 0.06, ease: "easeOut" }} className="group overflow-hidden rounded-2xl bg-white shadow-[0_8px_28px_rgba(88,85,229,0.08)] transition-shadow duration-300 hover:shadow-[0_16px_40px_rgba(88,85,229,0.16)]">
                    <div className="flex aspect-[4/5] items-center justify-center overflow-hidden bg-[#5855E5]/[0.035] text-sm text-[#737373]">
                      {product.image_url ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img src={product.image_url} alt={product.name} loading="lazy" className="h-full w-full object-cover transition-transform duration-300 motion-safe:group-hover:scale-[1.04]" onError={(event) => { event.currentTarget.style.display = "none"; }} />
                      ) : "Image unavailable"}
                    </div>
                    <div className="space-y-2 p-4">
                      <div className="flex items-center justify-between gap-2 text-xs text-[#737373]">
                        <span className="truncate font-semibold uppercase tracking-wide text-[#5855E5]">{product.brand || "Product"}</span>
                        {Number(product.rating) > 0 && <span className="inline-flex shrink-0 items-center gap-1"><Star aria-hidden="true" className="size-3 fill-[#5855E5] text-[#5855E5]" />{Number(product.rating).toFixed(1)}</span>}
                      </div>
                      <h3 title={product.name} className="line-clamp-2 min-h-10 text-sm font-semibold leading-5">{product.name}</h3>
                      <div className="flex flex-wrap items-center gap-2">
                        <strong className="text-base">{formatPrice(product.price)}</strong>
                        {product.mrp && Number(product.mrp) > Number(product.price) && <del className="text-sm text-[#737373]">{formatPrice(product.mrp)}</del>}
                      </div>
                      {product.product_url && <a href={product.product_url} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 pt-1 text-sm font-semibold text-[#5855E5] hover:underline">View product <ArrowUpRight aria-hidden="true" className="size-4" /></a>}
                    </div>
                  </motion.article>
                ))}
              </div>
              {visibleCount < products.length && <div className="mt-10 flex justify-center"><button type="button" onClick={() => setVisibleCount((count) => count + VISIBLE_STEP)} className="inline-flex items-center gap-2 rounded-xl bg-[#5855E5] px-8 py-3 font-semibold text-white transition-all duration-200 motion-safe:hover:scale-[1.03] hover:bg-[#4744cc] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#5855E5]">See More <ArrowDown aria-hidden="true" className="size-4" /></button></div>}
            </>
          )}
        </motion.section>
      )}
      <footer className="px-5 py-8 text-center text-xs text-[#737373]">Seekora · Intelligent Shopping Assistant</footer>
    </main>
  );
}
