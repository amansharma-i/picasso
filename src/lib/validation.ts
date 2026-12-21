import { z } from "zod";

export const GENRES = [
  "Fantasy",
  "Sci-Fi",
  "Noir Mystery",
  "Literary Fiction",
  "Cyberpunk",
  "Historical",
  "Psychological Thriller",
  "Mythology",
  "Cozy Adventure",
  "Speculative Horror",
] as const;

export const TONES = [
  "Cinematic",
  "Poetic",
  "Witty",
  "Atmospheric",
  "Suspenseful",
  "Bittersweet",
  "Whimsical",
  "Raw & Gritty",
] as const;

export const POVS = [
  "First Person",
  "Third Person Limited",
  "Third Person Omniscient",
  "Second Person",
] as const;

export const PACINGS = ["Slow Burn", "Balanced", "Fast-Paced"] as const;
export const LENGTHS = ["Short", "Medium", "Rich"] as const;

export const characterSchema = z.object({
  id: z.string().min(1).max(64),
  name: z.string().trim().min(1, "Character name is required").max(80),
  role: z.string().trim().max(80).default("Supporting"),
  traits: z.string().trim().max(240).default(""),
});

export const worldSchema = z.object({
  setting: z.string().trim().max(300).default(""),
  era: z.string().trim().max(120).default(""),
  atmosphere: z.string().trim().max(240).default(""),
  rulesOrLore: z.string().trim().max(400).default(""),
});

export const storyConfigSchema = z.object({
  premise: z
    .string()
    .trim()
    .min(10, "Describe your story idea in at least 10 characters.")
    .max(1200, "Premise is too long (max 1200 characters)."),
  genre: z.enum(GENRES),
  tone: z.enum(TONES),
  voiceStyle: z.string().trim().max(180).default("Evocative, vivid sensory prose"),
  pov: z.enum(POVS).default("Third Person Limited"),
  pacing: z.enum(PACINGS).default("Balanced"),
  length: z.enum(LENGTHS).default("Medium"),
  creativity: z.number().min(0.2).max(1.0).default(0.8),
  themes: z.array(z.string().trim().min(1).max(40)).max(8).default([]),
  twistSeed: z.string().trim().max(300).default(""),
  avoidElements: z.string().trim().max(240).default(""),
  characters: z.array(characterSchema).max(6).default([]),
  world: worldSchema.default({
    setting: "",
    era: "",
    atmosphere: "",
    rulesOrLore: "",
  }),
});

export const createStoryRequestSchema = z.object({
  titleHint: z.string().trim().max(120).optional(),
  tags: z.array(z.string().trim().min(1).max(32)).max(10).default([]),
  isPublic: z.boolean().default(false),
  config: storyConfigSchema,
});

export const continueStorySchema = z.object({
  parentChapterId: z.string().min(1),
  choiceId: z.string().optional(),
  branchLabel: z.string().trim().max(120).optional(),
  customDirection: z.string().trim().max(600).optional(),
  toneShift: z.enum(TONES).optional(),
});

export const remixStorySchema = z.object({
  genre: z.enum(GENRES).optional(),
  tone: z.enum(TONES).optional(),
  pov: z.enum(POVS).optional(),
  twistSeed: z.string().trim().max(400).optional(),
  voiceStyle: z.string().trim().max(180).optional(),
  titleHint: z.string().trim().max(120).optional(),
});

export const updateStorySchema = z.object({
  title: z.string().trim().min(1).max(140).optional(),
  tagline: z.string().trim().max(240).optional(),
  tags: z.array(z.string().trim().min(1).max(32)).max(12).optional(),
  isFavorite: z.boolean().optional(),
  isPublic: z.boolean().optional(),
  activePath: z.array(z.string().min(1)).max(100).optional(),
});

export const draftSnapshotSchema = z.object({
  id: z.string().min(1).max(80).optional(),
  title: z.string().trim().max(120).default("Untitled Draft"),
  payload: z.record(z.string(), z.unknown()),
});

export const recaptchaCheckSchema = z.object({
  token: z.string().trim().optional().default(""),
  action: z.enum(["login", "register", "google_login", "google_register"]),
});

export const registerSchema = z
  .object({
    name: z
      .string()
      .trim()
      .min(2, "Name must be at least 2 characters.")
      .max(80, "Name is too long."),
    email: z.string().trim().email("Please enter a valid email address.").toLowerCase(),
    password: z
      .string()
      .min(8, "Password must be at least 8 characters.")
      .max(128, "Password is too long."),
    confirmPassword: z.string().min(1, "Please confirm your password."),
    recaptchaToken: z.string().trim().optional().default(""),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Passwords do not match.",
    path: ["confirmPassword"],
  });

export const loginSchema = z.object({
  email: z.string().trim().email("Please enter a valid email address.").toLowerCase(),
  password: z.string().min(1, "Password is required."),
  recaptchaToken: z.string().trim().optional().default(""),
});
