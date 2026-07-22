import NextAuth from "next-auth";
import { PrismaAdapter } from "@auth/prisma-adapter";
import Credentials from "next-auth/providers/credentials";
import { prisma } from "@/lib/prisma";
import { compare } from "bcryptjs";
import { z } from "zod";
import { sendEmail } from "@/lib/email";
import { signInNotificationEmail } from "@/lib/email-templates";

const credentialsSchema = z.object({
  email: z.string().email(),
  password: z.string().min(8),
});

export const { handlers, auth, signIn, signOut } = NextAuth({
  // Required when running behind a reverse proxy (Replit deployment layer,
  // Cloudflare, etc.) — trusts the forwarded Host header so Auth.js
  // constructs callback URLs from the real public domain, not localhost.
  trustHost: true,

  adapter: PrismaAdapter(prisma),

  providers: [
    Credentials({
      name: "credentials",
      credentials: {
        email: { label: "Email", type: "email", placeholder: "you@example.com" },
        password: { label: "Password", type: "password" },
      },
      async authorize(credentials) {
        const parsed = credentialsSchema.safeParse(credentials);
        if (!parsed.success) return null;

        const { email, password } = parsed.data;

        const user = await prisma.user.findUnique({ where: { email } });
        if (!user || !user.password) return null;

        const passwordMatch = await compare(password, user.password);
        if (!passwordMatch) return null;

        return {
          id: user.id,
          email: user.email,
          name: user.name,
          image: user.image,
          role: user.role,
          plan: user.plan,
        };
      },
    }),
  ],

  session: { strategy: "jwt" },

  pages: {
    signIn: "/login",
    newUser: "/register",
    error: "/login",
  },

  events: {
    /**
     * Fires after every successful sign-in. Sends a security notification
     * email to the account holder. Fire-and-forget — never blocks sign-in.
     */
    async signIn({ user }) {
      if (!user.email) return;

      const signedInAt = new Date().toLocaleString("en-US", {
        dateStyle: "long",
        timeStyle: "short",
        timeZone: "UTC",
      }) + " UTC";

      const { subject, html } = signInNotificationEmail({
        name: user.name ?? user.email,
        email: user.email,
        signedInAt,
      });

      sendEmail({ to: user.email, subject, html }).catch(console.error);
    },
  },

  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        token.id = user.id;
        // @ts-expect-error — extended user fields from authorize()
        token.role = user.role;
        // @ts-expect-error — extended user fields from authorize()
        token.plan = user.plan;
      }
      return token;
    },
    async session({ session, token }) {
      if (session.user) {
        session.user.id = token.id as string;
        // @ts-expect-error — extended session fields
        session.user.role = token.role;
        // @ts-expect-error — extended session fields
        session.user.plan = token.plan;
      }
      return session;
    },
  },
});
