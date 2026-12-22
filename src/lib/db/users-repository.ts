import { connectMongo } from "@/lib/db/mongodb";
import { UserModel } from "@/lib/db/models";
import { generateId } from "@/lib/utils";

export interface AuthUserRecord {
  id: string;
  email: string;
  name: string;
  image: string | null;
  passwordHash: string | null;
  storage: "mongodb";
}

export async function findAuthUserByEmail(email: string): Promise<AuthUserRecord | null> {
  await connectMongo();
  const normalized = email.trim().toLowerCase();
  const doc = await UserModel.findOne({ email: normalized })
    .select("+passwordHash")
    .lean();
  if (!doc) return null;
  return {
    id: doc.id,
    email: doc.email,
    name: doc.name,
    image: doc.image ?? null,
    passwordHash: doc.passwordHash ?? null,
    storage: "mongodb",
  };
}

export async function createCredentialsUser(input: {
  name: string;
  email: string;
  passwordHash: string;
}): Promise<AuthUserRecord> {
  await connectMongo();
  const id = generateId("usr");
  const normalized = input.email.trim().toLowerCase();
  const created = await UserModel.create({
    id,
    email: normalized,
    name: input.name.trim(),
    image: null,
    provider: "credentials",
    providerAccountId: id,
    passwordHash: input.passwordHash,
    lastLoginAt: new Date(),
  });
  return {
    id: created.id,
    email: created.email,
    name: created.name,
    image: null,
    passwordHash: input.passwordHash,
    storage: "mongodb",
  };
}

export async function upsertOAuthUser(input: {
  email: string;
  name: string;
  image?: string | null;
  provider: string;
  providerAccountId: string;
}): Promise<AuthUserRecord> {
  await connectMongo();
  const normalized = input.email.trim().toLowerCase();
  const existing = await UserModel.findOne({ email: normalized }).lean();

  if (existing) {
    const updated = await UserModel.findOneAndUpdate(
      { id: existing.id },
      {
        $set: {
          name: input.name || existing.name,
          image: input.image ?? existing.image ?? null,
          provider: input.provider,
          providerAccountId: input.providerAccountId,
          lastLoginAt: new Date(),
        },
      },
      { new: true }
    ).lean();

    return {
      id: updated!.id,
      email: updated!.email,
      name: updated!.name,
      image: updated!.image ?? null,
      passwordHash: null,
      storage: "mongodb",
    };
  }

  const id = input.providerAccountId || generateId("usr");
  const created = await UserModel.create({
    id,
    email: normalized,
    name: input.name || normalized.split("@")[0],
    image: input.image ?? null,
    provider: input.provider,
    providerAccountId: input.providerAccountId,
    passwordHash: null,
    lastLoginAt: new Date(),
  });

  return {
    id: created.id,
    email: created.email,
    name: created.name,
    image: created.image ?? null,
    passwordHash: null,
    storage: "mongodb",
  };
}

export async function touchUserLogin(email: string): Promise<void> {
  await connectMongo();
  await UserModel.updateOne(
    { email: email.trim().toLowerCase() },
    { $set: { lastLoginAt: new Date() } }
  );
}
