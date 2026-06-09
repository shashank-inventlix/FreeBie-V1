import crypto from 'crypto';

/**
 * Generates a cryptographically secure numeric OTP of a given length.
 * @param length The length of the OTP (default: 6)
 */
export const generateOTP = (length: number = 6): string => {
  const chars = '0123456789';
  let otp = '';
  // Generate cryptographically secure random bytes
  const bytes = crypto.randomBytes(length);
  for (let i = 0; i < length; i++) {
    otp += chars[bytes[i] % chars.length];
  }
  return otp;
};

/**
 * Generates a SHA-256 hash of the provided OTP.
 * @param otp The raw OTP string
 */
export const hashOTP = (otp: string): string => {
  return crypto.createHash('sha256').update(otp).digest('hex');
};

/**
 * Compares a raw OTP with a hashed OTP.
 * @param rawOtp The user-submitted OTP
 * @param hashedOtp The stored hashed OTP
 */
export const compareOTP = (rawOtp: string, hashedOtp: string): boolean => {
  return hashOTP(rawOtp) === hashedOtp;
};
export default { generateOTP, hashOTP, compareOTP };
