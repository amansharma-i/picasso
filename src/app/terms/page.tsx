import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, FileText } from "lucide-react";

export const metadata: Metadata = {
  title: "Terms & Conditions",
  description:
    "Terms and Conditions governing use of Picasso (picasso.zeap.lol), an interactive AI narrative and story studio.",
  alternates: {
    canonical: "/terms",
  },
};

const LAST_UPDATED = "December 21, 2026";

export default function TermsPage() {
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
          <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-amber-400/25 bg-amber-400/10 px-3 py-1 text-xs font-medium text-amber-200">
            <FileText className="h-3.5 w-3.5" />
            Service Agreement
          </div>
          <h1 className="font-serif text-4xl text-stone-50 sm:text-5xl">
            Terms &amp; Conditions
          </h1>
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
            <h2 className="mb-2.5 font-serif text-2xl text-stone-100">
              1. Acceptance of Terms
            </h2>
            <p>
              By accessing or using Picasso at{" "}
              <a href="https://picasso.zeap.lol" className="text-amber-300 hover:underline">
                https://picasso.zeap.lol
              </a>
              , you agree to be bound by these Terms &amp; Conditions and our{" "}
              <Link href="/privacy" className="text-amber-300 hover:underline">
                Privacy Policy
              </Link>
              . If you do not agree, please discontinue use of the service.
            </p>
          </section>

          <section>
            <h2 className="mb-2.5 font-serif text-2xl text-stone-100">
              2. Description of Service
            </h2>
            <p>
              Picasso is an interactive web application that combines user-provided prompts,
              characters, tone preferences, and world-building inputs with artificial intelligence
              (Google Gemini API) to generate multi-chapter narratives, branching story choices,
              remixes, and exportable manuscripts.
            </p>
          </section>

          <section>
            <h2 className="mb-2.5 font-serif text-2xl text-stone-100">
              3. Accounts &amp; Authentication
            </h2>
            <ul className="list-disc space-y-2 pl-5">
              <li>
                You may create an account using Google Sign-In or email and password registration.
              </li>
              <li>
                You are responsible for maintaining the confidentiality of your account
                credentials and all activity performed under your account.
              </li>
              <li>
                Login and registration screens are protected by Google reCAPTCHA v3 and automated
                rate limiting to keep the service secure.
              </li>
            </ul>
          </section>

          <section>
            <h2 className="mb-2.5 font-serif text-2xl text-stone-100">
              4. User Inputs &amp; AI-Generated Content
            </h2>
            <ul className="list-disc space-y-2 pl-5">
              <li>
                You retain ownership of the original ideas, character concepts, and prompts you
                submit to Picasso.
              </li>
              <li>
                Subject to applicable law and the terms of the underlying AI provider (Google
                Gemini), you may read, edit, export, and share the stories generated for you.
              </li>
              <li>
                AI-generated narratives are fictional and automated; Picasso does not guarantee
                uniqueness, factual accuracy, or suitability for any specific purpose. You are
                responsible for reviewing generated content before publishing or distributing it.
              </li>
            </ul>
          </section>

          <section>
            <h2 className="mb-2.5 font-serif text-2xl text-stone-100">
              5. Acceptable Use
            </h2>
            <p className="mb-2">You agree not to use Picasso to:</p>
            <ul className="list-disc space-y-1.5 pl-5">
              <li>Generate unlawful, abusive, hateful, exploitative, or harmful content.</li>
              <li>Impersonate another person or violate intellectual property or privacy rights.</li>
              <li>
                Circumvent reCAPTCHA v3, rate limits, authentication checks, or attempt to
                disrupt or scrape the service.
              </li>
              <li>Upload malicious scripts, code, or payloads intended to exploit the platform.</li>
            </ul>
          </section>

          <section>
            <h2 className="mb-2.5 font-serif text-2xl text-stone-100">
              6. Service Availability &amp; Modifications
            </h2>
            <p>
              We may modify, update, suspend, or discontinue features of Picasso (including AI
              model versions, quotas, or storage behavior) at any time to improve performance,
              security, or comply with third-party provider updates.
            </p>
          </section>

          <section>
            <h2 className="mb-2.5 font-serif text-2xl text-stone-100">
              7. Disclaimer of Warranties
            </h2>
            <p>
              Picasso is provided on an &ldquo;as is&rdquo; and &ldquo;as available&rdquo; basis
              without warranties of any kind, whether express or implied, including merchantability,
              fitness for a particular purpose, uninterrupted availability, or error-free
              operation.
            </p>
          </section>

          <section>
            <h2 className="mb-2.5 font-serif text-2xl text-stone-100">
              8. Limitation of Liability
            </h2>
            <p>
              To the fullest extent permitted by law, Picasso and its operators shall not be
              liable for any indirect, incidental, special, consequential, or punitive damages, or
              loss of data or profits arising from your use of or inability to use the service.
            </p>
          </section>

          <section>
            <h2 className="mb-2.5 font-serif text-2xl text-stone-100">
              9. Termination
            </h2>
            <p>
              We reserve the right to suspend or terminate access to accounts that violate these
              Terms or abuse the platform. You may stop using Picasso and request account deletion
              at any time.
            </p>
          </section>

          <section>
            <h2 className="mb-2.5 font-serif text-2xl text-stone-100">
              10. Changes to These Terms
            </h2>
            <p>
              We may revise these Terms &amp; Conditions periodically. Continued use of Picasso
              after changes are posted constitutes acceptance of the updated Terms.
            </p>
          </section>

          <section className="border-t border-white/[0.08] pt-6">
            <h2 className="mb-2 font-serif text-2xl text-stone-100">11. Contact</h2>
            <p>
              Questions about these Terms &amp; Conditions can be sent to{" "}
              <a href="mailto:support@zeap.lol" className="text-amber-300 hover:underline">
                support@zeap.lol
              </a>
              .
            </p>
            <p className="mt-4 text-xs text-stone-500">
              See also our{" "}
              <Link href="/privacy" className="text-amber-300/90 hover:underline">
                Privacy Policy
              </Link>
              .
            </p>
          </section>
        </div>
      </article>
    </div>
  );
}
