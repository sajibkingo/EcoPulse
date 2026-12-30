import Link from "next/link";
import { Compass } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function NotFoundPage() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-background px-4 text-center">
      <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-emerald-500/10 text-emerald-600 ring-1 ring-emerald-500/20">
        <Compass className="h-8 w-8" />
      </div>
      <p className="mt-6 font-mono text-xs font-semibold tracking-widest text-emerald-600 uppercase">
        404 Not Found
      </p>
      <h1 className="mt-2 text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
        Page Not Found
      </h1>
      <p className="mt-2 max-w-md text-sm text-muted-foreground">
        The page you are looking for does not exist or may have been moved.
      </p>
      <div className="mt-6 flex items-center gap-3">
        <Button variant="outline" render={<Link href="/services" />}>
          Explore Services
        </Button>
        <Button
          className="bg-emerald-600 text-white hover:bg-emerald-700"
          render={<Link href="/" />}
        >
          Back to Home
        </Button>
      </div>
    </div>
  );
}
