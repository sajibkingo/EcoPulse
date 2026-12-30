import Link from "next/link";
import { ArrowRight, Leaf, Recycle, ShieldCheck, Truck } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function AboutPage() {
  return (
    <div className="pb-20">
      <section className="border-b border-border/60 bg-gradient-to-b from-emerald-50/70 to-background py-16 dark:from-emerald-950/25">
        <div className="mx-auto max-w-4xl px-4 text-center sm:px-6 lg:px-8">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-500/25 bg-emerald-500/10 px-3 py-1 text-xs font-semibold text-emerald-700 dark:text-emerald-300">
            <Leaf className="h-3.5 w-3.5" />
            About EcoPulse
          </span>
          <h1 className="mt-4 text-3xl font-extrabold tracking-tight text-foreground sm:text-5xl">
            Reimagining Urban Waste Collection &amp; Recycling
          </h1>
          <p className="mt-4 text-base leading-relaxed text-muted-foreground">
            EcoPulse connects households, commercial businesses, field
            collection operators, and recycling centers in one transparent
            digital workflow—turning everyday waste into verified recycled
            resources.
          </p>
        </div>
      </section>

      <section className="mx-auto grid max-w-6xl grid-cols-1 gap-6 px-4 py-14 sm:px-6 md:grid-cols-3 lg:px-8">
        <div className="rounded-2xl border border-border bg-card p-6 shadow-xs">
          <Truck className="h-8 w-8 text-emerald-600" />
          <h2 className="mt-4 text-lg font-bold text-foreground">
            Scheduled Doorstep Pickups
          </h2>
          <p className="mt-2 text-sm text-muted-foreground">
            Customers schedule pickups in their preferred time slot while
            verified operators manage collection routes efficiently.
          </p>
        </div>

        <div className="rounded-2xl border border-border bg-card p-6 shadow-xs">
          <ShieldCheck className="h-8 w-8 text-emerald-600" />
          <h2 className="mt-4 text-lg font-bold text-foreground">
            Verified Weight Billing
          </h2>
          <p className="mt-2 text-sm text-muted-foreground">
            Final collection fees are calculated strictly on the backend using
            actual collected weights and transparent per-kg rates.
          </p>
        </div>

        <div className="rounded-2xl border border-border bg-card p-6 shadow-xs">
          <Recycle className="h-8 w-8 text-emerald-600" />
          <h2 className="mt-4 text-lg font-bold text-foreground">
            End-to-End Traceability
          </h2>
          <p className="mt-2 text-sm text-muted-foreground">
            Every collected kilogram is sorted into recyclable and
            non-recyclable streams so customers see their real impact.
          </p>
        </div>
      </section>

      <div className="text-center">
        <Button
          size="lg"
          className="bg-emerald-600 text-white hover:bg-emerald-700"
          render={<Link href="/waste-categories" />}
        >
          Explore Waste Categories
          <ArrowRight className="ml-2 h-4 w-4" />
        </Button>
      </div>
    </div>
  );
}
