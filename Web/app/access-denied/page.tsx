import Link from "next/link";
import { Ban } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function AccessDeniedPage() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-background px-4 text-center">
      <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-destructive/10 text-destructive ring-1 ring-destructive/20">
        <Ban className="h-8 w-8" />
      </div>
      <p className="mt-6 font-mono text-xs font-semibold tracking-widest text-destructive uppercase">
        403 Access Denied
      </p>
      <h1 className="mt-2 text-3xl font-bold tracking-tight text-foreground">
        Permission Denied
      </h1>
      <p className="mt-2 max-w-md text-sm text-muted-foreground">
        Your current account role does not have permission to view this
        dashboard or resource.
      </p>
      <div className="mt-6 flex items-center gap-3">
        <Button variant="outline" render={<Link href="/" />}>
          Back to Home
        </Button>
        <Button
          className="bg-emerald-600 text-white hover:bg-emerald-700"
          render={<Link href="/login" />}
        >
          Switch Account
        </Button>
      </div>
    </div>
  );
}
