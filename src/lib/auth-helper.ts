import { auth } from "@/lib/auth";
import { getEnv } from "@/lib/env";

export interface ResolvedActor {
  userId: string;
  name: string;
  image: string | null;
}

/** Resolves a signed-in owner for persistent data. */
export async function resolveActor(): Promise<ResolvedActor | null> {
  if (!getEnv().authSecret) return null;

  try {
    const session = await auth();
    if (!session?.user?.id) return null;

    return {
      userId: session.user.id,
      name: session.user.name || "Picasso Writer",
      image: session.user.image ?? null,
    };
  } catch {
    return null;
  }
}
