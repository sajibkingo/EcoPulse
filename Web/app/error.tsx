"use client";

import Link from "next/link";
import { AlertTriangle, RotateCcw } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function GlobalErrorPage({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-background px-4 text-center">
      <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-destructive/10 text-destructive ring-1 ring-destructive/20">
        <AlertTriangle className="h-8 w-8" />
      </div>
      <p className="mt-6 font-mono text-xs font-semibold tracking-widest text-destructive uppercase">
        500 Server Error
      </p>
      <h1 className="mt-2 text-3xl font-bold tracking-tight text-foreground">
        Something Went Wrong
      </h1>
      <p className="mt-2 max-w-md text-sm text-muted-foreground">
        An unexpected error occurred while loading this page. Please try again
        or return to the home page.
      </p>
      <div className="mt-6 flex items-center gap-3">
        <Button variant="outline" onClick={reset}>
          <RotateCcw className="mr-1.5 h-4 w-4" />
          Try Again
        </Button>
        <Button
          className="bg-emerald-600 text-white hover:bg-emerald-700"
          render={<Link href="/" />}
        >
          Go Home
        </Button>
      </div>
    </div>
  );
}
