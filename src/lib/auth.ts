import { betterAuth } from "better-auth";
import { prismaAdapter } from "better-auth/adapters/prisma";
import { nextCookies } from "better-auth/next-js";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { env } from "@/lib/env";
import { prisma } from "@/lib/prisma";

const socialProviders: Record<string, { clientId: string; clientSecret: string }> = {};

if (env.googleClientId && env.googleClientSecret) {
  socialProviders.google = {
    clientId: env.googleClientId,
    clientSecret: env.googleClientSecret,
  };
}

if (env.githubClientId && env.githubClientSecret) {
  socialProviders.github = {
    clientId: env.githubClientId,
    clientSecret: env.githubClientSecret,
  };
}

export const auth = betterAuth({
  baseURL: env.betterAuthUrl,
  secret: env.betterAuthSecret,
  database: prismaAdapter(prisma, {
    provider: "sqlite",
  }),
  emailAndPassword: {
    enabled: true,
    minPasswordLength: 8,
  },
  socialProviders,
  user: {
    additionalFields: {
      role: {
        type: "string",
        defaultValue: "USER",
        input: false,
      },
      status: {
        type: "string",
        defaultValue: "ACTIVE",
        input: false,
      },
    },
  },
  plugins: [nextCookies()],
});

export async function getSession() {
  try {
    return await auth.api.getSession({
      headers: await headers(),
    });
  } catch {
    return null;
  }
}

export async function requireUser() {
  const session = await getSession();
  if (!session?.user) {
    redirect("/sign-in");
  }

  const dbUser = await prisma.user.findUnique({
    where: { id: session.user.id },
    select: {
      id: true,
      name: true,
      email: true,
      image: true,
      role: true,
      status: true,
      stripeCustomerId: true,
      proUntil: true,
    },
  });

  if (!dbUser || dbUser.status === "SUSPENDED") {
    redirect("/sign-in?error=suspended");
  }

  return dbUser;
}

export async function requireAdmin() {
  const user = await requireUser();
  if (user.role !== "ADMIN") {
    redirect("/dashboard");
  }
  return user;
}
