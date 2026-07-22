/**
 * GET /api/auth/verify-email?token=<token>&email=<email>
 *
 * Validates the email verification token created at registration,
 * sets emailVerified on the user, and redirects to the login page.
 */
import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

const APP_URL = process.env.NEXTAUTH_URL ?? "";

function redirect(path: string) {
  return NextResponse.redirect(`${APP_URL}${path}`);
}

export async function GET(req: NextRequest) {
  const { searchParams } = req.nextUrl;
  const token = searchParams.get("token");
  const email = searchParams.get("email");

  if (!token || !email) {
    return redirect("/login?error=invalid-link");
  }

  try {
    const record = await prisma.verificationToken.findUnique({
      where: { token },
    });

    if (!record) {
      return redirect("/login?error=invalid-token");
    }

    if (record.identifier !== email) {
      return redirect("/login?error=invalid-token");
    }

    if (record.expires < new Date()) {
      // Clean up expired token
      await prisma.verificationToken.delete({ where: { token } }).catch(() => {});
      return redirect("/login?error=expired-token");
    }

    // Mark email as verified and delete the token atomically
    await prisma.$transaction([
      prisma.user.update({
        where: { email },
        data: { emailVerified: new Date() },
      }),
      prisma.verificationToken.delete({ where: { token } }),
    ]);

    return redirect("/login?verified=1");
  } catch (err) {
    console.error("[verify-email]", err);
    return redirect("/login?error=server-error");
  }
}
