export const MESSAGES = {
  AUTH: {
    SIGNUP_SUCCESS: 'Registration successful! Please check your email for the verification code.',
    LOGIN_GENERIC_ERROR: 'Invalid email or password.',
    LOGIN_SUCCESS: 'Logged in successfully.',
    EMAIL_NOT_VERIFIED: 'Please verify your email address to continue.',
    EMAIL_VERIFIED_SUCCESS: 'Email verified successfully. Welcome!',
    OTP_SENT_GENERIC: 'If the email address is associated with an account, a verification code has been sent.',
    OTP_INVALID_OR_EXPIRED: 'The verification code provided is invalid or has expired.',
    OTP_LOCKOUT: 'Too many failed verification attempts. Please try again later.',
    RESET_TOKEN_INVALID_OR_EXPIRED: 'Password reset link is invalid or has expired.',
    PASSWORD_RESET_SUCCESS: 'Password updated successfully. Please log in with your new credentials.',
    PASSWORD_CHANGED_SUCCESS: 'Your password was successfully changed.',
    PASSWORD_REUSE_ERROR: 'You cannot reuse any of your last 3 passwords.',
    LOGOUT_SUCCESS: 'Successfully logged out.',
    LOGOUT_ALL_SUCCESS: 'Successfully logged out from all devices.',
    SESSION_EXPIRED: 'Your session has expired. Please log in again.',
    UNAUTHORIZED: 'Access denied. Please authenticate.',
    FORBIDDEN: 'Access denied. You do not have permission.',
    USER_NOT_FOUND: 'User account not found.',
    DELETED_ACCOUNT: 'This account has been deleted.',
  },
  USER: {
    PROFILE_FETCHED: 'User profile retrieved successfully.',
    PROFILE_UPDATED: 'Profile updated successfully.',
    ACCOUNT_DELETED: 'Account deleted successfully.',
  },
  SYSTEM: {
    RATE_LIMIT_EXCEEDED: 'Too many requests from this IP, please try again later.',
    INTERNAL_SERVER_ERROR: 'A system error occurred. Our engineering team has been notified.',
    VALIDATION_ERROR: 'Invalid request data.',
  },
};

export default MESSAGES;
