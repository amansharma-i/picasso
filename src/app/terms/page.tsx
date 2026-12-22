import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";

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
            Terms &amp; Conditions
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
            <h2 className="mb-2.5 font-serif text-2xl text-[#efe9de]">
              1. Acceptance of terms
            </h2>
            <p>
              By accessing or using Picasso at{" "}
              <a href="https://picasso.zeap.lol" className="text-[#efe9de] hover:underline">
                https://picasso.zeap.lol
              </a>
              , you agree to these Terms &amp; Conditions and our{" "}
              <Link href="/privacy" className="text-[#efe9de] underline decoration-[rgba(239,233,222,0.28)] underline-offset-2 hover:text-[#d99a3e]">
                Privacy Policy
              </Link>
              .
            </p>
          </section>

          <section>
            <h2 className="mb-2.5 font-serif text-2xl text-[#efe9de]">
              2. Description of service
            </h2>
            <p>
              Picasso is an interactive web application that combines user-provided prompts,
              characters, tone preferences, and world-building inputs with the Google Gemini API
              to generate multi-chapter narratives, branching choices, remixes, and exportable
              manuscripts.
            </p>
          </section>

          <section>
            <h2 className="mb-2.5 font-serif text-2xl text-[#efe9de]">
              3. Accounts and authentication
            </h2>
            <ul className="list-disc space-y-2 pl-5">
              <li>
                You may create an account using Google Sign-In or email and password registration.
              </li>
              <li>
                You are responsible for maintaining the confidentiality of your credentials and
                all activity under your account.
              </li>
              <li>
                Login and registration screens are protected by Google reCAPTCHA v3 and automated
                rate limiting.
              </li>
            </ul>
          </section>

          <section>
            <h2 className="mb-2.5 font-serif text-2xl text-[#efe9de]">
              4. User inputs and AI-generated content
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
                AI-generated narratives are automated fiction; Picasso does not guarantee
                uniqueness or factual accuracy. Review generated content before publishing it.
              </li>
            </ul>
          </section>

          <section>
            <h2 className="mb-2.5 font-serif text-2xl text-[#efe9de]">
              5. Acceptable use
            </h2>
            <ul className="list-disc space-y-1.5 pl-5">
              <li>Do not generate unlawful, abusive, hateful, exploitative, or harmful content.</li>
              <li>Do not impersonate others or violate intellectual property or privacy rights.</li>
              <li>
                Do not circumvent reCAPTCHA v3, rate limits, authentication checks, or scrape the
                service.
              </li>
              <li>Do not submit malicious scripts or payloads intended to disrupt the platform.</li>
            </ul>
          </section>

          <section>
            <h2 className="mb-2.5 font-serif text-2xl text-[#efe9de]">
              6. Availability and modifications
            </h2>
            <p>
              We may modify, update, suspend, or discontinue features of Picasso (including AI
              model versions, quotas, or storage behavior) to maintain performance and security.
            </p>
          </section>

          <section>
            <h2 className="mb-2.5 font-serif text-2xl text-[#efe9de]">
              7. Disclaimer of warranties
            </h2>
            <p>
              Picasso is provided on an &ldquo;as is&rdquo; and &ldquo;as available&rdquo; basis
              without warranties of any kind, whether express or implied.
            </p>
          </section>

          <section>
            <h2 className="mb-2.5 font-serif text-2xl text-[#efe9de]">
              8. Limitation of liability
            </h2>
            <p>
              To the fullest extent permitted by law, Picasso and its operators are not liable for
              indirect, incidental, special, consequential, or punitive damages, or loss of data
              arising from your use of the service.
            </p>
          </section>

          <section>
            <h2 className="mb-2.5 font-serif text-2xl text-[#efe9de]">
              9. Termination
            </h2>
            <p>
              We may suspend or terminate accounts that violate these Terms. You may stop using
              Picasso and request account deletion at any time.
            </p>
          </section>

          <section>
            <h2 className="mb-2.5 font-serif text-2xl text-[#efe9de]">
              10. Changes to these terms
            </h2>
            <p>
              We may revise these Terms periodically. Continued use after changes are posted
              constitutes acceptance of the updated Terms.
            </p>
          </section>

          <section className="border-t border-[rgba(239,233,222,0.08)] pt-6">
            <h2 className="mb-2 font-serif text-2xl text-[#efe9de]">11. Contact</h2>
            <p>
              Questions:{" "}
              <a href="mailto:support@zeap.lol" className="text-[#d99a3e] hover:underline">
                support@zeap.lol
              </a>
            </p>
            <p className="mt-4 text-xs text-[#8a847a]">
              See also:{" "}
              <Link href="/privacy" className="underline hover:text-[#efe9de]">
                Privacy Policy
              </Link>
            </p>
          </section>
        </div>
      </article>
    </div>
  );
}
