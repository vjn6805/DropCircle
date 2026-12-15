import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, Check } from "lucide-react";
import { PageShell } from "./AppShell";
import { plans } from "../content";
import { PLAN_PRICES_INR, type PlanId } from "../lib/entitlements";
import { currentUser } from "../services/auth";
import { config } from "../lib/config";

export function PricingPage() {
  const [planId, setPlanId] = useState<PlanId>("free");
  const [signedIn, setSignedIn] = useState(false);

  useEffect(() => {
    let alive = true;
    (async () => {
      const user = await currentUser();
      if (alive && user && !user.isGuest) setSignedIn(true);
    })();
    return () => { alive = false; };
  }, []);

  return (
    <PageShell>
      <div className="mx-auto max-w-5xl">
        <p className="tag text-ink/50">Pricing</p>
        <h1 className="display-2 mt-3 text-ink">Simple plans for temporary rooms.</h1>
        <p className="lede mt-4 max-w-[54ch] text-ink/70">
          Free rooms last up to 2 hours. Paid plans are configured centrally and checked server-side — the browser never decides your limits.
        </p>

        <div className="mt-10 grid gap-5 md:grid-cols-3">
          {plans.map((plan, planIndex) => {
            const price = PLAN_PRICES_INR[plan.id as PlanId];
            const selected = planId === plan.id;
            return (
              <article key={plan.id} style={{ animationDelay: `${planIndex * 100}ms` }} className={`rise-in card-lift flex flex-col p-6 ${plan.featured ? "screen !border-lime shadow-[0_0_0_2px_var(--color-lime)]" : "screen"}`}>
                <div className="flex items-center justify-between">
                  <h2 className="font-display text-lg font-semibold text-ink">{plan.name}</h2>
                  {plan.featured && <span className="rounded-full bg-lime px-2.5 py-1 font-display text-[0.6875rem] font-semibold text-lime-ink">Popular</span>}
                </div>
                <p className="mt-4 font-display text-4xl font-bold tracking-tight text-ink">
                  ₹{price.toLocaleString()}
                  <span className="ml-1 text-base font-medium text-ink/50">/ month</span>
                </p>
                <p className="mt-2 text-ink/65">{plan.summary}</p>
                <ul className="mt-5 flex-1 space-y-2.5">
                  {plan.features.map((feature) => (
                    <li key={feature} className="flex items-start gap-2.5 text-[0.9375rem] text-ink/80">
                      <Check aria-hidden="true" className="mt-0.5 h-4 w-4 shrink-0 text-ink" />
                      <span>{feature}</span>
                    </li>
                  ))}
                </ul>
                <button
                  type="button"
                  onClick={() => setPlanId(plan.id as PlanId)}
                  aria-pressed={selected}
                  className={`btn mt-6 w-full ${selected ? "btn-primary" : "btn-ghost"}`}
                >
                  {selected ? "Selected plan" : `Choose ${plan.name}`}
                </button>
              </article>
            );
          })}
        </div>

        <div className="screen rise-in rise-3 mt-8 flex flex-col items-start justify-between gap-4 p-6 sm:flex-row sm:items-center">
          <div>
            <p className="font-display text-lg font-semibold text-ink">
              {planId === "free" ? "Start free — no card needed." : `You picked ${plans.find((p) => p.id === planId)?.name}.`}
            </p>
            <p className="mt-1 max-w-[52ch] text-ink/65">
              {config.mode === "supabase"
                ? signedIn
                  ? "Your subscription is managed from your account page. Payments are processed by Razorpay."
                  : "Sign in or create a host account to manage billing. Checkout opens only after Razorpay is configured."
                : "Payments are not connected yet. The entitlement system is ready; add Razorpay keys to enable checkout (see docs/RAZORPAY_SETUP.md)."}
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Link to="/auth" className="btn btn-ghost">Host sign in</Link>
            <Link to={planId === "free" ? "/app/create" : "/account"} className="btn btn-primary">
              {planId === "free" ? "Create a free Circle" : "Go to account"} <ArrowRight aria-hidden="true" className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </div>
    </PageShell>
  );
}

