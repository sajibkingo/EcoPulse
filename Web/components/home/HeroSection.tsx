"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowRight, CheckCircle2, Leaf, Recycle, Truck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useSession } from "@/lib/auth-client";

export function HeroSection() {
  const { data: session } = useSession();
  const pickupHref = session?.user ? "/dashboard/request-pickup" : "/login";

  return (
    <section className="relative overflow-hidden border-b border-border/60 bg-gradient-to-b from-emerald-50/70 via-background to-background dark:from-emerald-950/25">
      <div className="pointer-events-none absolute -top-32 left-1/2 h-96 w-96 -translate-x-1/2 rounded-full bg-emerald-400/15 blur-3xl" />

      <div className="mx-auto grid max-w-7xl items-center gap-12 px-4 py-16 sm:px-6 lg:grid-cols-2 lg:px-8 lg:py-24">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
          className="space-y-6"
        >
          <div className="inline-flex items-center gap-2 rounded-full border border-emerald-500/25 bg-emerald-500/10 px-3.5 py-1.5 text-xs font-semibold text-emerald-700 dark:text-emerald-300">
            <Leaf className="h-3.5 w-3.5" />
            Smart Waste Collection &amp; Recycling Platform
          </div>

          <h1 className="text-4xl leading-[1.12] font-extrabold tracking-tight text-foreground sm:text-5xl lg:text-[3.25rem]">
            Smart Waste Pickup for{" "}
            <span className="bg-gradient-to-r from-emerald-600 to-teal-500 bg-clip-text text-transparent">
              Cleaner, Greener
            </span>{" "}
            Cities
          </h1>

          <p className="max-w-xl text-base leading-relaxed text-muted-foreground sm:text-lg">
            Schedule doorstep waste collection in minutes, pay transparent
            weight-based fees, and track exactly how much of your waste is
            sorted and recycled.
          </p>

          <div className="flex flex-wrap items-center gap-3.5 pt-1">
            <Button
              size="lg"
              className="h-12 rounded-xl bg-emerald-600 px-6 text-sm font-semibold text-white shadow-md shadow-emerald-600/20 hover:bg-emerald-700"
              render={<Link href={pickupHref} />}
            >
              Request Waste Pickup
              <ArrowRight className="ml-2 h-4 w-4" />
            </Button>

            <Button
              size="lg"
              variant="outline"
              className="h-12 rounded-xl border-border px-6 text-sm font-semibold"
              render={<Link href="/services" />}
            >
              Explore Services
            </Button>
          </div>

          <div className="flex flex-wrap items-center gap-x-6 gap-y-2 pt-2 text-xs font-medium text-muted-foreground">
            <span className="inline-flex items-center gap-1.5">
              <CheckCircle2 className="h-4 w-4 text-emerald-600" />
              Verified Field Operators
            </span>
            <span className="inline-flex items-center gap-1.5">
              <CheckCircle2 className="h-4 w-4 text-emerald-600" />
              Transparent Per-KG Pricing
            </span>
            <span className="inline-flex items-center gap-1.5">
              <CheckCircle2 className="h-4 w-4 text-emerald-600" />
              Full Recycling Traceability
            </span>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, scale: 0.96 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.55, delay: 0.1, ease: [0.22, 1, 0.36, 1] }}
          className="relative"
        >
          <div className="relative overflow-hidden rounded-3xl border border-border/80 bg-card shadow-2xl">
            <img
              src="/images/hero-banner.jpg"
              alt="EcoPulse smart waste collection and recycling service"
              className="aspect-[4/3] w-full object-cover"
            />
            <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-emerald-950/40 via-transparent to-transparent" />
          </div>

          <motion.div
            initial={{ opacity: 0, x: -16 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.35, duration: 0.45 }}
            className="absolute -bottom-5 left-4 flex items-center gap-3 rounded-2xl border border-border/80 bg-card/95 px-4 py-3 shadow-lg backdrop-blur-md sm:-left-6"
          >
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-500/15 text-emerald-600">
              <Recycle className="h-5 w-5" />
            </div>
            <div>
              <p className="font-mono text-base font-bold text-foreground">
                94.2%
              </p>
              <p className="text-xs text-muted-foreground">
                Material Recovery Rate
              </p>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, x: 16 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.45, duration: 0.45 }}
            className="absolute top-4 right-4 flex items-center gap-2.5 rounded-2xl border border-border/80 bg-card/95 px-3.5 py-2.5 shadow-lg backdrop-blur-md"
          >
            <Truck className="h-4 w-4 text-emerald-600" />
            <span className="text-xs font-semibold text-foreground">
              Next-Day Pickup Available
            </span>
          </motion.div>
        </motion.div>
      </div>
    </section>
  );
}
