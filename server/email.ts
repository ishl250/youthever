import nodemailer, { type Transporter } from 'nodemailer';
import { getPublicSiteUrl } from './siteUrl';

interface ApplicationEmailRecord {
  id: string;
  fullName: string;
  email: string;
  track: string;
  status: string;
  submittedAt?: string;
  reviewNotes?: string;
}

interface ChatMessageEmailRecord {
  sender: 'applicant' | 'admin';
  senderName: string;
  body: string;
  createdAt: string;
}

let transporter: Transporter | null = null;
let transporterReady = false;

function smtpConfigured(): boolean {
  return Boolean(process.env.SMTP_HOST?.trim() || process.env.SMTP_URL?.trim());
}

function getTransporter(): Transporter | null {
  if (transporterReady) return transporter;
  transporterReady = true;

  if (!smtpConfigured()) return null;

  const from = process.env.SMTP_FROM?.trim() || process.env.SMTP_USER?.trim();
  if (!from) {
    console.warn('Email notifications are disabled: set SMTP_FROM or SMTP_USER.');
    return null;
  }

  const port = Number(process.env.SMTP_PORT || 587);
  transporter = nodemailer.createTransport(
    process.env.SMTP_URL?.trim()
      ? { url: process.env.SMTP_URL.trim() }
      : {
          host: process.env.SMTP_HOST!.trim(),
          port: Number.isFinite(port) ? port : 587,
          secure: process.env.SMTP_SECURE === 'true' || port === 465,
          auth: process.env.SMTP_USER
            ? {
                user: process.env.SMTP_USER.trim(),
                pass: process.env.SMTP_PASS?.trim() || '',
              }
            : undefined,
        }
  );

  return transporter;
}

function fromAddress(): string {
  return (
    process.env.SMTP_FROM?.trim() ||
    process.env.SMTP_USER?.trim() ||
    'Youth Ever Taskforce Foundation <no-reply@youthevertaskforce.org>'
  );
}

export function getAdminNotificationEmail(): string {
  return (
    process.env.ADMIN_NOTIFICATION_EMAIL?.trim() ||
    process.env.CONTACT_EMAIL?.trim() ||
    process.env.SMTP_FROM?.trim() ||
    process.env.SMTP_USER?.trim() ||
    ''
  );
}

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

async function deliver(payload: {
  to: string;
  subject: string;
  text: string;
  html: string;
}): Promise<void> {
  if (!payload.to) return;
  const mailer = getTransporter();
  if (!mailer) return;

  try {
    await mailer.sendMail({
      from: fromAddress(),
      to: payload.to,
      subject: payload.subject,
      text: payload.text,
      html: payload.html,
    });
  } catch (error) {
    console.error('Failed to send email notification:', error);
  }
}

function applicationLink(id: string): string {
  return `${getPublicSiteUrl()}/application-status?id=${encodeURIComponent(id)}`;
}

const TRACK_LABELS: Record<string, string> = {
  member: 'Youth Member',
  mentor: 'Mentor / Advisor',
  volunteer: 'Community Volunteer',
  partner: 'Institutional Partner',
};

function trackLabel(track: string): string {
  return TRACK_LABELS[track] || track;
}

