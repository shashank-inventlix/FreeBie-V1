import jwt from 'jsonwebtoken';
import jwtConfig from '../config/jwt';

export interface IAccessTokenPayload {
  userId: string;
  role: string;
}

export interface IRefreshTokenPayload {
  userId: string;
  sessionId: string;
}

export interface IResetTokenPayload {
  userId: string;
}

/**
 * Generates a short-lived access token.
 */
export const generateAccessToken = (payload: IAccessTokenPayload): string => {
  return jwt.sign(payload, jwtConfig.accessToken.secret, {
    expiresIn: jwtConfig.accessToken.expiresIn as any,
  });
};

/**
 * Generates a long-lived refresh token.
 */
export const generateRefreshToken = (payload: IRefreshTokenPayload): string => {
  return jwt.sign(payload, jwtConfig.refreshToken.secret, {
    expiresIn: jwtConfig.refreshToken.expiresIn as any,
  });
};

/**
 * Generates a short-lived reset token for password updates.
 */
export const generateResetToken = (payload: IResetTokenPayload): string => {
  return jwt.sign(payload, jwtConfig.resetToken.secret, {
    expiresIn: jwtConfig.resetToken.expiresIn as any,
  });
};

/**
 * Verifies any JWT token with the given secret.
 */
export const verifyToken = <T extends object>(token: string, secret: string): T => {
  try {
    return jwt.verify(token, secret) as T;
  } catch (error) {
    if (error instanceof jwt.TokenExpiredError) {
      throw new Error('TokenExpired');
    }
    throw new Error('TokenInvalid');
  }
};
export default { generateAccessToken, generateRefreshToken, generateResetToken, verifyToken };
