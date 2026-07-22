/** Shared HTML email templates for Mentzer HD Tracker transactional emails. */

const APP_NAME = process.env.NEXT_PUBLIC_APP_NAME ?? "Mentzer HD Tracker";
const APP_URL = process.env.NEXTAUTH_URL ?? "https://mentzer-architecture-foundation.replit.app";

// ─── Shared layout ────────────────────────────────────────────────────────────

function layout(content: string): string {
  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${APP_NAME}</title>
</head>
<body style="margin:0;padding:0;background:#0a0a0f;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif;">
  <table width="100%" cellpadding="0" cellspacing="0" style="background:#0a0a0f;padding:40px 16px;">
    <tr>
      <td align="center">
        <table width="100%" cellpadding="0" cellspacing="0" style="max-width:560px;background:#111118;border:1px solid #1e1e2e;border-radius:12px;overflow:hidden;">
          <!-- Header -->
          <tr>
            <td style="background:linear-gradient(135deg,#1a1a2e 0%,#16213e 100%);padding:28px 32px;border-bottom:1px solid #1e1e2e;">
              <p style="margin:0;font-size:20px;font-weight:700;color:#f1f5f9;letter-spacing:-0.3px;">
                ⚡ ${APP_NAME}
              </p>
            </td>
          </tr>
          <!-- Body -->
          <tr>
            <td style="padding:32px;">
              ${content}
            </td>
          </tr>
          <!-- Footer -->
          <tr>
            <td style="padding:20px 32px;border-top:1px solid #1e1e2e;background:#0d0d17;">
              <p style="margin:0;font-size:12px;color:#475569;text-align:center;">
                ${APP_NAME} · Built on Mike Mentzer's Heavy Duty principles
                <br/>
                <a href="${APP_URL}" style="color:#6366f1;text-decoration:none;">${APP_URL}</a>
              </p>
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>`;
}

function heading(text: string): string {
  return `<h1 style="margin:0 0 8px;font-size:22px;font-weight:700;color:#f1f5f9;letter-spacing:-0.3px;">${text}</h1>`;
}

function paragraph(text: string): string {
  return `<p style="margin:0 0 16px;font-size:15px;line-height:1.6;color:#94a3b8;">${text}</p>`;
}

function button(label: string, href: string): string {
  return `
  <table cellpadding="0" cellspacing="0" style="margin:24px 0;">
    <tr>
      <td style="border-radius:8px;background:#6366f1;">
        <a href="${href}" style="display:inline-block;padding:12px 28px;font-size:15px;font-weight:600;color:#ffffff;text-decoration:none;border-radius:8px;letter-spacing:0.1px;">
          ${label}
        </a>
      </td>
    </tr>
  </table>`;
}

function divider(): string {
  return `<hr style="border:none;border-top:1px solid #1e1e2e;margin:20px 0;" />`;
}

function small(text: string): string {
  return `<p style="margin:0;font-size:12px;color:#475569;line-height:1.5;">${text}</p>`;
}

// ─── Templates ────────────────────────────────────────────────────────────────

export interface VerificationEmailData {
  name: string;
  verifyUrl: string;
}

export function verificationEmail({ name, verifyUrl }: VerificationEmailData): {
  subject: string;
  html: string;
} {
  return {
    subject: `Verify your email — ${APP_NAME}`,
    html: layout(`
      ${heading(`Welcome, ${name}! 👋`)}
      ${paragraph("Thanks for signing up. Verify your email address to activate your account and start tracking your Heavy Duty workouts.")}
      ${button("Verify my email", verifyUrl)}
      ${divider()}
      ${small("This link expires in 24 hours. If you didn't create an account, you can safely ignore this email.")}
      ${small(`Or copy this link into your browser:<br/><span style="color:#6366f1;word-break:break-all;">${verifyUrl}</span>`)}
    `),
  };
}

export interface SignInNotificationData {
  name: string;
  email: string;
  signedInAt: string; // human-readable datetime
}

export function signInNotificationEmail({
  name,
  email,
  signedInAt,
}: SignInNotificationData): { subject: string; html: string } {
  return {
    subject: `New sign-in to your ${APP_NAME} account`,
    html: layout(`
      ${heading("New sign-in detected")}
      ${paragraph(`Hi ${name}, we noticed a new sign-in to your account.`)}
      <table style="margin:0 0 20px;background:#0d0d17;border:1px solid #1e1e2e;border-radius:8px;padding:16px;width:100%;box-sizing:border-box;" cellpadding="0" cellspacing="0">
        <tr>
          <td style="padding:6px 0;">
            <span style="font-size:13px;color:#475569;">Account</span><br/>
            <span style="font-size:14px;color:#e2e8f0;">${email}</span>
          </td>
        </tr>
        <tr>
          <td style="padding:6px 0;border-top:1px solid #1e1e2e;">
            <span style="font-size:13px;color:#475569;">Date &amp; time</span><br/>
            <span style="font-size:14px;color:#e2e8f0;">${signedInAt}</span>
          </td>
        </tr>
      </table>
      ${paragraph("If this was you, no action is needed. If you don't recognise this sign-in, change your password immediately.")}
      ${button("Review account security", `${APP_URL}/settings`)}
      ${divider()}
      ${small("You're receiving this because security notifications are enabled for your account.")}
    `),
  };
}