export async function sendApplicationReceivedEmail(
  application: ApplicationEmailRecord
): Promise<void> {
  const link = applicationLink(application.id);
  await deliver({
    to: application.email,
    subject: 'We received your application - Youth Ever Taskforce Foundation',
    text: [
      `Dear ${application.fullName},`,
      '',
      `Thank you for applying as a ${trackLabel(application.track)}.`,
      `Your application reference is ${application.id}.`,
      '',
      'You can follow the conversation with our team here:',
      link,
      '',
      'Youth Ever Taskforce Foundation',
    ].join('\n'),
    html: `
      <p>Dear ${escapeHtml(application.fullName)},</p>
      <p>Thank you for applying as a <strong>${escapeHtml(trackLabel(application.track))}</strong>.</p>
      <p>Your application reference is <strong>${escapeHtml(application.id)}</strong>.</p>
      <p><a href="${escapeHtml(link)}">Open your application conversation</a> to send a message or check for updates.</p>
      <p>Youth Ever Taskforce Foundation</p>
    `,
  });

  const adminAddress = getAdminNotificationEmail();
  if (adminAddress) {
    await deliver({
      to: adminAddress,
      subject: `New ${trackLabel(application.track)} application: ${application.fullName}`,
      text: [
        `${application.fullName} submitted a ${trackLabel(application.track)} application.`,
        `Reference: ${application.id}`,
        `Email: ${application.email}`,
        `Submitted: ${application.submittedAt || ''}`,
        '',
        'Review it in the administrator dashboard.',
      ].join('\n'),
      html: `
        <p><strong>${escapeHtml(application.fullName)}</strong> submitted a ${escapeHtml(
          trackLabel(application.track)
        )} application.</p>
        <p>Reference: <strong>${escapeHtml(application.id)}</strong><br />Email: ${escapeHtml(
          application.email
        )}<br />Submitted: ${escapeHtml(application.submittedAt || '')}</p>
        <p>Review it in the administrator dashboard.</p>
      `,
    });
  }
}

export async function sendApplicationStatusEmail(
  application: ApplicationEmailRecord
): Promise<void> {
  const link = applicationLink(application.id);
  const statusLabels: Record<string, string> = {
    pending: 'under review',
    approved: 'approved',
    needs_info: 'in need of more information',
    declined: 'declined',
  };
  const statusLabel = statusLabels[application.status] || application.status;

  await deliver({
    to: application.email,
    subject: `Your application is ${statusLabel} - Youth Ever Taskforce Foundation`,
    text: [
      `Dear ${application.fullName},`,
      '',
      `Your application (${application.id}) is now ${statusLabel}.`,
      application.reviewNotes ? `Reviewer note: ${application.reviewNotes}` : '',
      '',
      'View your application conversation:',
      link,
      '',
      'Youth Ever Taskforce Foundation',
    ]
      .filter(Boolean)
      .join('\n'),
    html: `
      <p>Dear ${escapeHtml(application.fullName)},</p>
      <p>Your application (<strong>${escapeHtml(application.id)}</strong>) is now <strong>${escapeHtml(
        statusLabel
      )}</strong>.</p>
      ${
        application.reviewNotes
          ? `<p><strong>Reviewer note:</strong> ${escapeHtml(application.reviewNotes)}</p>`
          : ''
      }
      <p><a href="${escapeHtml(link)}">View your application conversation</a>.</p>
      <p>Youth Ever Taskforce Foundation</p>
    `,
  });
}

export async function sendNewChatMessageEmail(options: {
  to: string;
  recipientName: string;
  application: ApplicationEmailRecord;
  message: ChatMessageEmailRecord;
}): Promise<void> {
  const link = applicationLink(options.application.id);
  const preview =
    options.message.body.length > 500
      ? `${options.message.body.slice(0, 500)}...`
      : options.message.body;

  await deliver({
    to: options.to,
    subject: `New message about application ${options.application.id}`,
    text: [
      `Dear ${options.recipientName},`,
      '',
      `${options.message.senderName} wrote:`,
      preview,
      '',
      'Reply here:',
      link,
      '',
      'Youth Ever Taskforce Foundation',
    ].join('\n'),
    html: `
      <p>Dear ${escapeHtml(options.recipientName)},</p>
      <p><strong>${escapeHtml(options.message.senderName)}</strong> wrote:</p>
      <blockquote>${escapeHtml(preview).replace(/\n/g, '<br />')}</blockquote>
      <p><a href="${escapeHtml(link)}">Reply in your application conversation</a>.</p>
      <p>Youth Ever Taskforce Foundation</p>
    `,
  });
}
