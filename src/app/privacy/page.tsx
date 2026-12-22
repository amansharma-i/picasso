import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";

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
    <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6 sm:py-16">
      <Link
        href="/"
        className="mb-8 inline-flex items-center gap-1.5 text-sm text-[#8a847a] transition-colors hover:text-[#efe9de]"
      >
        <ArrowLeft className="h-4 w-4" strokeWidth={1.5} />
        Back
      </Link>

      <article className="surface-card rounded-2xl px-6 py-10 sm:px-12 sm:py-12">
        <header className="mb-10 border-b border-[rgba(239,233,222,0.08)] pb-8">
          <p className="font-mono text-xs text-[#d99a3e]">Legal · Effective {LAST_UPDATED}</p>
          <h1 className="mt-3 font-serif text-4xl text-[#efe9de] sm:text-5xl">
            Privacy Policy
          </h1>
          <p className="mt-3 text-sm text-[#aaa398]">
            Applies to{" "}
            <a
              href="https://picasso.zeap.lol"
              className="text-[#efe9de] underline decoration-[rgba(239,233,222,0.28)] underline-offset-2 hover:text-[#d99a3e]"
            >
              picasso.zeap.lol
            </a>
          </p>
        </header>

        <div className="space-y-8 text-sm leading-relaxed text-[#aaa398]">
          <section>
            <h2 className="mb-2.5 font-serif text-2xl text-[#efe9de]">1. Overview</h2>
            <p>
              Picasso operates the interactive AI storytelling studio accessible at{" "}
              <a href="https://picasso.zeap.lol" className="text-[#efe9de] hover:underline">
                https://picasso.zeap.lol
              </a>
              . This Privacy Policy explains what information we collect when you use Picasso,
              how we use and safeguard it, and the choices you have regarding your data.
            </p>
          </section>

          <section>
            <h2 className="mb-2.5 font-serif text-2xl text-[#efe9de]">
              2. Information we collect
            </h2>
            <ul className="list-disc space-y-2 pl-5">
              <li>
                <strong className="font-medium text-[#efe9de]">Google Sign-In data:</strong>{" "}
                When you sign in with Google OAuth, we request only basic identity scopes (
                <code className="rounded bg-[#262421] px-1.5 py-0.5 font-mono text-xs text-[#efe9de]">openid</code>,{" "}
                <code className="rounded bg-[#262421] px-1.5 py-0.5 font-mono text-xs text-[#efe9de]">email</code>, and{" "}
                <code className="rounded bg-[#262421] px-1.5 py-0.5 font-mono text-xs text-[#efe9de]">profile</code>) to
                receive your name, email address, Google account identifier, and optional profile
                avatar URL.
              </li>
              <li>
                <strong className="font-medium text-[#efe9de]">Email and password accounts:</strong>{" "}
                If you register directly, we store your name, email address, and a salted{" "}
                <code className="rounded bg-[#262421] px-1.5 py-0.5 font-mono text-xs text-[#efe9de]">scrypt</code>{" "}
                password hash. We never store plaintext passwords.
              </li>
              <li>
                <strong className="font-medium text-[#efe9de]">Creative content and drafts:</strong>{" "}
                Story premises, genre and tone preferences, characters, world notes, generated
                chapters, branching paths, tags, favorites, and saved draft snapshots.
              </li>
              <li>
                <strong className="font-medium text-[#efe9de]">Usage and security telemetry:</strong>{" "}
                Studio activity counts, rate-limit counters, and temporary prompt cache entries
                keyed by SHA-256 hashes.
              </li>
              <li>
                <strong className="font-medium text-[#efe9de]">Session cookies:</strong>{" "}
                Essential HTTP-only cookies issued by Auth.js to keep you signed in. We do not use
                third-party advertising cookies.
              </li>
            </ul>
          </section>

          <section>
            <h2 className="mb-2.5 font-serif text-2xl text-[#efe9de]">
              3. How we use information
            </h2>
            <ul className="list-disc space-y-1.5 pl-5">
              <li>Authenticate your account and sync your personal story library.</li>
              <li>Generate, continue, branch, and remix stories you request using AI.</li>
              <li>Save drafts, favorites, tags, and export manuscripts (Markdown and print PDF).</li>
              <li>Protect login and registration forms from abuse, bots, and spam.</li>
              <li>Provide in-app studio insights and maintain application reliability.</li>
            </ul>
          </section>

          <section className="rounded-xl border border-[rgba(239,233,222,0.12)] bg-[#161513] p-5">
            <h2 className="mb-2.5 font-serif text-2xl text-[#efe9de]">
              4. Google API Services User Data Policy (Limited Use)
            </h2>
            <p className="text-[#efe9de]">
              Picasso&apos;s use and transfer to any other app of information received from Google
              APIs adheres to the{" "}
              <a
                href="https://developers.google.com/terms/api-services-user-data-policy"
                target="_blank"
                rel="noreferrer"
                className="text-[#d99a3e] underline underline-offset-2 hover:text-[#e3aa52]"
              >
                Google API Services User Data Policy
              </a>
              , including the Limited Use requirements:
            </p>
            <ul className="mt-3 list-disc space-y-1.5 pl-5 text-[#aaa398]">
              <li>We do not sell your Google user data to third parties.</li>
              <li>We do not use Google user data for targeted advertising.</li>
              <li>
                We do not access Gmail, Google Drive, Calendar, Contacts, or any sensitive or
                restricted Google scopes.
              </li>
              <li>
                Google account data is used strictly for authentication, profile display inside
                Picasso, and associating your stories with your account.
              </li>
            </ul>
          </section>

          <section>
            <h2 className="mb-2.5 font-serif text-2xl text-[#efe9de]">
              5. Third-party services
            </h2>
            <ul className="list-disc space-y-2 pl-5">
              <li>
                <strong className="font-medium text-[#efe9de]">Google Gemini API:</strong>{" "}
                Story prompts, characters, world settings, and continuity summaries you submit are
                sent to Google Gemini solely to generate the narrative output you requested. See{" "}
                <a
                  href="https://policies.google.com/privacy"
                  target="_blank"
                  rel="noreferrer"
                  className="text-[#efe9de] underline decoration-[rgba(239,233,222,0.28)] underline-offset-2 hover:text-[#d99a3e]"
                >
                  Google&apos;s Privacy Policy
                </a>
                .
              </li>
              <li>
                <strong className="font-medium text-[#efe9de]">Google reCAPTCHA v3:</strong>{" "}
                Login and registration pages use reCAPTCHA v3 to distinguish human users from
                automated bots, subject to the{" "}
                <a
                  href="https://policies.google.com/privacy"
                  target="_blank"
                  rel="noreferrer"
                  className="text-[#efe9de] underline decoration-[rgba(239,233,222,0.28)] underline-offset-2 hover:text-[#d99a3e]"
                >
                  Google Privacy Policy
                </a>{" "}
                and{" "}
                <a
                  href="https://policies.google.com/terms"
                  target="_blank"
                  rel="noreferrer"
                  className="text-[#efe9de] underline decoration-[rgba(239,233,222,0.28)] underline-offset-2 hover:text-[#d99a3e]"
                >
                  Terms of Service
                </a>
                .
              </li>
            </ul>
          </section>

          <section>
            <h2 className="mb-2.5 font-serif text-2xl text-[#efe9de]">
              6. Data storage and security
            </h2>
            <p>
              Account records, stories, branching chapters, draft snapshots, and analytics events
              are stored in Picasso&apos;s SQLite database (WAL mode) with parameterized queries,
              sliding-window rate limiting, HTTPS transport encryption in production, and salted{" "}
              <code className="rounded bg-[#262421] px-1.5 py-0.5 font-mono text-xs text-[#efe9de]">scrypt</code>{" "}
              password hashing.
            </p>
          </section>

          <section>
            <h2 className="mb-2.5 font-serif text-2xl text-[#efe9de]">
              7. Data retention and your rights
            </h2>
            <p>
              You may delete individual stories or saved drafts inside Picasso at any time, and
              revoke Picasso&apos;s Google OAuth access anytime through{" "}
              <a
                href="https://myaccount.google.com/permissions"
                target="_blank"
                rel="noreferrer"
                className="text-[#efe9de] underline decoration-[rgba(239,233,222,0.28)] underline-offset-2 hover:text-[#d99a3e]"
              >
                Google Account permissions
              </a>
              . To request complete account deletion, contact us below.
            </p>
          </section>

          <section>
            <h2 className="mb-2.5 font-serif text-2xl text-[#efe9de]">
              8. Children&apos;s privacy
            </h2>
            <p>
              Picasso is not directed to children under 13, and we do not knowingly collect
              personal information from children under 13.
            </p>
          </section>

          <section>
            <h2 className="mb-2.5 font-serif text-2xl text-[#efe9de]">
              9. Changes to this policy
            </h2>
            <p>
              We may update this Privacy Policy from time to time. Updates will be posted on this
              page with an updated effective date.
            </p>
          </section>

          <section className="border-t border-[rgba(239,233,222,0.08)] pt-6">
            <h2 className="mb-2 font-serif text-2xl text-[#efe9de]">10. Contact</h2>
            <p>
              Questions or deletion requests:{" "}
              <a href="mailto:support@zeap.lol" className="text-[#d99a3e] hover:underline">
                support@zeap.lol
              </a>
            </p>
            <p className="mt-4 text-xs text-[#8a847a]">
              See also:{" "}
              <Link href="/terms" className="underline hover:text-[#efe9de]">
                Terms &amp; Conditions
              </Link>
            </p>
          </section>
        </div>
      </article>
    </div>
  );
}
