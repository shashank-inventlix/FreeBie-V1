import { Session, ISession } from '../../models/Session';
import { Types } from 'mongoose';

export class AuthRepository {
  /**
   * Creates and registers a new active session.
   */
  async createSession(sessionData: Omit<ISession, 'isRevoked'>): Promise<ISession> {
    const session = new Session({
      ...sessionData,
      isRevoked: false,
    });
    return session.save();
  }

  /**
   * Retrieves a session by its unique ID.
   */
  async findSessionById(sessionId: string): Promise<ISession | null> {
    return Session.findOne({ _id: new Types.ObjectId(sessionId), isRevoked: false }).exec();
  }

  /**
   * Retrieves an active session by its hashed refresh token.
   */
  async findSessionByHash(refreshTokenHash: string): Promise<ISession | null> {
    return Session.findOne({ refreshTokenHash, isRevoked: false }).exec();
  }

  /**
   * Updates a session's refresh token hash during rotation (extends lifespan as well).
   */
  async updateSessionHash(
    sessionId: string,
    newHash: string,
    expiresAt: Date
  ): Promise<ISession | null> {
    return Session.findByIdAndUpdate(
      sessionId,
      {
        $set: {
          refreshTokenHash: newHash,
          expiresAt,
        },
      },
      { new: true }
    ).exec();
  }

  /**
   * Revokes a specific session.
   */
  async revokeSession(sessionId: string): Promise<ISession | null> {
    return Session.findByIdAndUpdate(
      sessionId,
      {
        $set: {
          isRevoked: true,
        },
      },
      { new: true }
    ).exec();
  }

  /**
   * Revokes all active sessions for a given user (Logout All Devices / Forced Lockout).
   */
  async revokeAllSessionsForUser(userId: string): Promise<void> {
    await Session.updateMany(
      { userId: new Types.ObjectId(userId) },
      { $set: { isRevoked: true } }
    ).exec();
  }

  /**
   * Hard-deletes revoked or expired sessions.
   */
  async deleteRevokedSessionsForUser(userId: string): Promise<void> {
    await Session.deleteMany({ userId: new Types.ObjectId(userId), isRevoked: true }).exec();
  }
}

export const authRepository = new AuthRepository();
export default authRepository;
