import client from '../axios/client';
import { ENDPOINTS } from '../endpoints';
import { 
  ISignupPayload, 
  ILoginPayload, 
  IVerifyEmailPayload, 
  IResendOtpPayload,
  IRefreshTokenPayload,
  ILogoutPayload,
  IForgotPasswordPayload,
  IVerifyForgotPasswordOtpPayload,
  IResetPasswordPayload,
  IAuthResponse,
  ITokens
} from '../../types/auth.types';
import { ApiResponse } from '../../types/api.types';

export const authService = {
  async signup(payload: ISignupPayload): Promise<ApiResponse<string>> {
    const response = await client.post(ENDPOINTS.AUTH.SIGNUP, payload);
    return response.data;
  },

  async login(payload: ILoginPayload): Promise<ApiResponse<IAuthResponse>> {
    const response = await client.post(ENDPOINTS.AUTH.LOGIN, payload);
    return response.data;
  },

  async verifyEmail(payload: IVerifyEmailPayload): Promise<ApiResponse<IAuthResponse>> {
    const response = await client.post(ENDPOINTS.AUTH.VERIFY_EMAIL, payload);
    return response.data;
  },

  async resendOtp(payload: IResendOtpPayload): Promise<ApiResponse<string>> {
    const response = await client.post(ENDPOINTS.AUTH.RESEND_OTP, payload);
    return response.data;
  },

  async refreshToken(payload: IRefreshTokenPayload): Promise<ApiResponse<ITokens>> {
    const response = await client.post(ENDPOINTS.AUTH.REFRESH, payload);
    return response.data;
  },

  async logout(payload: ILogoutPayload): Promise<ApiResponse<string>> {
    const response = await client.post(ENDPOINTS.AUTH.LOGOUT, payload);
    return response.data;
  },

  async logoutAll(): Promise<ApiResponse<string>> {
    const response = await client.post(ENDPOINTS.AUTH.LOGOUT_ALL);
    return response.data;
  },

  async forgotPassword(payload: IForgotPasswordPayload): Promise<ApiResponse<string>> {
    const response = await client.post(ENDPOINTS.AUTH.FORGOT_PASSWORD, payload);
    return response.data;
  },

  async verifyForgotPasswordOtp(payload: IVerifyForgotPasswordOtpPayload): Promise<ApiResponse<string>> {
    const response = await client.post(ENDPOINTS.AUTH.VERIFY_FORGOT_PASSWORD_OTP, payload);
    return response.data;
  },

  async resetPassword(payload: IResetPasswordPayload): Promise<ApiResponse<string>> {
    const response = await client.post(ENDPOINTS.AUTH.RESET_PASSWORD, payload);
    return response.data;
  },
};

export default authService;
