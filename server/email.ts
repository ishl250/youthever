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

function contactLink(): string {
  return `${getPublicSiteUrl()}/contact`;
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
  const link = contactLink();
  await deliver({
    to: application.email,
    subject: 'We received your application - Youth Ever Taskforce Foundation',
    text: [
      `Dear ${application.fullName},`,
      '',
      `Thank you for applying as a ${trackLabel(application.track)}.`,
      `Your application reference is ${application.id}.`,
      '',
      'The foundation team will contact you by phone or email if there are updates.',
      'For questions, contact us through our website:',
      link,
      '',
      'Youth Ever Taskforce Foundation',
    ].join('\n'),
    html: `
      <p>Dear ${escapeHtml(application.fullName)},</p>
      <p>Thank you for applying as a <strong>${escapeHtml(trackLabel(application.track))}</strong>.</p>
      <p>Your application reference is <strong>${escapeHtml(application.id)}</strong>.</p>
      <p>The foundation team will contact you by phone or email if there are updates.</p>
      <p>For questions, <a href="${escapeHtml(link)}">contact us through our website</a>.</p>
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
  const link = contactLink();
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
      'For questions, contact us through our website:',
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
      <p>For questions, <a href="${escapeHtml(link)}">contact us through our website</a>.</p>
      <p>Youth Ever Taskforce Foundation</p>
    `,
  });
}
