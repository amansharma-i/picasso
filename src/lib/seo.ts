export const SITE_URL = (
  process.env.NEXT_PUBLIC_APP_URL?.trim().replace(/\/+$/, "") ||
  "https://picasso.zeap.lol"
);

export const SITE_NAME = "Picasso";

export const SITE_TITLE = "Picasso — AI Story Generator & Interactive Narrative Studio";

export const SITE_DESCRIPTION =
  "Create unique multi-chapter stories with AI. Customize genre, tone, characters, and world lore, explore branching choices, remix tales, and export to Markdown or PDF.";

export const LANDING_FAQS = [
  {
    question: "What is Picasso?",
    answer:
      "Picasso is an interactive AI story generator and creative writing studio powered by Google Gemini. It lets you combine your own premise, genre, tone, characters, and world-building rules to craft unique multi-chapter stories with branching choices.",
  },
  {
    question: "Can I guide where the story goes next?",
    answer:
      "Yes. Every chapter ends with three tailored branching choices based on your story's plot—or you can write a custom plot direction and even shift the tone for the next chapter. Your branch tree is saved so you can explore alternate endings anytime.",
  },
  {
    question: "How does Story Remix work?",
    answer:
      "Story Remix lets you reimagine any story in your library or the curated showcase with a new genre, tone, point of view, or plot twist while preserving the original story lineage.",
  },
  {
    question: "Can I export and keep my stories?",
    answer:
      "Yes. Every story can be copied to your clipboard, downloaded as a formatted Markdown (.md) manuscript, or printed directly as a clean book-ready PDF.",
  },
  {
    question: "How does Picasso protect my account and data?",
    answer:
      "Picasso supports Google OAuth Sign-In and email/password accounts secured with salted scrypt hashing, rate limiting, and Google reCAPTCHA v3 on login and registration forms. Review our Privacy Policy for full details.",
  },
] as const;

export function absoluteUrl(path = "/"): string {
  const normalized = path.startsWith("/") ? path : `/${path}`;
  return `${SITE_URL}${normalized}`;
}

export function serializeJsonLd(data: unknown): string {
  return JSON.stringify(data).replace(/</g, "\\u003c");
}
