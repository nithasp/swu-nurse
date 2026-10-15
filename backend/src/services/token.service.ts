import jwt from 'jsonwebtoken';
import { config } from '../config';
import { SessionRepository } from '../repositories/session.repository';
import { AccessTokenPayload, AuthUser, SessionSource } from '../types/auth.types';

// Pinned when signing and when verifying, so a token can't pick the algorithm it is checked with.
const JWT_ALGORITHM: jwt.Algorithm = 'HS256';

const UNIT_MS: Record<string, number> = { ms: 1, s: 1000, m: 60_000, h: 3_600_000, d: 86_400_000 };

export function expiryToMs(expiry: string): number {
  const match = /^(\d+)\s*(ms|s|m|h|d)?$/i.exec(expiry.trim());
  if (!match) throw new Error(`[config] ACCESS_TOKEN_EXPIRY "${expiry}" is not a duration such as 12h`);
  return Number(match[1]) * (UNIT_MS[(match[2] ?? 's').toLowerCase()] ?? 1000);
}

export function signAccessToken(payload: AccessTokenPayload): string {
  return jwt.sign(payload, config.tokenSecret, {
    algorithm: JWT_ALGORITHM,
    expiresIn: Math.floor(expiryToMs(config.accessTokenExpiry) / 1000),
  });
}

export function verifyAccessToken(token: string): AccessTokenPayload {
  const decoded = jwt.verify(token, config.tokenSecret, {
    algorithms: [JWT_ALGORITHM],
  }) as AccessTokenPayload;
  if (typeof decoded.userId !== 'number' || typeof decoded.sid !== 'string') {
    throw new jwt.JsonWebTokenError('token has no session');
  }
  return decoded;
}

export function createTokenService(sessions: SessionRepository) {
  return {
    async issueSession(userId: number, isDemo: boolean, source: SessionSource): Promise<string> {
      const expiresAt = new Date(Date.now() + expiryToMs(config.accessTokenExpiry));
      const sid = await sessions.create(userId, isDemo, expiresAt, source);
      sessions.deleteExpired().catch(() => undefined);
      return signAccessToken({ userId, sid, demo: isDemo || undefined });
    },

    // A valid signature is not enough: the session row must still exist, so logout and account
    // changes take effect before the token expires.
    async authenticate(token: string): Promise<AuthUser | null> {
      const payload = verifyAccessToken(token);
      const session = await sessions.findActive(payload.sid);
      if (!session || session.userId !== payload.userId) return null;
      return { userId: session.userId, sessionId: session.id, isDemo: session.isDemo };
    },

    revokeSession(sessionId: string): Promise<number | null> {
      return sessions.revoke(sessionId);
    },

    revokeAllSessions(userId: number): Promise<void> {
      return sessions.revokeAllForUser(userId);
    },
  };
}

export type TokenService = ReturnType<typeof createTokenService>;
