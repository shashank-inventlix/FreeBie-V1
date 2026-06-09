import { REGEX } from "@/constants/regex";

export function isValidEmail(email: string): boolean {
  return REGEX.EMAIL.test(email.trim());
}

export function isValidPassword(password: string): boolean {
  if (password.length < 8) return false;
  if (!REGEX.PASSWORD_LOWERCASE.test(password)) return false;
  if (!REGEX.PASSWORD_UPPERCASE.test(password)) return false;
  if (!REGEX.PASSWORD_DIGIT.test(password)) return false;
  if (!REGEX.PASSWORD_SPECIAL.test(password)) return false;
  return true;
}

export function isValidOtp(otp: string): boolean {
  return REGEX.OTP.test(otp);
}

export function isValidPhone(phone: string): boolean {
  return REGEX.PHONE.test(phone);
}

export function isNotEmpty(value: string): boolean {
  return value.trim().length > 0;
}

export function isMinLength(value: string, minLength: number): boolean {
  return value.trim().length >= minLength;
}

export function isMaxLength(value: string, maxLength: number): boolean {
  return value.trim().length <= maxLength;
}
