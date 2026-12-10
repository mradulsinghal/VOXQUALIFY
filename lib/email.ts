import { Resend } from 'resend';

export interface BookingEmailInput {
  to: string;
  attendeeName: string;
  orgName: string;
  startTime: string;
}

export async function sendBookingConfirmationEmail(
  input: BookingEmailInput
): Promise<void> {
  const apiKey = process.env.RESEND_API_KEY;
  const fromEmail = process.env.RESEND_FROM_EMAIL || 'onboarding@resend.dev';

  if (!apiKey) {
    throw new Error('Missing RESEND_API_KEY');
  }

  const resend = new Resend(apiKey);
  const formattedDate = new Date(input.startTime).toUTCString();

  await resend.emails.send({
    from: fromEmail,
    to: input.to,
    subject: `Meeting Confirmed with ${input.orgName}`,
    html: `
      <div style="font-family: Inter, sans-serif; color: #1c1a17; max-width: 560px; margin: 0 auto; padding: 24px;">
        <h2 style="margin: 0 0 12px; font-size: 20px;">Your meeting is confirmed</h2>
        <p style="margin: 0 0 16px; color: #5a5957; line-height: 1.5;">
          Hi ${input.attendeeName},<br/><br/>
          Thanks for speaking with ${input.orgName}. Your consultation has been scheduled for:
        </p>
        <div style="background: #fafafa; border: 1px solid #f1f1f1; border-radius: 10px; padding: 16px; margin-bottom: 16px;">
          <strong style="color: #1c1a17;">${formattedDate}</strong>
        </div>
        <p style="margin: 0; color: #7e7d7b; font-size: 13px;">
          You will also receive a calendar invitation shortly.
        </p>
      </div>
    `,
  });
}

export interface OwnerLeadAlertInput {
  to: string;
  orgName: string;
  leadName: string;
  leadEmail: string;
  startTime: string;
  budget?: string;
  need?: string;
  timeline?: string;
}

export async function sendOwnerLeadAlertEmail(
  input: OwnerLeadAlertInput
): Promise<void> {
  const apiKey = process.env.RESEND_API_KEY;
  const fromEmail = process.env.RESEND_FROM_EMAIL || 'onboarding@resend.dev';

  if (!apiKey) {
    throw new Error('Missing RESEND_API_KEY');
  }

  const resend = new Resend(apiKey);
  const formattedDate = new Date(input.startTime).toUTCString();

  await resend.emails.send({
    from: fromEmail,
    to: input.to,
    subject: `New Qualified Lead Booked: ${input.leadName} (${input.orgName})`,
    html: `
      <div style="font-family: Inter, sans-serif; color: #1c1a17; max-width: 560px; margin: 0 auto; padding: 24px;">
        <h2 style="margin: 0 0 12px; font-size: 20px;">New Qualified Meeting Booked</h2>
        <p style="margin: 0 0 16px; color: #5a5957; line-height: 1.5;">
          Your VoxQualify AI agent just qualified and booked a new inbound lead for <strong>${input.orgName}</strong>.
        </p>
        <div style="background: #fafafa; border: 1px solid #f1f1f1; border-radius: 10px; padding: 16px; margin-bottom: 16px; font-size: 14px; line-height: 1.6;">
          <div><strong>Name:</strong> ${input.leadName}</div>
          <div><strong>Email:</strong> ${input.leadEmail}</div>
          <div><strong>Meeting Time:</strong> ${formattedDate}</div>
          ${input.budget ? `<div><strong>Budget:</strong> ${input.budget}</div>` : ''}
          ${input.need ? `<div><strong>Need:</strong> ${input.need}</div>` : ''}
          ${input.timeline ? `<div><strong>Timeline:</strong> ${input.timeline}</div>` : ''}
        </div>
      </div>
    `,
  });
}
