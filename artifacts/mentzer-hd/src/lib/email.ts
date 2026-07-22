/**
 * Email utility — sends transactional emails via Resend through the
 * Replit Connectors SDK. Failures are logged but never thrown so that
 * email errors never crash auth flows.
 */
import { ReplitConnectors } from "@replit/connectors-sdk";

const connectors = new ReplitConnectors();

// Configure your verified sender in the RESEND_FROM_EMAIL secret.
// Default uses Resend's shared test address (works without domain setup).
const FROM =
  process.env.RESEND_FROM_EMAIL ?? "Mentzer HD <onboarding@resend.dev>";

interface SendEmailOptions {
  to: string;
  subject: string;
  html: string;
}

/**
 * Send a transactional email. Silently logs failures — safe to call
 * inside auth callbacks without try/catch at the call site.
 */
export async function sendEmail({
  to,
  subject,
  html,
}: SendEmailOptions): Promise<void> {
  try {
    const res = await connectors.proxy("resend", "/emails", {
      method: "POST",
      body: JSON.stringify({ from: FROM, to, subject, html }),
    });

    if (!res.ok) {
      const text = await res.text().catch(() => "(unreadable body)");
      console.error(`[email] Resend error ${res.status}:`, text);
    }
  } catch (err) {
    console.error("[email] Failed to send email:", err);
  }
}
