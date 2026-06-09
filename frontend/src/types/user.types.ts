import { IUser } from "./auth.types";

export interface IUpdateProfilePayload {
  name?: string;
  avatar?: string;
}

export interface IChangePasswordPayload {
  currentPassword: string;
  newPassword: string;
}

export interface IUserProfile extends IUser {
  createdAt: string;
  updatedAt: string;
}
