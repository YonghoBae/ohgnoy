export { userInfo } from '@/lib/api/user';

// The JWT's `sub` is the login email. Decoded without verifying the signature,
// so only use it to decide what to *show*; the backend enforces access.
export const tokenEmail = (token: string | null): string | null => {
  try {
    const part = token?.split('.')[1];
    if (!part) return null;
    // base64url → bytes → UTF-8 (the payload carries a Korean nickname)
    const bin = atob(part.replace(/-/g, '+').replace(/_/g, '/'));
    const json = new TextDecoder().decode(
      Uint8Array.from(bin, (c) => c.charCodeAt(0)),
    );
    const sub = JSON.parse(json).sub;
    return typeof sub === 'string' ? sub : null;
  } catch {
    return null;
  }
};
