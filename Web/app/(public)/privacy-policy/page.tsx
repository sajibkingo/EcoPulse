export default function PrivacyPolicyPage() {
  return (
    <div className="mx-auto max-w-3xl space-y-6 px-4 py-14 sm:px-6 lg:px-8">
      <div>
        <p className="font-mono text-xs font-semibold text-emerald-600 uppercase">
          Legal
        </p>
        <h1 className="mt-2 text-3xl font-bold tracking-tight text-foreground">
          Privacy Policy
        </h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Last updated: December 2026
        </p>
      </div>

      <div className="space-y-4 text-sm leading-relaxed text-muted-foreground">
        <section className="space-y-1.5">
          <h2 className="text-base font-bold text-foreground">
            1. Information We Collect
          </h2>
          <p>
            EcoPulse collects only the account and service information required
            to schedule and fulfill waste collection requests, including your
            name, email address, phone number, pickup address, and waste
            category details.
          </p>
        </section>

        <section className="space-y-1.5">
          <h2 className="text-base font-bold text-foreground">
            2. Payments &amp; Security
          </h2>
          <p>
            All online payments are processed securely through Stripe. EcoPulse
            does not store raw credit or debit card numbers on its servers.
          </p>
        </section>

        <section className="space-y-1.5">
          <h2 className="text-base font-bold text-foreground">
            3. Uploaded Images
          </h2>
          <p>
            Waste photos, profile photos, and collection proof images are
            hosted via Cloudinary and used solely for collection verification
            and profile display.
          </p>
        </section>
      </div>
    </div>
  );
}
