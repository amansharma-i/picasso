import { auth } from "@/lib/auth";
import { getEnv } from "@/lib/env";

export interface ResolvedActor {
  userId: string;
  name: string;
  image: string | null;
  email: string | null;
  isAuthenticated: boolean;
  isLocalPreview: boolean;
}

export const LOCAL_PREVIEW_USER_ID = "local-preview-studio";

/**
 * Resolves the active actor for API routes and server handlers.
 * - When Google Auth is configured, returns null if not signed in (caller returns 401).
 * - When Google Auth is not yet configured in local setup, returns an explicit
 *   local-preview scope so the user can test every workflow transparently.
 */
export async function resolveActor(): Promise<ResolvedActor | null> {
  const { hasGoogleAuth } = getEnv();

  try {
    const session = await auth();
    if (session?.user?.id) {
      return {
        userId: session.user.id,
        name: session.user.name || "Picasso Writer",
        image: session.user.image ?? null,
        email: session.user.email ?? null,
        isAuthenticated: true,
        isLocalPreview: false,
      };
    }
  } catch {
    // Session unavailable during unconfigured local setup
  }

  if (!hasGoogleAuth) {
    return {
      userId: LOCAL_PREVIEW_USER_ID,
      name: "Studio Preview",
      image: null,
      email: null,
      isAuthenticated: false,
      isLocalPreview: true,
    };
  }

  return null;
}