export function PrivacyPage() {
  return (
    <PageShell>
      <div className="mx-auto max-w-3xl">
        <p className="tag text-ink/50">Legal</p>
        <h1 className="display-2 mt-3 text-ink">Privacy policy</h1>
        <p className="mt-2 font-mono text-xs text-ink/45">Last updated 15 December 2026</p>
        <div className="prose-body mt-8 space-y-6 text-ink/80">
          <section>
            <h2 className="display-3 text-ink">What DropCircle stores</h2>
            <p className="mt-2">When you create or join a Circle, we store the room name, display names, messages, notes, links, poll votes and files you choose to share. Guests join with a display name only — no address book, no contact upload, no advertising profile.</p>
          </section>
          <section>
            <h2 className="display-3 text-ink">Temporary by design</h2>
            <p className="mt-2">Every Circle has an expiry time. When it ends, joins, uploads, messages and votes stop. Storage objects and room records are then deleted by an automated cleanup job. There is no recycle bin and no quiet archive.</p>
          </section>
          <section>
            <h2 className="display-3 text-ink">Accounts</h2>
            <p className="mt-2">Hosts who create an account provide an email address so their rooms and subscription can be managed. Passwords are hashed by the authentication provider and are never stored in plain text.</p>
          </section>
          <section>
            <h2 className="display-3 text-ink">What we do not do</h2>
            <p className="mt-2">We do not sell personal data. We do not build advertising profiles from your files. We do not use page trackers for cross-site advertising.</p>
          </section>
          <section>
            <h2 className="display-3 text-ink">Provider retention</h2>
            <p className="mt-2">DropCircle runs on Supabase (database, storage and authentication). Infrastructure providers may keep short-lived operational logs and backups under their own retention policies; those backups are not used to restore expired rooms for browsing. Full detail is in <code className="tag">docs/PRIVACY_AND_DATA_RETENTION.md</code>.</p>
          </section>
          <section>
            <h2 className="display-3 text-ink">Your choices</h2>
            <p className="mt-2">Close a room early to end it now. Ask the host to remove content you shared. Hosts can delete their account and subscription records from the account page.</p>
          </section>
        </div>
      </div>
    </PageShell>
  );
}

export function TermsPage() {
  return (
    <PageShell>
      <div className="mx-auto max-w-3xl">
        <p className="tag text-ink/50">Legal</p>
        <h1 className="display-2 mt-3 text-ink">Terms of service</h1>
        <p className="mt-2 font-mono text-xs text-ink/45">Last updated 15 December 2026</p>
        <div className="mt-8 space-y-6 text-ink/80">
          <section>
            <h2 className="display-3 text-ink">The service</h2>
            <p className="mt-2">DropCircle provides temporary shared rooms (“Circles”) for files, links, notes, messages and polls. Rooms expire automatically; after expiry the room closes and its content is deleted under the retention policy.</p>
          </section>
          <section>
            <h2 className="display-3 text-ink">Acceptable use</h2>
            <p className="mt-2">Do not upload malware, executables, or content you do not have the right to share. Do not use the service to abuse, spam or attack other people or systems. Hosts are responsible for rooms they create.</p>
          </section>
          <section>
            <h2 className="display-3 text-ink">Plans and payments</h2>
            <p className="mt-2">Plan limits (participants, storage, expiry, file size) are set centrally and enforced server-side. Paid plans are billed through Razorpay when configured. Cancelling stops future billing; paid entitlements end when the paid period ends.</p>
          </section>
          <section>
            <h2 className="display-3 text-ink">Availability</h2>
            <p className="mt-2">DropCircle is provided as-is. Temporary rooms are not a backup service — download anything you need before the timer ends.</p>
          </section>
          <section>
            <h2 className="display-3 text-ink">Changes</h2>
            <p className="mt-2">We may update these terms and the product. Material changes will be reflected here with a new date.</p>
          </section>
        </div>
      </div>
    </PageShell>
  );
}
