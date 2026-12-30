export default function TermsPage() {
  return (
    <div className="mx-auto max-w-3xl space-y-6 px-4 py-14 sm:px-6 lg:px-8">
      <div>
        <p className="font-mono text-xs font-semibold text-emerald-600 uppercase">
          Legal
        </p>
        <h1 className="mt-2 text-3xl font-bold tracking-tight text-foreground">
          Terms &amp; Conditions
        </h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Last updated: December 2026
        </p>
      </div>

      <div className="space-y-4 text-sm leading-relaxed text-muted-foreground">
        <section className="space-y-1.5">
          <h2 className="text-base font-bold text-foreground">
            1. Collection Requests &amp; Pricing
          </h2>
          <p>
            Estimated weights submitted during booking provide an initial fee
            estimate. Final collection fees are calculated from the actual
            verified weight recorded by the assigned Operator.
          </p>
        </section>

        <section className="space-y-1.5">
          <h2 className="text-base font-bold text-foreground">
            2. Cancellations
          </h2>
          <p>
            Customers may cancel requests while in REQUESTED, APPROVED, or
            SCHEDULED status. Once waste collection begins, requests cannot be
            cancelled directly.
          </p>
        </section>

        <section className="space-y-1.5">
          <h2 className="text-base font-bold text-foreground">
            3. Acceptable Waste
          </h2>
          <p>
            Only active waste categories listed on the platform are eligible for
            collection. Hazardous or prohibited materials not covered by an
            active category must not be included in pickups.
          </p>
        </section>
      </div>
    </div>
  );
}
