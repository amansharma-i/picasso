import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, ShieldCheck } from "lucide-react";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description:
    "How Picasso (picasso.zeap.lol) collects, uses, stores, and protects your data, including Google Sign-In, Google Gemini AI, and reCAPTCHA v3.",
  alternates: {
    canonical: "/privacy",
  },
};

const LAST_UPDATED = "December 21, 2026";

export default function PrivacyPolicyPage() {
  return (
    <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6 sm:py-14">
      <Link
        href="/"
        className="mb-6 inline-flex items-center gap-1.5 text-xs font-medium text-stone-400 transition hover:text-amber-300"
      >
        <ArrowLeft className="h-3.5 w-3.5" />
        Back to Picasso
      </Link>

      <article className="glass-panel rounded-3xl px-6 py-10 shadow-2xl sm:px-12 sm:py-12">
        <header className="mb-10 border-b border-white/[0.08] pb-8">
          <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-emerald-400/25 bg-emerald-500/10 px-3 py-1 text-xs font-medium text-emerald-200">
            <ShieldCheck className="h-3.5 w-3.5" />
            Google API Limited Use Compliant
          </div>
          <h1 className="font-serif text-4xl text-stone-50 sm:text-5xl">Privacy Policy</h1>
          <p className="mt-3 text-sm text-stone-400">
            Effective Date: {LAST_UPDATED} · Applies to{" "}
            <a
              href="https://picasso.zeap.lol"
              className="text-amber-300 underline decoration-amber-400/40 underline-offset-2 hover:text-amber-200"
            >
              picasso.zeap.lol
            </a>
          </p>
        </header>

        <div className="space-y-8 text-sm leading-relaxed text-stone-300">
          <section>
            <h2 className="mb-2.5 font-serif text-2xl text-stone-100">1. Overview</h2>
            <p>
              Picasso (&ldquo;we&rdquo;, &ldquo;our&rdquo;, or &ldquo;us&rdquo;) operates the
              interactive AI storytelling studio accessible at{" "}
              <a href="https://picasso.zeap.lol" className="text-amber-300 hover:underline">
                https://picasso.zeap.lol
              </a>
              . This Privacy Policy explains what information we collect when you use Picasso,
              how we use and safeguard it, and the choices you have regarding your data.
            </p>
          </section>

          <section>
            <h2 className="mb-2.5 font-serif text-2xl text-stone-100">
              2. Information We Collect
            </h2>
            <ul className="list-disc space-y-2 pl-5 text-stone-300">
              <li>
                <strong className="text-stone-100">Account &amp; Google Sign-In Data:</strong>{" "}
                When you sign in with Google OAuth, we request only basic identity scopes (
                <code className="rounded bg-white/10 px-1.5 py-0.5 text-xs">openid</code>,{" "}
                <code className="rounded bg-white/10 px-1.5 py-0.5 text-xs">email</code>, and{" "}
                <code className="rounded bg-white/10 px-1.5 py-0.5 text-xs">profile</code>) to
                receive your name, email address, Google account identifier, and optional profile
                avatar URL.
              </li>
              <li>
                <strong className="text-stone-100">Email &amp; Password Registration:</strong>{" "}
                If you register directly with email and password, we store your name, email
                address, and a salted cryptographic password hash (<code className="rounded bg-white/10 px-1 py-0.5 text-xs">scrypt</code>). We never store plaintext passwords.
              </li>
              <li>
                <strong className="text-stone-100">Creative Content &amp; Drafts:</strong>{" "}
                Story premises, genre/tone preferences, characters, world-building notes,
                generated chapters, branching paths, tags, favorites, and saved draft snapshots.
              </li>
              <li>
                <strong className="text-stone-100">Usage &amp; Security Telemetry:</strong>{" "}
                Basic studio activity counts (e.g., stories created, branches explored, exports),
                rate-limit counters, and temporary prompt cache entries keyed by SHA-256 hashes.
              </li>
              <li>
                <strong className="text-stone-100">Cookies &amp; Session Tokens:</strong>{" "}
                Essential HTTP-only session cookies issued by Auth.js to keep you signed in
                securely. We do not use third-party advertising cookies.
              </li>
            </ul>
          </section>

          <section>
            <h2 className="mb-2.5 font-serif text-2xl text-stone-100">
              3. How We Use Your Information
            </h2>
            <p className="mb-2">We use collected information solely to:</p>
            <ul className="list-disc space-y-1.5 pl-5">
              <li>Authenticate your account and sync your personal story library.</li>
              <li>Generate, continue, branch, and remix stories you request using AI.</li>
              <li>Save drafts, favorites, tags, and export manuscripts (Markdown / print PDF).</li>
              <li>Protect login and registration forms from abuse, bots, and spam.</li>
              <li>Provide in-app studio insights and maintain application reliability.</li>
            </ul>
          </section>

          <section className="rounded-2xl border border-emerald-400/20 bg-emerald-500/[0.06] p-5">
            <h2 className="mb-2.5 font-serif text-2xl text-emerald-100">
              4. Google API Services User Data Policy (Limited Use)
            </h2>
            <p className="text-stone-200">
              Picasso&apos;s use and transfer to any other app of information received from Google
              APIs will adhere to the{" "}
              <a
                href="https://developers.google.com/terms/api-services-user-data-policy"
                target="_blank"
                rel="noreferrer"
                className="text-amber-300 underline underline-offset-2 hover:text-amber-200"
              >
                Google API Services User Data Policy
              </a>
              , including the Limited Use requirements. Specifically:
            </p>
            <ul className="mt-2.5 list-disc space-y-1.5 pl-5 text-stone-200">
              <li>We do <strong>not</strong> sell your Google user data to third parties.</li>
              <li>We do <strong>not</strong> use Google user data for targeted advertising.</li>
              <li>
                We do <strong>not</strong> access Gmail, Google Drive, Calendar, Contacts, or any
                sensitive/restricted Google scopes.
              </li>
              <li>
                Google account data is used strictly for authentication, profile display inside
                Picasso, and associating your stories with your account.
              </li>
            </ul>
          </section>

          <section>
            <h2 className="mb-2.5 font-serif text-2xl text-stone-100">
              5. Third-Party Services
            </h2>
            <ul className="list-disc space-y-2 pl-5">
              <li>
                <strong className="text-stone-100">Google Gemini API:</strong> Story prompts,
                character descriptions, world settings, and chapter continuity summaries you submit
                are sent to the Google Gemini API solely to generate the narrative output you
                requested. See{" "}
                <a
                  href="https://policies.google.com/privacy"
                  target="_blank"
                  rel="noreferrer"
                  className="text-amber-300 hover:underline"
                >
                  Google&apos;s Privacy Policy
                </a>
                .
              </li>
              <li>
                <strong className="text-stone-100">Google reCAPTCHA v3:</strong> Login and
                registration pages use reCAPTCHA v3 to distinguish human users from automated
                bots. Use of reCAPTCHA is subject to the{" "}
                <a
                  href="https://policies.google.com/privacy"
                  target="_blank"
                  rel="noreferrer"
                  className="text-amber-300 hover:underline"
                >
                  Google Privacy Policy
                </a>{" "}
                and{" "}
                <a
                  href="https://policies.google.com/terms"
                  target="_blank"
                  rel="noreferrer"
                  className="text-amber-300 hover:underline"
                >
                  Terms of Service
                </a>
                .
              </li>
            </ul>
          </section>

          <section>
            <h2 className="mb-2.5 font-serif text-2xl text-stone-100">
              6. Data Storage &amp; Security
            </h2>
            <p>
              Account records, stories, branching chapters, draft snapshots, and analytics events
              are stored in Picasso&apos;s SQLite database (WAL mode) with parameterized queries,
              sliding-window rate limiting, HTTPS transport encryption in production, and salted{" "}
              <code className="rounded bg-white/10 px-1 py-0.5 text-xs">scrypt</code> password
              hashing. While we implement industry-standard safeguards, no online service can
              guarantee absolute security.
            </p>
          </section>

          <section>
            <h2 className="mb-2.5 font-serif text-2xl text-stone-100">
              7. Data Retention &amp; Your Rights
            </h2>
            <p>
              You may delete individual stories or saved drafts directly inside Picasso at any
              time, and you may revoke Picasso&apos;s Google OAuth access anytime through your{" "}
              <a
                href="https://myaccount.google.com/permissions"
                target="_blank"
                rel="noreferrer"
                className="text-amber-300 hover:underline"
              >
                Google Account permissions
              </a>
              . To request complete account deletion or a copy of your stored data, contact us
              using the details below.
            </p>
          </section>

          <section>
            <h2 className="mb-2.5 font-serif text-2xl text-stone-100">
              8. Children&apos;s Privacy
            </h2>
            <p>
              Picasso is not directed to children under the age of 13, and we do not knowingly
              collect personal information from children under 13. If you believe a child has
              provided personal data, please contact us so we can remove it promptly.
            </p>
          </section>

          <section>
            <h2 className="mb-2.5 font-serif text-2xl text-stone-100">
              9. Changes to This Policy
            </h2>
            <p>
              We may update this Privacy Policy from time to time to reflect improvements or legal
              requirements. Updates will be posted on this page with an updated effective date.
            </p>
          </section>

          <section className="border-t border-white/[0.08] pt-6">
            <h2 className="mb-2 font-serif text-2xl text-stone-100">10. Contact Us</h2>
            <p className="text-stone-300">
              If you have questions about this Privacy Policy or wish to request data deletion,
              please reach out via{" "}
              <a
                href="mailto:support@zeap.lol"
                className="text-amber-300 hover:underline"
              >
                support@zeap.lol
              </a>{" "}
              or visit{" "}
              <a href="https://picasso.zeap.lol" className="text-amber-300 hover:underline">
                https://picasso.zeap.lol
              </a>
              .
            </p>
            <p className="mt-4 text-xs text-stone-500">
              Also review our{" "}
              <Link href="/terms" className="text-amber-300/90 hover:underline">
                Terms &amp; Conditions
              </Link>
              .
            </p>
          </section>
        </div>
      </article>
    </div>
  );
}
