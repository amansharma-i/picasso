import {
  sqliteCreateUser,
  sqliteFindUserByEmail,
  sqliteUpdateLastLogin,
  sqliteUpsertOAuthUser,
} from "@/lib/db/sqlite";

export interface AuthUserRecord {
  id: string;
  email: string;
  name: string;
  image: string | null;
  passwordHash: string | null;
  storage: "sqlite";
}

export async function findAuthUserByEmail(email: string): Promise<AuthUserRecord | null> {
  const row = sqliteFindUserByEmail(email);
  if (!row) return null;
  return {
    id: row.id,
    email: row.email,
    name: row.name,
    image: row.image ?? null,
    passwordHash: row.password_hash,
    storage: "sqlite",
  };
}

export async function createCredentialsUser(input: {
  name: string;
  email: string;
  passwordHash: string;
}): Promise<AuthUserRecord> {
  const row = sqliteCreateUser({
    email: input.email,
    name: input.name,
    passwordHash: input.passwordHash,
  });
  return {
    id: row.id,
    email: row.email,
    name: row.name,
    image: null,
    passwordHash: row.password_hash,
    storage: "sqlite",
  };
}

export async function upsertOAuthUser(input: {
  email: string;
  name: string;
  image?: string | null;
  provider: string;
  providerAccountId: string;
}): Promise<AuthUserRecord> {
  const row = sqliteUpsertOAuthUser(input);
  return {
    id: row.id,
    email: row.email,
    name: row.name,
    image: row.image ?? null,
    passwordHash: row.password_hash,
    storage: "sqlite",
  };
}

export async function touchUserLogin(email: string): Promise<void> {
  sqliteUpdateLastLogin(email);
}
