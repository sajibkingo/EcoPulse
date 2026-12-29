"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import {
  ArrowRight,
  Building2,
  Cpu,
  Home,
  PackageCheck,
  RefreshCw,
  Truck,
} from "lucide-react";
import { CategoryDetailsModal } from "@/components/home/CategoryDetailsModal";
import { Button } from "@/components/ui/button";
import { useSession } from "@/lib/auth-client";
import {
  fetchActiveCategories,
  type WasteCategory,
} from "@/lib/categories-api";

const CORE_SERVICES = [
  {
    icon: Home,
    title: "Residential Doorstep Collection",
    description:
      "Convenient scheduled pickups for households. Choose your preferred date and time slot for sorted recyclables and everyday waste.",
  },
  {
    icon: Building2,
    title: "Commercial & Office Recycling",
    description:
      "Reliable bulk waste management for offices, cafes, and retail stores with verified weight logs and transparent billing.",
  },
  {
    icon: Cpu,
    title: "Responsible E-Waste Recovery",
    description:
      "Safe collection and dismantling of retired electronics, cables, and hardware to keep hazardous metals out of landfills.",
  },
  {
    icon: PackageCheck,
    title: "Verified Sorting & Processing",
    description:
      "Every collected batch is weighed, separated into recyclable and non-recyclable streams, and routed to partner recycling centers.",
  },
];

export default function ServicesPage() {
  const { data: session } = useSession();
  const pickupHref = session?.user ? "/dashboard/request-pickup" : "/login";

  const [categories, setCategories] = useState<WasteCategory[]>([]);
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
      setError("Unable to load available collection categories right now.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void loadCategories();
  }, []);

  return (
    <div className="pb-20">
      <section className="border-b border-border/60 bg-gradient-to-b from-emerald-50/70 to-background py-16 dark:from-emerald-950/25">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4 }}
            className="max-w-3xl space-y-4"
          >
            <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-500/25 bg-emerald-500/10 px-3 py-1 text-xs font-semibold text-emerald-700 dark:text-emerald-300">
              <Truck className="h-3.5 w-3.5" />
              Our Services
            </span>
            <h1 className="text-3xl font-extrabold tracking-tight text-foreground sm:text-5xl">
              Smart Collection Services Built Around Your Schedule
            </h1>
            <p className="text-base leading-relaxed text-muted-foreground">
              Whether you are a household or a commercial business, EcoPulse
              provides transparent, weight-verified pickup and recycling
              services powered by our live category catalog.
            </p>
            <div className="pt-2">
              <Button
                size="lg"
                className="bg-emerald-600 text-white hover:bg-emerald-700"
                render={<Link href={pickupHref} />}
              >
                Request Pickup
                <ArrowRight className="ml-2 h-4 w-4" />
              </Button>
            </div>
          </motion.div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
          {CORE_SERVICES.map((service, index) => {
            const Icon = service.icon;
            return (
              <motion.div
                key={service.title}
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.35, delay: index * 0.06 }}
                className="flex flex-col justify-between rounded-2xl border border-border bg-card p-6 shadow-xs transition-all hover:-translate-y-0.5 hover:border-emerald-500/40 hover:shadow-md"
              >
                <div>
                  <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-emerald-500/10 text-emerald-600">
                    <Icon className="h-6 w-6" />
                  </div>
                  <h2 className="mt-4 text-xl font-bold text-foreground">
                    {service.title}
                  </h2>
                  <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                    {service.description}
                  </p>
                </div>

                <div className="mt-6 border-t border-border/60 pt-4">
                  <Button
                    variant="outline"
                    size="sm"
                    render={<Link href={pickupHref} />}
                  >
                    Request Pickup
                    <ArrowRight className="ml-1.5 h-3.5 w-3.5" />
                  </Button>
                </div>
              </motion.div>
            );
          })}
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 pt-4 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <h2 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
              Available Collection Categories
            </h2>
            <p className="mt-1.5 text-sm text-muted-foreground">
              Dynamically synced from active waste categories managed by Admin.
            </p>
          </div>
          <Button variant="outline" render={<Link href="/waste-categories" />}>
            View Category Details
          </Button>
        </div>

        {loading ? (
          <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 3 }).map((_, idx) => (
              <div
                key={idx}
                className="h-64 animate-pulse rounded-2xl border border-border bg-muted"
              />
            ))}
          </div>
        ) : error ? (
          <div className="mt-8 rounded-2xl border border-dashed border-border p-8 text-center">
            <p className="text-sm text-muted-foreground">{error}</p>
            <Button
              variant="outline"
              size="sm"
              onClick={() => void loadCategories()}
              className="mt-3"
            >
              <RefreshCw className="mr-1.5 h-3.5 w-3.5" />
              Retry
            </Button>
          </div>
        ) : categories.length === 0 ? (
          <div className="mt-8 rounded-2xl border border-dashed border-border p-8 text-center text-sm text-muted-foreground">
            No active collection categories found.
          </div>
        ) : (
          <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {categories.map((category, idx) => (
              <motion.div
                key={category._id}
                initial={{ opacity: 0, y: 14 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.15 }}
                transition={{ duration: 0.3, delay: idx * 0.04 }}
                className="flex flex-col overflow-hidden rounded-2xl border border-border bg-card shadow-xs"
              >
                <div className="h-40 w-full overflow-hidden bg-muted">
                  <img
                    src={category.image}
                    alt={category.name}
                    className="h-full w-full object-cover"
                  />
                </div>
                <div className="flex flex-1 flex-col justify-between p-5">
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <h3 className="text-lg font-bold text-foreground">
                        {category.name}
                      </h3>
                      <span className="font-mono text-xs font-semibold text-emerald-700 dark:text-emerald-300">
                        ${Number(category.pricePerKg).toFixed(2)}/kg
                      </span>
                    </div>
                    <p className="mt-1.5 line-clamp-2 text-sm text-muted-foreground">
                      {category.description}
                    </p>
                  </div>
                  <div className="mt-4 flex items-center justify-between border-t border-border/60 pt-3">
                    <button
                      type="button"
                      onClick={() => setSelectedCategory(category)}
                      className="text-xs font-semibold text-emerald-600 hover:text-emerald-700"
                    >
                      View Details
                    </button>
                    <Button
                      size="sm"
                      className="bg-emerald-600 text-white hover:bg-emerald-700"
                      render={<Link href={pickupHref} />}
                    >
                      Request Pickup
                    </Button>
                  </div>
                </div>
              </motion.div>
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
