import NextAuth, { CredentialsSignin } from "next-auth";
import Google from "next-auth/providers/google";
import Credentials from "next-auth/providers/credentials";
import { consumeGoogleCaptchaApproval } from "@/lib/db/store";
import { getEnv, requireAuthSecret } from "@/lib/env";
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
          checks: ["pkce", "state"],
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

const nextAuth = NextAuth((request) => ({
  basePath: "/api/auth",
  providers,
  secret: env.authSecret || undefined,
  session: {
    strategy: "jwt",
  },
  pages: {
    signIn: "/auth/signin",
  },
  callbacks: {
    async signIn({ user, account }) {
      if (account?.provider === "google") {
        // Auth.js has already validated this state against the browser cookie
        // and exchanged the authorization code. Consume the approval before any write.
        const states = request?.nextUrl.searchParams.getAll("state");
        if (!user.email || states?.length !== 1 || !(await consumeGoogleCaptchaApproval(states[0]))) {
          return false;
        }

        try {
          await upsertOAuthUser({
            email: user.email,
            name: user.name || user.email.split("@")[0],
            image: user.image ?? null,
            provider: account.provider,
            providerAccountId: account.providerAccountId,
          });
        } catch (err) {
          console.error("[Auth] Failed to upsert Google user in MongoDB:", err);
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
}));

export const handlers = {
  GET: (...args: Parameters<typeof nextAuth.handlers.GET>) => {
    requireAuthSecret();
    return nextAuth.handlers.GET(...args);
  },
  POST: (...args: Parameters<typeof nextAuth.handlers.POST>) => {
    requireAuthSecret();
    return nextAuth.handlers.POST(...args);
  },
};

export const auth = nextAuth.auth;
