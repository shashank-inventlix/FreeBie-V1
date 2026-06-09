import { Request } from 'express';
import { Types, Document } from 'mongoose';

export interface IUser {
  _id: Types.ObjectId;
  name: string;
  email: string;
  password: string;
  avatar: string;
  profileImageUrl: string | null;
  profileImagePublicId: string | null;
  role: 'user' | 'admin';
  isVerified: boolean;
  otpHash: string | null;
  otpExpiry: Date | null;
  otpAttempts: number;
  otpLockoutUntil: Date | null;
  lastLogin: Date | null;
  passwordChangedAt: Date | null;
  passwordHistory: string[];
  isDeleted: boolean;
  deletedAt: Date | null;
  createdAt: Date;
  updatedAt: Date;
}

export type IUserDocument = IUser & Document;

export interface IAuthenticatedRequest extends Request {
  user?: IUser;
  userId?: string;
  role?: string;
}

export interface ISessionInfo {
  ipAddress: string;
  userAgent: string;
  deviceInfo: string;
}

export interface IAuthResponseData {
  user: {
    id: string;
    name: string;
    email: string;
    role: string;
    avatar: string;
    isVerified: boolean;
  };
  tokens: {
    accessToken: string;
    refreshToken: string;
  };
}
