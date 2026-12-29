"use client";

import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowRight, CheckCircle2, Tag, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useSession } from "@/lib/auth-client";
import type { WasteCategory } from "@/lib/categories-api";

interface CategoryDetailsModalProps {
  category: WasteCategory | null;
  onClose: () => void;
}

export function CategoryDetailsModal({
  category,
  onClose,
}: CategoryDetailsModalProps) {
  const { data: session } = useSession();
  const pickupHref = session?.user ? "/dashboard/request-pickup" : "/login";

  return (
    <AnimatePresence>
      {category && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 16 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 12 }}
            transition={{ duration: 0.2, ease: "easeOut" }}
            onClick={(e) => e.stopPropagation()}
            className="relative w-full max-w-lg overflow-hidden rounded-2xl border border-border bg-card shadow-2xl"
          >
            <button
              type="button"
              onClick={onClose}
              aria-label="Close modal"
              className="absolute top-4 right-4 z-10 flex h-8 w-8 items-center justify-center rounded-full bg-background/80 text-foreground shadow-sm backdrop-blur-sm transition-colors hover:bg-accent"
            >
              <X className="h-4 w-4" />
            </button>

            <div className="h-52 w-full overflow-hidden bg-muted">
              <img
                src={category.image}
                alt={category.name}
                className="h-full w-full object-cover"
              />
            </div>

            <div className="space-y-4 p-6">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/10 px-2.5 py-0.5 text-xs font-semibold text-emerald-700 dark:text-emerald-400">
                    Active Category
                  </span>
                  <h3 className="mt-2 text-xl font-bold text-foreground">
                    {category.name}
                  </h3>
                </div>
                <div className="shrink-0 rounded-xl border border-emerald-500/20 bg-emerald-500/10 px-3 py-1.5 text-right">
                  <p className="text-[10px] font-medium tracking-wider text-emerald-700 uppercase dark:text-emerald-400">
                    Rate
                  </p>
                  <p className="font-mono text-base font-bold text-emerald-700 dark:text-emerald-300">
                    ${Number(category.pricePerKg).toFixed(2)}/kg
                  </p>
                </div>
              </div>

              <p className="text-sm leading-relaxed text-muted-foreground">
                {category.description}
              </p>

              {category.examples && category.examples.length > 0 && (
                <div className="space-y-2">
                  <p className="flex items-center gap-1.5 text-xs font-semibold tracking-wider text-foreground uppercase">
                    <Tag className="h-3.5 w-3.5 text-emerald-600" />
                    Examples of Accepted Waste
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {category.examples.map((example) => (
                      <span
                        key={example}
                        className="inline-flex items-center gap-1 rounded-lg border border-border bg-muted/50 px-2.5 py-1 text-xs font-medium text-foreground"
                      >
                        <CheckCircle2 className="h-3 w-3 text-emerald-600" />
                        {example}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              <div className="flex items-center justify-end gap-3 border-t border-border pt-4">
                <Button variant="outline" onClick={onClose}>
                  Close
                </Button>
                <Button
                  className="bg-emerald-600 text-white hover:bg-emerald-700"
                  render={<Link href={pickupHref} />}
                >
                  Request Pickup
                  <ArrowRight className="ml-1.5 h-4 w-4" />
                </Button>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
