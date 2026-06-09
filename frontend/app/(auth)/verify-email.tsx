import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
  Alert,
  Dimensions,
  ScrollView,
} from 'react-native';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';

import { verifyEmailSchema, VerifyEmailInput } from '../../src/modules/auth/schemas/auth.schemas';
import authService from '../../src/api/services/auth.service';
import { getErrorMessage } from '../../src/utils/errorHandler';
import { logger } from '../../src/utils/logger';
import { useAuthStore } from '../../src/store/useAuthStore';
import secureStorage from '../../src/utils/secureStorage';
import { STORAGE_KEYS } from '../../src/constants/storage';
import SuccessModal from '../../src/components/ui/SuccessModal';
import FormOtpInput from '../../src/components/forms/FormOtpInput';

const { width: SCREEN_WIDTH } = Dimensions.get('window');
const CONTENT_WIDTH_PERCENT = 0.9;
const CONTENT_WIDTH = SCREEN_WIDTH * CONTENT_WIDTH_PERCENT;

const RESEND_TIMER_SECONDS = 60;

export default function VerifyEmailScreen() {
  const params = useLocalSearchParams<{ email: string }>();
  const email = params.email || '';
  const router = useRouter();
  const { t } = useTranslation();
  const setCredentials = useAuthStore((state) => state.setCredentials);

  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isVerifying, setIsVerifying] = useState(false);
  const [isResending, setIsResending] = useState(false);
  const [resendTimer, setResendTimer] = useState(RESEND_TIMER_SECONDS);
  const [showSuccessModal, setShowSuccessModal] = useState(false);
  const [savedAuthData, setSavedAuthData] = useState<{ user: any; tokens: any } | null>(null);

  const { control, handleSubmit, watch, formState: { isValid } } = useForm<VerifyEmailInput>({
    resolver: zodResolver(verifyEmailSchema),
    mode: 'onChange',
    defaultValues: {
      otp: '',
    },
  });

  const otpValue = watch('otp');

  // Countdown timer for resending OTP
  useEffect(() => {
    if (resendTimer <= 0) return;
    const interval = setInterval(() => {
      setResendTimer((prev) => prev - 1);
    }, 1000);
    return () => clearInterval(interval);
  }, [resendTimer]);

  // Auto-submit OTP once 6 digits are typed
  useEffect(() => {
    if (otpValue && otpValue.length === 6) {
      handleSubmit(onSubmit)();
    }
  }, [otpValue]);

  const onSubmit = async (data: VerifyEmailInput) => {
    setErrorMessage(null);
    setIsVerifying(true);

    try {
      logger.info(`[VerifyEmailScreen] Requesting OTP verification for ${email}...`);
      const response = await authService.verifyEmail({ email, otp: data.otp });
      logger.info('[VerifyEmailScreen] OTP Verified successfully!');
      
      const authData = response.data;
      if (authData?.tokens && authData?.user) {
        await secureStorage.set(STORAGE_KEYS.REFRESH_TOKEN, authData.tokens.refreshToken);
        setSavedAuthData({ user: authData.user, tokens: authData.tokens });
        setShowSuccessModal(true);
      } else {
        throw new Error('Invalid response from server. Missing auth tokens.');
      }
    } catch (error) {
      const errorMsg = getErrorMessage(error);
      setErrorMessage(errorMsg);
      logger.info('[VerifyEmailScreen] OTP Verification request failed', errorMsg);
    } finally {
      setIsVerifying(false);
    }
  };

  const handleResend = async () => {
    setErrorMessage(null);
    setIsResending(true);

    try {
      logger.info(`[VerifyEmailScreen] Requesting OTP resend for ${email}...`);
      const response = await authService.resendOtp({ email });
      setResendTimer(RESEND_TIMER_SECONDS);
      logger.info(`[VerifyEmailScreen] OTP resend request successful: ${response.message}`);
      Alert.alert('Code Dispatched', response.message || 'A new verification code has been dispatched.');
    } catch (error) {
      const errorMsg = getErrorMessage(error);
      setErrorMessage(errorMsg);
      logger.info('[VerifyEmailScreen] OTP Resend request failed', errorMsg);
    } finally {
      setIsResending(false);
    }
  };

  return (
    <>
      <ScrollView 
        style={{ flex: 1, backgroundColor: '#FFFFFF' }} 
        contentContainerStyle={{ flexGrow: 1 }} 
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.page}>
          <View style={styles.content}>
            <View style={styles.headerBlock}>
              <Text style={styles.title}>Verify Email</Text>
              <Text style={styles.subtitle}>Enter the code sent to {email}</Text>
            </View>

            {errorMessage ? (
              <View style={styles.errorContainer}>
                <Text style={styles.errorText}>{errorMessage}</Text>
              </View>
            ) : null}

            <View style={styles.formContainer}>
              <FormOtpInput
                name="otp"
                control={control}
                label={t('auth.verifyEmail.otpLabel')}
              />

              <TouchableOpacity
                onPress={handleSubmit(onSubmit)}
                disabled={isVerifying || !isValid}
                activeOpacity={0.85}
                style={[
                  styles.submitButton,
                  isValid && !isVerifying ? styles.submitButtonActive : styles.submitButtonDisabled,
                ]}
              >
                {isVerifying ? (
                  <ActivityIndicator color="#FFFFFF" size="small" />
                ) : (
                  <Text style={styles.submitButtonText}>Verify Account</Text>
                )}
              </TouchableOpacity>

              <View style={styles.resendContainer}>
                {resendTimer > 0 ? (
                  <Text style={styles.timerText}>
                    {t('auth.verifyEmail.timer', { seconds: resendTimer })}
                  </Text>
                ) : (
                  <TouchableOpacity
                    onPress={handleResend}
                    disabled={isResending}
                    activeOpacity={0.7}
                  >
                    <Text style={styles.resendText}>
                      {t('auth.verifyEmail.resendCode')}
                    </Text>
                  </TouchableOpacity>
                )}
              </View>
            </View>
          </View>
        </View>
      </ScrollView>
      
      <SuccessModal
        visible={showSuccessModal}
        title="Verification Successful!"
        message="Your account has been successfully created and verified. Welcome aboard!"
        buttonText="Continue"
        onButtonPress={() => {
          setShowSuccessModal(false);
          if (savedAuthData) {
            setCredentials(savedAuthData.user, savedAuthData.tokens);
          }
        }}
      />
    </>
  );
}

