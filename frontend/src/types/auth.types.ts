export interface IUser {
  id: string;
  name: string;
  email: string;
  role: "user" | "admin";
  avatar: string;
  profileImageUrl?: string;
  isVerified: boolean;
}

export interface ITokens {
  accessToken: string;
  refreshToken: string;
}

export interface IAuthResponse {
  user: IUser;
  tokens: ITokens;
}

export interface ISignupPayload {
  name: string;
  email: string;
  password: string;
}

export interface ILoginPayload {
  email: string;
  password: string;
}

export interface IVerifyEmailPayload {
  email: string;
  otp: string;
}

export interface IResendOtpPayload {
  email: string;
}

export interface IRefreshTokenPayload {
  refreshToken: string;
}

export interface ILogoutPayload {
  refreshToken: string;
}

export interface IForgotPasswordPayload {
  email: string;
}

export interface IVerifyForgotPasswordOtpPayload {
  email: string;
  otp: string;
}

export interface IResetPasswordPayload {
  resetToken: string;
  password: string;
}

export interface IAuthState {
  user: IUser | null;
  accessToken: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  isInitialized: boolean;
}
