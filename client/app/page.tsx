"use client";

import Image from "next/image";
import Link from "next/link";
import { FormEvent, useState } from "react";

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

const API_URL = process.env.NEXT_PUBLIC_API_URL ;
const FETCH_LIMIT = 24;
const VISIBLE_STEP = 4;

function formatPrice(value: number | string) {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(Number(value));
}

export default function Home() {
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
      const rows = Array.isArray(result)
        ? result
        : "products" in result
          ? result.products
          : result.items;

      if (!Array.isArray(rows)) throw new Error("Invalid product response from the server.");
      setProducts(rows);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Unable to fetch products.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="min-h-screen bg-white text-slate-900">
      <header className="mx-auto flex w-full max-w-7xl items-center justify-between border-b border-slate-100 px-5 py-5 sm:px-8 lg:px-10">
        <Link href="/" aria-label="ShopLens homepage" className="flex items-center gap-2.5 text-xl font-extrabold tracking-tight">
          <Image src="/logo.png" alt="" width={44} height={44} priority className="size-11 object-contain" />
          <span>ShopLens<span className="text-[#5855E5]">.</span></span>
        </Link>
        <span className="hidden rounded-full border border-[#5855E5]/20 bg-[#5855E5]/5 px-4 py-2 text-xs font-semibold text-[#5855E5] sm:inline-block">
          Intelligent product discovery
        </span>
      </header>

      <section className={`mx-auto flex max-w-4xl flex-col items-center px-5 text-center transition-all duration-300 ${hasSearched ? "pb-12 pt-12 sm:pt-16" : "min-h-[65vh] justify-center py-20"}`}>
        <span className="mb-5 rounded-full bg-[#5855E5]/10 px-4 py-2 text-xs font-bold tracking-[0.14em] text-[#5855E5]">
          THE SMARTER WAY TO SHOP
        </span>
        <h1 className="text-4xl font-extrabold leading-tight tracking-tight sm:text-5xl lg:text-6xl">
          Discover what <span className="text-[#5855E5]">fits you.</span>
        </h1>
        <p className="mt-4 text-base leading-relaxed text-slate-500 sm:text-lg">
          Describe what you&apos;re looking for. We&apos;ll help you find it.
        </p>

        <form onSubmit={handleSearch} role="search" className="mt-9 flex w-full max-w-2xl items-center gap-2 rounded-2xl border border-slate-200 bg-white p-2 shadow-[0_8px_40px_rgba(21,25,65,0.07)] focus-within:border-[#5855E5] focus-within:ring-2 focus-within:ring-[#5855E5]/10">
          <svg aria-hidden="true" className="ml-3 size-5 shrink-0 text-slate-400" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round">
            <circle cx="10.8" cy="10.8" r="7" /><path d="m16 16 5 5" />
          </svg>
          <input
            aria-label="Search products"
            className="min-w-0 flex-1 bg-transparent px-1 py-3 text-sm outline-none placeholder:text-slate-400 sm:text-base"
            placeholder="Try 'black running shoes under ₹2000'"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
          />
          <button
            type="submit"
            disabled={loading || !query.trim()}
            className="shrink-0 rounded-xl bg-[#5855E5] px-4 py-3 text-sm font-semibold text-white transition hover:bg-[#4744cc] disabled:cursor-not-allowed disabled:opacity-50 sm:px-6"
          >
            {loading ? "Searching…" : "Search"}
            <span className="ml-2 hidden sm:inline" aria-hidden="true">↗</span>
          </button>
        </form>
        {!hasSearched && <p className="mt-4 text-sm text-slate-400">Try shoes, watches, t-shirts or anything you love.</p>}
      </section>

      {hasSearched && (
        <section aria-live="polite" className="mx-auto w-full max-w-7xl px-5 pb-20 sm:px-8 lg:px-10">
          <div className="mb-8 flex flex-wrap items-end justify-between gap-3 border-t border-slate-100 pt-8">
            <div>
              <span className="text-xs font-bold tracking-[0.15em] text-[#5855E5]">CURATED FOR YOU</span>
              <h2 className="mt-2 text-2xl font-bold tracking-tight sm:text-3xl">
                Search results <span className="font-normal text-slate-500">for “{searchedQuery}”</span>
              </h2>
            </div>
            {!loading && !error && (
              <span className="text-sm text-slate-500">Showing {Math.min(visibleCount, products.length)} of {products.length}</span>
            )}
          </div>

          {loading && <div className="rounded-2xl bg-slate-50 px-6 py-16 text-center text-slate-500">Finding products for you…</div>}
          {error && <div role="alert" className="rounded-2xl border border-red-200 bg-red-50 p-6 text-red-700">{error} Check that FastAPI is running and CORS is configured.</div>}
          {!loading && !error && products.length === 0 && (
            <div className="rounded-2xl bg-slate-50 px-6 py-16 text-center text-slate-500">No products found. Try a different search.</div>
          )}

          {!loading && !error && products.length > 0 && (
            <>
              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4 lg:gap-6">
                {products.slice(0, visibleCount).map((product) => (
                  <article key={product.id} className="group overflow-hidden rounded-2xl border border-slate-100 bg-white shadow-sm transition hover:-translate-y-1 hover:shadow-lg">
                    <div className="flex aspect-[4/5] items-center justify-center overflow-hidden bg-slate-50 text-sm text-slate-400">
                      {product.image_url ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={product.image_url}
                          alt={product.name}
                          loading="lazy"
                          className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.04]"
                          onError={(event) => {event.currentTarget.style.display = "none";}}
                        />
                      ) : "Image unavailable"}
                    </div>
                    <div className="space-y-2 p-4">
                      <div className="flex items-center justify-between gap-2 text-xs text-slate-500">
                        <span className="truncate font-semibold uppercase tracking-wide text-[#5855E5]">{product.brand || "Product"}</span>
                        {Number(product.rating) > 0 && <span className="shrink-0">★ {Number(product.rating).toFixed(1)}</span>}
                      </div>
                      <h3 title={product.name} className="line-clamp-2 min-h-10 text-sm font-semibold leading-5">{product.name}</h3>
                      <div className="flex flex-wrap items-center gap-2">
                        <strong className="text-base">{formatPrice(product.price)}</strong>
                        {product.mrp && Number(product.mrp) > Number(product.price) && (
                          <del className="text-sm text-slate-400">{formatPrice(product.mrp)}</del>
                        )}
                      </div>
                      {product.product_url && (
                        <a href={product.product_url} target="_blank" rel="noopener noreferrer" className="inline-flex pt-1 text-sm font-semibold text-[#5855E5] hover:underline">
                          View product ↗
                        </a>
                      )}
                    </div>
                  </article>
                ))}
              </div>
              {visibleCount < products.length && (
                <div className="mt-10 flex justify-center">
                  <button
                    type="button"
                    onClick={() => setVisibleCount((count) => count + VISIBLE_STEP)}
                    className="rounded-xl bg-[#5855E5] px-8 py-3 font-semibold text-white transition hover:bg-[#4744cc]"
                  >
                    See More <span aria-hidden="true" className="ml-2">↓</span>
                  </button>
                </div>
              )}
            </>
          )}
        </section>
      )}

      <footer className="border-t border-slate-100 px-5 py-6 text-center text-xs text-slate-400">ShopLens · Intelligent Shopping Assistant</footer>
    </main>
  );
}
