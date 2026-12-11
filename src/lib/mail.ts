import 'server-only';

import nodemailer from 'nodemailer';
import { after } from 'next/server';
import { formatTimeRange } from '@/lib/slots';
import type { Reservation } from '@/types';

interface Email {
  to: string;
  subject: string;
  title: string;
  paragraphs: string[];
  action?: { label: string; url: URL };
}

function getMailer() {
  const host = process.env.SMTP_HOST?.trim();
  const from = process.env.SMTP_FROM?.trim();
  const secure = process.env.SMTP_SECURE === 'true';
  const port = Number(process.env.SMTP_PORT || (secure ? 465 : 587));
  const user = process.env.SMTP_USER;
  const pass = process.env.SMTP_PASSWORD;
  const requireTLS = !secure && (process.env.SMTP_REQUIRE_TLS === 'true' || Boolean(user));
  if (!host || !from || !Number.isInteger(port) || port < 1 || port > 65_535 || Boolean(user) !== Boolean(pass)) return null;

  let origin: URL;
  try {
    origin = new URL(process.env.APP_ORIGIN ?? '');
  } catch {
    return null;
  }
  const local = ['localhost', '127.0.0.1', '[::1]'].includes(origin.hostname);
  if (origin.protocol !== 'https:' && !(local && origin.protocol === 'http:')) return null;
  if (origin.username || origin.password || origin.pathname !== '/' || origin.search || origin.hash) return null;

  const transport = nodemailer.createTransport({
    host, port, secure, requireTLS,
    auth: user && pass ? { user, pass } : undefined,
    connectionTimeout: 5_000,
    greetingTimeout: 5_000,
    socketTimeout: 10_000,
  });

  return {
    origin,
    async send({ to, subject, title, paragraphs, action }: Email) {
      await transport.sendMail({
        from,
        to: { address: to, name: '' },
        subject,
        text: [title, ...paragraphs, ...(action ? [`${action.label}: ${action.url.href}`] : [])].join('\n\n'),
        html: `<div style="max-width:540px;margin:auto;padding:24px;font:16px/1.5 Arial,sans-serif;color:#09090B;background:#F8F4E8">
          <p style="font-weight:bold">PLAYAFTR</p>
          <h1 style="font-size:24px;line-height:1.25">${escapeHtml(title)}</h1>
          ${paragraphs.map((paragraph) => `<p>${escapeHtml(paragraph)}</p>`).join('')}
          ${action ? `<p><a href="${escapeHtml(action.url.href)}" style="display:inline-block;padding:10px 16px;background:#D2E823;color:#09090B;border:2px solid #09090B;border-radius:6px;font-weight:bold">${escapeHtml(action.label)}</a></p>` : ''}
        </div>`,
      });
    },
  };
}

function escapeHtml(value: string) {
  return value.replace(/[&<>"']/g, (character) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[character] ?? character));
}

type Mailer = NonNullable<ReturnType<typeof getMailer>>;

export function queueEmail(kind: 'welcome' | 'password reset' | 'booking confirmation', deliver: (mailer: Mailer) => Promise<void>) {
  const mailer = getMailer();
  if (!mailer) return false;

  after(async () => {
    try {
      await deliver(mailer);
    } catch {
      console.error(`Could not process PlayAftr ${kind} email.`);
    }
  });
  return true;
}

export function sendWelcomeEmail(email: string) {
  queueEmail('welcome', (mailer) => mailer.send({
    to: email,
    subject: 'Welcome to PlayAftr',
    title: 'Your PlayAftr account is ready',
    paragraphs: ['You can now reserve a gaming station online and pay at the café when you arrive.'],
    action: { label: 'Book a slot', url: new URL('/book', mailer.origin) },
  }));
}

export function sendBookingEmail(email: string, booking: Reservation) {
  queueEmail('booking confirmation', (mailer) => mailer.send({
    to: email,
    subject: `PlayAftr booking confirmed: ${booking.id}`,
    title: 'Your slot is confirmed',
    paragraphs: [
      `Booking reference: ${booking.id}`,
      `Station: ${booking.stationName}`,
      `Date: ${booking.date}. Time: ${formatTimeRange(booking.timeSlot, booking.durationHours)} (India time).`,
      'Show your gaming pass or quote your booking reference at the desk when you arrive.',
    ],
  }));
}
