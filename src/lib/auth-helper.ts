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
 * - With a configured auth secret and no Google Auth, unsigned requests use
 *   the explicit local-preview scope.
 */
export async function resolveActor(): Promise<ResolvedActor | null> {
  const { hasGoogleAuth } = getEnv();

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
