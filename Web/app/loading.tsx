export default function GlobalLoading() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-background px-4">
      <div className="relative flex h-14 w-14 items-center justify-center">
        <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-500/30" />
        <div className="h-10 w-10 animate-spin rounded-full border-3 border-emerald-500/20 border-t-emerald-600" />
      </div>
      <p className="mt-4 text-sm font-medium text-muted-foreground">
        Loading EcoPulse...
      </p>
    </div>
  );
}
