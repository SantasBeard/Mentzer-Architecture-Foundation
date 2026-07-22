import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { hash } from "bcryptjs";
import { randomUUID } from "crypto";
import { prisma } from "@/lib/prisma";
import { sendEmail } from "@/lib/email";
import { verificationEmail } from "@/lib/email-templates";

const registerSchema = z.object({
  name: z.string().min(2),
  email: z.string().email(),
  password: z.string().min(8),
});

const APP_URL = process.env.NEXTAUTH_URL ?? "";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const parsed = registerSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid input", details: parsed.error.flatten() },
        { status: 400 }
      );
    }

    const { name, email, password } = parsed.data;

    // Check if user already exists
    const existing = await prisma.user.findUnique({ where: { email } });
    if (existing) {
      return NextResponse.json(
        { error: "An account with this email already exists." },
        { status: 409 }
      );
    }

    // Hash password with bcrypt (12 salt rounds)
    const hashedPassword = await hash(password, 12);

    // Create user + verification token in one transaction
    const token = randomUUID();
    const expires = new Date(Date.now() + 24 * 60 * 60 * 1000); // 24 h

    const [user] = await prisma.$transaction([
      prisma.user.create({
        data: { name, email, password: hashedPassword },
        select: { id: true, name: true, email: true },
      }),
      prisma.verificationToken.create({
        data: { identifier: email, token, expires },
      }),
    ]);

    // Send verification email (fire-and-forget — never blocks registration)
    const verifyUrl = `${APP_URL}/api/auth/verify-email?token=${token}&email=${encodeURIComponent(email)}`;
    const { subject, html } = verificationEmail({ name, verifyUrl });
    sendEmail({ to: email, subject, html }).catch(console.error);

    return NextResponse.json(
      { message: "Account created successfully", user },
      { status: 201 }
    );
  } catch (err) {
    console.error("[register] Error:", err);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
