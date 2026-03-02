import { SignJWT, jwtVerify } from 'jose';
import { createHash } from 'node:crypto';

const enc = new TextEncoder();

export async function issueJwt(secret: string, issuer: string, subject: string, role: string) {
  return new SignJWT({ role })
    .setProtectedHeader({ alg: 'HS256' })
    .setIssuedAt()
    .setIssuer(issuer)
    .setSubject(subject)
    .setExpirationTime('7d')
    .sign(enc.encode(secret));
}

export async function verifyJwt(secret: string, token: string) {
  const { payload } = await jwtVerify(token, enc.encode(secret));
  return payload;
}

export function hashPassword(password: string): string {
  return createHash('sha256').update(password).digest('hex');
}

export function comparePassword(raw: string, hash: string): boolean {
  return hashPassword(raw) === hash;
}
