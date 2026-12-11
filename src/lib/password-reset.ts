import 'server-only';

import { createHash, randomBytes } from 'node:crypto';
import { issuePasswordReset } from '@/lib/db';
import { queueEmail } from '@/lib/mail';

const resetMinutes = 30;

export function hashResetToken(token: string) {
  return createHash('sha256').update(token).digest('hex');
}

export function queuePasswordReset(email: string) {
  return queueEmail('password reset', async (mailer) => {
    const token = randomBytes(32).toString('base64url');
    const user = await issuePasswordReset(email, hashResetToken(token), resetMinutes);
    if (!user) return;

    const url = new URL('/reset-password', mailer.origin);
    // The fragment stays out of the HTTP URL and out of server request logs.
    url.hash = new URLSearchParams({ token, ...(user.role === 'admin' ? { from: 'staff' } : {}) }).toString();

    await mailer.send({
      to: user.email,
      subject: 'Reset your PlayAftr password',
      title: 'Reset your password',
      paragraphs: [
        `Use this link to choose a new password. It expires in ${resetMinutes} minutes and can only be used once.`,
        'If you didn’t request this, you can ignore this email.',
      ],
      action: { label: 'Reset password', url },
    });
  });
}
