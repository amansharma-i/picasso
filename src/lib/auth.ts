import NextAuth, { CredentialsSignin } from "next-auth";
import type { NextAuthConfig } from "next-auth";
import Google from "next-auth/providers/google";
import Credentials from "next-auth/providers/credentials";
import { getEnv } from "@/lib/env";
import {
  findAuthUserByEmail,
  touchUserLogin,
  upsertOAuthUser,
} from "@/lib/db/users-repository";
import { verifyPassword } from "@/lib/password";
import { extractClientIp, verifyRecaptchaToken } from "@/lib/recaptcha";
import { loginSchema } from "@/lib/validation";

class RecaptchaFailedError extends CredentialsSignin {
  code = "recaptcha_failed";
}

class InvalidCredentialsError extends CredentialsSignin {
  code = "invalid_credentials";
}

const env = getEnv();

const providers = [
  ...(env.hasGoogleAuth
    ? [
        Google({
          clientId: env.googleClientId,
          clientSecret: env.googleClientSecret,
          authorization: {
            params: {
              prompt: "consent",
              access_type: "offline",
              response_type: "code",
            },
          },
        }),
      ]
    : []),
  Credentials({
    id: "credentials",
    name: "Email & Password",
    credentials: {
      email: { label: "Email", type: "email" },
      password: { label: "Password", type: "password" },
      recaptchaToken: { label: "reCAPTCHA Token", type: "text" },
    },
    async authorize(credentials, request) {
      const parsed = loginSchema.safeParse({
        email: credentials?.email,
        password: credentials?.password,
        recaptchaToken: credentials?.recaptchaToken || "",
      });
      if (!parsed.success) {
        throw new InvalidCredentialsError();
      }

      const ip = request?.headers ? extractClientIp(request.headers) : null;
      const recaptcha = await verifyRecaptchaToken(
        parsed.data.recaptchaToken,
        "login",
        ip
      );
      if (!recaptcha.ok) {
        throw new RecaptchaFailedError();
      }

      const user = await findAuthUserByEmail(parsed.data.email);
      if (!user || !user.passwordHash) {
        throw new InvalidCredentialsError();
      }

      const valid = verifyPassword(parsed.data.password, user.passwordHash);
      if (!valid) {
        throw new InvalidCredentialsError();
      }

      await touchUserLogin(user.email);

      return {
        id: user.id,
        email: user.email,
        name: user.name,
        image: user.image,
      };
    },
  }),
];

const authConfig = {
  providers,
  session: {
    strategy: "jwt",
  },
  pages: {
    signIn: "/auth/signin",
  },
  callbacks: {
    async signIn({ user, account }) {
      if (account?.provider === "google" && user.email) {
        try {
          await upsertOAuthUser({
            email: user.email,
            name: user.name || user.email.split("@")[0],
            image: user.image ?? null,
            provider: account.provider,
            providerAccountId: account.providerAccountId,
          });
        } catch (err) {
          console.error("[Auth] Failed to upsert Google user in SQLite:", err);
        }
      }
      return true;
    },
    async jwt({ token, user, account }) {
      if (account?.providerAccountId && account.provider === "google") {
        token.uid = account.providerAccountId;
      } else if (user?.id) {
        token.uid = user.id;
      } else if (!token.uid && token.sub) {
        token.uid = token.sub;
      }
      return token;
    },
    async session({ session, token }) {
      if (session.user) {
        session.user.id = (token.uid as string) || (token.sub as string) || session.user.email || "";
      }
      return session;
    },
  },
  trustHost: true,
} satisfies NextAuthConfig;

export const { handlers, auth, signIn, signOut } = NextAuth(() => {
  const secret = process.env.AUTH_SECRET?.trim();
  if (!secret) {
    throw new Error("AUTH_SECRET must be set before serving authentication requests.");
  }

  return { ...authConfig, secret };
});
