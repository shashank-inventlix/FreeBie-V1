import React, { useState, useEffect } from 'react';
import { View, Text, Alert, StyleSheet, TouchableOpacity, ActivityIndicator, Modal } from 'react-native';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { ArrowLeft } from 'lucide-react-native';
import { useTranslation } from 'react-i18next';

import { verifyResetOtpSchema, VerifyResetOtpInput } from '../../src/modules/auth/schemas/auth.schemas';
import authService from '../../src/api/services/auth.service';
import { getErrorMessage } from '../../src/utils/errorHandler';
import { logger } from '../../src/utils/logger';

// Components
import ScreenWrapper from '../../src/components/layouts/ScreenWrapper';
import FormOtpInput from '../../src/components/forms/FormOtpInput';

export default function VerifyResetOtpScreen() {
  const params = useLocalSearchParams<{ email: string }>();
  const email = params.email || '';
  const router = useRouter();
  const { t } = useTranslation();
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isVerifying, setIsVerifying] = useState(false);

  const { control, handleSubmit, watch } = useForm<VerifyResetOtpInput>({
    resolver: zodResolver(verifyResetOtpSchema),
    defaultValues: {
      otp: '',
    },
  });

  const otpValue = watch('otp');

  // Auto-submit OTP once 6 digits are typed
  useEffect(() => {
    if (otpValue && otpValue.length === 6) {
      handleSubmit(onSubmit)();
    }
  }, [otpValue]);

  const onSubmit = async (data: VerifyResetOtpInput) => {
    setErrorMessage(null);
    setIsVerifying(true);

    try {
      logger.info(`[VerifyResetOtpScreen] Verifying password reset OTP for ${email}...`);
      const response = await authService.verifyForgotPasswordOtp({ email, otp: data.otp });
      const resetToken = (response.data as any).resetToken;
      
      logger.info('[VerifyResetOtpScreen] Reset OTP verified! Routing to reset password form.');
      router.push({ pathname: '/(auth)/reset-password', params: { resetToken } });
    } catch (error) {
      const errorMsg = getErrorMessage(error);
      setErrorMessage(errorMsg);
      logger.info('[VerifyResetOtpScreen] Reset OTP verification failed', errorMsg);
    } finally {
      setIsVerifying(false);
    }
  };

  const handleResendCode = async () => {
    setErrorMessage(null);
    try {
      logger.info(`[VerifyResetOtpScreen] Resending reset code to ${email}...`);
      const response = await authService.forgotPassword({ email });
      logger.info(`[VerifyResetOtpScreen] Reset code successfully resent: ${response.message}`);
      Alert.alert(
        'Code Resent', 
        response.message || 'We have successfully resent the reset code to your email.'
      );
    } catch (error) {
      const errorMsg = getErrorMessage(error);
      setErrorMessage(errorMsg);
      logger.info('[VerifyResetOtpScreen] Resend code failed', errorMsg);
    }
  };

  return (
    <>
      <ScreenWrapper scrollable={true} useSafeArea={true}>
        <View style={styles.page}>
          {/* Back Button Arrow */}
          <TouchableOpacity
            onPress={() => router.back()}
            activeOpacity={0.7}
            style={styles.backButton}
          >
            <ArrowLeft size={24} color="#000000" />
          </TouchableOpacity>

          {/* Header Block */}
          <View style={styles.headerContainer}>
            <Text style={styles.screenTitle}>Enter 6 Digit Code</Text>
            <Text style={styles.screenSubtitle}>
              Enter 6 digit code that your receive on your email ({email}).
            </Text>
          </View>

          <View style={styles.formContainer}>
            {errorMessage && (
              <View style={styles.errorContainer}>
                <Text style={styles.errorText}>{errorMessage}</Text>
              </View>
            )}

            {/* 6 Digit OTP input */}
            <FormOtpInput
              name="otp"
              control={control}
              length={6}
            />

            {/* Resend code container */}
            <View style={styles.resendContainer}>
              <Text style={styles.resendText}>
                Email not received?{' '}
                <Text 
                  onPress={handleResendCode}
                  style={styles.resendLink}
                >
                  Resend code
                </Text>
              </Text>
            </View>

            {/* Submit Action Button */}
            <TouchableOpacity
              onPress={handleSubmit(onSubmit)}
              disabled={isVerifying}
              activeOpacity={0.85}
              style={styles.submitButton}
            >
              <Text style={styles.submitButtonText}>Continue</Text>
            </TouchableOpacity>
          </View>
        </View>
      </ScreenWrapper>

      {/* Global Loading Overlay */}
      {isVerifying && (
        <View style={[StyleSheet.absoluteFill, {
          backgroundColor: 'rgba(0, 0, 0, 0.4)',
          justifyContent: 'center',
          alignItems: 'center',
          zIndex: 9999,
          elevation: 9999,
        }]}>
          <View style={{
            backgroundColor: '#FFFFFF',
            borderRadius: 16,
            padding: 24,
            alignItems: 'center',
            shadowColor: '#000000',
            shadowOffset: { width: 0, height: 4 },
            shadowOpacity: 0.1,
            shadowRadius: 12,
            elevation: 8,
          }}>
            <ActivityIndicator size="large" color="#000000" />
            <Text style={{
              marginTop: 16,
              fontFamily: 'Inter_500Medium',
              fontSize: 14,
              color: '#000000',
            }}>
              Please wait...
            </Text>
          </View>
        </View>
      )}
    </>
  );
}

const styles = StyleSheet.create({
  page: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 24,
    paddingTop: 16,
  },
  backButton: {
    width: 40,
    height: 40,
    justifyContent: 'center',
    alignItems: 'flex-start',
    marginBottom: 20,
  },
  headerContainer: {
    marginBottom: 15,
    width: '100%',
  },
  screenTitle: {
    fontFamily: 'Inter_600Medium',
    fontSize: 32,
    color: '#000000',
    letterSpacing: -1,
    marginBottom: 10,
  },
  screenSubtitle: {
    fontFamily: 'Inter_400Regular',
    fontSize: 15,
    color: '#8E8E93',
    lineHeight: 22,
  },
  formContainer: {
    width: '100%',
  },
  errorContainer: {
    backgroundColor: '#FEF2F2',
    borderColor: '#FECACA',
    borderWidth: 1,
    borderRadius: 12,
    padding: 12,
    marginBottom: 20,
    width: '100%',
  },
  errorText: {
    fontSize: 12,
    color: '#DC2626',
    textAlign: 'center',
    fontFamily: 'Inter_500Medium',
  },
  resendContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 12,
    marginBottom: 28,
  },
  resendText: {
    fontFamily: 'Inter_400Regular',
    fontSize: 14,
    color: '#8E8E93',
  },
  resendLink: {
    fontFamily: 'Inter_600SemiBold',
    color: '#000000',
    textDecorationLine: 'underline',
  },
  submitButton: {
    height: 52,
    borderRadius: 40,
    backgroundColor: '#181A1A',
    justifyContent: 'center',
    alignItems: 'center',
    width: '100%',
  },
  submitButtonText: {
    fontFamily: 'Inter_600Medium',
    fontSize: 16,
    color: '#FFFFFF',
  },
});
