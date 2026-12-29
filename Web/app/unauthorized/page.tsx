import Link from "next/link";
import { ShieldAlert } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function UnauthorizedPage() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-background px-4 text-center">
      <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-amber-500/10 text-amber-600 ring-1 ring-amber-500/20">
        <ShieldAlert className="h-8 w-8" />
      </div>
      <p className="mt-6 font-mono text-xs font-semibold tracking-widest text-amber-600 uppercase">
        401 Unauthorized
      </p>
      <h1 className="mt-2 text-3xl font-bold tracking-tight text-foreground">
        Authentication Required
      </h1>
      <p className="mt-2 max-w-md text-sm text-muted-foreground">
        You need to sign in to access this page. Please log in with your
        EcoPulse account to continue.
      </p>
      <div className="mt-6 flex items-center gap-3">
        <Button variant="outline" render={<Link href="/" />}>
          Go Home
        </Button>
        <Button
          className="bg-emerald-600 text-white hover:bg-emerald-700"
          render={<Link href="/login" />}
        >
          Go to Login
        </Button>
      </div>
    </div>
  );
}
