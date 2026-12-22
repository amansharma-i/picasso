import { auth } from "@/lib/auth";
import { requireAuthSecret } from "@/lib/env";

export interface ResolvedActor {
  userId: string;
  name: string;
  image: string | null;
}

/**
 * Resolves a signed-in owner for persistent data.
 * Requires a non-empty, non-placeholder AUTH_SECRET at runtime and propagates
 * authentication errors instead of falling back to anonymous access.
 */
export async function resolveActor(): Promise<ResolvedActor | null> {
  requireAuthSecret();

  const session = await auth();
  if (!session?.user?.id) return null;

  return {
    userId: session.user.id,
    name: session.user.name || "Picasso Writer",
    image: session.user.image ?? null,
  };
}
