import mailConfig from '../config/mail';

interface ISendEmailOptions {
  to: string;
  subject: string;
  html: string;
}

/**
 * Low-level utility to dispatch emails using configured Nodemailer transporter.
 */
export const sendEmail = async (options: ISendEmailOptions): Promise<void> => {
  try {
    await mailConfig.transporter.sendMail({
      from: mailConfig.from,
      to: options.to,
      subject: options.subject,
      html: options.html,
    });
  } catch (error) {
    console.error(`[Email Error] Failed to send email to ${options.to}:`, error);
    // In production, we log, but do not block user requests due to SMTP failures.
    // If you need strict delivery, you can throw an ApiError, but for local/demo robustness, we log.
  }
};

/**
 * Clean, modern HTML templates.
 */
export const emailTemplates = {
  /**
   * Verification OTP template
   */
  verificationOtp: (name: string, otp: string, expiryMinutes: number): string => `
    <div style="font-family: 'Helvetica Neue', Helvetica, Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 40px 20px; border: 1px solid #eef2f6; border-radius: 12px; background-color: #ffffff; box-shadow: 0 4px 12px rgba(0,0,0,0.03);">
      <h2 style="color: #1e293b; text-align: center; margin-bottom: 24px; font-weight: 700; font-size: 24px;">Verify Your Email Address</h2>
      <p style="color: #475569; font-size: 16px; line-height: 1.6; margin-bottom: 8px;">Hello ${name},</p>
      <p style="color: #475569; font-size: 16px; line-height: 1.6; margin-bottom: 24px;">Thank you for signing up! To complete your registration, please use the verification code below. This code is valid for <strong>${expiryMinutes} minutes</strong>.</p>
      <div style="text-align: center; margin: 32px 0;">
        <span style="font-family: 'Courier New', Courier, monospace; font-size: 36px; font-weight: bold; letter-spacing: 6px; color: #3b82f6; background-color: #eff6ff; padding: 12px 32px; border-radius: 8px; border: 1px dashed #bfdbfe; display: inline-block;">${otp}</span>
      </div>
      <p style="color: #64748b; font-size: 14px; line-height: 1.6; margin-top: 24px; border-top: 1px solid #f1f5f9; padding-top: 16px;">If you did not request this, please ignore this email.</p>
    </div>
  `,

  /**
   * Forgot Password OTP template
   */
  forgotPasswordOtp: (name: string, otp: string, expiryMinutes: number): string => `
    <div style="font-family: 'Helvetica Neue', Helvetica, Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 40px 20px; border: 1px solid #eef2f6; border-radius: 12px; background-color: #ffffff; box-shadow: 0 4px 12px rgba(0,0,0,0.03);">
      <h2 style="color: #1e293b; text-align: center; margin-bottom: 24px; font-weight: 700; font-size: 24px;">Reset Your Password</h2>
      <p style="color: #475569; font-size: 16px; line-height: 1.6; margin-bottom: 8px;">Hello ${name},</p>
      <p style="color: #475569; font-size: 16px; line-height: 1.6; margin-bottom: 24px;">We received a request to reset your password. Use the verification code below to verify your identity and obtain a reset token. This code is valid for <strong>${expiryMinutes} minutes</strong>.</p>
      <div style="text-align: center; margin: 32px 0;">
        <span style="font-family: 'Courier New', Courier, monospace; font-size: 36px; font-weight: bold; letter-spacing: 6px; color: #ef4444; background-color: #fef2f2; padding: 12px 32px; border-radius: 8px; border: 1px dashed #fecaca; display: inline-block;">${otp}</span>
      </div>
      <p style="color: #ef4444; font-size: 14px; font-weight: 500; text-align: center; margin: 16px 0;">Warning: Do not share this OTP with anyone.</p>
      <p style="color: #64748b; font-size: 14px; line-height: 1.6; margin-top: 24px; border-top: 1px solid #f1f5f9; padding-top: 16px;">If you did not request a password reset, please secure your account immediately.</p>
    </div>
  `,

  /**
   * Password Changed confirmation template
   */
  passwordChanged: (name: string): string => `
    <div style="font-family: 'Helvetica Neue', Helvetica, Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 40px 20px; border: 1px solid #eef2f6; border-radius: 12px; background-color: #ffffff; box-shadow: 0 4px 12px rgba(0,0,0,0.03);">
      <div style="text-align: center; margin-bottom: 16px; font-size: 32px; font-weight: bold; color: #3b82f6;">
        Security Notice
      </div>
      <h2 style="color: #1e293b; text-align: center; margin-bottom: 24px; font-weight: 700; font-size: 24px;">Password Updated Successfully</h2>
      <p style="color: #475569; font-size: 16px; line-height: 1.6; margin-bottom: 8px;">Hello ${name},</p>
      <p style="color: #475569; font-size: 16px; line-height: 1.6; margin-bottom: 24px;">This is a security confirmation that your password was successfully changed. All active login sessions on other devices have been terminated for your safety.</p>
      <p style="color: #ef4444; font-size: 14px; font-weight: 500; margin-bottom: 24px;">If you did not perform this change, please contact our support team immediately to lock your account.</p>
      <p style="color: #64748b; font-size: 14px; line-height: 1.6; margin-top: 24px; border-top: 1px solid #f1f5f9; padding-top: 16px;">Thank you for helping us keep your account secure.</p>
    </div>
  `,

  /**
   * Welcome Email template
   */
  welcomeEmail: (name: string): string => `
    <div style="font-family: 'Helvetica Neue', Helvetica, Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 40px 20px; border: 1px solid #eef2f6; border-radius: 12px; background-color: #ffffff; box-shadow: 0 4px 12px rgba(0,0,0,0.03);">
      <div style="text-align: center; margin-bottom: 16px; font-size: 32px; font-weight: bold; color: #10b981;">
        Welcome Aboard
      </div>
      <h2 style="color: #1e293b; text-align: center; margin-bottom: 24px; font-weight: 700; font-size: 24px;">Welcome to Our Platform!</h2>
      <p style="color: #475569; font-size: 16px; line-height: 1.6; margin-bottom: 8px;">Hello ${name},</p>
      <p style="color: #475569; font-size: 16px; line-height: 1.6; margin-bottom: 24px;">Your email address has been verified. Welcome aboard! We are excited to have you join our platform.</p>
      <div style="text-align: center; margin: 32px 0;">
        <a href="#" style="background-color: #3b82f6; color: #ffffff; padding: 12px 32px; border-radius: 8px; font-weight: 600; text-decoration: none; font-size: 16px; display: inline-block;">Go to Dashboard</a>
      </div>
      <p style="color: #64748b; font-size: 14px; line-height: 1.6; margin-top: 24px; border-top: 1px solid #f1f5f9; padding-top: 16px;">If you have any questions, feel free to reply to this email.</p>
    </div>
  `,
};
export default { sendEmail, emailTemplates };
