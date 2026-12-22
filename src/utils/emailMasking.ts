import type { MyContext } from '../context.js';

/**
 * Mask an email address so that it cannot be used to contact or identify the owner,
 * e.g. `robin@example.com` becomes `r*****n@example.com`.
 *
 * @param email the email address to mask
 * @returns the masked email address (or the original value if it is empty)
 */
export const maskEmail = (email?: string | null): string | null => {
  if (!email) return email ?? null;

  const at = email.lastIndexOf('@');
  if (at < 1) return '*****';

  const local = email.slice(0, at);
  const domain = email.slice(at);
  // Short names are not given a visible last character, otherwise the whole name would be shown
  const masked = local.length > 2 ? `${local[0]}*****${local[local.length - 1]}` : `${local[0]}*****`;
  return `${masked}${domain}`;
};

// Same check as `isAuthorized` in authService (not imported to avoid a circular dependency)
const isAuthenticated = (context: MyContext): boolean => {
  return context?.token?.id !== null && context?.token?.id !== undefined;
};

/**
 * Return the email as-is for authenticated users, otherwise return a masked version.
 * Emails are masked for unauthenticated users even when they belong to public plans.
 */
export const resolveEmail = (email: string | null | undefined, context: MyContext): string | null => {
  return isAuthenticated(context) ? (email ?? null) : maskEmail(email);
};

/**
 * Same as `resolveEmail` but for a list of emails
 */
export const resolveEmails = (emails: string[] | null | undefined, context: MyContext): string[] | null => {
  if (!Array.isArray(emails)) return null;
  return emails.map((email) => resolveEmail(email, context));
};
