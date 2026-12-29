"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowRight, Layers, RefreshCw, Search } from "lucide-react";
import { CategoryDetailsModal } from "@/components/home/CategoryDetailsModal";
import { Button } from "@/components/ui/button";
import { useSession } from "@/lib/auth-client";
import {
  fetchActiveCategories,
  type WasteCategory,
} from "@/lib/categories-api";

export default function WasteCategoriesPage() {
  const { data: session } = useSession();
  const pickupHref = session?.user ? "/dashboard/request-pickup" : "/login";

  const [categories, setCategories] = useState<WasteCategory[]>([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [selectedCategory, setSelectedCategory] =
    useState<WasteCategory | null>(null);

  const loadCategories = async () => {
    setLoading(true);
    setError("");
    try {
      const data = await fetchActiveCategories();
      setCategories(data);
    } catch {
      setError("Unable to load waste categories from the backend.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void loadCategories();
  }, []);

  const filteredCategories = useMemo(() => {
    const query = search.trim().toLowerCase();
    if (!query) return categories;
    return categories.filter(
      (cat) =>
        cat.name.toLowerCase().includes(query) ||
        cat.description.toLowerCase().includes(query) ||
        cat.examples?.some((ex) => ex.toLowerCase().includes(query))
    );
  }, [categories, search]);

  return (
    <div className="pb-20">
      <section className="border-b border-border/60 bg-gradient-to-b from-emerald-50/70 to-background py-14 dark:from-emerald-950/25">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
            <div className="max-w-2xl space-y-3">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-500/25 bg-emerald-500/10 px-3 py-1 text-xs font-semibold text-emerald-700 dark:text-emerald-300">
                <Layers className="h-3.5 w-3.5" />
                Waste Categories
              </span>
              <h1 className="text-3xl font-extrabold tracking-tight text-foreground sm:text-4xl">
                Accepted Waste &amp; Collection Pricing
              </h1>
              <p className="text-sm leading-relaxed text-muted-foreground sm:text-base">
                Browse all active waste categories available for doorstep
                collection, accepted material examples, and transparent per-kg
                pricing.
              </p>
            </div>

            <div className="relative w-full md:w-80">
              <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <input
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search category or item..."
                className="h-11 w-full rounded-xl border border-input bg-card pr-4 pl-10 text-sm text-foreground outline-none focus:border-emerald-600 focus:ring-2 focus:ring-emerald-600/20"
              />
            </div>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 pt-12 sm:px-6 lg:px-8">
        {loading ? (
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 6 }).map((_, idx) => (
              <div
                key={idx}
                className="overflow-hidden rounded-2xl border border-border bg-card"
              >
                <div className="h-44 animate-pulse bg-muted" />
                <div className="space-y-3 p-5">
                  <div className="h-5 w-1/2 animate-pulse rounded bg-muted" />
                  <div className="h-4 w-full animate-pulse rounded bg-muted" />
                  <div className="h-4 w-4/5 animate-pulse rounded bg-muted" />
                  <div className="h-9 w-full animate-pulse rounded-lg bg-muted" />
                </div>
              </div>
            ))}
          </div>
        ) : error ? (
          <div className="rounded-2xl border border-dashed border-border p-12 text-center">
            <p className="text-sm text-muted-foreground">{error}</p>
            <Button
              variant="outline"
              size="sm"
              onClick={() => void loadCategories()}
              className="mt-4"
            >
              <RefreshCw className="mr-1.5 h-3.5 w-3.5" />
              Retry
            </Button>
          </div>
        ) : filteredCategories.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-border p-12 text-center">
            <p className="text-sm text-muted-foreground">
              {search
                ? "No active waste categories match your search."
                : "No active waste categories available at the moment."}
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {filteredCategories.map((category, index) => (
              <motion.article
                key={category._id}
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.3, delay: index * 0.04 }}
                className="group flex flex-col overflow-hidden rounded-2xl border border-border bg-card shadow-xs transition-all duration-300 hover:-translate-y-1 hover:border-emerald-500/40 hover:shadow-lg"
              >
                <div className="relative h-44 w-full overflow-hidden bg-muted">
                  <img
                    src={category.image}
                    alt={category.name}
                    className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                  <span className="absolute top-3 right-3 rounded-full bg-background/90 px-3 py-1 font-mono text-xs font-bold text-emerald-700 shadow-sm backdrop-blur-sm dark:text-emerald-300">
                    ${Number(category.pricePerKg).toFixed(2)}/kg
                  </span>
                </div>

                <div className="flex flex-1 flex-col justify-between p-5">
                  <div>
                    <h2 className="text-xl font-bold text-foreground">
                      {category.name}
                    </h2>
                    <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                      {category.description}
                    </p>

                    {category.examples && category.examples.length > 0 && (
                      <div className="mt-4">
                        <p className="text-[11px] font-semibold tracking-wider text-muted-foreground uppercase">
                          Accepted Examples
                        </p>
                        <div className="mt-2 flex flex-wrap gap-1.5">
                          {category.examples.slice(0, 4).map((item) => (
                            <span
                              key={item}
                              className="rounded-md border border-border bg-muted/50 px-2 py-0.5 text-xs text-foreground"
                            >
                              {item}
                            </span>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>

                  <div className="mt-6 flex items-center justify-between gap-2 border-t border-border/60 pt-4">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setSelectedCategory(category)}
                    >
                      Details
                    </Button>
                    <Button
                      size="sm"
                      className="bg-emerald-600 text-white hover:bg-emerald-700"
                      render={<Link href={pickupHref} />}
                    >
                      Request Pickup
                      <ArrowRight className="ml-1.5 h-3.5 w-3.5" />
                    </Button>
                  </div>
                </div>
              </motion.article>
            ))}
          </div>
        )}
      </section>

      <CategoryDetailsModal
        category={selectedCategory}
        onClose={() => setSelectedCategory(null)}
      />
    </div>
  );
}
