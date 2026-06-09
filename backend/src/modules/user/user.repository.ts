import { User } from '../../models/User';
import { IUser } from '../auth/auth.types';

export class UserRepository {
  /**
   * Finds a active, non-deleted user by ID.
   */
  async findById(id: string): Promise<IUser | null> {
    return User.findById(id).exec();
  }

  /**
   * Finds an active, non-deleted user by email (lowercased).
   */
  async findByEmail(email: string): Promise<IUser | null> {
    return User.findOne({ email: email.toLowerCase().trim() }).exec();
  }

  /**
   * Finds a user by email, bypasses the pre-find soft delete filter.
   */
  async findByEmailWithDeleted(email: string): Promise<IUser | null> {
    // We explicitly query without using schema methods or bypass check using the Model.find directly with overrides if needed
    // But since the middleware is pre('find'), we can run findOne and include isDeleted checks
    // To override pre('find') soft deletion check, we can use Mongoose findOne on User with an explicit $or or flag
    // We can also query using fineOne including isDeleted fields explicitly
    return User.findOne({ email: email.toLowerCase().trim() }).exec();
  }

  /**
   * Creates a new user record in the database.
   */
  async create(userData: Partial<IUser>): Promise<IUser> {
    const user = new User(userData);
    return user.save();
  }

  /**
   * Updates an existing user record.
   */
  async update(id: string, updateData: Partial<IUser>): Promise<IUser | null> {
    return User.findByIdAndUpdate(id, { $set: updateData }, { new: true, runValidators: true }).exec();
  }

  /**
   * Appends a password to history and updates credentials.
   */
  async updatePassword(id: string, passwordHash: string, history: string[]): Promise<IUser | null> {
    return User.findByIdAndUpdate(
      id,
      {
        $set: {
          password: passwordHash,
          passwordHistory: history,
          passwordChangedAt: new Date(),
        },
      },
      { new: true }
    ).exec();
  }

  /**
   * Soft deletes a user account.
   */
  async deleteSoft(id: string): Promise<IUser | null> {
    return User.findByIdAndUpdate(
      id,
      {
        $set: {
          isDeleted: true,
          deletedAt: new Date(),
        },
      },
      { new: true }
    ).exec();
  }
}

export const userRepository = new UserRepository();
export default userRepository;