const styles = StyleSheet.create({
  page: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    paddingTop: 82,
    paddingBottom: 40,
  },
  content: {
    width: CONTENT_WIDTH,
    maxWidth: CONTENT_WIDTH,
    alignSelf: 'center',
    flex: 1,
  },
  headerBlock: {
    marginBottom: 28,
    width: '100%',
  },
  title: {
    fontFamily: 'Inter_600Medium',
    fontSize: 28,
    color: '#000000',
    letterSpacing: -1,
  },
  subtitle: {
    fontFamily: 'Inter_400Regular',
    fontSize: 15,
    color: '#A3A3A3',
    marginTop: 8,
  },
  errorContainer: {
    backgroundColor: '#FEF2F2',
    borderColor: '#FECACA',
    borderWidth: 1,
    borderRadius: 12,
    padding: 12,
    marginBottom: 16,
    width: '100%',
  },
  errorText: {
    fontSize: 12,
    color: '#DC2626',
    textAlign: 'center',
    fontFamily: 'Inter_500Medium',
  },
  formContainer: {
    width: '100%',
    flex: 1,
  },
  submitButton: {
    height: 52,
    borderRadius: 40,
    justifyContent: 'center',
    alignItems: 'center',
    width: '100%',
    marginBottom: 24,
    marginTop: 10,
  },
  submitButtonActive: {
    backgroundColor: '#181A1A',
  },
  submitButtonDisabled: {
    backgroundColor: '#E5E5EA',
  },
  submitButtonText: {
    fontFamily: 'Inter_500Medium',
    fontSize: 16,
    color: '#FFFFFF',
  },
  resendContainer: {
    alignItems: 'center',
    marginTop: 10,
  },
  timerText: {
    fontSize: 14,
    fontFamily: 'Inter_400Regular',
    color: '#A3A3A3',
  },
  resendText: {
    fontSize: 14,
    fontFamily: 'Inter_600SemiBold',
    color: '#000000',
    textDecorationLine: 'underline',
  },
});
