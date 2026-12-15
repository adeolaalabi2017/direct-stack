import { Resend } from "resend";
import { env } from "@/lib/env";

interface SendEmailInput {
  to: string;
  subject: string;
  html: string;
}

/** Escape user-controlled values interpolated into HTML email bodies. */
function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

const resend = env.resendApiKey ? new Resend(env.resendApiKey) : null;

export async function sendEmail({ to, subject, html }: SendEmailInput): Promise<void> {
  if (!resend) {
    console.info(`[Email Dev Fallback] To: ${to} | Subject: ${subject}`);
    return;
  }

  const { error } = await resend.emails.send({
    from: env.emailFrom,
    to,
    subject,
    html,
  });

  if (error) {
    console.error("Resend email delivery error:", error);
  }
}

export async function sendListingModerationEmail(params: {
  to: string;
  ownerName: string;
  listingTitle: string;
  listingSlug: string;
  decision: "APPROVED" | "REJECTED";
  rejectionReason?: string;
}): Promise<void> {
  const { to, ownerName, listingTitle, listingSlug, decision, rejectionReason } = params;
  const isApproved = decision === "APPROVED";
  const subject = isApproved
    ? `Your listing "${listingTitle}" is live on ${env.appName}`
    : `Update on your listing "${listingTitle}"`;

  const html = isApproved
    ? `<p>Hi ${escapeHtml(ownerName)},</p>
       <p>Great news — your listing <strong>${escapeHtml(listingTitle)}</strong> has been approved and is now live.</p>
       <p><a href="${env.appUrl}/listings/${encodeURIComponent(listingSlug)}">View your listing</a></p>`
    : `<p>Hi ${escapeHtml(ownerName)},</p>
       <p>Your listing <strong>${escapeHtml(listingTitle)}</strong> needs a few updates before it can be published.</p>
       <p><strong>Reviewer note:</strong> ${escapeHtml(rejectionReason || "Please review our directory guidelines.")}</p>
       <p><a href="${env.appUrl}/dashboard/listings">Edit your listing</a></p>`;

  await sendEmail({ to, subject, html });
}
